# NeatList PWA (v4.0)

Mobile-first **Family Meal Planner, Recipe Book & Grocery Cart Sync** app built by **NTB Development** (a division of **NTB Enterprises LLC**).

## What's New in v4.0
- **Dropdown Contrast Fix:** Dark-mode `color-scheme: dark` and explicit `<option>` styling so native dropdowns match the app cleanly (and switch to light mode automatically in Clean Light theme).
- **Start Empty (0 Meals) + "Create a List" Flow:** Build your week meal-by-meal by searching ingredients to create a custom meal, clicking **Generate an Idea** (allergy-safe & no duplicate dinners!), or using **Auto-Fill Week to Budget** which asks for your weekly budget and picks meals from the Recipe Book to get as close to your target as possible without going over.
- **Budget Warning Popup:** Any manual add/swap that pushes your cart over budget triggers a clear warning popup with options to **Cancel**, **Swap All to Store Brand**, or **Continue Over Budget**.
- **Duplicate Dinner Validation:** Prevents the same dinner from being selected twice in the same week (Breakfast, Lunch, and Snacks may repeat).
- **Allergy-Safe Generation & Top-of-Recipe Flag:** **Generate an Idea** and **Auto-Fill** automatically skip recipes triggering any family member's allergy. Every recipe detail view also pins a red **Allergy Warning Banner** at the top if any member's allergy matches.
- **Full Clickable Recipe View + Servings Calculator:** Every recipe includes **Prep Time**, **Cook Time**, **Step-by-Step Instructions**, **Ingredients**, and a **Servings Calculator** (defaults to **4**) that scales every ingredient quantity and estimated price per person in real time.
- **Optional Save for Custom Recipes:** When creating a custom meal by searching ingredients, NeatList asks if you want to save it to your Recipe Book (requiring a name, with optional cooking instructions).
- **Labeled Family Member Modal:** Clear field labels (`Name`, `Role`, `Spice Tolerance`, `Allergies`, `Dislikes`, `Favorites`).
- **Live Cart Sync on Reroll / Remove:** Re-rolling or removing a meal immediately removes its orphaned ingredients from the grocery cart.

## Quick Start
```bash
npm install
npm run dev
```
