function cleanSearchTerm(raw: string): string {
  return (raw || '')
    .toLowerCase()
    .replace(/\([^)]*\)/g, ' ') // remove "(for the dry mix)", "(100 g)", etc.
    .replace(/[½¼¾⅓⅔⅛⅜⅝⅞]/g, ' ') // remove unicode fractions
    .replace(/\b\d+(\.\d+)?(\/\d+)?\b/g, ' ') // remove numbers and 1/2 style fractions
    .replace(
      /\b(g|gram|grams|kg|oz|ounce|ounces|lb|lbs|pound|pounds|tsp|teaspoon|teaspoons|tbsp|tablespoon|tablespoons|cup|cups|ml|l|pinch|dash|bar|bars|can|cans|clove|cloves|slice|slices|package|pkg|box|bag|bunch|sprig|sprigs|for|the|to|of|and|with|on|top)\b/g,
      ' '
    )
    .replace(/[^a-z\s]/g, ' ') // remove punctuation
    .replace(/\s+/g, ' ')
    .trim();
}

// Inside your loop:
for (const item of items) {
  const originalName = item.name || item.term || '';
  const cleaned = cleanSearchTerm(originalName);
  if (!cleaned) {
    skipped.push(originalName);
    continue;
  }

  let upc: string | undefined;

  // Try full cleaned term first (e.g., "pure vanilla extract")
  const words = cleaned.split(' ');
  const attempts = [cleaned];

  // Fallback: try the last 2 words if the first search fails (e.g., "vanilla extract", "dark chocolate")
  if (words.length > 2) {
    attempts.push(words.slice(-2).join(' '));
  }
  // Final fallback: last 1 word if still no match (skip super generic words if needed)
  if (words.length > 1) {
    attempts.push(words[words.length - 1]);
  }

  for (const term of attempts) {
    const prodRes = await fetch(
      `https://api.kroger.com/v1/products?filter.term=${encodeURIComponent(term)}&filter.locationId=${storeId}&filter.limit=1`,
      { headers: { Authorization: `Bearer ${accessToken}` } }
    );
    if (!prodRes.ok) continue;

    const prodData = await prodRes.json();
    upc = prodData?.data?.[0]?.upc;
    if (upc) break;
  }

  if (upc) {
    cartItems.push({
      upc,
      quantity: Math.max(1, Math.round(Number(item.quantity) || 1)),
      modality: 'PICKUP',
    });
  } else {
    skipped.push(originalName);
  }
}
