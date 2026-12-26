const STORAGE_KEY = 'neatlist_pwa_state_v1';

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

/**
 * Prepares the free Kroger / Pay Less Cart API payload (POST /v1/cart/add).
 * Connect your free developer.kroger.com OAuth token in your Supabase Edge Function or backend proxy.
 */
export function buildKrogerCartPayload(items) {
  return {
    items: items
      .filter((item) => !item.inPantry)
      .map((item) => ({
        upc: item.upc || 'PENDING_LOOKUP',
        quantity: item.qty || 1,
        modality: 'PICKUP',
        description: item.name,
      })),
  };
}

/**
 * Parses a Pinterest recipe URL / pasted ingredient lines into a NeatList recipe object.
 */
export function parsePinterestRecipe({ title, pinUrl, mealType, prepMinutes, rawIngredients }) {
  const lines = rawIngredients
    .split('\n')
    .map((l) => l.trim().replace(/^[-*•]\s*/, ''))
    .filter(Boolean);

  const ingredients = lines.map((line) => ({
    name: line,
    aisle: 'Pantry',
    price: 3.5,
    storeBrandPrice: 2.75,
    snapEligible: !/(paper towel|foil|soap|napkin|detergent|baggie)/i.test(line),
  }));

  const estimatedCost = ingredients.reduce((sum, i) => sum + i.price, 0);

  return {
    id: `pin-${Date.now()}`,
    title: title.trim() || 'Pinterest Saved Recipe',
    mealType: mealType || 'Dinner',
    prepMinutes: Number(prepMinutes) || 25,
    estimatedCost,
    budgetFriendly: estimatedCost <= 25,
    allergens: [],
    tags: ['Pinterest'],
    sourceUrl: pinUrl.trim(),
    ingredients,
  };
}

export function computeCartSummary(cartItems, snapOnly) {
  const active = cartItems.filter((item) => !item.inPantry);
  const snapItems = active.filter((item) => item.snapEligible);
  const nonSnapItems = active.filter((item) => !item.snapEligible);

  const getPrice = (item) => (item.useStoreBrand ? item.storeBrandPrice : item.price);

  const snapTotal = snapItems.reduce((sum, i) => sum + getPrice(i) * (i.qty || 1), 0);
  const nonSnapTotal = nonSnapItems.reduce((sum, i) => sum + getPrice(i) * (i.qty || 1), 0);

  return {
    snapItems,
    nonSnapItems,
    snapTotal,
    nonSnapTotal,
    displayTotal: snapOnly ? snapTotal : snapTotal + nonSnapTotal,
    potentialSavings: active.reduce(
      (sum, i) => sum + (i.price - i.storeBrandPrice) * (i.qty || 1),
      0
    ),
  };
}
