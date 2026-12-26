import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  ShoppingCart,
  Users,
  Settings,
  Lock,
  Unlock,
  RefreshCw,
  ShieldAlert,
  CheckSquare,
  Square,
  ExternalLink,
  DollarSign,
  Plus,
  X,
  Link2,
} from 'lucide-react';
import {
  THEME_PRESETS,
  INITIAL_HOUSEHOLD,
  RECIPE_POOL,
  DAYS_OF_WEEK,
} from './data/seedData';
import {
  loadState,
  saveState,
  computeCartSummary,
  getWalmartSearchUrl,
  buildKrogerCartPayload,
  parsePinterestRecipe,
} from './services/groceryAdapter';

function generateInitialPlan(recipes = RECIPE_POOL) {
  const dinners = recipes.filter((r) => r.mealType === 'Dinner');
  return DAYS_OF_WEEK.map((day, idx) => ({
    day,
    locked: false,
    dinner: dinners[idx % dinners.length],
    breakfast: recipes.find((r) => r.mealType === 'Breakfast'),
    lunch: recipes.find((r) => r.mealType === 'Lunch'),
    snack: recipes.find((r) => r.mealType === 'Snack'),
  }));
}

export default function App() {
  const [state, setState] = useState(() =>
    loadState({
      themeId: 'ntb-dev',
      weeklyBudget: 120,
      snapOnly: true,
      store: 'Pay Less / Kroger',
      household: INITIAL_HOUSEHOLD,
      customRecipes: [],
      plan: generateInitialPlan(),
      checkedItems: {},
      storeBrandMap: {},
      pantryMap: {},
    })
  );

  const [tab, setTab] = useState('plan');
  const [toast, setToast] = useState('');
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinForm, setPinForm] = useState({
    title: '',
    pinUrl: '',
    targetDayIdx: 0,
    mealType: 'Dinner',
    prepMinutes: 25,
    rawIngredients: '',
  });

  const theme = THEME_PRESETS.find((t) => t.id === state.themeId) || THEME_PRESETS[0];
  const allRecipes = useMemo(
    () => [...RECIPE_POOL, ...(state.customRecipes || [])],
    [state.customRecipes]
  );

  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const cartItems = useMemo(() => {
    const map = {};
    state.plan.forEach((dayObj) => {
      ['breakfast', 'lunch', 'dinner', 'snack'].forEach((slot) => {
        const meal = dayObj[slot];
        if (!meal) return;
        meal.ingredients.forEach((ing) => {
          if (!map[ing.name]) {
            map[ing.name] = {
              ...ing,
              qty: 1,
              checked: Boolean(state.checkedItems[ing.name]),
              useStoreBrand: Boolean(state.storeBrandMap[ing.name]),
              inPantry: Boolean(state.pantryMap[ing.name]),
            };
          } else {
            map[ing.name].qty += 1;
          }
        });
      });
    });
    return Object.values(map);
  }, [state.plan, state.checkedItems, state.storeBrandMap, state.pantryMap]);

  const summary = useMemo(
    () => computeCartSummary(cartItems, state.snapOnly),
    [cartItems, state.snapOnly]
  );

  const budgetPct = Math.min(
    100,
    Math.round((summary.displayTotal / Math.max(1, state.weeklyBudget)) * 100)
  );
  const isOverBudget = summary.displayTotal > state.weeklyBudget;

  const toggleLock = (dayIndex) => {
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d, i) => (i === dayIndex ? { ...d, locked: !d.locked } : d)),
    }));
  };

  const rerollUnlocked = () => {
    const dinners = allRecipes.filter((r) => r.mealType === 'Dinner');
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d) =>
        d.locked
          ? d
          : {
              ...d,
              dinner: dinners[Math.floor(Math.random() * dinners.length)],
            }
      ),
    }));
    showToast('Re-rolled unlocked dinners!');
  };

  const handleImportPinterest = (e) => {
    e.preventDefault();
    if (!pinForm.rawIngredients.trim()) {
      showToast('Paste at least one ingredient line from the Pinterest pin.');
      return;
    }
    const newRecipe = parsePinterestRecipe(pinForm);
    setState((prev) => ({
      ...prev,
      customRecipes: [...(prev.customRecipes || []), newRecipe],
      plan: prev.plan.map((d, i) =>
        i === Number(pinForm.targetDayIdx) ? { ...d, dinner: newRecipe, locked: true } : d
      ),
    }));
    setPinForm({
      title: '',
      pinUrl: '',
      targetDayIdx: 0,
      mealType: 'Dinner',
      prepMinutes: 25,
      rawIngredients: '',
    });
    setPinModalOpen(false);
    showToast(`Sent "${newRecipe.title}" from Pinterest to NeatList!`);
  };

  const applyStoreBrandSavings = () => {
    const nextMap = {};
    cartItems.forEach((i) => {
      nextMap[i.name] = true;
    });
    setState((prev) => ({ ...prev, storeBrandMap: nextMap }));
    showToast('Swapped all items to store-brand pricing!');
  };

  const pushToKrogerCart = () => {
    const payload = buildKrogerCartPayload(cartItems);
    console.log('Kroger / Pay Less API payload ready:', payload);
    showToast(`Prepared ${payload.items.length} items for ${state.store} pickup!`);
  };

  return (
    <div
      className="min-h-screen pb-24 transition-colors"
      style={{
        backgroundColor: theme.bg,
        color: theme.id === 'clean-light' ? '#0F172A' : '#F8FAFC',
      }}
    >
      <header
        className="sticky top-0 z-20 px-4 pt-3 pb-3 border-b border-white/10"
        style={{ backgroundColor: theme.surface }}
      >
        <div className="flex items-center justify-between mb-2">
          <div>
            <h1 className="text-lg font-extrabold tracking-tight" style={{ color: theme.accent }}>
              NeatList
            </h1>
            <p className="text-[11px] opacity-75">
              Tonight: {state.plan[0]?.dinner?.title} • {state.plan[0]?.dinner?.prepMinutes} min
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              onClick={() => setPinModalOpen(true)}
              className="inline-flex items-center gap-1 text-xs font-bold px-2.5 py-1 rounded-full bg-rose-600/90 text-white"
              title="Send Recipe from Pinterest"
            >
              <Plus className="w-3.5 h-3.5" /> Pinterest
            </button>
            <button
              onClick={() => setState((p) => ({ ...p, snapOnly: !p.snapOnly }))}
              className="text-xs font-bold px-2.5 py-1 rounded-full border"
              style={{
                backgroundColor: state.snapOnly ? theme.accent : 'transparent',
                color: state.snapOnly ? theme.accentText : theme.accent,
                borderColor: theme.accent,
              }}
            >
              {state.snapOnly ? 'SNAP: ON' : 'SNAP: OFF'}
            </button>
          </div>
        </div>

        <div className="space-y-1">
          <div className="flex justify-between text-xs font-semibold">
            <span>
              Est. {state.snapOnly ? 'SNAP Total' : 'Total'}: ${summary.displayTotal.toFixed(2)}
            </span>
            <span className={isOverBudget ? 'text-rose-400' : 'opacity-80'}>
              Budget: ${state.weeklyBudget} ({budgetPct}%)
            </span>
          </div>
          <div className="h-2 rounded-full bg-black/30 overflow-hidden">
            <div
              className="h-full transition-all"
              style={{
                width: `${budgetPct}%`,
                backgroundColor: isOverBudget ? '#F43F5E' : theme.accent,
              }}
            />
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-md mx-auto space-y-4">
        <div className="rounded-xl p-2.5 border border-amber-500/30 bg-amber-500/10 flex items-start gap-2 text-[11px]">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Always double-check ingredient labels and final SNAP/EBT eligibility tags inside your
            grocery store app before pickup.
          </span>
        </div>

        {tab === 'plan' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm">7-Day Family Plan (5 People)</h2>
              <button
                onClick={rerollUnlocked}
                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-lg"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <RefreshCw className="w-3.5 h-3.5" /> Re-Roll
              </button>
            </div>

            {state.plan.map((dayObj, idx) => (
              <div
                key={dayObj.day}
                className="rounded-xl p-3 border border-white/10 space-y-1.5"
                style={{ backgroundColor: theme.card }}
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-extrabold uppercase tracking-wider opacity-75">
                    {dayObj.day}
                  </span>
                  <button
                    onClick={() => toggleLock(idx)}
                    className="p-1 rounded hover:bg-white/10"
                    title={dayObj.locked ? 'Unlock day' : 'Lock day'}
                  >
                    {dayObj.locked ? (
                      <Lock className="w-4 h-4" style={{ color: theme.accent }} />
                    ) : (
                      <Unlock className="w-4 h-4 opacity-50" />
                    )}
                  </button>
                </div>
                <p className="font-bold text-sm flex items-center justify-between gap-2">
                  <span>{dayObj.dinner.title}</span>
                  {dayObj.dinner.sourceUrl && (
                    <a
                      href={dayObj.dinner.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="text-[10px] px-2 py-0.5 rounded-full bg-rose-600/20 text-rose-300 inline-flex items-center gap-1 shrink-0"
                    >
                      <Link2 className="w-2.5 h-2.5" /> Pin
                    </a>
                  )}
                </p>
                <p className="text-[11px] opacity-75">
                  Prep: {dayObj.dinner.prepMinutes} min • Est. $
                  {dayObj.dinner.estimatedCost.toFixed(2)}
                </p>
              </div>
            ))}
          </div>
        )}

        {tab === 'cart' && (
          <div className="space-y-3">
            <div
              className="rounded-xl p-3 border border-white/10 space-y-2"
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex justify-between text-xs font-bold">
                <span>SNAP-Eligible Subtotal</span>
                <span style={{ color: theme.accent }}>${summary.snapTotal.toFixed(2)}</span>
              </div>
              <div className="flex justify-between text-xs opacity-75">
                <span>Non-SNAP Items (Household/Other)</span>
                <span>${summary.nonSnapTotal.toFixed(2)}</span>
              </div>
              {summary.potentialSavings > 0.5 && (
                <button
                  onClick={applyStoreBrandSavings}
                  className="w-full py-1.5 rounded-lg text-xs font-bold border border-emerald-500/40 bg-emerald-500/15 text-emerald-300"
                >
                  Save ~${summary.potentialSavings.toFixed(2)} — Swap All to Store Brand
                </button>
              )}
              <button
                onClick={pushToKrogerCart}
                className="w-full py-2.5 rounded-lg text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Push List to {state.store} Pickup Cart
              </button>
            </div>

            {cartItems
              .filter((i) => (state.snapOnly ? i.snapEligible : true))
              .map((item) => {
                const price = item.useStoreBrand ? item.storeBrandPrice : item.price;
                return (
                  <div
                    key={item.name}
                    className="rounded-xl p-3 border border-white/10 flex items-center justify-between gap-2"
                    style={{ backgroundColor: theme.card }}
                  >
                    <button
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          checkedItems: {
                            ...p.checkedItems,
                            [item.name]: !p.checkedItems[item.name],
                          },
                        }))
                      }
                      className="flex items-start gap-2 text-left flex-1"
                    >
                      {item.checked ? (
                        <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                      ) : (
                        <Square className="w-4 h-4 shrink-0 mt-0.5 opacity-50" />
                      )}
                      <div>
                        <p className={`text-xs font-semibold ${item.checked ? 'line-through opacity-50' : ''}`}>
                          {item.name} {item.qty > 1 ? `×${item.qty}` : ''}
                        </p>
                        <p className="text-[10px] opacity-65">
                          {item.aisle} • ${price.toFixed(2)} •{' '}
                          {item.snapEligible ? 'SNAP ✓' : 'Non-SNAP'}
                        </p>
                      </div>
                    </button>
                    <a
                      href={getWalmartSearchUrl(item.name)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20"
                      title="Open in Walmart"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
          </div>
        )}

        {tab === 'family' && (
          <div className="space-y-3">
            <h2 className="font-bold text-sm">Household Profiles ({state.household.length})</h2>
            {state.household.map((m) => (
              <div
                key={m.id}
                className="rounded-xl p-3 border border-white/10 space-y-1"
                style={{ backgroundColor: theme.card }}
              >
                <div className="flex justify-between items-center">
                  <span className="font-bold text-sm">{m.name}</span>
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-white/10">
                    {m.role} • Spice: {m.spiceTolerance}
                  </span>
                </div>
                {m.allergies.length > 0 && (
                  <p className="text-xs text-rose-400 font-semibold">
                    Allergies: {m.allergies.join(', ')}
                  </p>
                )}
                {m.dislikes.length > 0 && (
                  <p className="text-xs opacity-75">Dislikes: {m.dislikes.join(', ')}</p>
                )}
                {m.favorites.length > 0 && (
                  <p className="text-xs text-emerald-400">Favorites: {m.favorites.join(', ')}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {tab === 'settings' && (
          <div className="space-y-4">
            <div
              className="rounded-xl p-3 border border-white/10 space-y-2"
              style={{ backgroundColor: theme.card }}
            >
              <label className="text-xs font-bold flex items-center gap-1">
                <DollarSign className="w-3.5 h-3.5" /> Weekly Grocery Budget Cap ($)
              </label>
              <input
                type="number"
                value={state.weeklyBudget}
                onChange={(e) =>
                  setState((p) => ({ ...p, weeklyBudget: Math.max(20, Number(e.target.value)) }))
                }
                className="w-full px-3 py-2 rounded-lg bg-black/20 border border-white/15 text-sm"
              />
            </div>

            <div
              className="rounded-xl p-3 border border-white/10 space-y-2"
              style={{ backgroundColor: theme.card }}
            >
              <p className="text-xs font-bold">Theme Preset</p>
              <div className="grid grid-cols-2 gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setState((p) => ({ ...p, themeId: preset.id }))}
                    className="p-2 rounded-lg border text-xs font-semibold text-left"
                    style={{
                      backgroundColor: preset.card,
                      borderColor: state.themeId === preset.id ? preset.accent : 'transparent',
                      color: preset.id === 'clean-light' ? '#0F172A' : '#FFFFFF',
                    }}
                  >
                    <span
                      className="inline-block w-2.5 h-2.5 rounded-full mr-1.5"
                      style={{ backgroundColor: preset.accent }}
                    />
                    {preset.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>

      {/* Send Recipe from Pinterest Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleImportPinterest}
            className="w-full max-w-md rounded-2xl p-4 border border-white/15 space-y-3"
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm">Send Recipe from Pinterest to NeatList</h2>
              <button
                type="button"
                onClick={() => setPinModalOpen(false)}
                className="p-1 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <input
              type="text"
              required
              placeholder="Recipe Title (e.g., Creamy Garlic Chicken)"
              value={pinForm.title}
              onChange={(e) => setPinForm((p) => ({ ...p, title: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-black/25 border border-white/15 text-xs"
            />

            <input
              type="url"
              placeholder="Pinterest Pin URL (https://www.pinterest.com/pin/...)"
              value={pinForm.pinUrl}
              onChange={(e) => setPinForm((p) => ({ ...p, pinUrl: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-black/25 border border-white/15 text-xs"
            />

            <div className="grid grid-cols-2 gap-2">
              <select
                value={pinForm.targetDayIdx}
                onChange={(e) => setPinForm((p) => ({ ...p, targetDayIdx: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-black/25 border border-white/15 text-xs"
              >
                {DAYS_OF_WEEK.map((day, idx) => (
                  <option key={day} value={idx}>
                    Assign to {day}
                  </option>
                ))}
              </select>

              <input
                type="number"
                placeholder="Prep mins"
                value={pinForm.prepMinutes}
                onChange={(e) => setPinForm((p) => ({ ...p, prepMinutes: e.target.value }))}
                className="px-3 py-2 rounded-lg bg-black/25 border border-white/15 text-xs"
              />
            </div>

            <textarea
              rows={4}
              required
              placeholder={"Paste ingredients (one per line):\n2 lb chicken breast\n1 jar alfredo sauce\n1 box fettuccine"}
              value={pinForm.rawIngredients}
              onChange={(e) => setPinForm((p) => ({ ...p, rawIngredients: e.target.value }))}
              className="w-full px-3 py-2 rounded-lg bg-black/25 border border-white/15 text-xs"
            />

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-extrabold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              Add Pinterest Recipe to Plan &amp; Grocery Cart
            </button>
          </form>
        </div>
      )}

      <nav
        className="fixed bottom-0 inset-x-0 border-t border-white/10 flex justify-around py-2.5 z-30"
        style={{ backgroundColor: theme.surface }}
      >
        {[
          { id: 'plan', label: 'Plan', icon: Calendar },
          { id: 'cart', label: 'Cart', icon: ShoppingCart },
          { id: 'family', label: 'Family', icon: Users },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className="flex flex-col items-center gap-0.5 text-[11px] font-semibold"
            style={{ color: tab === id ? theme.accent : 'rgba(255,255,255,0.55)' }}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {toast && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-bold shadow-lg z-40"
          style={{ backgroundColor: theme.accent, color: theme.accentText }}
        >
          {toast}
        </div>
      )}
    </div>
  );
}
