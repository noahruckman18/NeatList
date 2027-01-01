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

function parseCaptionToRecipe(caption: string) {
  const lines = (caption || '')
    .split(/\r?\n+/)
    .map((l) => l.trim())
    .filter(Boolean);

  const ingredients: string[] = [];
  const instructions: string[] = [];
  let title = '';
  let section: 'auto' | 'ing' | 'inst' = 'auto';

  const qtyUnitRegex = /^([\-•*]\s*)?(\d+|½|¼|¾|⅓|⅔|a\s+|an\s+)?\s*(cup|cups|tbsp|tablespoon|tablespoons|tsp|teaspoon|teaspoons|oz|ounce|ounces|lb|lbs|pound|pounds|g|gram|grams|ml|clove|cloves|can|cans|pkg|package|pinch|dash|slice|slices)?\b/i;

  for (const rawLine of lines) {
    const line = rawLine.replace(/^#\S+\s*/g, '').trim();
    if (!line || /^#/.test(rawLine)) continue;

    if (/^ingredients?\s*[:\-]?$/i.test(line)) {
      section = 'ing';
      continue;
    }
    if (/^(instructions?|directions?|steps?|method|how to make)\s*[:\-]?$/i.test(line)) {
      section = 'inst';
      continue;
    }

    if (!title && line.length <= 80 && !/^\d+[\.\)]/.test(line) && !/^[\-•*]/.test(line)) {
      title = line.replace(/[:\-]+$/, '').trim();
      continue;
    }

    if (section === 'ing') {
      ingredients.push(line.replace(/^[\-•*]\s*/, '').trim());
    } else if (section === 'inst') {
      instructions.push(line.replace(/^(\d+[\.\)]|[\-•*])\s*/, '').trim());
    } else {
      // Auto-detect
      if (/^\d+[\.\)]\s+/.test(line) || line.length > 65) {
        instructions.push(line.replace(/^\d+[\.\)]\s*/, '').trim());
      } else if (/^[\-•*]\s*/.test(line) || (qtyUnitRegex.test(line) && /\d|½|¼|¾|⅓|⅔/.test(line))) {
        ingredients.push(line.replace(/^[\-•*]\s*/, '').trim());
      } else if (line.length > 12) {
        instructions.push(line);
      }
    }
  }

  return { title, ingredients, instructions };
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

    // 1. TikTok oEmbed API (free, no key required)
    // First resolve shortened links like https://www.tiktok.com/t/ZTaYYt6gS/
    if (/tiktok\.com/i.test(targetUrl)) {
      let resolvedUrl = targetUrl;
      if (/tiktok\.com\/t\//i.test(targetUrl) || /vm\.tiktok\.com/i.test(targetUrl)) {
        try {
          const headRes = await fetch(targetUrl, {
            redirect: 'follow',
            headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NeatListBot/1.0)' },
          });
          if (headRes.url) resolvedUrl = headRes.url.split('?')[0];
        } catch {
          // keep original URL if redirect fails
        }
      }
      const oembedUrl = `https://www.tiktok.com/oembed?url=${encodeURIComponent(resolvedUrl)}`;
      const ttRes = await fetch(oembedUrl, {
        headers: { 'User-Agent': 'Mozilla/5.0 (compatible; NeatListBot/1.0)' },
      });
      if (ttRes.ok) {
        const data = await ttRes.json();
        const caption = data?.title || '';
        const parsed = parseCaptionToRecipe(caption);
        return new Response(
          JSON.stringify({
            source: 'tiktok',
            title: parsed.title || (data?.author_name ? `Recipe by @${data.author_name}` : 'TikTok Recipe'),
            description: caption,
            ingredients: parsed.ingredients,
            instructions: parsed.instructions,
            imageUrl: data?.thumbnail_url || '',
            servings: 4,
          }),
          { headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
        );
      }
    }

    // 2. Standard recipe blogs / Pinterest JSON-LD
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
