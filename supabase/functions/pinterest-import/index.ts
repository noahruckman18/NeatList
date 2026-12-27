// Supabase Edge Function: /functions/v1/pinterest-import?url=https://...
// Deploy with: npx supabase functions deploy pinterest-import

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

    if (recipe) {
      const ingredients = Array.isArray(recipe.recipeIngredient)
        ? recipe.recipeIngredient.map((s: string) => s.trim())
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
          title: recipe.name || '',
          ingredients,
          instructions,
        }),
        { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    // Fallback: grab <title> / og:title if no Recipe schema found on the Pin itself
    const ogTitle =
      html.match(/property=["']og:title["'][^>]*content=["']([^"']+)["']/i)?.[1] ||
      html.match(/<title[^>]*>([^<]+)<\/title>/i)?.[1] ||
      '';

    return new Response(
      JSON.stringify({
        title: ogTitle.trim(),
        ingredients: [],
        instructions: [],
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
