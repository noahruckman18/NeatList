import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';
import { createClient } from 'https://esm.sh/@supabase/supabase-js@2';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const USDA_API_KEY = Deno.env.get('USDA_API_KEY') || 'DEMO_KEY';
const SUPABASE_URL = Deno.env.get('SUPABASE_URL') || '';
const SUPABASE_SERVICE_ROLE_KEY = Deno.env.get('SUPABASE_SERVICE_ROLE_KEY') || '';

const supabaseAdmin =
  SUPABASE_URL && SUPABASE_SERVICE_ROLE_KEY
    ? createClient(SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY)
    : null;

const UNIT_TO_GRAMS: Record<string, number> = {
  g: 1,
  gram: 1,
  grams: 1,
  kg: 1000,
  oz: 28.35,
  ounce: 28.35,
  ounces: 28.35,
  lb: 453.59,
  lbs: 453.59,
  pound: 453.59,
  pounds: 453.59,
  tsp: 5,
  teaspoon: 5,
  teaspoons: 5,
  tbsp: 15,
  tablespoon: 15,
  tablespoons: 15,
  cup: 240,
  cups: 240,
  ml: 1,
  l: 1000,
  clove: 3,
  cloves: 3,
  slice: 28,
  slices: 28,
  can: 400,
  cans: 400,
  pinch: 0.5,
  dash: 0.5,
};

const UNICODE_FRACTIONS: Record<string, number> = {
  '½': 0.5,
  '¼': 0.25,
  '¾': 0.75,
  '⅓': 0.333,
  '⅔': 0.667,
  '⅛': 0.125,
  '⅜': 0.375,
  '⅝': 0.625,
  '⅞': 0.875,
};

function parseQuantity(raw: string): number {
  let s = (raw || '').trim();
  for (const [glyph, val] of Object.entries(UNICODE_FRACTIONS)) {
    if (s.includes(glyph)) {
      s = s.replace(glyph, ` ${val}`).trim();
    }
  }
  const mixedMatch = s.match(/^(\d+)\s+(\d+)\/(\d+)/);
  if (mixedMatch) {
    return Number(mixedMatch[1]) + Number(mixedMatch[2]) / Math.max(1, Number(mixedMatch[3]));
  }
  // Handle smashed mixed fractions from web scrapers like "11/4" -> "1 1/4"
  const smashedMatch = s.match(/^(\d+)([1-9])\/(2|3|4|8)\b/);
  if (smashedMatch) {
    return Number(smashedMatch[1]) + Number(smashedMatch[2]) / Number(smashedMatch[3]);
  }
  const fracMatch = s.match(/^(\d+)\/(\d+)/);
  if (fracMatch) {
    return Number(fracMatch[1]) / Math.max(1, Number(fracMatch[2]));
  }
  const numMatch = s.match(/^(\d+(?:\.\d+)?)/);
  if (numMatch) {
    return Number(numMatch[1]);
  }
  return 1;
}

function parseIngredientToGramsAndQuery(raw: string): { grams: number; query: string } {
  const lower = (raw || '').toLowerCase().replace(/\([^)]*\)/g, ' ').trim();

  const qtyMatch = lower.match(/^([0-9\s\/\.½¼¾⅓⅔⅛⅜⅝⅞]+)/);
  const qty = qtyMatch ? parseQuantity(qtyMatch[1]) : 1;
  const rest = qtyMatch ? lower.slice(qtyMatch[0].length).trim() : lower;

  const unitKeys = Object.keys(UNIT_TO_GRAMS).sort((a, b) => b.length - a.length);
  const unitRegex = new RegExp(`^(${unitKeys.join('|')})\\b`);
  const unitMatch = rest.match(unitRegex);

  let grams = 100;
  let query = rest;

  if (unitMatch) {
    const unit = unitMatch[1];
    grams = qty * UNIT_TO_GRAMS[unit];
    query = rest.slice(unitMatch[0].length).trim();
  } else {
    grams = qty > 0 ? Math.min(qty * 80, 600) : 100;
  }

  query = query
    .replace(/\b(for|the|to|of|and|with|on|top|sliced|grated|shredded|diced|chopped|minced|melted|fresh|large|small|medium)\b/g, ' ')
    .replace(/[^a-z\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  return { grams: Math.max(1, grams), query };
}

function getNutrient(nutrients: any[], targets: string[]): number {
  for (const n of nutrients || []) {
    const name = (n.nutrientName || '').toLowerCase();
    if (targets.some((t) => name.includes(t))) {
      return Number(n.value) || 0;
    }
  }
  return 0;
}

async function fetchFoodNutrientsWithCache(query: string): Promise<{ nutrients: any[] | null; fromCache: boolean }> {
  // 1) Check Supabase ingredient_nutrition_cache first
  if (supabaseAdmin) {
    try {
      const { data: cached } = await supabaseAdmin
        .from('ingredient_nutrition_cache')
        .select('food_nutrients')
        .eq('query', query)
        .maybeSingle();
      if (cached && Array.isArray(cached.food_nutrients) && cached.food_nutrients.length > 0) {
        return { nutrients: cached.food_nutrients, fromCache: true };
      }
    } catch {
      // fall through to USDA API on cache read error
    }
  }

  // 2) Try USDA generic reference foods first (Foundation, SR Legacy)
  let food: any = null;
  const urlGeneric = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&dataType=${encodeURIComponent('Foundation,SR Legacy')}&pageSize=3&api_key=${encodeURIComponent(USDA_API_KEY)}`;
  const resGeneric = await fetch(urlGeneric);
  if (resGeneric.ok) {
    const dataGeneric = await resGeneric.json();
    food = dataGeneric?.foods?.[0] || null;
  }

  // 3) Fallback: retry without dataType filter if no generic match was found
  if (!food) {
    const urlAny = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=3&api_key=${encodeURIComponent(USDA_API_KEY)}`;
    const resAny = await fetch(urlAny);
    if (resAny.ok) {
      const dataAny = await resAny.json();
      food = dataAny?.foods?.[0] || null;
    }
  }

  if (!food || !Array.isArray(food.foodNutrients)) {
    return { nutrients: null, fromCache: false };
  }

  // 4) Save to ingredient_nutrition_cache for future requests
  if (supabaseAdmin) {
    try {
      await supabaseAdmin
        .from('ingredient_nutrition_cache')
        .upsert(
          {
            query,
            food_nutrients: food.foodNutrients,
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'query' }
        );
    } catch {
      // ignore cache write errors
    }
  }

  return { nutrients: food.foodNutrients, fromCache: false };
}

serve(async (req) => {
  if (req.method === 'OPTIONS') {
    return new Response('ok', { headers: corsHeaders });
  }

  try {
    const { ingredients, servings = 4 } = await req.json();
    if (!Array.isArray(ingredients) || ingredients.length === 0) {
      return new Response(
        JSON.stringify({ error: 'No ingredients provided' }),
        { status: 400, headers: { ...corsHeaders, 'Content-Type': 'application/json' } }
      );
    }

    const srv = Math.max(1, Number(servings) || 4);

    const totals = {
      protein: 0,
      carbs: 0,
      fat: 0,
      fiber: 0,
      sodium: 0,
      potassium: 0,
      calcium: 0,
      iron: 0,
      vitaminC: 0,
      vitaminD: 0,
    };

    let matched = 0;
    let cacheHits = 0;

    await Promise.all(
      ingredients.slice(0, 20).map(async (ing: any) => {
        const rawText = typeof ing === 'string' ? ing : (ing?.name || ing?.item || '');
        const { grams, query } = parseIngredientToGramsAndQuery(rawText);
        if (!query) return;

        const isPureSalt = /\bsalt\b/.test(query) && !/\b(unsalted|garlic|seasoned|celery)\b/.test(query);
        const effectiveGrams = isPureSalt ? Math.min(grams, 2) : grams;
        const scale = effectiveGrams / 100;

        try {
          const { nutrients: fn, fromCache } = await fetchFoodNutrientsWithCache(query);
          if (!fn) return;
          if (fromCache) cacheHits++;

          matched++;
          totals.protein += getNutrient(fn, ['protein']) * scale;
          totals.carbs += getNutrient(fn, ['carbohydrate, by difference', 'carbohydrate']) * scale;
          totals.fat += getNutrient(fn, ['total lipid (fat)', 'total lipid']) * scale;
          totals.fiber += getNutrient(fn, ['fiber, total dietary', 'fiber']) * scale;
          totals.sodium += getNutrient(fn, ['sodium, na', 'sodium']) * scale;
          totals.potassium += getNutrient(fn, ['potassium, k', 'potassium']) * scale;
          totals.calcium += getNutrient(fn, ['calcium, ca', 'calcium']) * scale;
          totals.iron += getNutrient(fn, ['iron, fe', 'iron']) * scale;
          totals.vitaminC += getNutrient(fn, ['vitamin c', 'ascorbic']) * scale;
          totals.vitaminD += getNutrient(fn, ['vitamin d']) * scale;
        } catch {
          // ignore individual lookup errors
        }
      })
    );

    const protein = Math.round(totals.protein / srv);
    const carbs = Math.round(totals.carbs / srv);
    const fat = Math.round(totals.fat / srv);
    const calories = Math.round(protein * 4 + carbs * 4 + fat * 9);

    const macros = { calories, protein, carbs, fat };

    const micronutrients = {
      fiber_g: Math.round((totals.fiber / srv) * 10) / 10,
      sodium_mg: Math.round(totals.sodium / srv),
      potassium_mg: Math.round(totals.potassium / srv),
      calcium_mg: Math.round(totals.calcium / srv),
      iron_mg: Math.round((totals.iron / srv) * 10) / 10,
      vitamin_c_mg: Math.round((totals.vitaminC / srv) * 10) / 10,
      vitamin_d_mcg: Math.round((totals.vitaminD / srv) * 10) / 10,
    };

    return new Response(
      JSON.stringify({
        macros,
        micronutrients,
        matchedIngredients: matched,
        totalIngredients: ingredients.length,
        cacheHits,
        servings: srv,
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
