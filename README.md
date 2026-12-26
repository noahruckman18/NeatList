# NeatList PWA (v6.0)

Mobile-first **Family Meal Planner, Recipe Book & Grocery Cart Sync** app built by **NTB Development** (a division of **NTB Enterprises LLC**).

## What's New in v6.0
- **Dedicated Welcome Page on Launch:** Starts on a branded NTB Development Welcome screen where users can **Log In**, **Create an Account**, or **Continue in Local Guest Mode** before entering the workspace. Logging in loads their saved family member names, tags, recipes, budget, and custom color theme from Supabase.

## Previous Features (v5.0)
- **Supabase Cloud Auth (Sign Up / Log In / Log Out):** Wired directly to your Supabase project (`https://qsudzimahgzeamahewkw.supabase.co`) with Row-Level Security so each user's settings, family profiles, custom recipes, folders, and weekly plan sync across devices.
- **Oval Pill Tag Inputs on Family Members:** Inside **Add / Edit Family Member**, type a tag and press **Enter** (or tap `+`) for **Allergies**, **Dislikes**, and **Favorites** — displayed everywhere as sleek oval pill tags.
- **Collapsible Day Menus + Expand / Collapse All:** Click any day header (Monday–Sunday) to expand or collapse it, with **Expand All** and **Collapse All** controls right at the top of the `Plan` tab.
- **Per-Day Meal Slot Controls:** Add or remove `Breakfast`, `Lunch`, `Dinner`, or `Snack` **for any individual day** without changing the rest of the week.
- **Guest / Local Fallback:** Users can also continue in local-only mode on a device without signing in.

## One-Time Supabase Database Setup
1. Open your **NeatList** project in Supabase.
2. Go to **SQL Editor** → **New Query**.
3. Paste the contents of `supabase/schema.sql` and click **Run**.
4. In **Authentication → URL Configuration**, add `https://noahruckman18.github.io/NeatList/` to **Site URL** and **Redirect URLs**.

## Quick Start
```bash
npm install
npm run dev
```
