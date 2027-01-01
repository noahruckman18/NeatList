export const AISLE_ORDER = [
  'Produce',
  'Meat & Seafood',
  'Dairy & Eggs',
  'Bakery & Grains',
  'Pantry & Spices',
  'Frozen',
  'Other',
];

export function categorizeAisle(name = '') {
  const n = name.toLowerCase();
  if (/\b(chicken|beef|steak|sirloin|pork|turkey|salmon|shrimp|fish|bacon|sausage|ground|ham|lamb|tuna)\b/.test(n))
    return 'Meat & Seafood';
  if (/\b(milk|cream|butter|cheese|cheddar|cotija|parmesan|mozzarella|feta|yogurt|egg|eggs|fairlife|sour cream|cottage cheese)\b/.test(n))
    return 'Dairy & Eggs';
  if (/\b(frozen|ice cream|peas|edamame)\b/.test(n))
    return 'Frozen';
  if (/\b(bread|bun|buns|tortilla|wrap|pasta|rice|noodle|oat|flour|bagel|pita|quinoa|couscous)\b/.test(n))
    return 'Bakery & Grains';
  if (/\b(oil|olive|avocado oil|sauce|broth|stock|honey|vinegar|soy|salt|pepper|powder|paprika|cumin|oregano|thyme|chili|cinnamon|sugar|yeast|mayo|mustard|ketchup|can|canned|bean|beans|tomato sauce|salsa|green chile|chiles)\b/.test(n))
    return 'Pantry & Spices';
  if (/\b(apple|banana|berry|berries|lemon|lime|garlic|onion|potato|potatoes|yukon|russet|tomato|lettuce|spinach|kale|broccoli|carrot|celery|pepper|avocado|corn|cilantro|parsley|basil|ginger|cucumber|mushroom|zucchini|squash|herb)\b/.test(n))
    return 'Produce';
  return 'Other';
}

export function groupItemsByAisle(items = []) {
  const buckets = {};
  for (const aisle of AISLE_ORDER) buckets[aisle] = [];
  for (const item of items) {
    const aisle = item.aisle || categorizeAisle(item.name || item.raw || '');
    if (!buckets[aisle]) buckets[aisle] = [];
    buckets[aisle].push(item);
  }
  return AISLE_ORDER.filter((a) => buckets[a] && buckets[a].length > 0).map((aisle) => ({
    aisle,
    items: buckets[aisle],
  }));
}

export function formatRecipeShareText(recipe, scale = 1) {
  if (!recipe) return '';
  const title = recipe.title || 'NeatList Recipe';
  const servings = Math.round((recipe.servings || 4) * scale);
  const lines = [`${title} (${servings} servings)`];
  if (recipe.calories || recipe.protein) {
    lines.push(
      `Macros/serving: ${recipe.calories || 0} cal • ${recipe.protein || 0}g P • ${recipe.carbs || 0}g C • ${recipe.fat || 0}g F`
    );
  }
  if (Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
    lines.push('', 'Ingredients:');
    for (const ing of recipe.ingredients) {
      lines.push(`- ${typeof ing === 'string' ? ing : ing.raw || ing.name || ''}`);
    }
  }
  if (Array.isArray(recipe.instructions) && recipe.instructions.length > 0) {
    lines.push('', 'Instructions:');
    recipe.instructions.forEach((step, idx) => {
      lines.push(`${idx + 1}. ${step}`);
    });
  }
  return lines.join('\n');
}
