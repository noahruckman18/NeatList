// Supabase Edge Function: /functions/v1/kroger-auth
// Handles Kroger OAuth2 login redirect, authorization code exchange, and silent token refresh.

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  const clientId = Deno.env.get('KROGER_CLIENT_ID') ?? '';
  const clientSecret = Deno.env.get('KROGER_CLIENT_SECRET') ?? '';

  try {
    const url = new URL(req.url);

    // 1. Redirect user to Kroger OAuth2 sign-in page
    if (req.method === 'GET' && url.searchParams.get('action') === 'login') {
      const redirectUri =
        url.searchParams.get('redirect_uri') || 'https://noahruckman18.github.io/NeatList/';
      const authorizeUrl =
        `https://api.kroger.com/v1/connect/oauth2/authorize` +
        `?scope=cart.basic:write%20product.compact` +
        `&response_type=code` +
        `&client_id=${encodeURIComponent(clientId)}` +
        `&redirect_uri=${encodeURIComponent(redirectUri)}`;
      return Response.redirect(authorizeUrl, 302);
    }

    if (req.method === 'POST') {
      const body = await req.json();
      const basicAuth = btoa(`${clientId}:${clientSecret}`);

      // 2. Initial authorization code exchange -> returns access_token + refresh_token
      if (body.action === 'exchange' && body.code) {
        const tokenRes = await fetch('https://api.kroger.com/v1/connect/oauth2/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${basicAuth}`,
          },
          body: new URLSearchParams({
            grant_type: 'authorization_code',
            code: body.code,
            redirect_uri: body.redirect_uri || 'https://noahruckman18.github.io/NeatList/',
          }).toString(),
        });
        const tokenData = await tokenRes.json();
        return new Response(JSON.stringify(tokenData), {
          status: tokenRes.ok ? 200 : tokenRes.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }

      // 3. Silent token refresh -> keeps user signed in without re-prompting
      if (body.action === 'refresh' && body.refresh_token) {
        const tokenRes = await fetch('https://api.kroger.com/v1/connect/oauth2/token', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/x-www-form-urlencoded',
            Authorization: `Basic ${basicAuth}`,
          },
          body: new URLSearchParams({
            grant_type: 'refresh_token',
            refresh_token: body.refresh_token,
          }).toString(),
        });
        const tokenData = await tokenRes.json();
        return new Response(JSON.stringify(tokenData), {
          status: tokenRes.ok ? 200 : tokenRes.status,
          headers: { ...corsHeaders, 'Content-Type': 'application/json' },
        });
      }
    }

    return new Response(JSON.stringify({ error: 'Invalid request' }), {
      status: 400,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
