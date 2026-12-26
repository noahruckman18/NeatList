const STORAGE_KEY = 'neatlist_pwa_state_v5';

export function loadState(fallback) {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? JSON.parse(raw) : fallback;
  } catch {
    return fallback;
  }
}

export function saveState(state) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  } catch (err) {
    console.warn('Offline save failed:', err);
  }
}

export function createEmptyPlan(days, defaultSlots = ['Breakfast', 'Lunch', 'Dinner', 'Snack']) {
  return days.map((day) => ({
    day,
    locked: false,
    activeSlots: [...defaultSlots],
    meals: { Breakfast: null, Lunch: null, Dinner: null, Snack: null },
  }));
}

export function getWalmartSearchUrl(itemName) {
  return `https://www.walmart.com/search?q=${encodeURIComponent(itemName)}`;
}

export function buildKrogerCartPayload(items) {
  return {
    items: items
      .filter((item) => !item.inPantry)
      .map((item) => ({
        upc: item.upc || 'PENDING_LOOKUP',
        quantity: item.count || 1,
        modality: 'PICKUP',
        description: item.name,
      })),
  };
}

export function getRecipeConflicts(recipe, household) {
  if (!recipe || !household) return { allergies: [], dislikes: [] };
  const text = [
    recipe.title,
    ...(recipe.allergens || []),
    ...(recipe.ingredients || []).map((i) => i.name),
  ]
    .join(' ')
    .toLowerCase();

  const allergies = new Set();
  const dislikes = new Set();

  household.forEach((m) => {
    (m.allergies || []).forEach((a) => {
      if (a && text.includes(a.toLowerCase())) allergies.add(`${a} (${m.name})`);
    });
    (m.dislikes || []).forEach((d) => {
      if (d && text.includes(d.toLowerCase())) dislikes.add(`${d} (${m.name})`);
    });
  });

  return {
    allergies: Array.from(allergies),
    dislikes: Array.from(dislikes),
  };
}

export function formatScaledQty(qty, baseServings, targetServings) {
  const num = Number(qty);
  if (Number.isNaN(num) || num <= 0) return String(qty || 1);
  const scaled = (num / Math.max(1, baseServings || 4)) * Math.max(1, targetServings || 4);
  return scaled % 1 === 0 ? String(scaled) : scaled.toFixed(1).replace(/\.0$/, '');
}

export function getRecipeScaledCost(recipe, servings) {
  const base = Number(recipe.servings || 4);
  const factor = Math.max(1, servings || base) / base;
  const raw = (recipe.ingredients || []).reduce((sum, i) => sum + Number(i.price || 0), 0);
  return raw * factor;
}

export function parsePinterestRecipe({ title, pinUrl, mealType, prepMinutes, cookMinutes, rawIngredients, instructionsText }) {
  const lines = rawIngredients
    .split('\n')
    .map((l) => l.trim().replace(/^[-*•]\s*/, ''))
    .filter(Boolean);

  const ingredients = lines.map((line) => ({
    name: line,
    qty: 1,
    unit: 'unit',
    aisle: 'Pantry',
    price: 3.49,
    storeBrandPrice: 2.69,
    snapEligible: !/(paper towel|foil|soap|napkin|detergent|baggie)/i.test(line),
  }));

  const instructions = (instructionsText || '')
    .split('\n')
    .map((l) => l.trim())
    .filter(Boolean);

  const estimatedCost = Number(ingredients.reduce((sum, i) => sum + i.price, 0).toFixed(2));

  return {
    id: `pin-${Date.now()}`,
    title: title.trim() || 'Pinterest Saved Recipe',
    mealType: mealType || 'Dinner',
    prepMinutes: Number(prepMinutes) || 15,
    cookMinutes: Number(cookMinutes) || 20,
    servings: 4,
    estimatedCost,
    budgetFriendly: estimatedCost <= 22,
    allergens: [],
    tags: ['Pinterest'],
    sourceUrl: (pinUrl || '').trim(),
    folder: 'Pinterest',
    ingredients,
    instructions,
  };
}

export function buildIngredientCatalog(recipes) {
  const map = new Map();
  recipes.forEach((r) => {
    (r.ingredients || []).forEach((ing) => {
      const key = ing.name.toLowerCase();
      if (!map.has(key)) map.set(key, { ...ing });
    });
  });
  return Array.from(map.values()).sort((a, b) => a.name.localeCompare(b.name));
}

export function computeCartSummary(cartItems, snapOnly) {
  const active = cartItems.filter((item) => !item.inPantry);
  const snapItems = active.filter((item) => item.snapEligible);
  const nonSnapItems = active.filter((item) => !item.snapEligible);

  const getPrice = (item) => (item.useStoreBrand ? item.storeBrandPrice : item.price);

  const snapTotal = snapItems.reduce((sum, i) => sum + getPrice(i) * (i.count || 1), 0);
  const nonSnapTotal = nonSnapItems.reduce((sum, i) => sum + getPrice(i) * (i.count || 1), 0);

  return {
    snapItems,
    nonSnapItems,
    snapTotal,
    nonSnapTotal,
    displayTotal: snapOnly ? snapTotal : snapTotal + nonSnapTotal,
    potentialSavings: active.reduce(
      (sum, i) => sum + (i.price - i.storeBrandPrice) * (i.count || 1),
      0
    ),
  };
}
