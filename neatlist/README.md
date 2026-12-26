# NeatList PWA (v1.0)

Mobile-first **Family Meal Planner & Grocery Cart Sync** app built by **NTB Development** (a division of **NTB Enterprises LLC**).

## Key Features
- **5-Person Household Profiles:** Track allergies (hard exclude), dislikes (soft exclude), favorites, and spice tolerance.
- **7-Day Meal Generator:** Covers Breakfast, Lunch, Dinner, and Snacks with **Lock / Re-Roll** support.
- **Budget Cap Meter:** Live weekly grocery budget progress bar with one-tap **Store-Brand Swap** savings.
- **SNAP / EBT Eligible Toggle:** Filters eligible items and shows a split checkout summary (**SNAP-Eligible** vs. **Non-SNAP**).
- **Send Recipes from Pinterest to NeatList:** Paste any Pinterest pin URL or recipe text inside the **Import from Pinterest** modal to parse ingredients, auto-estimate pricing & SNAP eligibility, and add the meal directly to your 7-day plan and grocery cart.
- **Offline Grocery Checklist:** Works offline via `localStorage` with **Pay Less / Kroger Cart API** payload builder and **Walmart** deep-link search.
- **Customizable Theme Engine:** Defaults to **NTB Development** Navy (`#0B1626`) & Cyan (`#00B4D8`).

## Quick Start
```bash
npm install
npm run dev
```

## Live Pay Less / Kroger Cart API Setup
1. Register a free developer account at https://developer.kroger.com
2. Obtain your OAuth Client ID and Secret.
3. Connect your OAuth token inside `src/services/groceryAdapter.js` -> `buildKrogerCartPayload()`.
