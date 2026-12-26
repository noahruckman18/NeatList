import React, { useState, useEffect, useMemo } from 'react';
import {
  Calendar,
  ShoppingCart,
  Users,
  Settings,
  BookOpen,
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
  FolderPlus,
  Folder,
  Search,
  Trash2,
  Edit3,
  Clock,
  Sparkles,
  AlertTriangle,
} from 'lucide-react';
import {
  THEME_PRESETS,
  INITIAL_HOUSEHOLD,
  RECIPE_POOL,
  DEFAULT_FOLDERS,
  DAYS_OF_WEEK,
  MEAL_SLOTS,
} from './data/seedData';
import {
  loadState,
  saveState,
  computeCartSummary,
  getWalmartSearchUrl,
  buildKrogerCartPayload,
  parsePinterestRecipe,
  getRecipeConflicts,
} from './services/groceryAdapter';

function pickRandom(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function buildWeekPlan(recipes) {
  const byType = {
    Breakfast: recipes.filter((r) => r.mealType === 'Breakfast'),
    Lunch: recipes.filter((r) => r.mealType === 'Lunch'),
    Dinner: recipes.filter((r) => r.mealType === 'Dinner'),
    Snack: recipes.filter((r) => r.mealType === 'Snack'),
  };
  return DAYS_OF_WEEK.map((day, idx) => ({
    day,
    locked: false,
    meals: {
      Breakfast: byType.Breakfast[idx % byType.Breakfast.length] || null,
      Lunch: byType.Lunch[idx % byType.Lunch.length] || null,
      Dinner: byType.Dinner[idx % byType.Dinner.length] || null,
      Snack: byType.Snack[idx % byType.Snack.length] || null,
    },
  }));
}

export default function App() {
  const [state, setState] = useState(() =>
    loadState({
      themeId: 'ntb-dev',
      weeklyBudget: 150,
      snapOnly: true,
      store: 'Pay Less / Kroger',
      activeSlots: ['Breakfast', 'Lunch', 'Dinner', 'Snack'],
      household: INITIAL_HOUSEHOLD,
      recipes: RECIPE_POOL,
      folders: DEFAULT_FOLDERS,
      plan: buildWeekPlan(RECIPE_POOL),
      checkedItems: {},
      storeBrandMap: {},
      pantryMap: {},
    })
  );

  const [tab, setTab] = useState('plan'); // 'plan' | 'book' | 'cart' | 'family' | 'settings'
  const [toast, setToast] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All Recipes');
  const [newFolderName, setNewFolderName] = useState('');

  // Recipe Detail / Ingredient Editor Modal
  const [editingSlot, setEditingSlot] = useState(null); // { dayIdx, slot, recipe }
  const [newIngName, setNewIngName] = useState('');
  const [newIngQty, setNewIngQty] = useState('1');
  const [newIngPrice, setNewIngPrice] = useState('3.49');

  // Pinterest Import Modal
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinForm, setPinForm] = useState({
    title: '',
    pinUrl: '',
    targetDayIdx: 0,
    mealType: 'Dinner',
    prepMinutes: 25,
    rawIngredients: '',
  });

  // Family Member Modal
  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberForm, setMemberForm] = useState({
    id: null,
    name: '',
    role: 'Kid',
    allergies: '',
    dislikes: '',
    favorites: '',
    spiceTolerance: 'None',
  });

  const theme = THEME_PRESETS.find((t) => t.id === state.themeId) || THEME_PRESETS[0];
  const isLight = theme.light;
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';
  const borderClass = isLight ? 'border-slate-200' : 'border-white/10';

  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const toggleSlot = (slot) => {
    setState((prev) => {
      const exists = prev.activeSlots.includes(slot);
      if (exists && prev.activeSlots.length === 1) {
        showToast('Keep at least one meal slot selected.');
        return prev;
      }
      return {
        ...prev,
        activeSlots: exists
          ? prev.activeSlots.filter((s) => s !== slot)
          : [...prev.activeSlots, slot],
      };
    });
  };

  // Consolidate grocery list from ONLY active selected meal slots
  const cartItems = useMemo(() => {
    const map = {};
    state.plan.forEach((dayObj) => {
      state.activeSlots.forEach((slot) => {
        const meal = dayObj.meals[slot];
        if (!meal) return;
        (meal.ingredients || []).forEach((ing) => {
          const key = ing.name.toLowerCase();
          if (!map[key]) {
            map[key] = {
              ...ing,
              count: 1,
              checked: Boolean(state.checkedItems[ing.name]),
              useStoreBrand: Boolean(state.storeBrandMap[ing.name]),
              inPantry: Boolean(state.pantryMap[ing.name]),
            };
          } else {
            map[key].count += 1;
          }
        });
      });
    });
    return Object.values(map);
  }, [state.plan, state.activeSlots, state.checkedItems, state.storeBrandMap, state.pantryMap]);

  const summary = useMemo(
    () => computeCartSummary(cartItems, state.snapOnly),
    [cartItems, state.snapOnly]
  );

  const budgetPct = Math.min(
    100,
    Math.round((summary.displayTotal / Math.max(1, state.weeklyBudget)) * 100)
  );
  const isOverBudget = summary.displayTotal > state.weeklyBudget;

  const rerollUnlocked = () => {
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d) => {
        if (d.locked) return d;
        const nextMeals = { ...d.meals };
        prev.activeSlots.forEach((slot) => {
          const pool = prev.recipes.filter((r) => r.mealType === slot);
          if (pool.length) nextMeals[slot] = pickRandom(pool);
        });
        return { ...d, meals: nextMeals };
      }),
    }));
    showToast('Re-rolled all unlocked days!');
  };

  const toggleLock = (dayIdx) => {
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d, i) => (i === dayIdx ? { ...d, locked: !d.locked } : d)),
    }));
  };

  const saveEditedRecipe = (permanent) => {
    if (!editingSlot) return;
    const { dayIdx, slot, recipe } = editingSlot;
    const updatedRecipe = {
      ...recipe,
      estimatedCost: Number(
        (recipe.ingredients || []).reduce((sum, i) => sum + Number(i.price || 0), 0).toFixed(2)
      ),
    };

    setState((prev) => ({
      ...prev,
      recipes: permanent
        ? prev.recipes.map((r) => (r.id === updatedRecipe.id ? updatedRecipe : r))
        : prev.recipes,
      plan: prev.plan.map((d, i) =>
        i === dayIdx
          ? { ...d, meals: { ...d.meals, [slot]: updatedRecipe } }
          : permanent && d.meals[slot]?.id === updatedRecipe.id
          ? { ...d, meals: { ...d.meals, [slot]: updatedRecipe } }
          : d
      ),
    }));
    setEditingSlot(null);
    showToast(permanent ? 'Updated saved recipe permanently!' : 'Updated for this week only!');
  };

  const addIngredientToEditing = () => {
    if (!newIngName.trim()) return;
    const price = Number(newIngPrice) || 2.99;
    setEditingSlot((prev) => ({
      ...prev,
      recipe: {
        ...prev.recipe,
        ingredients: [
          ...(prev.recipe.ingredients || []),
          {
            name: newIngName.trim(),
            qty: newIngQty.trim() || '1',
            aisle: 'Pantry',
            price,
            storeBrandPrice: Number((price * 0.8).toFixed(2)),
            snapEligible: true,
          },
        ],
      },
    }));
    setNewIngName('');
    setNewIngQty('1');
  };

  const removeIngredientFromEditing = (idx) => {
    setEditingSlot((prev) => ({
      ...prev,
      recipe: {
        ...prev.recipe,
        ingredients: prev.recipe.ingredients.filter((_, i) => i !== idx),
      },
    }));
  };

  const handleImportPinterest = (e) => {
    e.preventDefault();
    if (!pinForm.rawIngredients.trim()) {
      showToast('Paste at least one ingredient line.');
      return;
    }
    const newRecipe = parsePinterestRecipe(pinForm);
    setState((prev) => ({
      ...prev,
      recipes: [newRecipe, ...prev.recipes],
      plan: prev.plan.map((d, i) =>
        i === Number(pinForm.targetDayIdx)
          ? { ...d, locked: true, meals: { ...d.meals, [pinForm.mealType]: newRecipe } }
          : d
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
    showToast(`Saved "${newRecipe.title}" to Pinterest folder & plan!`);
  };

  const addFolder = () => {
    const clean = newFolderName.trim();
    if (!clean || state.folders.includes(clean)) return;
    setState((p) => ({ ...p, folders: [...p.folders, clean] }));
    setNewFolderName('');
    showToast(`Created folder "${clean}"`);
  };

  const assignRecipeFolder = (recipeId, folder) => {
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.map((r) => (r.id === recipeId ? { ...r, folder } : r)),
    }));
    showToast(`Moved to ${folder}`);
  };

  const saveMember = (e) => {
    e.preventDefault();
    const entry = {
      id: memberForm.id || `m-${Date.now()}`,
      name: memberForm.name.trim() || 'Family Member',
      role: memberForm.role,
      allergies: memberForm.allergies.split(',').map((s) => s.trim()).filter(Boolean),
      dislikes: memberForm.dislikes.split(',').map((s) => s.trim()).filter(Boolean),
      favorites: memberForm.favorites.split(',').map((s) => s.trim()).filter(Boolean),
      spiceTolerance: memberForm.spiceTolerance,
    };
    setState((prev) => ({
      ...prev,
      household: memberForm.id
        ? prev.household.map((m) => (m.id === memberForm.id ? entry : m))
        : [...prev.household, entry],
    }));
    setMemberModalOpen(false);
    showToast(`Saved ${entry.name}`);
  };

  const filteredRecipes = useMemo(() => {
    return state.recipes.filter((r) => {
      const matchFolder =
        selectedFolder === 'All Recipes' ||
        r.folder === selectedFolder ||
        (selectedFolder === 'Budget Meals' && r.budgetFriendly) ||
        (selectedFolder === 'Quick Weeknights' && r.prepMinutes <= 20);
      const q = bookSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.mealType.toLowerCase().includes(q) ||
        (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      return matchFolder && matchSearch;
    });
  }, [state.recipes, selectedFolder, bookSearch]);

  const applyStoreBrandSavings = () => {
    const nextMap = {};
    cartItems.forEach((i) => {
      nextMap[i.name] = true;
    });
    setState((p) => ({ ...p, storeBrandMap: nextMap }));
    showToast('Swapped all items to store-brand pricing!');
  };

  const pushToKrogerCart = () => {
    const payload = buildKrogerCartPayload(cartItems);
    console.log('Kroger / Pay Less API payload:', payload);
    showToast(`Prepared ${payload.items.length} items for ${state.store}!`);
  };

  return (
    <div
      className="min-h-screen pb-24 transition-colors"
      style={{
        backgroundColor: theme.bg,
        color: isLight ? '#0F172A' : '#F8FAFC',
      }}
    >
      {/* Top Glass Header */}
      <header
        className={`sticky top-0 z-20 px-4 pt-3.5 pb-3 border-b backdrop-blur-xl ${borderClass}`}
        style={{ backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(15,27,45,0.88)' }}
      >
        <div className="max-w-lg mx-auto space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div
                className="w-8 h-8 rounded-xl flex items-center justify-center font-black text-sm shadow-lg"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                N
              </div>
              <div>
                <h1 className="text-base font-extrabold tracking-tight leading-none">
                  NeatList
                </h1>
                <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                  {state.household.length} people • {state.recipes.length} recipes
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPinModalOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-rose-600 text-white shadow-sm hover:bg-rose-500 transition"
              >
                <Plus className="w-3.5 h-3.5" /> Pinterest
              </button>
              <button
                onClick={() => setState((p) => ({ ...p, snapOnly: !p.snapOnly }))}
                className="text-[11px] font-bold px-2.5 py-1.5 rounded-full border transition"
                style={{
                  backgroundColor: state.snapOnly ? theme.accent : 'transparent',
                  color: state.snapOnly ? theme.accentText : theme.accent,
                  borderColor: theme.accent,
                }}
              >
                {state.snapOnly ? 'SNAP ON' : 'SNAP OFF'}
              </button>
            </div>
          </div>

          {/* Live Budget Meter */}
          <div className="space-y-1">
            <div className="flex justify-between text-[11px] font-semibold">
              <span>
                Est. {state.snapOnly ? 'SNAP Total' : 'Total'}:{' '}
                <strong style={{ color: isOverBudget ? '#FB7185' : theme.accent }}>
                  ${summary.displayTotal.toFixed(2)}
                </strong>
              </span>
              <span className={isOverBudget ? 'text-rose-400' : mutedText}>
                Budget: ${state.weeklyBudget} ({budgetPct}%)
              </span>
            </div>
            <div className="h-2 rounded-full bg-black/25 overflow-hidden">
              <div
                className="h-full rounded-full transition-all duration-300"
                style={{
                  width: `${budgetPct}%`,
                  background: isOverBudget
                    ? 'linear-gradient(90deg,#f43f5e,#fb7185)'
                    : `linear-gradient(90deg,${theme.accent},#38bdf8)`,
                }}
              />
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto space-y-4">
        {/* Disclaimer */}
        <div className="rounded-2xl p-3 border border-amber-500/30 bg-amber-500/10 flex items-start gap-2.5 text-[11px]">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span className="leading-relaxed">
            Always verify ingredient labels for allergies and final SNAP/EBT tags in your grocery
            store app before pickup.
          </span>
        </div>

        {/* PLAN TAB */}
        {tab === 'plan' && (
          <div className="space-y-4">
            {/* Select Meal Slots */}
            <div
              className={`rounded-2xl p-3 border ${borderClass} space-y-2`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  Include in List &amp; Cards
                </span>
                <button
                  onClick={rerollUnlocked}
                  className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  <RefreshCw className="w-3 h-3" /> Re-Roll
                </button>
              </div>
              <div className="flex flex-wrap gap-1.5">
                {MEAL_SLOTS.map((slot) => {
                  const active = state.activeSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      onClick={() => toggleSlot(slot)}
                      className={`text-[11px] font-bold px-3 py-1.5 rounded-full border transition ${
                        active ? '' : 'opacity-50'
                      }`}
                      style={{
                        backgroundColor: active ? `${theme.accent}22` : 'transparent',
                        borderColor: active ? theme.accent : 'rgba(148,163,184,0.3)',
                        color: active ? theme.accent : undefined,
                      }}
                    >
                      {active ? '✓ ' : ''}
                      {slot}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Mon–Sun Breakdown Cards */}
            <div className="space-y-3">
              {state.plan.map((dayObj, dayIdx) => (
                <div
                  key={dayObj.day}
                  className={`rounded-2xl p-3.5 border ${borderClass} shadow-sm space-y-2.5`}
                  style={{ backgroundColor: theme.card }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold uppercase tracking-wider" style={{ color: theme.accent }}>
                      {dayObj.day}
                    </span>
                    <button
                      onClick={() => toggleLock(dayIdx)}
                      className="p-1.5 rounded-lg hover:bg-white/10 transition"
                      title={dayObj.locked ? 'Unlock day' : 'Lock day'}
                    >
                      {dayObj.locked ? (
                        <Lock className="w-4 h-4" style={{ color: theme.accent }} />
                      ) : (
                        <Unlock className={`w-4 h-4 ${mutedText}`} />
                      )}
                    </button>
                  </div>

                  <div className="space-y-2">
                    {state.activeSlots.map((slot) => {
                      const meal = dayObj.meals[slot];
                      if (!meal) return null;
                      const conflicts = getRecipeConflicts(meal, state.household);
                      return (
                        <button
                          key={slot}
                          onClick={() =>
                            setEditingSlot({
                              dayIdx,
                              slot,
                              recipe: JSON.parse(JSON.stringify(meal)),
                            })
                          }
                          className={`w-full text-left p-2.5 rounded-xl border ${borderClass} hover:opacity-95 transition flex items-start justify-between gap-2`}
                          style={{
                            backgroundColor: isLight
                              ? 'rgba(241,245,249,0.8)'
                              : 'rgba(8,16,28,0.45)',
                          }}
                        >
                          <div className="space-y-0.5 flex-1">
                            <div className="flex items-center gap-1.5">
                              <span className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                                {slot}
                              </span>
                              {meal.sourceUrl && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-500/20 text-rose-300 font-bold">
                                  PIN
                                </span>
                              )}
                              {conflicts.allergies.length > 0 && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold inline-flex items-center gap-0.5">
                                  <AlertTriangle className="w-2.5 h-2.5" /> Allergy
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold leading-snug">{meal.title}</p>
                            <p className={`text-[10px] flex items-center gap-2 ${mutedText}`}>
                              <span className="inline-flex items-center gap-0.5">
                                <Clock className="w-2.5 h-2.5" /> {meal.prepMinutes}m
                              </span>
                              <span>{(meal.ingredients || []).length} ingredients</span>
                              <span>Est. ${Number(meal.estimatedCost || 0).toFixed(2)}</span>
                            </p>
                          </div>
                          <Edit3 className={`w-3.5 h-3.5 shrink-0 mt-1 ${mutedText}`} />
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* RECIPE BOOK TAB */}
        {tab === 'book' && (
          <div className="space-y-3">
            <div className="relative">
              <Search className={`w-4 h-4 absolute left-3 top-2.5 ${mutedText}`} />
              <input
                type="text"
                value={bookSearch}
                onChange={(e) => setBookSearch(e.target.value)}
                placeholder="Search 50+ recipes or ingredients..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border ${borderClass} text-xs bg-black/20`}
              />
            </div>

            {/* Folders / Lists */}
            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['All Recipes', ...state.folders].map((folder) => {
                const active = selectedFolder === folder;
                return (
                  <button
                    key={folder}
                    onClick={() => setSelectedFolder(folder)}
                    className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-full border transition"
                    style={{
                      backgroundColor: active ? theme.accent : 'transparent',
                      color: active ? theme.accentText : undefined,
                      borderColor: active ? theme.accent : 'rgba(148,163,184,0.3)',
                    }}
                  >
                    <Folder className="w-3 h-3" /> {folder}
                  </button>
                );
              })}
            </div>

            {/* Create New Folder */}
            <div className="flex gap-2">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="New folder name (e.g., Kid Favorites)"
                className={`flex-1 px-3 py-2 rounded-xl border ${borderClass} text-xs bg-black/20`}
              />
              <button
                onClick={addFolder}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <FolderPlus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredRecipes.map((r) => (
                <div
                  key={r.id}
                  className={`rounded-2xl p-3 border ${borderClass} space-y-2`}
                  style={{ backgroundColor: theme.card }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="text-xs font-bold">{r.title}</p>
                      <p className={`text-[10px] ${mutedText}`}>
                        {r.mealType} • {r.prepMinutes}m • {(r.ingredients || []).length} items • Est. ${Number(r.estimatedCost).toFixed(2)}
                      </p>
                    </div>
                    <select
                      value={r.folder || 'All Recipes'}
                      onChange={(e) => assignRecipeFolder(r.id, e.target.value)}
                      className={`text-[10px] px-2 py-1 rounded-lg border ${borderClass} bg-black/25`}
                    >
                      <option value="All Recipes">All Recipes</option>
                      {state.folders.map((f) => (
                        <option key={f} value={f}>
                          {f}
                        </option>
                      ))}
                    </select>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* CART TAB */}
        {tab === 'cart' && (
          <div className="space-y-3">
            <div
              className={`rounded-2xl p-3.5 border ${borderClass} space-y-2.5`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex justify-between text-xs font-bold">
                <span>SNAP-Eligible Subtotal</span>
                <span style={{ color: theme.accent }}>${summary.snapTotal.toFixed(2)}</span>
              </div>
              <div className={`flex justify-between text-xs ${mutedText}`}>
                <span>Non-SNAP Items</span>
                <span>${summary.nonSnapTotal.toFixed(2)}</span>
              </div>
              {summary.potentialSavings > 0.5 && (
                <button
                  onClick={applyStoreBrandSavings}
                  className="w-full py-2 rounded-xl text-xs font-bold border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                >
                  Save ~${summary.potentialSavings.toFixed(2)} — Swap All to Store Brand
                </button>
              )}
              <button
                onClick={pushToKrogerCart}
                className="w-full py-2.5 rounded-xl text-xs font-extrabold shadow-md"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Push {cartItems.length} Items to {state.store}
              </button>
            </div>

            {cartItems
              .filter((i) => (state.snapOnly ? i.snapEligible : true))
              .map((item) => {
                const price = item.useStoreBrand ? item.storeBrandPrice : item.price;
                return (
                  <div
                    key={item.name}
                    className={`rounded-2xl p-3 border ${borderClass} flex items-center justify-between gap-2`}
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
                      className="flex items-start gap-2.5 text-left flex-1"
                    >
                      {item.checked ? (
                        <CheckSquare className="w-4 h-4 shrink-0 mt-0.5 text-emerald-400" />
                      ) : (
                        <Square className={`w-4 h-4 shrink-0 mt-0.5 ${mutedText}`} />
                      )}
                      <div>
                        <p className={`text-xs font-semibold ${item.checked ? 'line-through opacity-50' : ''}`}>
                          {item.name} {item.count > 1 ? `×${item.count}` : ''}
                        </p>
                        <p className={`text-[10px] ${mutedText}`}>
                          {item.aisle} • ${price.toFixed(2)} •{' '}
                          {item.snapEligible ? 'SNAP ✓' : 'Non-SNAP'}
                        </p>
                      </div>
                    </button>
                    <a
                      href={getWalmartSearchUrl(item.name)}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-white/10 hover:bg-white/20"
                      title="Open in Walmart"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                    </a>
                  </div>
                );
              })}
          </div>
        )}

        {/* FAMILY TAB */}
        {tab === 'family' && (
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-sm">Household ({state.household.length})</h2>
              <button
                onClick={() => {
                  setMemberForm({
                    id: null,
                    name: '',
                    role: 'Kid',
                    allergies: '',
                    dislikes: '',
                    favorites: '',
                    spiceTolerance: 'None',
                  });
                  setMemberModalOpen(true);
                }}
                className="inline-flex items-center gap-1 text-xs font-bold px-3 py-1.5 rounded-xl"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <Plus className="w-3.5 h-3.5" /> Add Member
              </button>
            </div>
            {state.household.map((m) => (
              <div
                key={m.id}
                className={`rounded-2xl p-3.5 border ${borderClass} space-y-1.5`}
                style={{ backgroundColor: theme.card }}
              >
                <div className="flex justify-between items-center">
                  <div>
                    <span className="font-bold text-sm">{m.name}</span>
                    <span className={`ml-2 text-[10px] px-2 py-0.5 rounded-full bg-white/10 ${mutedText}`}>
                      {m.role} • Spice: {m.spiceTolerance}
                    </span>
                  </div>
                  <div className="flex gap-1">
                    <button
                      onClick={() => {
                        setMemberForm({
                          id: m.id,
                          name: m.name,
                          role: m.role,
                          allergies: (m.allergies || []).join(', '),
                          dislikes: (m.dislikes || []).join(', '),
                          favorites: (m.favorites || []).join(', '),
                          spiceTolerance: m.spiceTolerance,
                        });
                        setMemberModalOpen(true);
                      }}
                      className="p-1.5 rounded-lg hover:bg-white/10"
                    >
                      <Edit3 className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() =>
                        setState((p) => ({
                          ...p,
                          household: p.household.filter((x) => x.id !== m.id),
                        }))
                      }
                      className="p-1.5 rounded-lg hover:bg-rose-500/20 text-rose-400"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
                {m.allergies.length > 0 && (
                  <p className="text-xs text-rose-400 font-semibold">
                    Allergies: {m.allergies.join(', ')}
                  </p>
                )}
                {m.dislikes.length > 0 && (
                  <p className={`text-xs ${mutedText}`}>Dislikes: {m.dislikes.join(', ')}</p>
                )}
                {m.favorites.length > 0 && (
                  <p className="text-xs text-emerald-400">Favorites: {m.favorites.join(', ')}</p>
                )}
              </div>
            ))}
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-4 border ${borderClass} space-y-2`}
              style={{ backgroundColor: theme.card }}
            >
              <label className="text-xs font-bold flex items-center gap-1.5">
                <DollarSign className="w-4 h-4" style={{ color: theme.accent }} /> Weekly Grocery
                Budget Cap ($)
              </label>
              <input
                type="number"
                value={state.weeklyBudget}
                onChange={(e) =>
                  setState((p) => ({ ...p, weeklyBudget: Number(e.target.value) || 0 }))
                }
                className={`w-full px-3 py-2.5 rounded-xl border ${borderClass} bg-black/20 text-sm font-bold`}
              />
            </div>

            <div
              className={`rounded-2xl p-4 border ${borderClass} space-y-2.5`}
              style={{ backgroundColor: theme.card }}
            >
              <p className="text-xs font-bold">Theme Preset</p>
              <div className="grid grid-cols-2 gap-2">
                {THEME_PRESETS.map((preset) => (
                  <button
                    key={preset.id}
                    onClick={() => setState((p) => ({ ...p, themeId: preset.id }))}
                    className="p-2.5 rounded-xl border text-xs font-semibold text-left transition"
                    style={{
                      backgroundColor: preset.card,
                      borderColor: state.themeId === preset.id ? preset.accent : 'transparent',
                      color: preset.light ? '#0F172A' : '#FFFFFF',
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

      {/* Full Recipe Detail & Ingredient Editor Modal */}
      {editingSlot && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-4 border ${borderClass} space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.accent }}>
                  {DAYS_OF_WEEK[editingSlot.dayIdx]} • {editingSlot.slot}
                </p>
                <h2 className="font-extrabold text-base leading-tight">
                  {editingSlot.recipe.title}
                </h2>
              </div>
              <button
                onClick={() => setEditingSlot(null)}
                className="p-1.5 rounded-lg hover:bg-white/10"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-2">
              <p className="text-xs font-bold">Full Ingredients ({editingSlot.recipe.ingredients.length})</p>
              {editingSlot.recipe.ingredients.map((ing, idx) => (
                <div
                  key={idx}
                  className={`flex items-center gap-2 p-2 rounded-xl border ${borderClass}`}
                  style={{ backgroundColor: theme.card }}
                >
                  <input
                    value={ing.name}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingSlot((prev) => ({
                        ...prev,
                        recipe: {
                          ...prev.recipe,
                          ingredients: prev.recipe.ingredients.map((x, i) =>
                            i === idx ? { ...x, name: val } : x
                          ),
                        },
                      }));
                    }}
                    className="flex-1 bg-transparent text-xs font-medium outline-none"
                  />
                  <input
                    value={ing.qty || '1'}
                    onChange={(e) => {
                      const val = e.target.value;
                      setEditingSlot((prev) => ({
                        ...prev,
                        recipe: {
                          ...prev.recipe,
                          ingredients: prev.recipe.ingredients.map((x, i) =>
                            i === idx ? { ...x, qty: val } : x
                          ),
                        },
                      }));
                    }}
                    className="w-16 bg-black/20 rounded px-1.5 py-1 text-[11px] text-center"
                  />
                  <button
                    onClick={() => removeIngredientFromEditing(idx)}
                    className="p-1 rounded hover:bg-rose-500/20 text-rose-400"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))}
            </div>

            {/* Add Ingredient Row */}
            <div className="flex gap-1.5 pt-1">
              <input
                placeholder="Add ingredient..."
                value={newIngName}
                onChange={(e) => setNewIngName(e.target.value)}
                className={`flex-1 px-2.5 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
              />
              <input
                placeholder="Qty"
                value={newIngQty}
                onChange={(e) => setNewIngQty(e.target.value)}
                className={`w-16 px-2 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs text-center`}
              />
              <button
                onClick={addIngredientToEditing}
                className="px-3 py-2 rounded-xl text-xs font-bold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                +
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-2">
              <button
                onClick={() => saveEditedRecipe(false)}
                className={`py-2.5 rounded-xl text-xs font-bold border ${borderClass}`}
              >
                Just This Week
              </button>
              <button
                onClick={() => saveEditedRecipe(true)}
                className="py-2.5 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Save Permanently
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Pinterest Import Modal */}
      {pinModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleImportPinterest}
            className={`w-full max-w-md rounded-2xl p-4 border ${borderClass} space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm">Send Recipe from Pinterest</h2>
              <button type="button" onClick={() => setPinModalOpen(false)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder="Recipe Title"
              value={pinForm.title}
              onChange={(e) => setPinForm((p) => ({ ...p, title: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <input
              type="url"
              placeholder="Pinterest URL (optional)"
              value={pinForm.pinUrl}
              onChange={(e) => setPinForm((p) => ({ ...p, pinUrl: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={pinForm.targetDayIdx}
                onChange={(e) => setPinForm((p) => ({ ...p, targetDayIdx: e.target.value }))}
                className={`px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
              >
                {DAYS_OF_WEEK.map((d, i) => (
                  <option key={d} value={i}>
                    {d}
                  </option>
                ))}
              </select>
              <select
                value={pinForm.mealType}
                onChange={(e) => setPinForm((p) => ({ ...p, mealType: e.target.value }))}
                className={`px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
              >
                {MEAL_SLOTS.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
            </div>
            <textarea
              rows={4}
              required
              placeholder={"Paste ingredients (one per line):\n2 lb chicken breast\n1 jar alfredo sauce"}
              value={pinForm.rawIngredients}
              onChange={(e) => setPinForm((p) => ({ ...p, rawIngredients: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-extrabold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              Save to Pinterest Folder &amp; Plan
            </button>
          </form>
        </div>
      )}

      {/* Family Member Add/Edit Modal */}
      {memberModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveMember}
            className={`w-full max-w-md rounded-2xl p-4 border ${borderClass} space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm">
                {memberForm.id ? 'Edit Family Member' : 'Add Family Member'}
              </h2>
              <button type="button" onClick={() => setMemberModalOpen(false)} className="p-1">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder="Name"
              value={memberForm.name}
              onChange={(e) => setMemberForm((p) => ({ ...p, name: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <div className="grid grid-cols-2 gap-2">
              <select
                value={memberForm.role}
                onChange={(e) => setMemberForm((p) => ({ ...p, role: e.target.value }))}
                className={`px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
              >
                <option>Adult</option>
                <option>Teen</option>
                <option>Kid</option>
                <option>Toddler</option>
              </select>
              <select
                value={memberForm.spiceTolerance}
                onChange={(e) => setMemberForm((p) => ({ ...p, spiceTolerance: e.target.value }))}
                className={`px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
              >
                <option>None</option>
                <option>Mild</option>
                <option>Medium</option>
                <option>Spicy</option>
              </select>
            </div>
            <input
              placeholder="Allergies (comma separated)"
              value={memberForm.allergies}
              onChange={(e) => setMemberForm((p) => ({ ...p, allergies: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <input
              placeholder="Dislikes (comma separated)"
              value={memberForm.dislikes}
              onChange={(e) => setMemberForm((p) => ({ ...p, dislikes: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <input
              placeholder="Favorites (comma separated)"
              value={memberForm.favorites}
              onChange={(e) => setMemberForm((p) => ({ ...p, favorites: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} bg-black/20 text-xs`}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-extrabold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              Save Member
            </button>
          </form>
        </div>
      )}

      {/* Bottom Mobile Navigation */}
      <nav
        className={`fixed bottom-0 inset-x-0 border-t backdrop-blur-xl flex justify-around py-2.5 z-30 ${borderClass}`}
        style={{ backgroundColor: isLight ? 'rgba(255,255,255,0.94)' : 'rgba(15,27,45,0.94)' }}
      >
        {[
          { id: 'plan', label: 'Plan', icon: Calendar },
          { id: 'book', label: 'Recipes', icon: BookOpen },
          { id: 'cart', label: 'Cart', icon: ShoppingCart },
          { id: 'family', label: 'Family', icon: Users },
          { id: 'settings', label: 'Settings', icon: Settings },
        ].map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className="flex flex-col items-center gap-0.5 text-[10px] font-bold transition"
            style={{ color: tab === id ? theme.accent : isLight ? '#64748B' : '#94A3B8' }}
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
