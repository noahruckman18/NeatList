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

function mapKrogerProduct(p: any) {
  const item = p?.items?.[0] || {};
  const frontImg = (p?.images || []).find((img: any) => img?.perspective === 'front') || p?.images?.[0];
  const thumb =
    frontImg?.sizes?.find((s: any) => s?.size === 'medium' || s?.size === 'small')?.url ||
    frontImg?.sizes?.[0]?.url ||
    '';
  return {
    upc: p?.upc || '',
    brand: p?.brand || 'Store / Unbranded',
    description: p?.description || '',
    size: item?.size || '',
    price: item?.price?.promo || item?.price?.regular || null,
    regularPrice: item?.price?.regular || null,
    imageUrl: thumb,
    inStock: item?.inventory?.stockLevel !== 'TEMPORARILY_OUT_OF_STOCK',
  };
}

async function searchKrogerProducts(term: string, storeId: string, accessToken: string, limit = 6) {
  const cleaned = cleanSearchTerm(term) || term.trim();
  if (!cleaned) return { status: 200, products: [] };

  const prodRes = await fetch(
    `https://api.kroger.com/v1/products?filter.term=${encodeURIComponent(cleaned)}&filter.locationId=${storeId}&filter.limit=${limit}`,
    { headers: { Authorization: `Bearer ${accessToken}` } }
  );
  if (prodRes.status === 401) {
    return { status: 401, products: [] };
  }
  if (!prodRes.ok) {
    return { status: prodRes.status, products: [] };
  }
  const prodData = await prodRes.json();
  const products = (prodData?.data || [])
    .filter((p: any) => p?.upc)
    .map(mapKrogerProduct);
  return { status: 200, products };
}

async function resolveUpc(
  originalName: string,
  storeId: string,
  accessToken: string,
  preferredUpc?: string
): Promise<{
  upc?: string;
  brand?: string;
  matchedTitle?: string;
  size?: string;
  price?: number | null;
  imageUrl?: string;
  originalName: string;
  reason?: string;
  status?: number;
}> {
  if (preferredUpc) {
    try {
      const directRes = await fetch(
        `https://api.kroger.com/v1/products?filter.productId=${encodeURIComponent(preferredUpc)}&filter.locationId=${storeId}`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );
      if (directRes.status === 401) return { originalName, reason: 'unauthorized', status: 401 };
      if (directRes.ok) {
        const directData = await directRes.json();
        const found = (directData?.data || []).find((p: any) => p?.upc === preferredUpc) || directData?.data?.[0];
        if (found?.upc) {
          const mapped = mapKrogerProduct(found);
          return {
            upc: mapped.upc,
            brand: mapped.brand,
            matchedTitle: mapped.description,
            size: mapped.size,
            price: mapped.price,
            imageUrl: mapped.imageUrl,
            originalName,
          };
        }
      }
    } catch {
      // fall through to term search
    }
  }

  const cleaned = cleanSearchTerm(originalName);
  if (!cleaned) return { originalName, reason: 'empty search term' };

  const words = cleaned.split(' ');
  const attempts = [cleaned];
  if (words.length > 2) {
    attempts.push(words.slice(0, 2).join(' '));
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
        `https://api.kroger.com/v1/products?filter.term=${encodeURIComponent(term)}&filter.locationId=${storeId}&filter.limit=6`,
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
        const mapped = mapKrogerProduct(available);
        return {
          upc: mapped.upc,
          brand: mapped.brand,
          matchedTitle: mapped.description,
          size: mapped.size,
          price: mapped.price,
          imageUrl: mapped.imageUrl,
          originalName,
        };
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

    const { accessToken, storeId, items, mode, query } = body;

    if (!accessToken || !storeId) {
      return new Response(
        JSON.stringify({ error: 'Missing accessToken or storeId' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Mode 1: In-store Brand / Alternative Search
    if (mode === 'search') {
      const searchRes = await searchKrogerProducts(String(query || ''), storeId, accessToken, 8);
      if (searchRes.status === 401) {
        return new Response(
          JSON.stringify({ error: 'Kroger session expired. Reconnect in Settings.' }),
          { status: 401, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
      return new Response(JSON.stringify({ options: searchRes.products }), {
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    // Mode 2: Match & Push Cart Items
    if (!Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Missing items array' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const results = await Promise.all(
      items.map((item: { name?: string; term?: string; quantity?: number; preferredUpc?: string }) =>
        resolveUpc(item.name || item.term || '', storeId, accessToken, item.preferredUpc).then((res) => ({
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

    const matched = results
      .filter((r) => r.upc)
      .map((r) => ({
        originalName: r.originalName,
        upc: r.upc,
        brand: r.brand || 'Kroger',
        matchedTitle: r.matchedTitle || r.originalName,
        size: r.size || '',
        price: r.price ?? null,
        imageUrl: r.imageUrl || '',
        quantity: r.quantity,
      }));

    const skipped = results
      .filter((r) => !r.upc)
      .map((r) => ({ name: r.originalName, reason: r.reason || 'no match found' }));

    if (cartItems.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No matching Kroger UPCs found.', matched: [], skipped }),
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

    return new Response(JSON.stringify({ added: cartItems.length, matched, skipped }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
