import { serve } from 'https://deno.land/std@0.177.0/http/server.ts';

const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Headers': 'authorization, x-client-info, apikey, content-type',
};

const USDA_API_KEY = Deno.env.get('USDA_API_KEY') || 'DEMO_KEY';

function cleanIngredientQuery(raw: string): string {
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

// Extract key nutrient value by USDA nutrient name/number
function getNutrient(nutrients: any[], targets: string[]): number {
  for (const n of nutrients || []) {
    const name = (n.nutrientName || '').toLowerCase();
    if (targets.some((t) => name.includes(t))) {
      return Number(n.value) || 0;
    }
  }
  return 0;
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

    // Aggregate per 100g-normalized approximations across ingredients
    const totals = {
      calories: 0,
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

    await Promise.all(
      ingredients.slice(0, 20).map(async (ing: any) => {
        const rawText = typeof ing === 'string' ? ing : (ing?.name || ing?.item || '');
        const query = cleanIngredientQuery(rawText);
        if (!query) return;

        try {
          const url = `https://api.nal.usda.gov/fdc/v1/foods/search?query=${encodeURIComponent(query)}&pageSize=1&api_key=${encodeURIComponent(USDA_API_KEY)}`;
          const res = await fetch(url);
          if (!res.ok) return;
          const data = await res.json();
          const food = data?.foods?.[0];
          if (!food || !Array.isArray(food.foodNutrients)) return;

          matched++;
          const fn = food.foodNutrients;
          totals.calories += getNutrient(fn, ['energy']);
          totals.protein += getNutrient(fn, ['protein']);
          totals.carbs += getNutrient(fn, ['carbohydrate']);
          totals.fat += getNutrient(fn, ['total lipid']);
          totals.fiber += getNutrient(fn, ['fiber']);
          totals.sodium += getNutrient(fn, ['sodium']);
          totals.potassium += getNutrient(fn, ['potassium']);
          totals.calcium += getNutrient(fn, ['calcium']);
          totals.iron += getNutrient(fn, ['iron']);
          totals.vitaminC += getNutrient(fn, ['vitamin c', 'ascorbic']);
          totals.vitaminD += getNutrient(fn, ['vitamin d']);
        } catch {
          // ignore individual lookup errors
        }
      })
    );

    const macros = {
      calories: Math.round(totals.calories / srv),
      protein: Math.round(totals.protein / srv),
      carbs: Math.round(totals.carbs / srv),
      fat: Math.round(totals.fat / srv),
    };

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
