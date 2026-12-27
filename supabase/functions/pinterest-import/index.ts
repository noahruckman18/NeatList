// Supabase Edge Function: /functions/v1/pinterest-import?url=https://...
// Deploy with: npx supabase functions deploy pinterest-import --no-verify-jwt

import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function findRecipeJsonLd(html: string) {
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    try {
      const parsed = JSON.parse(match[1].trim());
      const items = Array.isArray(parsed)
        ? parsed
        : parsed['@graph']
        ? parsed['@graph']
        : [parsed];
      for (const item of items) {
        const type = item['@type'];
        if (type === 'Recipe' || (Array.isArray(type) && type.includes('Recipe'))) {
          return item;
        }
      }
    } catch {
      // skip invalid json-ld blocks
    }
  }
  return null;
}

function cleanTitle(raw: string) {
  if (!raw) return '';
  return raw.split('|')[0].trim();
}

function getMeta(html: string, key: string) {
  const re1 = new RegExp(`(?:property|name)=["']${key}["'][^>]*content=["']([^"']+)["']`, 'i');
  const re2 = new RegExp(`content=["']([^"']+)["'][^>]*(?:property|name)=["']${key}["']`, 'i');
  return (html.match(re1)?.[1] || html.match(re2)?.[1] || '').trim();
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const reqUrl = new URL(req.url);
    const targetUrl = reqUrl.searchParams.get('url');
    if (!targetUrl) {
      return new Response(JSON.stringify({ error: 'Missing url parameter' }), {
        status: 400,
        headers: { ...corsHeaders, 'Content-Type': 'application/json' },
      });
    }

    const pageRes = await fetch(targetUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (compatible; NeatListRecipeBot/1.0; +https://noahruckman18.github.io/NeatList/)',
      },
      redirect: 'follow',
    });
    const html = await pageRes.text();
    const recipe = findRecipeJsonLd(html);

    const ogTitle =
      getMeta(html, 'og:title') ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
      '';
    const ogDesc =
      getMeta(html, 'og:description') ||
      getMeta(html, 'description') ||
      '';

    if (recipe) {
      const ingredients = Array.isArray(recipe.recipeIngredient)
        ? recipe.recipeIngredient.map((s: string) => s.trim()).filter(Boolean)
        : [];
      const instructions = Array.isArray(recipe.recipeInstructions)
        ? recipe.recipeInstructions
            .map((step: any) => (typeof step === 'string' ? step : step.text || ''))
            .map((s: string) => s.trim())
            .filter(Boolean)
        : typeof recipe.recipeInstructions === 'string'
        ? recipe.recipeInstructions.split(/\n+/).map((s: string) => s.trim()).filter(Boolean)
        : [];

      return new Response(
        JSON.stringify({
          title: cleanTitle(recipe.name || ogTitle),
          description: (recipe.description || ogDesc || '').trim(),
          sourceUrl: targetUrl,
          ingredients: ingredients.length > 0 ? ingredients : ['View link for recipe'],
          instructions: instructions.length > 0 ? instructions : ['View link for recipe'],
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    return new Response(
      JSON.stringify({
        title: cleanTitle(ogTitle),
        description: ogDesc,
        sourceUrl: targetUrl,
        ingredients: ['View link for recipe'],
        instructions: ['View link for recipe'],
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: err.message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
