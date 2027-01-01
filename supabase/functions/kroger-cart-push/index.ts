import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const GENERIC_FALLBACK_BLOCKLIST = new Set([
  'powder', 'mix', 'extract', 'sauce', 'paste', 'oil', 'salt', 'sugar',
  'seasoning', 'spice', 'syrup', 'broth', 'stock', 'cream', 'milk',
]);

function cleanSearchTerm(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ')
    .replace(/[½¼¾⅓⅔⅛⅜⅝⅞]/g, ' ')
    .replace(/\b\d+(\.\d+)?(\/\d+)?\b/g, ' ')
    .replace(
      /\b(g|gram|grams|kg|oz|ounce|ounces|lb|lbs|pound|pounds|tsp|teaspoon|teaspoons|tbsp|tablespoon|tablespoons|cup|cups|ml|l|pinch|dash|bar|bars|can|cans|clove|cloves|slice|slices|package|pkg|box|bag|bunch|sprig|sprigs|for|the|to|of|and|with|on|top)\b/g,
      ' '
    )
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

async function resolveUpc(
  originalName: string,
  storeId: string,
  accessToken: string
): Promise<{ upc?: string; originalName: string; reason?: string; status?: number }> {
  const cleaned = cleanSearchTerm(originalName);
  if (!cleaned) return { originalName, reason: 'empty search term' };

  const words = cleaned.split(' ');
  const attempts = [cleaned];
  if (words.length > 2) {
    attempts.push(words.slice(0, 2).join(' ')); // e.g. "instant coffee" instead of "mix powder"
    attempts.push(words.slice(-2).join(' '));
  }
  if (words.length > 1) {
    const lastWord = words[words.length - 1];
    if (!GENERIC_FALLBACK_BLOCKLIST.has(lastWord)) {
      attempts.push(lastWord);
    }
  }

  let foundAnyProduct = false;

  for (const term of attempts) {
    try {
      const prodRes = await fetch(
        `https://api.kroger.com/v1/products?filter.term=${encodeURIComponent(term)}&filter.locationId=${storeId}&filter.limit=5`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (prodRes.status === 401) {
        return { originalName, reason: 'unauthorized', status: 401 };
      }
      if (!prodRes.ok) continue;

      const prodData = await prodRes.json();
      const products = prodData?.data || [];
      if (products.length === 0) continue;

      foundAnyProduct = true;

      const available = products.find((p: any) => {
        const item = p?.items?.[0];
        const curbsideOk = item?.fulfillment?.curbside !== false;
        const stockOk = item?.inventory?.stockLevel !== 'TEMPORARILY_OUT_OF_STOCK';
        return p?.upc && curbsideOk && stockOk;
      });

      if (available) {
        return { upc: available.upc, originalName };
      }
    } catch {
      continue;
    }
  }

  return {
    originalName,
    reason: foundAnyProduct ? 'out of stock / not available for pickup' : 'no match found',
  };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    let body: any = {};
    try {
      const rawText = await req.text();
      body = rawText ? JSON.parse(rawText) : {};
    } catch {
      return new Response(
        JSON.stringify({ error: 'Invalid JSON payload' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }
    const { accessToken, storeId, items } = body;
    if (!accessToken || !storeId || !Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Missing accessToken, storeId, or items' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = await Promise.all(
      items.map((item: { name?: string; term?: string; quantity?: number }) =>
        resolveUpc(item.name || item.term || '', storeId, accessToken).then((res) => ({
          ...res,
          quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
        }))
      )
    );

    if (results.some((r) => r.status === 401)) {
      return new Response(
        JSON.stringify({ error: 'Kroger session expired. Reconnect in Settings.' }),
        { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Deduplicate UPCs before sending to Kroger's Cart API
    const merged = new Map<string, { upc: string; quantity: number; modality: string }>();
    for (const r of results) {
      if (!r.upc) continue;
      const existing = merged.get(r.upc);
      if (existing) {
        existing.quantity += r.quantity;
      } else {
        merged.set(r.upc, { upc: r.upc, quantity: r.quantity, modality: 'PICKUP' });
      }
    }
    const cartItems = Array.from(merged.values());

    const skipped = results
      .filter((r) => !r.upc)
      .map((r) => ({ name: r.originalName, reason: r.reason || 'no match found' }));

    if (cartItems.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No matching Kroger UPCs found.', skipped }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cartRes = await fetch('https://api.kroger.com/v1/cart/add', {
      method: 'PUT',
      headers: {
        Authorization: `Bearer ${accessToken}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ items: cartItems }),
    });

    if (!cartRes.ok) {
      const errText = await cartRes.text();
      return new Response(
        JSON.stringify({ error: `Kroger cart API error (${cartRes.status})`, details: errText }),
        { status: cartRes.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(JSON.stringify({ added: cartItems.length, skipped }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
