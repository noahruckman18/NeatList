# NeatList | Family Meal Planner

Mobile-first **Family Meal Planner** built by **NTB Development** (a division of **NTB Enterprises LLC**).

## Key Features
- **Community Recipe Book Tab:** Browse sitewide shared recipes with a toggle button between **My Book** and **Community**, manual opt-in/out sharing on every recipe, and one-tap **Add to My Book**.
- **Supabase Cloud Auth & Sync:** Sign Up, Log In, or continue in Local Guest Mode.
- **Dedicated Welcome Page:** Branded launch screen that loads your saved family profiles, tags, recipes, and color theme upon login.
- **50 Hardcoded Family Recipes + Pinterest Importer:** Full prep/cook times, step-by-step instructions, servings calculator, and SNAP/EBT & Budget tracking.

## Quick Start
```bash
npm install
npm run dev
```

## One-Time Supabase Setup
1. Open your **NeatList** project in Supabase → **SQL Editor → New Query**.
2. Paste and run `supabase/schema.sql`.
3. Add `https://noahruckman18.github.io/NeatList/` to **Authentication → URL Configuration** (**Site URL** and **Redirect URLs**).
