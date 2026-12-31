import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

function parseServingsFromValue(val: unknown): number | null {
  if (typeof val === 'number' && val > 0) return Math.round(val);
  if (Array.isArray(val)) {
    for (const item of val) {
      const parsed = parseServingsFromValue(item);
      if (parsed) return parsed;
    }
    return null;
  }
  if (typeof val === 'string') {
    const m = val.match(/(\d+)/);
    return m ? Number(m[1]) : null;
  }
  return null;
}

function findRecipeJsonLd(html: string): any | null {
  const regex = /<script[^>]*type=["']application\/ld\+json["'][^>]*>([\s\S]*?)<\/script>/gi;
  let match;
  while ((match = regex.exec(html)) !== null) {
    try {
      const json = JSON.parse(match[1].trim());
      const candidates = Array.isArray(json) ? json : json['@graph'] ? json['@graph'] : [json];
      for (const c of candidates) {
        const type = c?.['@type'];
        if (type === 'Recipe' || (Array.isArray(type) && type.includes('Recipe'))) {
          return c;
        }
      }
    } catch {
      // ignore malformed JSON-LD blocks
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

    const res = await fetch(targetUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (compatible; NeatListBot/1.0; +https://neatlist.app)',
      },
    });
    const html = await res.text();
    const recipe = findRecipeJsonLd(html);

    let title = recipe?.name || '';
    let description = recipe?.description || '';
    let ingredients: string[] = Array.isArray(recipe?.recipeIngredient) ? recipe.recipeIngredient : [];
    let instructions: string[] = [];

    if (Array.isArray(recipe?.recipeInstructions)) {
      instructions = recipe.recipeInstructions
        .map((step: any) => (typeof step === 'string' ? step : step?.text || step?.name || ''))
        .map((s: string) => s.trim())
        .filter(Boolean);
    } else if (typeof recipe?.recipeInstructions === 'string') {
      instructions = recipe.recipeInstructions
        .split(/\r?\n+/)
        .map((s: string) => s.trim())
        .filter(Boolean);
    }

    let servings = parseServingsFromValue(recipe?.recipeYield) || parseServingsFromValue(recipe?.servings);
    if (!servings) {
      const mHtml = html.match(/(?:servings?|yield)\s*[:\-]?\s*<[^>]*>\s*(\d+)|(?:servings?|yield)\s*[:\-]\s*(\d+)/i);
      if (mHtml) servings = Number(mHtml[1] || mHtml[2]) || null;
    }

    if (!title) {
      const mTitle = html.match(/<title[^>]*>([^<]+)<\/title>/i);
      if (mTitle) title = mTitle[1].trim();
    }

    return new Response(
      JSON.stringify({
        title,
        description,
        ingredients,
        instructions,
        servings: servings || 4,
        recipeYield: recipe?.recipeYield || null,
      }),
      { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
    );
  } catch (err) {
    return new Response(JSON.stringify({ error: (err as Error).message }), {
      status: 500,
      headers: { ...corsHeaders, 'Content-Type': 'application/json' },
    });
  }
});
