import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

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

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { items } = await req.json();
    if (!Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No items provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const consumerId = Deno.env.get('WALMART_CONSUMER_ID');
    const privateKey = Deno.env.get('WALMART_PRIVATE_KEY');

    const links = items.map((item: { name?: string; quantity?: number }) => {
      const cleaned = cleanSearchTerm(item.name || '');
      return {
        originalName: item.name || '',
        searchTerm: cleaned || item.name || '',
        quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
        url: `https://www.walmart.com/search?q=${encodeURIComponent(cleaned || item.name || '')}`,
      };
    });

    // Option A fallback while waiting on Walmart.io Public Key / Production approval
    if (!consumerId || !privateKey) {
      return new Response(
        JSON.stringify({
          mode: 'links',
          message: 'Walmart API keys not configured yet — using smart search links.',
          links,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Option B (live Affiliate Product API lookup + pre-filled cart link) activates once keys are set
    return new Response(
      JSON.stringify({
        mode: 'api_ready',
        message: 'Walmart credentials detected! Ready to wire Affiliate Product API search.',
        links,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' }
    });
  }
});
