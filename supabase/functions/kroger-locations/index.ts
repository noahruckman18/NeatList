// Supabase Edge Function: /functions/v1/kroger-locations?zip=47905
// Deploy with: supabase functions deploy kroger-locations
// Secrets required: KROGER_CLIENT_ID and KROGER_CLIENT_SECRET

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
    const url = new URL(req.url);
    const zip = url.searchParams.get('zip') || '';
    if (!/^\d{5}$/.test(zip)) {
      return new Response(JSON.stringify({ error: 'Valid 5-digit zip required' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const clientId = Deno.env.get('KROGER_CLIENT_ID') ?? '';
    const clientSecret = Deno.env.get('KROGER_CLIENT_SECRET') ?? '';
    const basicAuth = btoa(`${clientId}:${clientSecret}`);

    const tokenRes = await fetch('https://api.kroger.com/v1/connect/oauth2/token', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/x-www-form-urlencoded',
        Authorization: `Basic ${basicAuth}`,
      },
      body: 'grant_type=client_credentials&scope=product.compact',
    });
    const tokenData = await tokenRes.json();

    const locRes = await fetch(
      `https://api.kroger.com/v1/locations?filter.zipCode.near=${zip}&filter.limit=10`,
      {
        headers: { Authorization: `Bearer ${tokenData.access_token}` },
      }
    );
    const locData = await locRes.json();

    const stores = (locData.data || []).map((s: any) => ({
      id: s.locationId,
      name: s.name,
      address: `${s.address?.addressLine1 || ''}, ${s.address?.city || ''}`,
    }));

    return new Response(JSON.stringify({ stores }), {
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
