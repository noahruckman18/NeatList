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
  FolderPlus,
  Folder,
  Search,
  Trash2,
  Edit3,
  Clock,
  Sparkles,
  AlertTriangle,
  Wand2,
  Minus,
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
  createEmptyPlan,
  computeCartSummary,
  getWalmartSearchUrl,
  buildKrogerCartPayload,
  parsePinterestRecipe,
  getRecipeConflicts,
  formatScaledQty,
  getRecipeScaledCost,
  buildIngredientCatalog,
} from './services/groceryAdapter';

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
      plan: createEmptyPlan(DAYS_OF_WEEK),
      checkedItems: {},
      storeBrandMap: {},
      pantryMap: {},
    })
  );

  const [tab, setTab] = useState('plan');
  const [toast, setToast] = useState('');
  const [bookSearch, setBookSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All Recipes');
  const [newFolderName, setNewFolderName] = useState('');

  // Auto-Fill Budget Prompt Modal
  const [autoFillModalOpen, setAutoFillModalOpen] = useState(false);
  const [autoFillBudgetInput, setAutoFillBudgetInput] = useState(state.weeklyBudget || 150);

  // Over-Budget Warning Modal
  const [budgetWarning, setBudgetWarning] = useState(null);

  // Create a List / Add Meal Modal
  const [createMealSlot, setCreateMealSlot] = useState(null); // { dayIdx, slot }
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [customIngs, setCustomIngs] = useState([]);
  const [customInstructions, setCustomInstructions] = useState('');
  const [saveCustomPrompt, setSaveCustomPrompt] = useState(false);
  const [customRecipeName, setCustomRecipeName] = useState('');

  // Full Clickable Recipe Detail Modal
  const [viewingRecipe, setViewingRecipe] = useState(null); // { recipe, dayIdx?, slot?, servings }

  // Pinterest Import Modal
  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinForm, setPinForm] = useState({
    title: '',
    pinUrl: '',
    targetDayIdx: 0,
    mealType: 'Dinner',
    prepMinutes: 15,
    cookMinutes: 20,
    rawIngredients: '',
    instructionsText: '',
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
  const inputBg = isLight ? 'bg-white text-slate-900' : 'bg-[#0B1626] text-slate-100';

  // Sync html dark/light class for native dropdown contrast
  useEffect(() => {
    const root = document.documentElement;
    if (isLight) {
      root.classList.remove('dark');
      root.classList.add('light');
    } else {
      root.classList.remove('light');
      root.classList.add('dark');
    }
  }, [isLight]);

  useEffect(() => {
    saveState(state);
  }, [state]);

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(''), 2800);
  };

  const ingredientCatalog = useMemo(() => buildIngredientCatalog(state.recipes), [state.recipes]);

  // Consolidate grocery list STRICTLY from currently active meals (clears orphaned items automatically)
  const cartItems = useMemo(() => {
    const map = {};
    state.plan.forEach((dayObj) => {
      state.activeSlots.forEach((slot) => {
        const meal = dayObj.meals[slot];
        if (!meal) return;
        const baseServ = Number(meal.servings || 4);
        const factor = baseServ / 4;
        (meal.ingredients || []).forEach((ing) => {
          const key = ing.name.toLowerCase();
          if (!map[key]) {
            map[key] = {
              ...ing,
              price: Number(ing.price || 0) * factor,
              storeBrandPrice: Number(ing.storeBrandPrice || ing.price || 0) * factor,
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

  const plannedMealsCount = useMemo(() => {
    let count = 0;
    state.plan.forEach((d) => {
      state.activeSlots.forEach((s) => {
        if (d.meals[s]) count += 1;
      });
    });
    return count;
  }, [state.plan, state.activeSlots]);

  const budgetPct = Math.min(
    100,
    Math.round((summary.displayTotal / Math.max(1, state.weeklyBudget)) * 100)
  );
  const isOverBudget = summary.displayTotal > state.weeklyBudget;

  const getDinnerIdsOnPlan = (excludeDayIdx = -1) => {
    const ids = new Set();
    state.plan.forEach((d, idx) => {
      if (idx !== excludeDayIdx && d.meals.Dinner?.id) {
        ids.add(d.meals.Dinner.id);
      }
    });
    return ids;
  };

  const commitMealToPlan = (dayIdx, slot, recipe, skipBudgetCheck = false) => {
    const mealCost = getRecipeScaledCost(recipe, recipe.servings || 4);
    const oldMeal = state.plan[dayIdx].meals[slot];
    const oldCost = oldMeal ? getRecipeScaledCost(oldMeal, oldMeal.servings || 4) : 0;
    const projectedTotal = summary.displayTotal - oldCost + mealCost;

    if (!skipBudgetCheck && projectedTotal > state.weeklyBudget) {
      setBudgetWarning({
        projectedTotal,
        budget: state.weeklyBudget,
        recipeTitle: recipe.title,
        onContinue: () => {
          setBudgetWarning(null);
          commitMealToPlan(dayIdx, slot, recipe, true);
        },
        onSwapStoreBrand: () => {
          const nextMap = {};
          cartItems.forEach((i) => {
            nextMap[i.name] = true;
          });
          setState((p) => ({ ...p, storeBrandMap: nextMap }));
          setBudgetWarning(null);
          commitMealToPlan(dayIdx, slot, recipe, true);
          showToast('Swapped to store brands & added meal!');
        },
      });
      return;
    }

    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d, i) =>
        i === dayIdx ? { ...d, meals: { ...d.meals, [slot]: recipe } } : d
      ),
    }));
    showToast(`Added "${recipe.title}" to ${DAYS_OF_WEEK[dayIdx]} ${slot}`);
  };

  const removeMealFromPlan = (dayIdx, slot) => {
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d, i) =>
        i === dayIdx ? { ...d, meals: { ...d.meals, [slot]: null } } : d
      ),
    }));
    showToast('Removed meal & updated cart.');
  };

  const generateIdeaForSlot = (dayIdx, slot) => {
    const usedDinners = slot === 'Dinner' ? getDinnerIdsOnPlan(dayIdx) : new Set();
    const candidates = state.recipes.filter((r) => {
      if (r.mealType !== slot) return false;
      if (slot === 'Dinner' && usedDinners.has(r.id)) return false;
      const conflicts = getRecipeConflicts(r, state.household);
      return conflicts.allergies.length === 0;
    });

    if (!candidates.length) {
      showToast(`No allergy-safe unused ${slot.toLowerCase()} recipes found.`);
      return;
    }
    const pick = candidates[Math.floor(Math.random() * candidates.length)];
    commitMealToPlan(dayIdx, slot, { ...pick, servings: 4 });
  };

  const runAutoFillToBudget = (targetBudget) => {
    const budget = Math.max(10, Number(targetBudget) || state.weeklyBudget);
    const usedDinners = new Set();
    let runningCost = 0;

    const nextPlan = state.plan.map((dayObj) => {
      if (dayObj.locked) {
        state.activeSlots.forEach((slot) => {
          if (dayObj.meals[slot]) {
            runningCost += getRecipeScaledCost(dayObj.meals[slot], dayObj.meals[slot].servings || 4);
            if (slot === 'Dinner') usedDinners.add(dayObj.meals[slot].id);
          }
        });
        return dayObj;
      }

      const nextMeals = { ...dayObj.meals };
      state.activeSlots.forEach((slot) => {
        const pool = state.recipes
          .filter((r) => {
            if (r.mealType !== slot) return false;
            if (slot === 'Dinner' && usedDinners.has(r.id)) return false;
            return getRecipeConflicts(r, state.household).allergies.length === 0;
          })
          .sort((a, b) => a.estimatedCost - b.estimatedCost);

        if (!pool.length) {
          nextMeals[slot] = null;
          return;
        }

        const remaining = budget - runningCost;
        const fitting = pool.filter((r) => r.estimatedCost <= remaining);
        const chosen = fitting.length
          ? fitting[Math.floor(Math.random() * Math.min(fitting.length, 5))]
          : pool[0];

        if (chosen && runningCost + chosen.estimatedCost <= budget * 1.05) {
          nextMeals[slot] = { ...chosen, servings: 4 };
          runningCost += chosen.estimatedCost;
          if (slot === 'Dinner') usedDinners.add(chosen.id);
        } else {
          nextMeals[slot] = null;
        }
      });

      return { ...dayObj, meals: nextMeals };
    });

    setState((prev) => ({
      ...prev,
      weeklyBudget: budget,
      plan: nextPlan,
    }));
    setAutoFillModalOpen(false);
    showToast(`Auto-filled week targeting $${budget.toFixed(0)}!`);
  };

  const rerollUnlocked = () => {
    const usedDinners = new Set();
    state.plan.forEach((d) => {
      if (d.locked && d.meals.Dinner?.id) usedDinners.add(d.meals.Dinner.id);
    });

    const nextPlan = state.plan.map((d) => {
      if (d.locked) return d;
      const nextMeals = { Breakfast: null, Lunch: null, Dinner: null, Snack: null };
      state.activeSlots.forEach((slot) => {
        const pool = state.recipes.filter((r) => {
          if (r.mealType !== slot) return false;
          if (slot === 'Dinner' && usedDinners.has(r.id)) return false;
          return getRecipeConflicts(r, state.household).allergies.length === 0;
        });
        if (pool.length) {
          const chosen = pool[Math.floor(Math.random() * pool.length)];
          nextMeals[slot] = { ...chosen, servings: 4 };
          if (slot === 'Dinner') usedDinners.add(chosen.id);
        }
      });
      return { ...d, meals: nextMeals };
    });

    setState((prev) => ({ ...prev, plan: nextPlan }));
    showToast('Re-rolled unlocked days & cleared old cart items!');
  };

  const clearEntireList = () => {
    setState((prev) => ({
      ...prev,
      plan: createEmptyPlan(DAYS_OF_WEEK),
      checkedItems: {},
    }));
    showToast('Cleared list & grocery cart.');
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

  const handleAddCustomMeal = (saveToBook = false) => {
    if (!createMealSlot || !customIngs.length) {
      showToast('Add at least one ingredient first.');
      return;
    }
    const title = saveToBook
      ? customRecipeName.trim() || 'Custom Saved Recipe'
      : `Custom ${createMealSlot.slot} (${customIngs.length} items)`;
    const estCost = Number(customIngs.reduce((s, i) => s + Number(i.price || 0), 0).toFixed(2));
    const recipeObj = {
      id: `custom-${Date.now()}`,
      title,
      mealType: createMealSlot.slot,
      prepMinutes: 10,
      cookMinutes: 15,
      servings: 4,
      estimatedCost: estCost,
      budgetFriendly: estCost <= 20,
      allergens: [],
      tags: ['Custom'],
      sourceUrl: '',
      folder: 'Favorites',
      ingredients: customIngs,
      instructions: customInstructions
        .split('\n')
        .map((l) => l.trim())
        .filter(Boolean),
    };

    if (saveToBook) {
      setState((prev) => ({ ...prev, recipes: [recipeObj, ...prev.recipes] }));
    }
    commitMealToPlan(createMealSlot.dayIdx, createMealSlot.slot, recipeObj);
    setSaveCustomPrompt(false);
    setCreateMealSlot(null);
    setCustomIngs([]);
    setCustomInstructions('');
    setCustomRecipeName('');
  };

  const handleImportPinterest = (e) => {
    e.preventDefault();
    if (!pinForm.rawIngredients.trim()) return;
    const newRecipe = parsePinterestRecipe(pinForm);
    setState((prev) => ({ ...prev, recipes: [newRecipe, ...prev.recipes] }));
    commitMealToPlan(Number(pinForm.targetDayIdx), pinForm.mealType, newRecipe);
    setPinForm({
      title: '',
      pinUrl: '',
      targetDayIdx: 0,
      mealType: 'Dinner',
      prepMinutes: 15,
      cookMinutes: 20,
      rawIngredients: '',
      instructionsText: '',
    });
    setPinModalOpen(false);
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
        (selectedFolder === 'Quick Weeknights' && (r.prepMinutes + (r.cookMinutes || 0)) <= 25);
      const q = bookSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.mealType.toLowerCase().includes(q) ||
        (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      return matchFolder && matchSearch;
    });
  }, [state.recipes, selectedFolder, bookSearch]);

  const matchingCatalogIngs = useMemo(() => {
    const q = ingredientSearch.trim().toLowerCase();
    return ingredientCatalog.filter((i) => !q || i.name.toLowerCase().includes(q)).slice(0, 18);
  }, [ingredientCatalog, ingredientSearch]);

  return (
    <div
      className="min-h-screen pb-24 transition-colors"
      style={{
        backgroundColor: theme.bg,
        color: isLight ? '#0F172A' : '#F8FAFC',
      }}
    >
      {/* Top Header */}
      <header
        className={`sticky top-0 z-20 px-4 pt-3.5 pb-3 border-b backdrop-blur-xl ${borderClass}`}
        style={{ backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,27,45,0.9)' }}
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
                <h1 className="text-base font-extrabold tracking-tight leading-none">NeatList</h1>
                <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                  {plannedMealsCount} meal{plannedMealsCount !== 1 ? 's' : ''} planned • {state.household.length} people
                </p>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <button
                onClick={() => setPinModalOpen(true)}
                className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1.5 rounded-full bg-rose-600 text-white"
              >
                <Plus className="w-3.5 h-3.5" /> Pinterest
              </button>
              <button
                onClick={() => setState((p) => ({ ...p, snapOnly: !p.snapOnly }))}
                className="text-[11px] font-bold px-2.5 py-1.5 rounded-full border"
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
          <span>
            Always verify ingredient labels for allergies and final SNAP/EBT eligibility tags inside
            your grocery store app before pickup.
          </span>
        </div>

        {/* PLAN TAB */}
        {tab === 'plan' && (
          <div className="space-y-4">
            <div
              className={`rounded-2xl p-3 border ${borderClass} space-y-2.5`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-bold flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                  Meal Slots on List
                </span>
                <div className="flex items-center gap-1.5">
                  <button
                    onClick={() => {
                      setAutoFillBudgetInput(state.weeklyBudget || 150);
                      setAutoFillModalOpen(true);
                    }}
                    className="inline-flex items-center gap-1 text-[11px] font-bold px-2.5 py-1 rounded-lg"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    <Wand2 className="w-3 h-3" /> Auto-Fill
                  </button>
                  {plannedMealsCount > 0 && (
                    <>
                      <button
                        onClick={rerollUnlocked}
                        className={`inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border ${borderClass}`}
                        title="Re-roll unlocked days"
                      >
                        <RefreshCw className="w-3 h-3" />
                      </button>
                      <button
                        onClick={clearEntireList}
                        className="inline-flex items-center gap-1 text-[11px] font-bold px-2 py-1 rounded-lg border border-rose-500/40 text-rose-400"
                        title="Clear entire list"
                      >
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </>
                  )}
                </div>
              </div>

              <div className="flex flex-wrap gap-1.5">
                {MEAL_SLOTS.map((slot) => {
                  const active = state.activeSlots.includes(slot);
                  return (
                    <button
                      key={slot}
                      onClick={() => toggleSlot(slot)}
                      className={`text-[11px] font-bold px-3 py-1 rounded-full border ${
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

            {plannedMealsCount === 0 && (
              <div
                className={`rounded-2xl p-6 border border-dashed ${borderClass} text-center space-y-2.5`}
                style={{ backgroundColor: theme.card }}
              >
                <p className="font-extrabold text-sm">Your weekly list is empty (0 meals)</p>
                <p className={`text-xs ${mutedText}`}>
                  Tap <strong>+ Create / Add</strong> on any day below to build a custom meal or
                  generate an allergy-safe idea, or tap <strong>Auto-Fill</strong> to build a week
                  close to your budget.
                </p>
              </div>
            )}

            <div className="space-y-3">
              {state.plan.map((dayObj, dayIdx) => (
                <div
                  key={dayObj.day}
                  className={`rounded-2xl p-3.5 border ${borderClass} space-y-2.5`}
                  style={{ backgroundColor: theme.card }}
                >
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs font-extrabold uppercase tracking-wider"
                      style={{ color: theme.accent }}
                    >
                      {dayObj.day}
                    </span>
                    <button
                      onClick={() =>
                        setState((prev) => ({
                          ...prev,
                          plan: prev.plan.map((d, i) =>
                            i === dayIdx ? { ...d, locked: !d.locked } : d
                          ),
                        }))
                      }
                      className="p-1.5 rounded-lg hover:bg-white/10"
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
                      if (!meal) {
                        return (
                          <div
                            key={slot}
                            className={`p-2.5 rounded-xl border border-dashed ${borderClass} flex items-center justify-between gap-2`}
                          >
                            <span className={`text-[11px] font-bold uppercase ${mutedText}`}>
                              {slot}
                            </span>
                            <div className="flex items-center gap-1.5">
                              <button
                                onClick={() => generateIdeaForSlot(dayIdx, slot)}
                                className="text-[10px] font-bold px-2.5 py-1 rounded-lg border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/10"
                              >
                                Generate Idea
                              </button>
                              <button
                                onClick={() => {
                                  setCreateMealSlot({ dayIdx, slot });
                                  setCustomIngs([]);
                                  setCustomInstructions('');
                                  setIngredientSearch('');
                                }}
                                className="text-[10px] font-bold px-2.5 py-1 rounded-lg"
                                style={{ backgroundColor: theme.accent, color: theme.accentText }}
                              >
                                + Create
                              </button>
                            </div>
                          </div>
                        );
                      }

                      const conflicts = getRecipeConflicts(meal, state.household);
                      return (
                        <div
                          key={slot}
                          className={`p-2.5 rounded-xl border ${borderClass} flex items-start justify-between gap-2`}
                          style={{
                            backgroundColor: isLight
                              ? 'rgba(241,245,249,0.8)'
                              : 'rgba(8,16,28,0.45)',
                          }}
                        >
                          <button
                            onClick={() =>
                              setViewingRecipe({
                                recipe: meal,
                                dayIdx,
                                slot,
                                servings: meal.servings || 4,
                              })
                            }
                            className="text-left flex-1 space-y-0.5"
                          >
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span className={`text-[10px] font-bold uppercase ${mutedText}`}>
                                {slot}
                              </span>
                              {conflicts.allergies.length > 0 && (
                                <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold inline-flex items-center gap-0.5">
                                  <AlertTriangle className="w-2.5 h-2.5" /> Allergy
                                </span>
                              )}
                            </div>
                            <p className="text-xs font-bold leading-snug">{meal.title}</p>
                            <p className={`text-[10px] ${mutedText}`}>
                              Serves {meal.servings || 4} • Prep {meal.prepMinutes}m • Cook{' '}
                              {meal.cookMinutes || 0}m • Est. $
                              {getRecipeScaledCost(meal, meal.servings || 4).toFixed(2)}
                            </p>
                          </button>
                          <button
                            onClick={() => removeMealFromPlan(dayIdx, slot)}
                            className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20"
                            title="Remove meal"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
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
                className={`w-full pl-9 pr-3 py-2 rounded-xl border ${borderClass} text-xs ${inputBg}`}
              />
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {['All Recipes', ...state.folders].map((folder) => {
                const active = selectedFolder === folder;
                return (
                  <button
                    key={folder}
                    onClick={() => setSelectedFolder(folder)}
                    className="shrink-0 inline-flex items-center gap-1 text-[11px] font-bold px-3 py-1.5 rounded-full border"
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

            <div className="flex gap-2">
              <input
                type="text"
                value={newFolderName}
                onChange={(e) => setNewFolderName(e.target.value)}
                placeholder="New folder name..."
                className={`flex-1 px-3 py-2 rounded-xl border ${borderClass} text-xs ${inputBg}`}
              />
              <button
                onClick={() => {
                  const clean = newFolderName.trim();
                  if (!clean || state.folders.includes(clean)) return;
                  setState((p) => ({ ...p, folders: [...p.folders, clean] }));
                  setNewFolderName('');
                }}
                className="inline-flex items-center gap-1 px-3 py-2 rounded-xl text-xs font-bold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <FolderPlus className="w-3.5 h-3.5" /> Add
              </button>
            </div>

            <div className="space-y-2.5">
              {filteredRecipes.map((r) => {
                const conflicts = getRecipeConflicts(r, state.household);
                return (
                  <div
                    key={r.id}
                    className={`rounded-2xl p-3 border ${borderClass} space-y-2`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <div className="flex items-start justify-between gap-2">
                      <button
                        onClick={() => setViewingRecipe({ recipe: r, servings: r.servings || 4 })}
                        className="text-left flex-1"
                      >
                        <div className="flex items-center gap-1.5 flex-wrap">
                          <p className="text-xs font-bold">{r.title}</p>
                          {conflicts.allergies.length > 0 && (
                            <span className="text-[9px] px-1.5 py-0.5 rounded bg-rose-600 text-white font-bold">
                              Allergy
                            </span>
                          )}
                        </div>
                        <p className={`text-[10px] ${mutedText}`}>
                          {r.mealType} • Prep {r.prepMinutes}m • Cook {r.cookMinutes || 0}m • Est. $
                          {Number(r.estimatedCost).toFixed(2)}
                        </p>
                      </button>
                      <select
                        value={r.folder || 'All Recipes'}
                        onChange={(e) =>
                          setState((prev) => ({
                            ...prev,
                            recipes: prev.recipes.map((x) =>
                              x.id === r.id ? { ...x, folder: e.target.value } : x
                            ),
                          }))
                        }
                        className={`text-[10px] px-2 py-1 rounded-lg border ${borderClass} ${inputBg}`}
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
                );
              })}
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
                  onClick={() => {
                    const nextMap = {};
                    cartItems.forEach((i) => {
                      nextMap[i.name] = true;
                    });
                    setState((p) => ({ ...p, storeBrandMap: nextMap }));
                    showToast('Swapped all items to store-brand pricing!');
                  }}
                  className="w-full py-2 rounded-xl text-xs font-bold border border-emerald-500/40 bg-emerald-500/15 text-emerald-400"
                >
                  Save ~${summary.potentialSavings.toFixed(2)} — Swap All to Store Brand
                </button>
              )}
              <button
                onClick={() => {
                  const payload = buildKrogerCartPayload(cartItems);
                  console.log('Kroger API payload:', payload);
                  showToast(`Prepared ${payload.items.length} items for ${state.store}!`);
                }}
                className="w-full py-2.5 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Push {cartItems.length} Items to {state.store}
              </button>
            </div>

            {cartItems.length === 0 ? (
              <p className={`text-center text-xs py-6 ${mutedText}`}>
                Your grocery cart is empty. Add meals on the Plan tab to populate it.
              </p>
            ) : (
              cartItems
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
                          <p
                            className={`text-xs font-semibold ${
                              item.checked ? 'line-through opacity-50' : ''
                            }`}
                          >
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
                      >
                        <ExternalLink className="w-3.5 h-3.5" />
                      </a>
                    </div>
                  );
                })
            )}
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
                className={`w-full px-3 py-2.5 rounded-xl border ${borderClass} ${inputBg} text-sm font-bold`}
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
                    className="p-2.5 rounded-xl border text-xs font-semibold text-left"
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

      {/* Auto-Fill Budget Prompt Modal */}
      {autoFillModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 border ${borderClass} space-y-4`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm">Auto-Fill Week to Budget</h2>
              <button onClick={() => setAutoFillModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <p className={`text-xs ${mutedText}`}>
              Enter your target weekly budget. NeatList will search your allergy-safe recipes (no
              duplicate dinners) and get as close to your budget as possible.
            </p>
            <div>
              <label className="block text-[11px] font-bold mb-1">Weekly Budget ($)</label>
              <input
                type="number"
                value={autoFillBudgetInput}
                onChange={(e) => setAutoFillBudgetInput(e.target.value)}
                className={`w-full px-3 py-2.5 rounded-xl border ${borderClass} ${inputBg} text-sm font-bold`}
              />
            </div>
            <button
              onClick={() => runAutoFillToBudget(autoFillBudgetInput)}
              className="w-full py-2.5 rounded-xl text-xs font-extrabold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              Build Budget-Friendly Week
            </button>
          </div>
        </div>
      )}

      {/* Over-Budget Warning Modal */}
      {budgetWarning && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-sm rounded-2xl p-5 border border-rose-500/40 space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="font-extrabold text-sm">Over Weekly Budget Warning</h2>
            </div>
            <p className="text-xs leading-relaxed">
              Adding <strong>{budgetWarning.recipeTitle}</strong> brings your estimated total to{' '}
              <strong className="text-rose-400">${budgetWarning.projectedTotal.toFixed(2)}</strong>{' '}
              (over your <strong>${budgetWarning.budget.toFixed(2)}</strong> budget).
            </p>
            <div className="space-y-2 pt-1">
              <button
                onClick={budgetWarning.onSwapStoreBrand}
                className="w-full py-2 rounded-xl text-xs font-bold bg-emerald-600 text-white"
              >
                Swap to Store Brands &amp; Add
              </button>
              <button
                onClick={budgetWarning.onContinue}
                className={`w-full py-2 rounded-xl text-xs font-bold border ${borderClass}`}
              >
                Continue Over Budget Anyway
              </button>
              <button
                onClick={() => setBudgetWarning(null)}
                className={`w-full py-2 rounded-xl text-xs font-semibold ${mutedText}`}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Full Clickable Recipe Detail + Servings Calculator Modal */}
      {viewingRecipe && (() => {
        const { recipe, dayIdx, slot, servings } = viewingRecipe;
        const conflicts = getRecipeConflicts(recipe, state.household);
        const scaledCost = getRecipeScaledCost(recipe, servings);
        return (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-4 border ${borderClass} space-y-4`}
              style={{ backgroundColor: theme.surface }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.accent }}>
                    {recipe.mealType} • Prep {recipe.prepMinutes}m • Cook {recipe.cookMinutes || 0}m
                  </p>
                  <h2 className="font-extrabold text-base">{recipe.title}</h2>
                </div>
                <button onClick={() => setViewingRecipe(null)} className="p-1">
                  <X className="w-4 h-4" />
                </button>
              </div>

              {conflicts.allergies.length > 0 && (
                <div className="rounded-xl p-3 bg-rose-600/20 border border-rose-500 text-rose-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>
                    <strong>Allergy Alert:</strong> {conflicts.allergies.join(', ')}
                  </span>
                </div>
              )}

              {/* Servings Calculator */}
              <div
                className={`rounded-xl p-3 border ${borderClass} flex items-center justify-between`}
                style={{ backgroundColor: theme.card }}
              >
                <div>
                  <p className="text-xs font-bold">Servings Calculator</p>
                  <p className={`text-[10px] ${mutedText}`}>
                    Est. ${scaledCost.toFixed(2)} (${(scaledCost / Math.max(1, servings)).toFixed(2)}/person)
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() =>
                      setViewingRecipe((v) => ({ ...v, servings: Math.max(1, v.servings - 1) }))
                    }
                    className={`p-1.5 rounded-lg border ${borderClass}`}
                  >
                    <Minus className="w-3.5 h-3.5" />
                  </button>
                  <span className="font-extrabold text-sm w-6 text-center">{servings}</span>
                  <button
                    onClick={() =>
                      setViewingRecipe((v) => ({ ...v, servings: v.servings + 1 }))
                    }
                    className={`p-1.5 rounded-lg border ${borderClass}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold">Ingredients (Scaled for {servings})</p>
                {(recipe.ingredients || []).map((ing, i) => (
                  <div
                    key={i}
                    className={`flex justify-between items-center text-xs px-3 py-2 rounded-xl border ${borderClass}`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <span>{ing.name}</span>
                    <span className={`font-bold ${mutedText}`}>
                      {formatScaledQty(ing.qty, recipe.servings || 4, servings)} {ing.unit || ''}
                    </span>
                  </div>
                ))}
              </div>

              <div className="space-y-1.5">
                <p className="text-xs font-bold">Instructions</p>
                {recipe.instructions?.length ? (
                  <ol className="list-decimal list-inside space-y-1.5 text-xs leading-relaxed opacity-90">
                    {recipe.instructions.map((step, i) => (
                      <li key={i}>{step}</li>
                    ))}
                  </ol>
                ) : (
                  <p className={`text-xs ${mutedText}`}>No instructions added for this recipe.</p>
                )}
              </div>

              {dayIdx !== undefined && slot && (
                <button
                  onClick={() => {
                    commitMealToPlan(dayIdx, slot, { ...recipe, servings });
                    setViewingRecipe(null);
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Update {DAYS_OF_WEEK[dayIdx]} ({servings} Servings)
                </button>
              )}
            </div>
          </div>
        );
      })()}

      {/* Create a List / Search Ingredients Modal */}
      {createMealSlot && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <div
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-4 border ${borderClass} space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm">
                Create {createMealSlot.slot} — {DAYS_OF_WEEK[createMealSlot.dayIdx]}
              </h2>
              <button onClick={() => setCreateMealSlot(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="relative">
              <Search className={`w-4 h-4 absolute left-3 top-2.5 ${mutedText}`} />
              <input
                value={ingredientSearch}
                onChange={(e) => setIngredientSearch(e.target.value)}
                placeholder="Search ingredients to add..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>

            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {matchingCatalogIngs.map((ing) => (
                <button
                  key={ing.name}
                  onClick={() => setCustomIngs((prev) => [...prev, { ...ing }])}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${borderClass} hover:opacity-80`}
                  style={{ backgroundColor: theme.card }}
                >
                  + {ing.name} (${ing.price.toFixed(2)})
                </button>
              ))}
            </div>

            {customIngs.length > 0 && (
              <div className="space-y-1">
                <p className="text-[11px] font-bold">Selected ({customIngs.length})</p>
                {customIngs.map((ing, i) => (
                  <div
                    key={i}
                    className={`flex justify-between items-center px-2.5 py-1.5 rounded-lg border ${borderClass} text-xs`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <span>{ing.name}</span>
                    <button
                      onClick={() => setCustomIngs((prev) => prev.filter((_, idx) => idx !== i))}
                      className="text-rose-400"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold mb-1">
                Instructions (Optional)
              </label>
              <textarea
                rows={2}
                value={customInstructions}
                onChange={(e) => setCustomInstructions(e.target.value)}
                placeholder="Optional cooking steps..."
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>

            {!saveCustomPrompt ? (
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => handleAddCustomMeal(false)}
                  className={`py-2.5 rounded-xl text-xs font-bold border ${borderClass}`}
                >
                  Add to Week Only
                </button>
                <button
                  onClick={() => setSaveCustomPrompt(true)}
                  className="py-2.5 rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Save to Recipe Book
                </button>
              </div>
            ) : (
              <div className="space-y-2 pt-1 border-t border-white/10">
                <label className="block text-[11px] font-bold">
                  Recipe Name (Required to Save)
                </label>
                <input
                  value={customRecipeName}
                  onChange={(e) => setCustomRecipeName(e.target.value)}
                  placeholder="e.g., Mom's Cheesy Skillet"
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
                <button
                  disabled={!customRecipeName.trim()}
                  onClick={() => handleAddCustomMeal(true)}
                  className="w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-40"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Save Recipe &amp; Add to Week
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* Labeled Family Member Add/Edit Modal */}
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
              <button type="button" onClick={() => setMemberModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Name</label>
              <input
                required
                placeholder="e.g., Kid 1"
                value={memberForm.name}
                onChange={(e) => setMemberForm((p) => ({ ...p, name: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">Role</label>
                <select
                  value={memberForm.role}
                  onChange={(e) => setMemberForm((p) => ({ ...p, role: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                >
                  <option>Adult</option>
                  <option>Teen</option>
                  <option>Kid</option>
                  <option>Toddler</option>
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Spice Tolerance</label>
                <select
                  value={memberForm.spiceTolerance}
                  onChange={(e) => setMemberForm((p) => ({ ...p, spiceTolerance: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                >
                  <option>None</option>
                  <option>Mild</option>
                  <option>Medium</option>
                  <option>Spicy</option>
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Allergies (comma separated)
              </label>
              <input
                placeholder="e.g., Peanuts, Shellfish"
                value={memberForm.allergies}
                onChange={(e) => setMemberForm((p) => ({ ...p, allergies: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Dislikes (comma separated)
              </label>
              <input
                placeholder="e.g., Mushrooms, Onions"
                value={memberForm.dislikes}
                onChange={(e) => setMemberForm((p) => ({ ...p, dislikes: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Favorites (comma separated)
              </label>
              <input
                placeholder="e.g., Tacos, Mac & Cheese"
                value={memberForm.favorites}
                onChange={(e) => setMemberForm((p) => ({ ...p, favorites: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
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
              <button type="button" onClick={() => setPinModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Recipe Title</label>
              <input
                required
                placeholder="e.g., Creamy Tuscan Chicken"
                value={pinForm.title}
                onChange={(e) => setPinForm((p) => ({ ...p, title: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">Pinterest URL (Optional)</label>
              <input
                type="url"
                placeholder="https://www.pinterest.com/pin/..."
                value={pinForm.pinUrl}
                onChange={(e) => setPinForm((p) => ({ ...p, pinUrl: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="block text-[11px] font-bold mb-1">Day</label>
                <select
                  value={pinForm.targetDayIdx}
                  onChange={(e) => setPinForm((p) => ({ ...p, targetDayIdx: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                >
                  {DAYS_OF_WEEK.map((d, i) => (
                    <option key={d} value={i}>
                      {d}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-[11px] font-bold mb-1">Meal Slot</label>
                <select
                  value={pinForm.mealType}
                  onChange={(e) => setPinForm((p) => ({ ...p, mealType: e.target.value }))}
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                >
                  {MEAL_SLOTS.map((s) => (
                    <option key={s} value={s}>
                      {s}
                    </option>
                  ))}
                </select>
              </div>
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Ingredients (one per line)
              </label>
              <textarea
                rows={3}
                required
                placeholder={"2 lb chicken breast\n1 jar alfredo sauce"}
                value={pinForm.rawIngredients}
                onChange={(e) => setPinForm((p) => ({ ...p, rawIngredients: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold mb-1">
                Instructions (Optional)
              </label>
              <textarea
                rows={2}
                placeholder="One step per line..."
                value={pinForm.instructionsText}
                onChange={(e) => setPinForm((p) => ({ ...p, instructionsText: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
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

      {/* Bottom Navigation */}
      <nav
        className={`fixed bottom-0 inset-x-0 border-t backdrop-blur-xl flex justify-around py-2.5 z-30 ${borderClass}`}
        style={{ backgroundColor: isLight ? 'rgba(255,255,255,0.95)' : 'rgba(15,27,45,0.95)' }}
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
            className="flex flex-col items-center gap-0.5 text-[10px] font-bold"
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
