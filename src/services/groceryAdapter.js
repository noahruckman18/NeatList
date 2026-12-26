const STORAGE_KEY = 'neatlist_pwa_state_v3';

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

export function parsePinterestRecipe({ title, pinUrl, mealType, prepMinutes, rawIngredients }) {
  const lines = rawIngredients
    .split('\n')
    .map((l) => l.trim().replace(/^[-*•]\s*/, ''))
    .filter(Boolean);

  const ingredients = lines.map((line) => ({
    name: line,
    qty: '1',
    aisle: 'Pantry',
    price: 3.49,
    storeBrandPrice: 2.69,
    snapEligible: !/(paper towel|foil|soap|napkin|detergent|baggie)/i.test(line),
  }));

  const estimatedCost = Number(ingredients.reduce((sum, i) => sum + i.price, 0).toFixed(2));

  return {
    id: `pin-${Date.now()}`,
    title: title.trim() || 'Pinterest Saved Recipe',
    mealType: mealType || 'Dinner',
    prepMinutes: Number(prepMinutes) || 25,
    estimatedCost,
    budgetFriendly: estimatedCost <= 22,
    allergens: [],
    tags: ['Pinterest'],
    sourceUrl: (pinUrl || '').trim(),
    folder: 'Pinterest',
    ingredients,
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
