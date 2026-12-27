import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { accessToken, storeId, items } = await req.json();
    if (!accessToken || !storeId || !Array.isArray(items) || items.length === 0) {
      return new Response(
        JSON.stringify({ error: 'Missing accessToken, storeId, or items' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const cartItems: { upc: string; quantity: number; modality: string }[] = [];
    const skipped: string[] = [];

    // 1. Resolve each ingredient name to a real Kroger UPC at the selected store
    for (const item of items) {
      const term = encodeURIComponent(item.name || item.term || '');
      const prodRes = await fetch(
        `https://api.kroger.com/v1/products?filter.term=${term}&filter.locationId=${storeId}&filter.limit=1`,
        { headers: { Authorization: `Bearer ${accessToken}` } }
      );

      if (!prodRes.ok) {
        skipped.push(item.name || 'Unknown item');
        continue;
      }

      const prodData = await prodRes.json();
      const upc = prodData?.data?.[0]?.upc;

      if (upc) {
        cartItems.push({
          upc,
          quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
          modality: 'PICKUP',
        });
      } else {
        skipped.push(item.name || 'Unknown item');
      }
    }

    if (cartItems.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No matching Kroger UPCs found for these items.', skipped }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // 2. Push matched UPCs into the user's Kroger / Pay Less cart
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
        JSON.stringify({
          error: `Kroger cart API error (${cartRes.status})`,
          details: errText,
        }),
        { status: cartRes.status, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({ added: cartItems.length, skipped }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
