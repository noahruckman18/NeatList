import React, { useState, useEffect, useMemo, useRef } from 'react';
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
  Sparkles,
  AlertTriangle,
  Wand2,
  Minus,
  ChevronDown,
  ChevronUp,
  LogOut,
  UserCheck,
  Globe,
  Share2,
  BookmarkPlus,
  Link2,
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
import { supabase } from './services/supabaseClient';
import WelcomePage from './components/WelcomePage';
import CookModeModal from './components/CookModeModal';
import { groupItemsByAisle, formatRecipeShareText } from './utils/groceryHelpers';

function TagInput({ label, tags, onChange, placeholder, borderClass, inputBg, accent, accentText }) {
  const [draft, setDraft] = useState('');

  const addTag = () => {
    const val = draft.trim();
    if (!val) return;
    if (!tags.some((t) => t.toLowerCase() === val.toLowerCase())) {
      onChange([...tags, val]);
    }
    setDraft('');
  };

  return (
    <div className="space-y-1.5">
      <label className="block text-[11px] font-bold">{label}</label>
      <div className="flex flex-wrap gap-1.5 min-h-[28px]">
        {tags.length === 0 ? (
          <span className="text-[10px] opacity-50 italic">No tags added yet</span>
        ) : (
          tags.map((tag) => (
            <span
              key={tag}
              className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[11px] font-bold border border-white/15"
              style={{ backgroundColor: `${accent}25`, color: accent }}
            >
              {tag}
              <button
                type="button"
                onClick={() => onChange(tags.filter((t) => t !== tag))}
                className="hover:opacity-70"
                aria-label={`Remove ${tag}`}
              >
                <X className="w-3 h-3" />
              </button>
            </span>
          ))
        )}
      </div>
      <div className="flex gap-1.5">
        <input
          type="text"
          value={draft}
          onChange={(e) => setDraft(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === 'Enter') {
              e.preventDefault();
              addTag();
            }
          }}
          placeholder={placeholder}
          className={`flex-1 px-3 py-1.5 rounded-xl border ${borderClass} ${inputBg} text-xs`}
        />
        <button
          type="button"
          onClick={addTag}
          className="px-3 py-1.5 rounded-xl text-xs font-extrabold"
          style={{ backgroundColor: accent, color: accentText }}
        >
          + Add
        </button>
      </div>
    </div>
  );
}

function getDefaultWorkspace() {
  return {
    themeId: 'mint-lemon',
    weeklyBudget: 150,
    snapOnly: true,
    store: 'Pay Less / Kroger',
    household: INITIAL_HOUSEHOLD,
    recipes: RECIPE_POOL,
    folders: DEFAULT_FOLDERS,
    plan: createEmptyPlan(DAYS_OF_WEEK),
    checkedItems: {},
    storeBrandMap: {},
    pantryMap: {},
  };
}

export default function App() {
  const [user, setUser] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [showWelcome, setShowWelcome] = useState(true);
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [accountMenuOpen, setAccountMenuOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [authEmail, setAuthEmail] = useState('');
  const [authFirstName, setAuthFirstName] = useState('');
  const [profileFirstName, setProfileFirstName] = useState('');
  const [profileSaving, setProfileSaving] = useState(false);

  useEffect(() => {
    if (user) {
      setProfileFirstName(
        user.user_metadata?.first_name ||
          user.user_metadata?.display_name ||
          user.user_metadata?.full_name ||
          user.user_metadata?.name ||
          ''
      );
    } else {
      setProfileFirstName('');
    }
  }, [user]);

  const handleSaveProfileName = async (e) => {
    e.preventDefault();
    const trimmed = profileFirstName.trim();
    if (!trimmed) {
      showToast('Please enter a first name.');
      return;
    }
    if (!supabase || !user) {
      showToast('Sign in to save your name.');
      return;
    }
    setProfileSaving(true);
    try {
      const { data, error } = await supabase.auth.updateUser({
        data: { first_name: trimmed, display_name: trimmed },
      });
      if (error) throw error;
      if (data?.user) setUser(data.user);
      showToast(`Saved! Hello, ${trimmed}.`);
    } catch (err) {
      showToast(err.message || 'Could not update name.');
    } finally {
      setProfileSaving(false);
    }
  };
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authLoading, setAuthLoading] = useState(false);

  const backfillRecipeMacros = (workspace) => {
    const seedById = new Map(RECIPE_POOL.map((r) => [r.id, r]));
    const seedByTitle = new Map(RECIPE_POOL.map((r) => [r.title.toLowerCase(), r]));

    const enrich = (r) => {
      if (!r) return r;
      const match = seedById.get(r.id) || seedByTitle.get((r.title || '').toLowerCase());
      if (!match) return r;
      return {
        ...r,
        macros: r.macros || match.macros,
        tags: Array.from(new Set([...(r.tags || []), ...(match.tags || [])])),
      };
    };

    const existingRecipes = (workspace.recipes || []).map(enrich);
    const existingIds = new Set(existingRecipes.map((r) => r.id));
    const missingSeed = RECIPE_POOL.filter((r) => !existingIds.has(r.id));

    return {
      ...workspace,
      recipes: [...existingRecipes, ...missingSeed],
      folders: Array.from(new Set([...(workspace.folders || []), ...DEFAULT_FOLDERS])),
      plan: (workspace.plan || []).map((d) => ({
        ...d,
        meals: Object.fromEntries(
          Object.entries(d.meals || {}).map(([slot, m]) => [slot, enrich(m)])
        ),
      })),
    };
  };

  const [state, setState] = useState(() => backfillRecipeMacros(loadState(getDefaultWorkspace())));
  const syncTimerRef = useRef(null);

  const [tab, setTab] = useState('plan');
  const [toast, setToast] = useState('');
  const [expandedDays, setExpandedDays] = useState(() =>
    DAYS_OF_WEEK.reduce((acc, d) => ({ ...acc, [d]: true }), {})
  );

  const [bookSearch, setBookSearch] = useState('');
  const [selectedFolder, setSelectedFolder] = useState('All Recipes');
  const [newFolderName, setNewFolderName] = useState('');
  const [bookView, setBookView] = useState('mine'); // 'mine' | 'community'
  const [storeResults, setStoreResults] = useState([]);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const code = params.get('code');
    if (code) {
      fetch('https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-auth', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          action: 'exchange',
          code,
          redirect_uri: 'https://noahruckman18.github.io/NeatList/',
        }),
      })
        .then((r) => r.json())
        .then((data) => {
          if (data.access_token) {
            setState((p) => ({
              ...p,
              krogerConnected: true,
              krogerAccessToken: data.access_token,
              krogerRefreshToken: data.refresh_token || p.krogerRefreshToken,
              krogerTokenExpiresAt: Date.now() + (data.expires_in || 1800) * 1000,
            }));
            showToast('Pay Less / Kroger account linked!');
          } else {
            showToast(data.error || 'Could not finish Kroger sign-in.');
          }
        })
        .catch(() => showToast('Could not reach kroger-auth Edge Function.'))
        .finally(() => {
          window.history.replaceState({}, document.title, window.location.pathname);
        });
    }
  }, []);

  async function getValidKrogerToken() {
    if (
      state.krogerAccessToken &&
      state.krogerTokenExpiresAt &&
      Date.now() < state.krogerTokenExpiresAt - 60000
    ) {
      return state.krogerAccessToken;
    }

    if (state.krogerRefreshToken) {
      try {
        const res = await fetch(
          'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-auth',
          {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              action: 'refresh',
              refresh_token: state.krogerRefreshToken,
            }),
          }
        );
        const data = await res.json();
        if (res.ok && data.access_token) {
          setState((p) => ({
            ...p,
            krogerConnected: true,
            krogerAccessToken: data.access_token,
            krogerRefreshToken: data.refresh_token || p.krogerRefreshToken,
            krogerTokenExpiresAt: Date.now() + (data.expires_in || 1800) * 1000,
          }));
          return data.access_token;
        }
      } catch (err) {
        console.error('Kroger token refresh failed:', err);
      }
    }

    setState((p) => ({ ...p, krogerConnected: false }));
    return null;
  }



  function scaleIngredientText(name, baseServings, targetServings) {
    const clean = formatIngredientDisplay(name || '').trim();
    if (!clean) return '';
    const base = Math.max(1, Number(baseServings) || 4);
    const target = Math.max(1, Number(targetServings) || base);
    const ratio = target / base;

    const uniMap = { '½': 0.5, '¼': 0.25, '¾': 0.75, '⅓': 1/3, '⅔': 2/3, '⅛': 0.125, '⅜': 0.375, '⅝': 0.625, '⅞': 0.875 };
    let normalized = clean;
    for (const [glyph, val] of Object.entries(uniMap)) {
      if (normalized.startsWith(glyph)) {
        normalized = `${val}${normalized.slice(glyph.length)}`;
        break;
      }
      normalized = normalized.replace(new RegExp(`^(\\d+)\\s*${glyph}`), (_, w) => `${Number(w) + val}`);
    }

    const fmtNum = (n) => {
      if (Math.abs(n - Math.round(n)) < 0.02) return String(Math.round(n));
      const rounded = Math.round(n * 100) / 100;
      const fracMap = [
        [0.25, '1/4'],
        [0.33, '1/3'],
        [0.5, '1/2'],
        [0.67, '2/3'],
        [0.75, '3/4'],
      ];
      const whole = Math.floor(rounded);
      const rem = rounded - whole;
      for (const [fv, fs] of fracMap) {
        if (Math.abs(rem - fv) < 0.05) {
          return whole > 0 ? `${whole}\u00A0${fs}` : fs;
        }
      }
      return String(Math.round(rounded * 10) / 10).replace(/\.0+$/, '');
    };

    // Upgrade to highest sensible kitchen unit (tsp -> tbsp -> cup, oz -> lb)
    const upgradeUnit = (qty, restText) => {
      const mUnit = restText.match(/^\s*(teaspoons?|tsp|tablespoons?|tbsp|ounces?|oz|cups?|pounds?|lbs?)\b(.*)$/i);
      if (!mUnit) return `${fmtNum(qty)}${restText}`;
      const rawUnit = mUnit[1].toLowerCase();
      const tail = mUnit[2] || '';

      const isTsp = rawUnit.startsWith('tsp') || rawUnit.startsWith('teaspoon');
      const isTbsp = rawUnit.startsWith('tbsp') || rawUnit.startsWith('tablespoon');
      const isOz = rawUnit.startsWith('oz') || rawUnit.startsWith('ounce');
      const isCup = rawUnit.startsWith('cup');
      const isLb = rawUnit.startsWith('lb') || rawUnit.startsWith('pound');

      let finalQty = qty;
      let finalUnit = mUnit[1];

      if (isTsp) {
        if (finalQty >= 48) {
          finalQty = finalQty / 48;
          finalUnit = Math.abs(finalQty - 1) < 0.02 ? 'cup' : 'cups';
        } else if (finalQty >= 3) {
          finalQty = finalQty / 3;
          finalUnit = 'tbsp';
        } else {
          finalUnit = 'tsp';
        }
      } else if (isTbsp) {
        if (finalQty >= 16 || (finalQty >= 4 && Math.abs((finalQty / 4) - Math.round(finalQty / 4)) < 0.05)) {
          finalQty = finalQty / 16;
          finalUnit = Math.abs(finalQty - 1) < 0.02 ? 'cup' : 'cups';
        } else {
          finalUnit = 'tbsp';
        }
      } else if (isOz) {
        if (finalQty >= 16) {
          finalQty = finalQty / 16;
          finalUnit = Math.abs(finalQty - 1) < 0.02 ? 'lb' : 'lbs';
        } else {
          finalUnit = 'oz';
        }
      } else if (isCup) {
        finalUnit = Math.abs(finalQty - 1) < 0.02 ? 'cup' : 'cups';
      } else if (isLb) {
        finalUnit = Math.abs(finalQty - 1) < 0.02 ? 'lb' : 'lbs';
      }

      return `${fmtNum(finalQty)} ${finalUnit}${tail}`;
    };

    // Match leading mixed number "1 1/4", fraction "1/2", or decimal/integer "2"
    const mMixed = normalized.match(/^(\d+)\s+(\d+)\/(\d+)\b(.*)$/);
    if (mMixed) {
      const qty = Number(mMixed[1]) + Number(mMixed[2]) / Math.max(1, Number(mMixed[3]));
      return upgradeUnit(qty * ratio, mMixed[4]);
    }
    const mFrac = normalized.match(/^(\d+)\/(\d+)\b(.*)$/);
    if (mFrac) {
      const qty = Number(mFrac[1]) / Math.max(1, Number(mFrac[2]));
      return upgradeUnit(qty * ratio, mFrac[3]);
    }
    const mDec = normalized.match(/^(\d+(?:\.\d+)?)\b(.*)$/);
    if (mDec) {
      const qty = Number(mDec[1]);
      return upgradeUnit(qty * ratio, mDec[2]);
    }
    return clean;
  }

  function convertGramsToUS(text) {
    if (!text) return '';
    // Match leading "<num> g|gram|grams"
    const m = String(text).match(/^(\d+(?:\.\d+)?)\s*(?:g|grams?)\b(.*)$/i);
    if (!m) return text;
    const g = Number(m[1]);
    const rest = m[2] || '';
    const lower = rest.toLowerCase();

    // Rough kitchen-friendly gram-to-cup densities
    let gramsPerCup = 120; // default (flour, dry goods)
    if (/butter|margarine|shortening/.test(lower)) gramsPerCup = 227;
    else if (/granulated sugar|white sugar|sugar/.test(lower)) gramsPerCup = 200;
    else if (/brown sugar/.test(lower)) gramsPerCup = 213;
    else if (/milk|cream|water|oil|broth|juice|honey|syrup/.test(lower)) gramsPerCup = 240;
    else if (/cheese|chocolate chip|chips/.test(lower)) gramsPerCup = 170;

    const roundQuarter = (val) => Math.max(0.25, Math.round(val * 4) / 4);
    const fmtFrac = (n) => {
      const whole = Math.floor(n);
      const rem = Math.round((n - whole) * 100) / 100;
      if (Math.abs(rem - 0.25) < 0.05) return whole > 0 ? `${whole} 1/4` : '1/4';
      if (Math.abs(rem - 0.5) < 0.05) return whole > 0 ? `${whole} 1/2` : '1/2';
      if (Math.abs(rem - 0.75) < 0.05) return whole > 0 ? `${whole} 3/4` : '3/4';
      return whole > 0 ? String(whole) : String(Math.round(n * 10) / 10);
    };

    const cups = g / gramsPerCup;
    if (cups >= 0.25) {
      const c = roundQuarter(cups);
      return `${fmtFrac(c)} ${c === 1 ? 'cup' : 'cups'}${rest}`;
    }
    const tbsp = g / (gramsPerCup / 16);
    if (tbsp >= 1) {
      const t = Math.round(tbsp * 2) / 2;
      return `${t} tbsp${rest}`;
    }
    const tsp = g / (gramsPerCup / 48);
    return `${Math.max(0.25, Math.round(tsp * 4) / 4)} tsp${rest}`;
  }

  function formatIngredientDisplay(name) {
    if (!name) return '';
    const cleaned = String(name).replace(/\b(\d+)([1-9])\/(2|3|4|8)\b/g, '$1\u00A0$2/$3');
    return convertGramsToUS(cleaned);
  }

  function cleanWalmartTerm(raw) {
    return (raw || '')
      .toLowerCase()
      .replace(/\([^)]*\)/g, ' ')
      .replace(/[½¼¾⅓⅔⅛⅜⅝⅞]/g, ' ')
      .replace(/\b\d+(\.\d+)?(\/\d+)?\b/g, ' ')
      .replace(
        /\b(g|gram|grams|kg|oz|ounce|ounces|lb|lbs|pound|pounds|tsp|teaspoon|teaspoons|tbsp|tablespoon|tablespoons|cup|cups|ml|l|pinch|dash|bar|bars|can|cans|clove|cloves|slice|slices|package|pkg|box|bag|bunch|sprig|sprigs|for|the|to|of|and|with|on|top)\b/g,
        ' '
      )
      .replace(/[^a-z\s]/g, ' ')
      .replace(/\s+/g, ' ')
      .trim();
  }



  const handleFindKrogerStores = async (zip) => {
    const cleanZip = (zip || '').trim();
    if (cleanZip.length !== 5) {
      showToast('Enter a valid 5-digit ZIP code.');
      return;
    }

    try {
      showToast(`Searching stores near ${cleanZip}...`);
      const res = await fetch(
        `https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-locations?zip=${encodeURIComponent(cleanZip)}`
      );

      if (!res.ok) {
        throw new Error(`Store lookup failed (${res.status})`);
      }

      const data = await res.json();
      const liveStores = data.stores || [];

      if (liveStores.length === 0) {
        showToast(`No Pay Less / Kroger stores found near ${cleanZip}.`);
        setStoreResults([]);
        return;
      }

      setStoreResults(liveStores);
      setState((p) => ({
        ...p,
        krogerStoreId: liveStores[0].id,
        krogerStoreName: liveStores[0].name,
      }));
      showToast(`Found ${liveStores.length} stores near ${cleanZip}!`);
    } catch (err) {
      console.error('Kroger store lookup error:', err);
      showToast('Could not reach live store search. Check your Edge Function deployment.');
    }
  };
  const [communityRecipes, setCommunityRecipes] = useState([]);
  const [communityLoading, setCommunityLoading] = useState(false);
  const [shareCustomToCommunity, setShareCustomToCommunity] = useState(false);
  const [sharePinToCommunity, setSharePinToCommunity] = useState(false);

  const [autoFillModalOpen, setAutoFillModalOpen] = useState(false);
  const [autoFillBudgetInput, setAutoFillBudgetInput] = useState(state.weeklyBudget || 150);
  const [budgetWarning, setBudgetWarning] = useState(null);

  const [createMealSlot, setCreateMealSlot] = useState(null);
  const [ingredientSearch, setIngredientSearch] = useState('');
  const [customIngs, setCustomIngs] = useState([]);
  const [customInstructions, setCustomInstructions] = useState('');
  const [saveCustomPrompt, setSaveCustomPrompt] = useState(false);
  const [customRecipeName, setCustomRecipeName] = useState('');

  const [viewingRecipe, setViewingRecipe] = useState(null);
  const [cookModeRecipe, setCookModeRecipe] = useState(null);
  const [krogerBrandMap, setKrogerBrandMap] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('neatlist_kroger_brands') || '{}');
    } catch {
      return {};
    }
  });
  const [brandPickerItem, setBrandPickerItem] = useState(null); // { name, quantity, currentBrand, currentUpc }
  const [brandOptions, setBrandOptions] = useState([]);
  const [brandSearchQuery, setBrandSearchQuery] = useState('');
  const [brandLoading, setBrandLoading] = useState(false);

  const [brandUsage, setBrandUsage] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('neatlist_brand_usage') || '{}');
    } catch {
      return {};
    }
  });

  const setPreferredBrandImmediate = (itemName, brandName, product = null) => {
    if (!itemName || !brandName) return;
    setBrandUsage((prev) => {
      const itemHist = { ...(prev[itemName] || {}) };
      const entry = itemHist[brandName] || { count: 0 };
      itemHist[brandName] = {
        count: Math.max(2, (entry.count || 0) + 1),
        upc: product?.upc || entry.upc || '',
        size: product?.size || entry.size || '',
        matchedTitle: product?.description || product?.matchedTitle || entry.matchedTitle || itemName,
        price: product?.price ?? entry.price ?? null,
        imageUrl: product?.imageUrl || entry.imageUrl || '',
        isCustomDefault: true,
      };
      const next = { ...prev, [itemName]: itemHist };
      try {
        localStorage.setItem('neatlist_brand_usage', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const recordBrandUsage = (itemName, brandName, product = null) => {
    if (!itemName || !brandName) return;
    setBrandUsage((prev) => {
      const itemHist = { ...(prev[itemName] || {}) };
      const entry = itemHist[brandName] || { count: 0 };
      itemHist[brandName] = {
        count: (entry.count || 0) + 1,
        upc: product?.upc || entry.upc || '',
        size: product?.size || entry.size || '',
        matchedTitle: product?.description || product?.matchedTitle || entry.matchedTitle || itemName,
        price: product?.price ?? entry.price ?? null,
        imageUrl: product?.imageUrl || entry.imageUrl || '',
      };
      const next = { ...prev, [itemName]: itemHist };
      try {
        localStorage.setItem('neatlist_brand_usage', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const getPreferredBrand = (itemName) => {
    const hist = brandUsage[itemName];
    if (!hist) return null;
    let bestBrand = null;
    let bestData = null;
    for (const [bName, data] of Object.entries(hist)) {
      const cnt = data?.count || 0;
      if (cnt >= 2 && (!bestData || cnt > (bestData.count || 0))) {
        bestBrand = bName;
        bestData = data;
      }
    }
    return bestBrand ? { brand: bestBrand, ...bestData } : null;
  };

  const resetLearnedBrands = () => {
    setBrandUsage({});
    try {
      localStorage.removeItem('neatlist_brand_usage');
    } catch {
      // ignore
    }
    showToast('Cleared learned brand preferences.');
  };

  const saveKrogerBrandChoice = (itemName, product, forcePreferred = false) => {
    const bName = product.brand || 'Kroger';
    if (forcePreferred) {
      setPreferredBrandImmediate(itemName, bName, product);
    } else {
      recordBrandUsage(itemName, bName, product);
    }
    setKrogerBrandMap((prev) => {
      const next = {
        ...prev,
        [itemName]: {
          brand: bName,
          matchedTitle: product.description || itemName,
          upc: product.upc,
          size: product.size || '',
          price: product.price ?? null,
          imageUrl: product.imageUrl || '',
        },
      };
      try {
        localStorage.setItem('neatlist_kroger_brands', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };

  const openChangeBrandModal = async (itemName, quantity = 1, customQuery = null, isCustom = false) => {
    const queryStr = (customQuery !== null ? customQuery : itemName).trim();
    const existing = krogerBrandMap[itemName];
    setBrandPickerItem({
      name: itemName,
      quantity,
      currentBrand: existing?.brand || '',
      currentUpc: existing?.upc || '',
      isCustom: Boolean(isCustom || customCartItems.some((c) => c.name === itemName)),
    });
    setBrandSearchQuery(queryStr);
    setBrandOptions([]);

    if (!state.krogerConnected) {
      showToast('Connect Kroger in Settings to browse live in-store brands.');
      return;
    }
    const token = await getValidKrogerToken();
    if (!token) {
      showToast('Kroger session expired. Reconnect in Settings.');
      return;
    }
    setBrandLoading(true);
    try {
      const res = await fetch(
        'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-cart-push',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            mode: 'search',
            accessToken: token,
            storeId: state.krogerStoreId,
            query: queryStr,
          }),
        }
      );
      const data = await res.json();
      if (!res.ok) {
        showToast(data.error || 'Could not load store options.');
      } else {
        setBrandOptions(data.options || []);
      }
    } catch {
      showToast('Could not search Kroger products.');
    } finally {
      setBrandLoading(false);
    }
  };

  const selectStoreBrandOption = async (option) => {
    if (!brandPickerItem) return;
    const itemName = brandPickerItem.name;
    saveKrogerBrandChoice(itemName, option, Boolean(brandPickerItem.isCustom));
    setBrandPickerItem(null);

    if (state.krogerConnected && option.upc) {
      const token = await getValidKrogerToken();
      if (token) {
        try {
          const res = await fetch(
            'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-cart-push',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                accessToken: token,
                storeId: state.krogerStoreId,
                items: [
                  {
                    name: itemName,
                    quantity: brandPickerItem.quantity || 1,
                    preferredUpc: option.upc,
                  },
                ],
              }),
            }
          );
          if (res.ok) {
            showToast(`Switched "${itemName}" to ${option.brand} & added to Kroger cart!`);
            return;
          }
        } catch {
          // fall back to saved selection toast
        }
      }
    }
    showToast(`Saved ${option.brand} for "${itemName}"!`);
  };
  const [quickFilter, setQuickFilter] = useState('all'); // 'all' | 'highProtein' | 'under30' | 'favorites'
  const triggerHaptic = () => {
    try {
      if (typeof navigator !== 'undefined' && navigator.vibrate) navigator.vibrate(10);
    } catch {
      // ignore
    }
  };
  const [pantryOpen, setPantryOpen] = useState(false);
  const [customCartInput, setCustomCartInput] = useState('');
  const [customCartItems, setCustomCartItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('neatlist_custom_cart') || '[]');
    } catch {
      return [];
    }
  });
  const addCustomCartItem = (e) => {
    e?.preventDefault?.();
    const label = customCartInput.trim();
    if (!label) return;
    const entry = {
      id: `custom-${Date.now()}`,
      name: label,
      aisle: 'Other',
      count: 1,
      quantity: 1,
      price: 0,
      storeBrandPrice: 0,
      snapEligible: false,
      isCustom: true,
    };
    setCustomCartItems((prev) => {
      const next = [entry, ...prev];
      try {
        localStorage.setItem('neatlist_custom_cart', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    setCustomCartInput('');
    triggerHaptic();
    showToast(`Added "${label}" to Cart.`);
    if (state.krogerConnected) {
      openChangeBrandModal(label, 1, null, true);
    }
  };
  const removeCustomCartItem = (id) => {
    setCustomCartItems((prev) => {
      const next = prev.filter((x) => x.id !== id);
      try {
        localStorage.setItem('neatlist_custom_cart', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [favoriteIds, setFavoriteIds] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('neatlist_favorite_ids') || '[]');
    } catch {
      return [];
    }
  });
  const toggleFavoriteRecipe = (id) => {
    setFavoriteIds((prev) => {
      const next = prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id];
      try {
        localStorage.setItem('neatlist_favorite_ids', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
    triggerHaptic();
  };
  const repeatLastWeekPlan = () => {
    try {
      const saved = localStorage.getItem('neatlist_last_week_plan');
      if (!saved) {
        localStorage.setItem('neatlist_last_week_plan', JSON.stringify(state.mealPlan || state.plan || {}));
        showToast('Saved this week as your template! Tap again next week to repeat it.');
        return;
      }
      const parsed = JSON.parse(saved);
      setState((prev) => ({
        ...prev,
        ...(prev.mealPlan !== undefined ? { mealPlan: parsed } : {}),
        ...(prev.plan !== undefined ? { plan: parsed } : {}),
      }));
      showToast('Repeated your saved weekly meal plan!');
    } catch {
      showToast('Could not load saved weekly plan.');
    }
  };
  const [pantryItems, setPantryItems] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem('neatlist_pantry_items') || '{}');
    } catch {
      return {};
    }
  });
  const togglePantryItem = (key) => {
    setPantryItems((prev) => {
      const next = { ...prev, [key]: !prev[key] };
      try {
        localStorage.setItem('neatlist_pantry_items', JSON.stringify(next));
      } catch {
        // ignore
      }
      return next;
    });
  };
  const [editingCommunityRecipe, setEditingCommunityRecipe] = useState(null);
  const ADMIN_USER_ID = '25d9f287-48e1-4e41-8f95-8ef2c2225cb9';
  const isAdminAccount = Boolean(user && user.id === ADMIN_USER_ID);
  const [adminMode, setAdminMode] = useState(false); // Always defaults to OFF
  const [adminUsers, setAdminUsers] = useState([]);
  const [adminLoading, setAdminLoading] = useState(false);
  const [impersonatingUser, setImpersonatingUser] = useState(null); // { user_id, label }
  const [adminBackupState, setAdminBackupState] = useState(null);
  const [tourStep, setTourStep] = useState(null); // null | 0..5

  const TOUR_STEPS = [
    {
      tab: 'plan',
      navId: 'plan',
      title: '1/5 • Weekly Meal Plan',
      body: 'Here is your weekly meal grid. Lock days, auto-fill dinners to match your budget, or mark any slot as Leftovers or Fend for Yourself.',
    },
    {
      tab: 'book',
      navId: 'book',
      title: '2/5 • Recipes & Community',
      body: 'Save your recipes into custom folders, import from any recipe URL with NeatFetch, or switch to the Community tab to browse shared meals.',
    },
    {
      tab: 'cart',
      navId: 'cart',
      title: '3/5 • Smart Grocery Cart',
      body: 'Your cart automatically combines and scales ingredients for all planned meals based on your household size, ready for pickup or shopping.',
    },
    {
      tab: 'family',
      navId: 'family',
      title: '4/5 • Family & Default Servings',
      body: 'Add household members, allergies, and dislikes here. NeatList automatically defaults recipe servings to your family size.',
    },
    {
      tab: 'settings',
      navId: 'settings',
      title: '5/5 • Settings & Walkthrough',
      body: 'Customize your theme, manage your account sync, or tap "Replay Tour" anytime you want a refresher.',
    },
  ];

  const [pinModalOpen, setPinModalOpen] = useState(false);
  const [pinModalMode, setPinModalMode] = useState('import'); // 'manual' | 'import'
  const [confirmPushOpen, setConfirmPushOpen] = useState(false);

  const normalizeIngredientsText = (raw = '') => {
    const text = String(raw || '').trim();
    if (!text) return '';
    const lines = text.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
    const out = [];
    for (const line of lines) {
      const stripped = line.replace(/^[\-•*]\s+/, '').trim();
      if (!stripped) continue;
      if (stripped.includes(';') || (stripped.includes(',') && lines.length <= 2)) {
        let buf = '';
        let depth = 0;
        for (let i = 0; i < stripped.length; i++) {
          const ch = stripped[i];
          if (ch === '(') depth++;
          else if (ch === ')' && depth > 0) depth--;
          if ((ch === ',' || ch === ';') && depth === 0) {
            const item = buf.trim().replace(/^and\s+/i, '');
            if (item) out.push(item);
            buf = '';
          } else {
            buf += ch;
          }
        }
        const tail = buf.trim().replace(/^and\s+/i, '');
        if (tail) out.push(tail);
      } else {
        out.push(stripped);
      }
    }
    return out
      .map((item) => item.replace(/^[\-•*]\s+/, '').trim())
      .filter(Boolean)
      .join('\n');
  };
  const [captionMode, setCaptionMode] = useState(false);
  const [rawCaptionText, setRawCaptionText] = useState('');
  const [importWarning, setImportWarning] = useState('');

  const parsePastedCaption = () => {
    const rawText = (rawCaptionText || '').replace(/\r\n/g, '\n').trim();
    if (!rawText) {
      showToast('Paste a recipe description or caption first.');
      return;
    }

    // 1. Strip trailing hashtags
    const cleanedText = rawText.replace(/\(#[^)]*\)/g, ' ').replace(/#\w+/g, ' ').trim();

    // 2. Extract servings ("Makes 4 servings", "Serves 6", "Yield: 4")
    let detectedServings = null;
    const servMatch =
      cleanedText.match(/\bmakes?\s+(\d+)\s*(?:servings?|bowls?|portions?)\b/i) ||
      cleanedText.match(/\bserves?\s+(\d+)\b/i) ||
      cleanedText.match(/\byields?\s*:?\s*(\d+)\b/i);
    if (servMatch) detectedServings = Number(servMatch[1]) || null;

    // 3. Extract macros ("705 Calories, 60g Protein, 56g Carbs, and 28g Fat")
    const calMatch = cleanedText.match(/(\d+(?:\.\d+)?)\s*(?:calories?|kcal|cals?)\b/i);
    const proMatch = cleanedText.match(/(\d+(?:\.\d+)?)\s*g?\s*protein\b/i);
    const carbMatch = cleanedText.match(/(\d+(?:\.\d+)?)\s*g?\s*carbs?\b/i);
    const fatMatch = cleanedText.match(/(\d+(?:\.\d+)?)\s*g?\s*fat\b/i);
    const parsedMacros =
      calMatch || proMatch || carbMatch || fatMatch
        ? {
            calories: calMatch ? Math.round(Number(calMatch[1])) : 0,
            protein: proMatch ? Math.round(Number(proMatch[1])) : 0,
            carbs: carbMatch ? Math.round(Number(carbMatch[1])) : 0,
            fat: fatMatch ? Math.round(Number(fatMatch[1])) : 0,
          }
        : null;

    // Helper: split comma-separated list while ignoring commas inside parentheses
    const splitItems = (str) => {
      const items = [];
      let buf = '';
      let depth = 0;
      for (let i = 0; i < str.length; i++) {
        const ch = str[i];
        if (ch === '(') depth++;
        else if (ch === ')' && depth > 0) depth--;
        if (ch === ',' && depth === 0) {
          if (buf.trim()) items.push(buf.trim());
          buf = '';
        } else {
          buf += ch;
        }
      }
      if (buf.trim()) items.push(buf.trim());
      return items
        .map((item) => item.replace(/^and\s+/i, '').replace(/\.$/, '').trim())
        .filter((item) => item && item.length > 1);
    };

    const ings = [];
    const steps = [];
    const sectionTitles = [];

    // 4. Detect prose "For the X, you'll need ..." blocks
    const proseRegex = /For the\s+([^,:]+?),\s*(?:you(?:'ll| will)?\s+need|ingredients?)\s*[:\-]?\s*([\s\S]*?)(?=For the\s+|Macros\s+per\b|Nutrition\b|$)/gi;
    let match;
    while ((match = proseRegex.exec(cleanedText)) !== null) {
      const secName = match[1].trim();
      let body = match[2].trim();
      if (secName) sectionTitles.push(secName);

      // Pull out any parenthetical cooking tips/notes as instructions
      body = body.replace(/\(([^)]{15,})\)/g, (_, tip) => {
        steps.push(`${secName ? secName + ' tip: ' : ''}${tip.trim().replace(/\.$/, '')}.`);
        return '';
      });

      const parts = splitItems(body);
      for (const p of parts) {
        ings.push(p);
      }
    }

    // 5. Fallback line-by-line parser if no "For the X, you'll need" blocks were found
    let title = '';
    let missingExplicitSteps = false;
    if (sectionTitles.length > 0) {
      if (sectionTitles.length === 1) title = sectionTitles[0];
      else if (sectionTitles.length === 2) title = `${sectionTitles[0]} & ${sectionTitles[1]}`;
      else title = `${sectionTitles.slice(0, 2).join(', ')} & ${sectionTitles[2]}`;
      const hasOnlyTips =
        steps.length > 0 && steps.every((s) => /tip:/i.test(s));
      if (steps.length === 0 || hasOnlyTips) {
        missingExplicitSteps = true;
        steps.unshift(
          `Prepare and cook each component (${sectionTitles.join(', ')}), then combine and serve.`
        );
      }
    } else {
      const lines = cleanedText
        .split(/\n+/)
        .map((l) => l.trim())
        .filter(Boolean);
      let sec = 'auto';
      for (const line of lines) {
        if (/^ingredients?\s*[:\-]?$/i.test(line)) { sec = 'ing'; continue; }
        if (/^(instructions?|directions?|steps?|method|how to make)\s*[:\-]?$/i.test(line)) { sec = 'inst'; continue; }
        if (!title && line.length <= 75 && !/^\d+[\.\)]/.test(line) && !/^[\-•*]/.test(line)) {
          title = line.replace(/[:\-]+$/, '').trim();
          continue;
        }
        if (sec === 'ing') ings.push(line.replace(/^[\-•*]\s*/, '').trim());
        else if (sec === 'inst') steps.push(line.replace(/^(\d+[\.\)]|[\-•*])\s*/, '').trim());
        else if (/^\d+[\.\)]\s+/.test(line) || line.length > 65) steps.push(line.replace(/^\d+[\.\)]\s*/, '').trim());
        else if (/^[\-•*]\s*/.test(line) || /\d|½|¼|¾|⅓|⅔/.test(line)) ings.push(line.replace(/^[\-•*]\s*/, '').trim());
        else if (line.length > 12) steps.push(line);
      }
    }

    const macroNote = parsedMacros
      ? `Macros per serving: ${parsedMacros.calories} cal • ${parsedMacros.protein}g P • ${parsedMacros.carbs}g C • ${parsedMacros.fat}g F`
      : '';

    setPinForm((p) => ({
      ...p,
      title: title || p.title || 'TikTok Recipe',
      servings: detectedServings || 4,
      description: macroNote || p.description,
      rawIngredients: ings.join('\n'),
      instructionsText: steps.join('\n'),
      parsedMacros: parsedMacros || p.parsedMacros || null,
    }));

    setCaptionMode(false);
    const warnings = [];
    if (!detectedServings) {
      warnings.push('No serving count was detected — defaulted to 4 servings. Please adjust if needed.');
    }
    if (missingExplicitSteps) {
      warnings.push('No step-by-step instructions were found in the caption — you can add your own below or check the original video.');
    }
    setImportWarning(warnings.join(' '));
    setRawCaptionText('');
    showToast(
      `Parsed ${ings.length} ingredients${parsedMacros ? ' + macros' : ''}${
        detectedServings ? ` (${detectedServings} servings)` : ' (defaulted to 4 servings)'
      }!`
    );
  };
  const [walkthroughStep, setWalkthroughStep] = useState(0);
  const [walkthroughOpen, setWalkthroughOpen] = useState(() => {
    try {
      return localStorage.getItem('neatlist_walkthrough_done') !== '1';
    } catch {
      return false;
    }
  });
  const [pinForm, setPinForm] = useState({
    title: '',
    pinUrl: '',
    description: '',
    folder: '',
    newFolderName: '',
    mealType: 'Dinner',
    prepMinutes: 15,
    cookMinutes: 20,
    servings: 4,
    rawIngredients: '',
    instructionsText: '',
  });

  const [memberModalOpen, setMemberModalOpen] = useState(false);
  const [memberForm, setMemberForm] = useState({
    id: null,
    name: '',
    role: 'Kid',
    allergies: [],
    dislikes: [],
    favorites: [],
    spiceTolerance: 'None',
  });

  const theme = THEME_PRESETS.find((t) => t.id === state.themeId) || THEME_PRESETS[0];
  const defaultServings = Math.max(1, (state.household || []).length);
  const isLight = theme.light;
  const mutedText = isLight ? 'text-slate-500' : 'text-slate-400';
  const borderClass = isLight ? 'border-slate-200' : 'border-white/10';
  const inputBg = isLight ? 'bg-white text-slate-900' : 'bg-[#0B1626] text-slate-100';

  const [toastUndo, setToastUndo] = useState(null);
  const showToast = (msg, onUndo = null) => {
    setToast(msg);
    setToastUndo(() => (typeof onUndo === 'function' ? onUndo : null));
    setTimeout(() => {
      setToast('');
      setToastUndo(null);
    }, onUndo ? 5000 : 2800);
  };

  // Handle incoming Android Web Share Target (?share_url= / ?share_text= / ?share_title=)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const sharedUrl = params.get('share_url') || '';
    const sharedText = params.get('share_text') || '';
    const sharedTitle = params.get('share_title') || '';
    if (!sharedUrl && !sharedText && !sharedTitle) return;

    const urlMatch = `${sharedUrl} ${sharedText}`.match(/https?:\/\/[^\s]+/i);
    const extractedUrl = urlMatch ? urlMatch[0] : '';

    setTab('book');
    setPinModalOpen(true);
    setPinForm((p) => ({
      ...p,
      title: sharedTitle || p.title,
      pinUrl: extractedUrl || sharedUrl || p.pinUrl,
      description: !extractedUrl && sharedText ? sharedText : p.description,
    }));
    if (!extractedUrl && sharedText) {
      setCaptionMode(true);
      setRawCaptionText(sharedText);
    }

    // Clean query params from address bar so refreshes don't reopen NeatFetch
    window.history.replaceState({}, document.title, window.location.pathname + window.location.hash);
  }, []);

  // Global Escape key handler to close any open modal
  useEffect(() => {
    const handleEsc = (e) => {
      if (e.key !== 'Escape') return;
      if (editingCommunityRecipe) setEditingCommunityRecipe(null);
      else if (viewingRecipe) setViewingRecipe(null);
      else if (pinModalOpen) setPinModalOpen(false);
      else if (createMealSlot) setCreateMealSlot(null);
      else if (memberModalOpen) setMemberModalOpen(false);
      else if (authModalOpen) setAuthModalOpen(false);
      else if (tourStep !== null) setTourStep(null);
    };
    window.addEventListener('keydown', handleEsc);
    return () => window.removeEventListener('keydown', handleEsc);
  }, [editingCommunityRecipe, viewingRecipe, pinModalOpen, createMealSlot, memberModalOpen, authModalOpen, tourStep]);

  // Load Supabase Auth session on mount
  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      const currentUser = data?.session?.user || null;
      setUser(currentUser);
      if (currentUser) {
        loadCloudWorkspace(currentUser.id);
      }
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, session) => {
      const u = session?.user || null;
      setUser(u);
      if (u) {
        loadCloudWorkspace(u.id);
      }
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const loadCloudWorkspace = async (userId) => {
    if (!supabase) return;
    try {
      const { data, error } = await supabase
        .from('user_workspaces')
        .select('data')
        .eq('user_id', userId)
        .maybeSingle();

      if (!error && data?.data && Object.keys(data.data).length > 0) {
        if (data.data.krogerBrandMap && typeof data.data.krogerBrandMap === 'object') {
          setKrogerBrandMap(data.data.krogerBrandMap);
          try { localStorage.setItem('neatlist_kroger_brands', JSON.stringify(data.data.krogerBrandMap)); } catch {}
        }
        if (data.data.brandUsage && typeof data.data.brandUsage === 'object') {
          setBrandUsage(data.data.brandUsage);
          try { localStorage.setItem('neatlist_brand_usage', JSON.stringify(data.data.brandUsage)); } catch {}
        }
        setState((prev) => backfillRecipeMacros({ ...prev, ...data.data }));
        showToast('Synced your saved account data!');
      }
    } catch (err) {
      console.warn('Cloud load error:', err);
    }
  };

  // Save to localStorage immediately + debounce sync to Supabase if logged in
  useEffect(() => {
    saveState(state);
    if (!supabase || !user) return;
    if (syncTimerRef.current) clearTimeout(syncTimerRef.current);
    syncTimerRef.current = setTimeout(async () => {
      try {
        await supabase.from('user_workspaces').upsert(
          {
            user_id: user.id,
            data: { ...state, krogerBrandMap, brandUsage, userEmail: user.email || '', userName: state.household?.[0]?.name || '' },
            updated_at: new Date().toISOString(),
          },
          { onConflict: 'user_id' }
        );
      } catch (err) {
        console.warn('Cloud save error:', err);
      }
    }, 900);
  }, [state, user]);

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

  const handleAuthSubmit = async (e) => {
    e.preventDefault();
    if (!supabase) {
      setAuthError('Cloud sync is not configured.');
      return;
    }
    setAuthError('');
    setAuthLoading(true);
    try {
      if (authMode === 'signup') {
        const trimmedName = authFirstName.trim();
        const { error } = await supabase.auth.signUp({
          email: authEmail.trim(),
          password: authPassword,
          options: {
            emailRedirectTo: window.location.href,
            data: {
              first_name: trimmedName,
              display_name: trimmedName,
            },
          },
        });
        if (error) throw error;
        showToast('Account created! Check your email to confirm (or log in).');
        setAuthModalOpen(false);
      } else {
        const { error } = await supabase.auth.signInWithPassword({
          email: authEmail.trim(),
          password: authPassword,
        });
        if (error) throw error;
        showToast('Logged in successfully!');
        setAuthModalOpen(false);
      }
      setAuthPassword('');
      setAuthFirstName('');
    } catch (err) {
      setAuthError(err.message || 'Authentication failed.');
    } finally {
      setAuthLoading(false);
    }
  };

  const handleWelcomeAuth = async ({ mode, firstName, email, password }) => {
    if (!supabase) throw new Error('Cloud sync is not configured.');
    if (mode === 'signup') {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: window.location.href },
      });
      if (error) throw error;
      if (data?.session?.user) {
        setUser(data.session.user);
        await loadCloudWorkspace(data.session.user.id);
        setShowWelcome(false);
        showToast('Account created & loaded!');
      } else {
        showToast('Account created! Check your email to confirm, then log in.');
      }
    } else {
      const { data, error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });
      if (error) throw error;
      if (data?.user) {
        setUser(data.user);
        await loadCloudWorkspace(data.user.id);
      }
      setShowWelcome(false);
      showToast('Welcome back! Loaded your household & settings.');
    }
  };

  const fetchCommunityRecipes = async () => {
    if (!supabase) return;
    setCommunityLoading(true);
    try {
      const { data, error } = await supabase
        .from('community_recipes')
        .select('*')
        .order('created_at', { ascending: false })
        .limit(100);
      if (!error && Array.isArray(data)) {
        setCommunityRecipes(
          data.map((row) => ({
            id: row.id,
            communityId: row.id,
            authorId: row.author_id,
            authorLabel: row.author_label || 'NeatList Member',
            title: row.title,
            mealType: row.meal_type || 'Dinner',
            prepMinutes: row.prep_minutes ?? 15,
            cookMinutes: row.cook_minutes ?? 20,
            servings: row.servings ?? 4,
            estimatedCost: Number(row.estimated_cost || 0),
            ingredients: row.ingredients || [],
            instructions: row.instructions || [],
            sourceUrl: row.source_url || '',
            tags: row.tags || [],
            macros: row.macros || null,
            micronutrients: row.micronutrients || null,
            folder: 'Community',
            isCommunity: true,
          }))
        );
      }
    } catch (err) {
      console.warn('Community fetch failed:', err);
    } finally {
      setCommunityLoading(false);
    }
  };

  useEffect(() => {
    if (tab === 'book' && bookView === 'community') {
      fetchCommunityRecipes();
    }
  }, [tab, bookView]);

  const publishRecipeToCommunity = async (recipe) => {
    if (!supabase || !user) {
      showToast('Log in to share recipes with the Community.');
      return null;
    }
    try {
      let computedMacros = recipe.macros || null;
      let computedMicros = recipe.micronutrients || null;
      if (!computedMicros && Array.isArray(recipe.ingredients) && recipe.ingredients.length > 0) {
        try {
          const nutRes = await fetch(
            'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/recipe-nutrition',
            {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({
                ingredients: recipe.ingredients,
                servings: recipe.servings || defaultServings,
              }),
            }
          );
          if (nutRes.ok) {
            const nutData = await nutRes.json();
            if (!computedMacros && nutData.macros) computedMacros = nutData.macros;
            if (nutData.micronutrients) computedMicros = nutData.micronutrients;
          }
        } catch (nutErr) {
          console.warn('Nutrition lookup skipped:', nutErr);
        }
      }
      const { data, error } = await supabase
        .from('community_recipes')
        .insert({
          author_id: user.id,
          author_label:
            user.user_metadata?.first_name ||
            user.user_metadata?.display_name ||
            user.user_metadata?.full_name ||
            user.user_metadata?.name ||
            (user.email ? user.email.split('@')[0] : 'NeatList Member'),
          title: recipe.title,
          meal_type: recipe.mealType || 'Dinner',
          prep_minutes: Number(recipe.prepMinutes || 15),
          cook_minutes: Number(recipe.cookMinutes || 20),
          servings: Number(recipe.servings || defaultServings),
          estimated_cost: Number(recipe.estimatedCost || 0),
          ingredients: recipe.ingredients || [],
          instructions: recipe.instructions || [],
          source_url: recipe.sourceUrl || '',
          tags: recipe.tags || [],
          macros: computedMacros,
          micronutrients: computedMicros,
        })
        .select('id')
        .single();
      if (error) throw error;
      showToast(`Shared "${recipe.title}" to Community!`);
      fetchCommunityRecipes();
      return data?.id || null;
    } catch (err) {
      showToast(err.message || 'Could not share recipe.');
      return null;
    }
  };


  const pushUpdateToCommunity = async (recipe) => {
    if (!supabase || !user || !recipe.communityId) return;
    try {
      const { error } = await supabase
        .from('community_recipes')
        .update({
          title: recipe.title,
          meal_type: recipe.mealType || 'Dinner',
          prep_minutes: Number(recipe.prepMinutes || 15),
          cook_minutes: Number(recipe.cookMinutes || 20),
          servings: Number(recipe.baseServings || recipe.servings || 4),
          estimated_cost: Number(recipe.estimatedCost || 0),
          ingredients: recipe.ingredients || [],
          instructions: recipe.instructions || [],
          source_url: recipe.sourceUrl || '',
          tags: recipe.tags || [],
          macros: recipe.macros || null,
          micronutrients: recipe.micronutrients || null,
        })
        .eq('id', recipe.communityId)
        .eq('author_id', user.id);

      if (error) throw error;
      showToast(`Pushed updates for "${recipe.title}" to Community!`);
      fetchCommunityRecipes();
    } catch (err) {
      showToast(err.message || 'Could not push updates to Community.');
    }
  };


  const setMealSpecialStatus = (dayIdx, slot, statusType) => {
    // statusType: 'leftovers' | 'fend'
    const isLeftovers = statusType === 'leftovers';
    const specialMeal = {
      id: `special-${statusType}-${dayIdx}-${slot}`,
      title: isLeftovers ? 'Use Leftovers' : 'Fend for Yourself',
      mealType: slot,
      isSpecial: true,
      specialType: statusType,
      prepMinutes: 0,
      cookMinutes: 0,
      servings: defaultServings,
      baseServings: defaultServings,
      estimatedCost: 0,
      budgetFriendly: true,
      ingredients: [],
      instructions: [
        isLeftovers
          ? 'Enjoy leftovers from an earlier meal this week!'
          : 'Everyone picks their own meal tonight.'
      ],
      tags: [isLeftovers ? 'Leftovers' : 'Flexible'],
    };
    commitMealToPlan(dayIdx, slot, specialMeal);
    showToast(`Marked ${DAYS_OF_WEEK[dayIdx]} ${slot} as "${specialMeal.title}".`);
  };


  const fetchAdminUsers = async () => {
    if (!supabase || !isAdminAccount) return;
    setAdminLoading(true);
    try {
      const { data, error } = await supabase
        .from('user_workspaces')
        .select('user_id, updated_at, data')
        .order('updated_at', { ascending: false });
      if (error) throw error;
      setAdminUsers(data || []);
    } catch (err) {
      showToast(err.message || 'Could not load user workspaces.');
    } finally {
      setAdminLoading(false);
    }
  };

  const startImpersonation = (row) => {
    if (!row || !row.data) return;
    setAdminBackupState(state);
    setImpersonatingUser({
      user_id: row.user_id,
      updated_at: row.updated_at,
      label: row.user_id.slice(0, 8) + '…',
    });
    setState((prev) => ({ ...prev, ...row.data }));
    setTab('plan');
    showToast(`Viewing workspace for ${row.user_id.slice(0, 8)}…`);
  };

  const saveImpersonatedWorkspace = async () => {
    if (!supabase || !isAdminAccount || !impersonatingUser) return;
    try {
      const { error } = await supabase
        .from('user_workspaces')
        .update({ data: { ...state, userEmail: user.email || '', userName: state.household?.[0]?.name || '' }, updated_at: new Date().toISOString() })
        .eq('user_id', impersonatingUser.user_id);
      if (error) throw error;
      showToast(`Saved changes for ${impersonatingUser.label}!`);
      fetchAdminUsers();
    } catch (err) {
      showToast(err.message || 'Could not save user workspace.');
    }
  };

  const exitImpersonation = () => {
    if (adminBackupState) setState(adminBackupState);
    setAdminBackupState(null);
    setImpersonatingUser(null);
    setTab('settings');
    showToast('Returned to your own workspace.');
  };

  const deleteCommunityRecipeDirectly = async (recipe) => {
    if (!supabase || !user) return;
    try {
      let query = supabase.from('community_recipes').delete().eq('id', recipe.id || recipe.communityId);
      if (!(isAdminAccount && adminMode)) {
        query = query.eq('author_id', user.id);
      }
      const { error } = await query;
      if (error) throw error;
      setCommunityRecipes((prev) => prev.filter((r) => r.id !== (recipe.id || recipe.communityId)));
      showToast(`Deleted "${recipe.title}" from Community.`);
      fetchCommunityRecipes();
    } catch (err) {
      showToast(err.message || 'Could not delete community recipe.');
    }
  };

  const startSpotlightTour = () => {
    setTab(TOUR_STEPS[0].tab);
    setTourStep(0);
  };

  const updateCommunityRecipe = async (e) => {
    e.preventDefault();
    if (!supabase || !user || !editingCommunityRecipe) return;
    try {
      const targetId = editingCommunityRecipe.communityId || editingCommunityRecipe.id;
      const updatedIngredients = (editingCommunityRecipe.rawIngredients || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean)
        .map((name) => ({ name, qty: 1, unit: '', price: 0, storeBrandPrice: 0, aisle: 'Pantry', snapEligible: true }));
      const updatedInstructions = (editingCommunityRecipe.instructionsText || '')
        .split('\n')
        .map((line) => line.trim())
        .filter(Boolean);
      const updatedServings = Math.max(1, Number(editingCommunityRecipe.servings) || 4);

      const payload = {
        title: (editingCommunityRecipe.title || '').trim(),
        meal_type: editingCommunityRecipe.mealType || 'Dinner',
        prep_minutes: Number(editingCommunityRecipe.prepMinutes || 15),
        cook_minutes: Number(editingCommunityRecipe.cookMinutes || 20),
        servings: updatedServings,
        ingredients: updatedIngredients,
        instructions: updatedInstructions,
        source_url: (editingCommunityRecipe.sourceUrl || '').trim(),
      };

      const { error } = await supabase
        .from('community_recipes')
        .update(payload)
        .eq('id', targetId)
        .eq('author_id', user.id);
      if (error) throw error;

      const merged = {
        ...editingCommunityRecipe,
        title: payload.title,
        mealType: payload.meal_type,
        prepMinutes: payload.prep_minutes,
        cookMinutes: payload.cook_minutes,
        servings: payload.servings,
        baseServings: payload.servings,
        ingredients: payload.ingredients,
        instructions: payload.instructions,
        sourceUrl: payload.source_url,
      };

      setCommunityRecipes((prev) =>
        prev.map((r) => (r.id === targetId || r.communityId === targetId ? { ...r, ...merged } : r))
      );
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.map((r) =>
          r.communityId === targetId || r.id === editingCommunityRecipe.id ? { ...r, ...merged } : r
        ),
      }));
      setViewingRecipe((v) =>
        v && (v.recipe.communityId === targetId || v.recipe.id === targetId)
          ? { ...v, recipe: { ...v.recipe, ...merged }, servings: payload.servings }
          : v
      );
      setEditingCommunityRecipe(null);
      showToast(`Updated "${payload.title}" for the entire Community!`);
      fetchCommunityRecipes();
    } catch (err) {
      showToast(err.message || 'Could not update community recipe.');
    }
  };

  const handleCalculateNutrition = async (recipe) => {
    if (!recipe || !Array.isArray(recipe.ingredients) || recipe.ingredients.length === 0) {
      showToast('Add ingredients first to calculate nutrition.');
      return;
    }
    try {
      showToast('Calculating nutrition via USDA...');
      const res = await fetch(
        'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/recipe-nutrition',
        {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            ingredients: recipe.ingredients,
            servings: recipe.servings || defaultServings,
          }),
        }
      );
      if (!res.ok) throw new Error('Nutrition lookup failed');
      const data = await res.json();
      const updated = {
        ...recipe,
        macros: data.macros || recipe.macros,
        micronutrients: data.micronutrients || recipe.micronutrients,
      };
      setViewingRecipe((v) => (v ? { ...v, recipe: updated } : v));
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.map((r) => (r.id === recipe.id ? updated : r)),
      }));
      setCommunityRecipes((prev) =>
        prev.map((r) => (r.id === recipe.id ? updated : r))
      );
      showToast('Macros & micronutrients updated!');
    } catch (err) {
      console.error('Nutrition calculation error:', err);
      showToast('Could not calculate nutrition right now.');
    }
  };

  const unshareRecipeFromCommunity = async (recipe) => {
    if (!supabase || !user || !recipe.communityId) return;
    try {
      const { error } = await supabase
        .from('community_recipes')
        .delete()
        .eq('id', recipe.communityId)
        .eq('author_id', user.id);
      if (error) throw error;
      setState((prev) => ({
        ...prev,
        recipes: prev.recipes.map((r) =>
          r.id === recipe.id ? { ...r, communityId: null, sharedToCommunity: false } : r
        ),
      }));
      showToast(`Removed "${recipe.title}" from Community.`);
      fetchCommunityRecipes();
    } catch (err) {
      showToast(err.message || 'Could not remove shared recipe.');
    }
  };

  const addCommunityToMyBook = (recipe) => {
    const alreadyExists = state.recipes.some(
      (r) => r.title.toLowerCase() === recipe.title.toLowerCase()
    );
    if (alreadyExists) {
      showToast(`"${recipe.title}" is already in your Recipe Book.`);
      return;
    }
    const copy = {
      ...recipe,
      id: `comm-copy-${Date.now()}`,
      folder: 'Favorites',
      sharedToCommunity: false,
      communityId: null,
    };
    setState((prev) => ({ ...prev, recipes: [copy, ...prev.recipes] }));
    showToast(`Added "${recipe.title}" to My Book!`);
  };

  const deleteRecipeFromBook = async (recipe) => {
    // 1. Delete from Community FIRST (if logged in and shared)
    if (supabase && user && (recipe.sharedToCommunity || recipe.communityId)) {
      try {
        let query = supabase
          .from('community_recipes')
          .delete()
          .eq('author_id', user.id);

        if (recipe.communityId) {
          query = query.eq('id', recipe.communityId);
        } else {
          // Fallback if an older local copy lost its communityId
          query = query.eq('title', recipe.title);
        }

        const { error } = await query;
        if (error) {
          console.error('Community delete failed:', error);
          showToast('Could not remove from Community — check your permissions.');
          return;
        }
        fetchCommunityRecipes();
      } catch (err) {
        console.error('Community delete error:', err);
        showToast('Could not reach Community to delete recipe.');
        return;
      }
    }

    // 2. Remove from My Book and any planned meals
    setState((prev) => ({
      ...prev,
      recipes: prev.recipes.filter((r) => r.id !== recipe.id),
      plan: prev.plan.map((d) => ({
        ...d,
        meals: Object.fromEntries(
          Object.entries(d.meals || {}).map(([slot, m]) => [
            slot,
            m && m.id === recipe.id ? null : m,
          ])
        ),
      })),
    }));

    showToast(
      recipe.sharedToCommunity || recipe.communityId
        ? `Deleted "${recipe.title}" from My Book & Community.`
        : `Deleted "${recipe.title}" from My Book.`
    );
  };

  const handleFetchPinterestUrl = async () => {
    const rawUrl = (pinForm.pinUrl || '').trim();
    if (!rawUrl) {
      showToast('Paste any recipe URL first.');
      return;
    }
    try {
      showToast('NeatFetch is grabbing your recipe...');
      const res = await fetch(
        `https://qsudzimahgzeamahewkw.supabase.co/functions/v1/pinterest-import?url=${encodeURIComponent(rawUrl)}`
      );
      if (!res.ok) throw new Error(`Import failed (${res.status})`);
      const data = await res.json();
      const hasIngs = Array.isArray(data.ingredients) && data.ingredients.length > 0;
      const hasSteps = Array.isArray(data.instructions) && data.instructions.length > 0;
      const isEmptyTikTok =
        (data.source === 'tiktok' || /tiktok\.com/i.test(rawUrl)) &&
        !String(data.description || '').trim() &&
        !hasIngs &&
        !hasSteps;

      if (isEmptyTikTok) {
        setCaptionMode(true);
        setImportWarning(
          "TikTok blocked automatic caption access for this video. Copy the description or pinned comment from TikTok, paste it in the box below, and tap 'Parse Caption into Recipe'."
        );
        setPinForm((p) => ({
          ...p,
          title: p.title || '',
          description: p.description || '',
          rawIngredients: '',
          instructionsText: '',
        }));
        showToast("Couldn't auto-import from TikTok — paste the caption below.");
        return;
      }
      setImportWarning('');

      const fetchedIngs = hasIngs ? data.ingredients : ['View link for recipe'];
      const fetchedSteps = hasSteps ? data.instructions : ['View link for recipe'];
      const rawYield = data.servings ?? data.recipeYield ?? data.yield;
      const parsedServings = (() => {
        if (typeof rawYield === 'number' && rawYield > 0) return rawYield;
        const m = String(rawYield || '').match(/(\d+)/);
        return m ? Number(m[1]) : null;
      })();
      setPinForm((p) => ({
        ...p,
        title: (data.title || p.title || '').split('|')[0].trim(),
        mealType: /cookie|cake|brownie|pie|dessert|muffin|cupcake|fudge|pudding/i.test(data.title || p.title || '') ? 'Dessert' : p.mealType,
        description: data.description || p.description,
        servings: parsedServings || p.servings || 4,
        rawIngredients: fetchedIngs.join('\n'),
        instructionsText: fetchedSteps.join('\n'),
      }));
      showToast('NeatFetch pulled your recipe details!');
    } catch (err) {
      console.warn('NeatFetch failed:', err);
      setCaptionMode(true);
      setImportWarning(
        "NeatFetch couldn't automatically pull recipe details from that link. Copy and paste the recipe text or video caption below, then tap 'Parse Caption into Recipe'."
      );
      showToast('NeatFetch could not auto-fetch that link. Paste the details below instead.');
    }
  };

  const handleLogout = async () => {
    if (supabase) await supabase.auth.signOut();
    setUser(null);
    setShowWelcome(true);
    showToast('Logged out.');
  };

  const ingredientCatalog = useMemo(() => buildIngredientCatalog(state.recipes), [state.recipes]);

  const getDaySlots = (dayObj) =>
    Array.isArray(dayObj.activeSlots) ? dayObj.activeSlots : MEAL_SLOTS;

  const cartItems = useMemo(() => {
    const map = {};
    state.plan.forEach((dayObj) => {
      const slots = getDaySlots(dayObj);
      slots.forEach((slot) => {
        const meal = dayObj.meals[slot];
        if (!meal) return;
        const baseServings = Number(meal.baseServings || meal.servings || defaultServings);
        const factor = Number(meal.servings || defaultServings) / Math.max(1, baseServings);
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
  }, [state.plan, state.checkedItems, state.storeBrandMap, state.pantryMap]);

  const summary = useMemo(
    () => computeCartSummary(cartItems, state.snapOnly),
    [cartItems, state.snapOnly]
  );

  const plannedMealsCount = useMemo(() => {
    let count = 0;
    state.plan.forEach((d) => {
      getDaySlots(d).forEach((s) => {
        if (d.meals[s]) count += 1;
      });
    });
    return count;
  }, [state.plan]);

  const budgetPct = Math.min(
    100,
    Math.round((summary.displayTotal / Math.max(1, state.weeklyBudget)) * 100)
  );
  const isOverBudget = summary.displayTotal > state.weeklyBudget;

  const getDinnerIdsOnPlan = (excludeDayIdx = -1) => {
    const ids = new Set();
    state.plan.forEach((d, idx) => {
      if (idx !== excludeDayIdx && d.meals.Dinner?.id) ids.add(d.meals.Dinner.id);
    });
    return ids;
  };

  const commitMealToPlan = (dayIdx, slot, recipe, skipBudgetCheck = false) => {
    const mealCost = getRecipeScaledCost(recipe, recipe.servings || defaultServings);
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
      plan: prev.plan.map((d, i) => {
        if (i !== dayIdx) return d;
        const currentSlots = getDaySlots(d);
        const nextSlots = currentSlots.includes(slot) ? currentSlots : [...currentSlots, slot];
        return {
          ...d,
          activeSlots: nextSlots,
          meals: { ...d.meals, [slot]: recipe },
        };
      }),
    }));
    showToast(`Added "${recipe.title}" to ${DAYS_OF_WEEK[dayIdx]} ${slot}`);
  };

  const toggleDaySlot = (dayIdx, slot) => {
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d, i) => {
        if (i !== dayIdx) return d;
        const currentSlots = getDaySlots(d);
        const exists = currentSlots.includes(slot);
        return {
          ...d,
          activeSlots: exists
            ? currentSlots.filter((s) => s !== slot)
            : [...currentSlots, slot],
          meals: exists ? { ...d.meals, [slot]: null } : d.meals,
        };
      }),
    }));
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
      return getRecipeConflicts(r, state.household).allergies.length === 0;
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
      const slots = getDaySlots(dayObj);
      if (dayObj.locked) {
        slots.forEach((slot) => {
          if (dayObj.meals[slot]) {
            runningCost += getRecipeScaledCost(dayObj.meals[slot], dayObj.meals[slot].servings || 4);
            if (slot === 'Dinner') usedDinners.add(dayObj.meals[slot].id);
          }
        });
        return dayObj;
      }

      const nextMeals = { ...dayObj.meals };
      slots.forEach((slot) => {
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

    setState((prev) => ({ ...prev, weeklyBudget: budget, plan: nextPlan }));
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
      const slots = getDaySlots(d);
      const nextMeals = { Breakfast: null, Lunch: null, Dinner: null, Snack: null, Dessert: null };
      slots.forEach((slot) => {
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
    setState((prev) => ({ ...prev, plan: createEmptyPlan(DAYS_OF_WEEK), checkedItems: {} }));
    showToast('Cleared list & grocery cart.');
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
      servings: defaultServings,
      estimatedCost: estCost,
      budgetFriendly: estCost <= 20,
      allergens: [],
      tags: ['Custom'],
      sourceUrl: '',
      folder: 'Favorites',
      ingredients: customIngs,
      instructions: customInstructions.split('\n').map((l) => l.trim()).filter(Boolean),
    };

    if (saveToBook) {
      setState((prev) => ({ ...prev, recipes: [recipeObj, ...prev.recipes] }));
      if (shareCustomToCommunity) {
        publishRecipeToCommunity(recipeObj).then((cid) => {
          if (cid) {
            setState((prev) => ({
              ...prev,
              recipes: prev.recipes.map((r) =>
                r.id === recipeObj.id ? { ...r, sharedToCommunity: true, communityId: cid } : r
              ),
            }));
          }
        });
      }
      setShareCustomToCommunity(false);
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
    const formattedIngs = normalizeIngredientsText(pinForm.rawIngredients);
    if (!formattedIngs.trim()) return;
    const manualMacros =
      pinForm.cal || pinForm.protein || pinForm.carbs || pinForm.fat
        ? {
            calories: Number(pinForm.cal) || 0,
            protein: Number(pinForm.protein) || 0,
            carbs: Number(pinForm.carbs) || 0,
            fat: Number(pinForm.fat) || 0,
          }
        : null;
    const manualMicros =
      pinForm.fiber || pinForm.sugar || pinForm.sodium || pinForm.potassium
        ? {
            fiber: Number(pinForm.fiber) || 0,
            sugar: Number(pinForm.sugar) || 0,
            sodium: Number(pinForm.sodium) || 0,
            potassium: Number(pinForm.potassium) || 0,
          }
        : null;
    const parsed = parsePinterestRecipe({ ...pinForm, rawIngredients: formattedIngs });
    const newRecipe = {
      ...parsed,
      description: (pinForm.description || '').trim(),
      sourceUrl: pinModalMode === 'manual' ? '' : (pinForm.pinUrl || '').trim(),
      baseServings: Number(pinForm.servings) || 4,
      ...(manualMacros
        ? {
            calories: manualMacros.calories,
            protein: manualMacros.protein,
            carbs: manualMacros.carbs,
            fat: manualMacros.fat,
            macros: manualMacros,
            macrosVerified: true,
          }
        : {}),
      ...(manualMicros ? { micronutrients: manualMicros } : {}),
    };
    setState((prev) => ({ ...prev, recipes: [newRecipe, ...prev.recipes] }));
    if (sharePinToCommunity) {
      publishRecipeToCommunity(newRecipe).then((cid) => {
        if (cid) {
          setState((prev) => ({
            ...prev,
            recipes: prev.recipes.map((r) =>
              r.id === newRecipe.id ? { ...r, sharedToCommunity: true, communityId: cid } : r
            ),
          }));
        }
      });
    }
    const chosenFolder =
      pinForm.folder === '__NEW__'
        ? (pinForm.newFolderName || '').trim() || 'Favorites'
        : (pinForm.folder || 'Favorites');
    newRecipe.folder = chosenFolder;
    setState((prev) => ({
      ...prev,
      folders: prev.folders.includes(chosenFolder)
        ? prev.folders
        : [...prev.folders, chosenFolder],
      recipes: prev.recipes.map((r) =>
        r.id === newRecipe.id ? { ...r, folder: chosenFolder } : r
      ),
    }));
    setSharePinToCommunity(false);
    setPinForm({
      title: '',
      pinUrl: '',
      description: '',
      folder: '',
      newFolderName: '',
      mealType: 'Dinner',
      prepMinutes: 15,
      cookMinutes: 20,
      servings: 4,
      rawIngredients: '',
      instructionsText: '',
    });
    setPinModalOpen(false);
    showToast(`Saved "${newRecipe.title}" to "${chosenFolder}" in Recipe Book!`);
  };

  const saveMember = (e) => {
    e.preventDefault();
    const entry = {
      id: memberForm.id || `m-${Date.now()}`,
      name: memberForm.name.trim() || 'Family Member',
      role: memberForm.role,
      allergies: memberForm.allergies,
      dislikes: memberForm.dislikes,
      favorites: memberForm.favorites,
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
        (r.tags || []).includes(selectedFolder) ||
        (selectedFolder === 'High-Protein / Low-Carb' &&
          r.macros &&
          r.macros.protein >= 28 &&
          r.macros.carbs <= 15) ||
        (selectedFolder === 'Budget Meals' && r.budgetFriendly) ||
        (selectedFolder === 'Quick Weeknights' && r.prepMinutes + (r.cookMinutes || 0) <= 25);
      const q = bookSearch.trim().toLowerCase();
      const matchSearch =
        !q ||
        r.title.toLowerCase().includes(q) ||
        r.mealType.toLowerCase().includes(q) ||
        (r.ingredients || []).some((i) => i.name.toLowerCase().includes(q));
      const matchQuick =
        quickFilter === 'all' ||
        (quickFilter === 'highProtein' && (r.macros?.protein || r.protein || 0) >= 30) ||
        (quickFilter === 'under30' && ((r.prepMinutes || 0) + (r.cookMinutes || 0)) <= 30) ||
        (quickFilter === 'favorites' && favoriteIds.includes(r.id));
      return matchFolder && matchSearch && matchQuick;
    });
  }, [state.recipes, selectedFolder, bookSearch, quickFilter, favoriteIds]);

  const matchingCatalogIngs = useMemo(() => {
    const q = ingredientSearch.trim().toLowerCase();
    return ingredientCatalog.filter((i) => !q || i.name.toLowerCase().includes(q)).slice(0, 18);
  }, [ingredientCatalog, ingredientSearch]);

  const setAllDaysExpanded = (val) => {
    setExpandedDays(DAYS_OF_WEEK.reduce((acc, d) => ({ ...acc, [d]: val }), {}));
  };

  const toggleAllSlotType = (slot) => {
    const allHaveSlot = state.plan.every((d) => getDaySlots(d).includes(slot));
    setState((prev) => ({
      ...prev,
      plan: prev.plan.map((d) => {
        const currentSlots = getDaySlots(d);
        if (allHaveSlot) {
          return {
            ...d,
            activeSlots: currentSlots.filter((s) => s !== slot),
            meals: { ...d.meals, [slot]: null },
          };
        }
        return {
          ...d,
          activeSlots: currentSlots.includes(slot) ? currentSlots : [...currentSlots, slot],
        };
      }),
    }));
    showToast(allHaveSlot ? `Deselected ${slot} from all days` : `Enabled ${slot} for all days`);
  };

  if (showWelcome) {
    return (
      <WelcomePage
        theme={theme}
        user={user}
        supabaseReady={Boolean(supabase)}
        onEnterApp={() => setShowWelcome(false)}
        onAuthSuccess={handleWelcomeAuth}
      />
    );
  }

  return (
    <div
      className="min-h-screen pb-24 transition-colors"
      style={{ backgroundColor: theme.bg, color: isLight ? '#0F172A' : '#F8FAFC' }}
    >
      {/* Top Header */}
      <header
        className={`sticky top-0 z-20 px-4 py-3 border-b backdrop-blur-xl ${borderClass}`}
        style={{ backgroundColor: isLight ? 'rgba(255,255,255,0.92)' : 'rgba(15,27,45,0.9)' }}
      >
        <div className="max-w-lg mx-auto">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <img
                src="./icon-192.png"
                alt="NeatList"
                className="w-8 h-8 rounded-xl object-cover shadow-lg shrink-0"
              />
              <h1 className="text-base font-extrabold tracking-tight leading-none truncate">
                NeatList
              </h1>
            </div>

            <div className="flex items-center gap-1.5 shrink-0">
              {/* Account pill with user's display name or "Guest" */}
              <div className="relative">
                <button
                  type="button"
                  onClick={() => setAccountMenuOpen((v) => !v)}
                  className={`inline-flex items-center gap-1.5 text-[11px] font-bold px-2.5 py-1.5 rounded-full border ${
                    user
                      ? 'bg-emerald-500/15 text-emerald-500 border-emerald-500/40'
                      : `${borderClass} ${mutedText}`
                  }`}
                >
                  <UserCheck className="w-3.5 h-3.5 shrink-0" />
                  <span className="max-w-[110px] truncate">
                    {user
                      ? user.user_metadata?.first_name ||
                        user.user_metadata?.display_name ||
                        user.user_metadata?.full_name ||
                        user.user_metadata?.name ||
                        (user.email ? user.email.split('@')[0] : 'Account')
                      : 'Guest'}
                  </span>
                </button>

                {accountMenuOpen && (
                  <>
                    <div
                      className="fixed inset-0 z-30"
                      onClick={() => setAccountMenuOpen(false)}
                    />
                    <div
                      className={`absolute right-0 mt-1.5 w-44 rounded-xl border ${borderClass} shadow-xl p-1.5 z-40 space-y-1`}
                      style={{ backgroundColor: theme.surface }}
                    >
                      {user ? (
                        <>
                          <div className={`px-2.5 py-1 text-[10px] truncate ${mutedText}`}>
                            {user.email || 'Signed in'}
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAccountMenuOpen(false);
                              handleLogout();
                            }}
                            className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold text-rose-500 hover:bg-rose-500/10"
                          >
                            Sign Out
                          </button>
                        </>
                      ) : (
                        <button
                          type="button"
                          onClick={() => {
                            setAccountMenuOpen(false);
                            setAuthMode('login');
                            setAuthError('');
                            setAuthModalOpen(true);
                          }}
                          className="w-full text-left px-2.5 py-1.5 rounded-lg text-xs font-bold hover:bg-slate-500/10"
                        >
                          Sign In
                        </button>
                      )}
                    </div>
                  </>
                )}
              </div>

              {/* SNAP toggle — shown only on Plan and Cart tabs */}
              {(tab === 'plan' || tab === 'cart') && (
                <button
                  type="button"
                  onClick={() => setState((p) => ({ ...p, snapOnly: !p.snapOnly }))}
                  className="text-[10px] font-bold px-2.5 py-1.5 rounded-full border shrink-0"
                  style={{
                    backgroundColor: state.snapOnly ? theme.accent : 'transparent',
                    color: state.snapOnly ? theme.accentText : theme.accent,
                    borderColor: theme.accent,
                  }}
                >
                  {state.snapOnly ? 'SNAP' : 'ALL'}
                </button>
              )}
            </div>
          </div>
        </div>
      </header>

      <main className="px-4 py-4 max-w-lg mx-auto space-y-4">
        <div className="rounded-2xl p-3 border border-amber-500/30 bg-amber-500/10 flex items-start gap-2.5 text-[11px]">
          <ShieldAlert className="w-4 h-4 text-amber-400 shrink-0 mt-0.5" />
          <span>
            Always verify ingredient labels for allergies and final SNAP/EBT tags inside your
            grocery store app before pickup.
          </span>
        </div>

        {/* PLAN TAB */}
        {tab === 'plan' && (
          <div className="space-y-3">
            <div
              className={`rounded-2xl p-3 border ${borderClass} flex flex-wrap items-center justify-between gap-2`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => setAllDaysExpanded(true)}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${borderClass}`}
                >
                  Expand All
                </button>
                <button
                  type="button"
                  onClick={repeatLastWeekPlan}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${borderClass}`}
                  style={{ color: theme.accent }}
                >
                  Repeat Week
                </button>
                <button
                  onClick={() => setAllDaysExpanded(false)}
                  className={`text-[10px] font-bold px-2.5 py-1 rounded-lg border ${borderClass}`}
                >
                  Collapse All
                </button>
              </div>
              <div className="flex items-center gap-1.5">
                <button
                  onClick={() => {
                    setAutoFillBudgetInput(state.weeklyBudget || 150);
                    setAutoFillModalOpen(true);
                  }}
                  className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-lg"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  <Wand2 className="w-3 h-3" /> Auto-Fill
                </button>
                {plannedMealsCount > 0 && (
                  <>
                    <button
                      onClick={rerollUnlocked}
                      className={`p-1.5 rounded-lg border ${borderClass}`}
                      title="Re-roll unlocked days"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={clearEntireList}
                      className="p-1.5 rounded-lg border border-rose-500/40 text-rose-400"
                      title="Clear list"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </>
                )}
              </div>
            </div>

            {/* Global Meal Slot Select / Deselect All */}
            <div
              className={`rounded-2xl p-2.5 border ${borderClass} flex flex-wrap items-center gap-1.5`}
              style={{ backgroundColor: theme.card }}
            >
              <span className={`text-[10px] font-bold uppercase tracking-wider mr-1 ${mutedText}`}>
                All Days:
              </span>
              {MEAL_SLOTS.map((slot) => {
                const allActive = state.plan.every((d) => getDaySlots(d).includes(slot));
                return (
                  <button
                    key={slot}
                    type="button"
                    onClick={() => toggleAllSlotType(slot)}
                    className={`text-[10px] font-bold px-2.5 py-1 rounded-full border transition ${
                      allActive ? '' : 'opacity-50'
                    }`}
                    style={{
                      backgroundColor: allActive ? `${theme.accent}22` : 'transparent',
                      borderColor: allActive ? theme.accent : 'rgba(148,163,184,0.3)',
                      color: allActive ? theme.accent : undefined,
                    }}
                    title={allActive ? `Deselect ${slot} from all days` : `Select ${slot} for all days`}
                  >
                    {allActive ? '✓ ' : '+ '}
                    {slot}
                  </button>
                );
              })}
            </div>

            {plannedMealsCount === 0 && (
              <div
                className={`rounded-2xl p-5 border border-dashed ${borderClass} text-center space-y-1.5`}
                style={{ backgroundColor: theme.card }}
              >
                <p className="font-extrabold text-sm">Your weekly list is empty (0 meals)</p>
                <p className={`text-xs ${mutedText}`}>
                  Expand any day to toggle meal slots, create a custom meal, generate an idea, or
                  tap <strong>Auto-Fill</strong>.
                </p>
              </div>
            )}

            <div className="space-y-2.5">
              {state.plan.map((dayObj, dayIdx) => {
                const isExpanded = Boolean(expandedDays[dayObj.day]);
                const daySlots = getDaySlots(dayObj);
                const filledCount = daySlots.filter((s) => dayObj.meals[s]).length;
                return (
                  <div
                    key={dayObj.day}
                    className={`rounded-2xl border ${borderClass} overflow-hidden`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <div className="px-3.5 py-3 flex items-center justify-between gap-2">
                      <button
                        onClick={() =>
                          setExpandedDays((p) => ({ ...p, [dayObj.day]: !p[dayObj.day] }))
                        }
                        className="flex-1 flex items-center gap-2 text-left"
                      >
                        {isExpanded ? (
                          <ChevronUp className="w-4 h-4 opacity-70" />
                        ) : (
                          <ChevronDown className="w-4 h-4 opacity-70" />
                        )}
                        <span
                          className="text-xs font-extrabold uppercase tracking-wider"
                          style={{ color: theme.accent }}
                        >
                          {dayObj.day}
                        </span>
                        <span className={`text-[10px] ${mutedText}`}>
                          ({filledCount}/{daySlots.length} planned)
                        </span>
                      </button>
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

                    {isExpanded && (
                      <div className="px-3.5 pb-3.5 space-y-2.5 border-t border-white/5 pt-2.5">
                        {/* Per-Day Meal Slot Toggles */}
                        <div className="flex flex-wrap gap-1.5">
                          {MEAL_SLOTS.map((slot) => {
                            const active = daySlots.includes(slot);
                            return (
                              <button
                                key={slot}
                                onClick={() => toggleDaySlot(dayIdx, slot)}
                                className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border transition ${
                                  active ? '' : 'opacity-45'
                                }`}
                                style={{
                                  backgroundColor: active ? `${theme.accent}22` : 'transparent',
                                  borderColor: active ? theme.accent : 'rgba(148,163,184,0.3)',
                                  color: active ? theme.accent : undefined,
                                }}
                              >
                                {active ? '✓ ' : '+ '}
                                {slot}
                              </button>
                            );
                          })}
                        </div>

                        {daySlots.length === 0 ? (
                          <p className={`text-[11px] italic ${mutedText}`}>
                            No meal slots active for {dayObj.day}. Tap a pill above to add one.
                          </p>
                        ) : (
                          <div className="space-y-2">
                            {daySlots.map((slot) => {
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
                                        type="button"
                                        onClick={() => setMealSpecialStatus(dayIdx, slot, 'leftovers')}
                                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${borderClass} hover:opacity-80`}
                                        title="Mark as Use Leftovers (skipped by Auto-Fill)"
                                      >
                                        Leftovers
                                      </button>
                                      <button
                                        type="button"
                                        onClick={() => setMealSpecialStatus(dayIdx, slot, 'fend')}
                                        className={`text-[10px] font-bold px-2 py-1 rounded-lg border ${borderClass} hover:opacity-80`}
                                        title="Mark as Fend for Yourself (skipped by Auto-Fill)"
                                      >
                                        Fend
                                      </button>
                                      <button
                                        onClick={() => generateIdeaForSlot(dayIdx, slot)}
                                        className="text-[10px] font-bold px-2.5 py-1 rounded-lg border border-cyan-500/40 text-cyan-400"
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
                                        style={{
                                          backgroundColor: theme.accent,
                                          color: theme.accentText,
                                        }}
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
                                        servings: meal.servings || defaultServings,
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
                                      Serves {meal.servings || defaultServings} • Prep {meal.prepMinutes}m • Cook{' '}
                                      {meal.cookMinutes || 0}m • Est. $
                                      {getRecipeScaledCost(meal, meal.servings || defaultServings).toFixed(2)}
                                    </p>
                                    {meal.macros && (
                                      <p className="text-[10px] font-semibold text-cyan-400">
                                        {meal.macros.calories} cal • {meal.macros.protein}g P •{' '}
                                        {meal.macros.carbs}g C • {meal.macros.fat}g F
                                      </p>
                                    )}
                                  </button>
                                  <button
                                    onClick={() => removeMealFromPlan(dayIdx, slot)}
                                    className="p-1.5 rounded-lg text-rose-400 hover:bg-rose-500/20"
                                  >
                                    <Trash2 className="w-3.5 h-3.5" />
                                  </button>
                                </div>
                              );
                            })}
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* RECIPE BOOK TAB */}
        {tab === 'book' && (
          <div className="space-y-3">
            {/* My Book vs Community Toggle Button */}
            <div
              className={`p-1 rounded-2xl border ${borderClass} grid grid-cols-2 gap-1`}
              style={{ backgroundColor: theme.card }}
            >
              <button
                type="button"
                onClick={() => setBookView('mine')}
                className="py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                style={{
                  backgroundColor: bookView === 'mine' ? theme.accent : 'transparent',
                  color: bookView === 'mine' ? theme.accentText : undefined,
                }}
              >
                <BookOpen className="w-3.5 h-3.5" />
                <span>My Book ({state.recipes.length})</span>
              </button>
              <button
                type="button"
                onClick={() => setBookView('community')}
                className="py-2 rounded-xl text-xs font-extrabold flex items-center justify-center gap-1.5 transition"
                style={{
                  backgroundColor: bookView === 'community' ? theme.accent : 'transparent',
                  color: bookView === 'community' ? theme.accentText : undefined,
                }}
              >
                <Globe className="w-3.5 h-3.5" />
                <span>Community ({communityRecipes.length})</span>
              </button>
            </div>

            {/* Add Recipe Manually OR Import via NeatFetch */}
            <div className="grid grid-cols-2 gap-2">
              <button
                type="button"
                onClick={() => {
                  setImportWarning('');
                  setCaptionMode(false);
                  setPinModalMode('manual');
                  setPinForm({
                    title: '',
                    pinUrl: '',
                    description: '',
                    folder: selectedFolder !== 'All Recipes' ? selectedFolder : 'Favorites',
                    newFolderName: '',
                    mealType: 'Dinner',
                    prepMinutes: 15,
                    cookMinutes: 20,
                    servings: 4,
                    rawIngredients: '',
                    instructionsText: '',
                  });
                  setPinModalOpen(true);
                }}
                className="flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl text-xs font-extrabold shadow-sm hover:opacity-90"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <Plus className="w-4 h-4" />
                <span>Add Recipe</span>
              </button>

              <button
                type="button"
                onClick={() => {
                  setImportWarning('');
                  setPinModalMode('import');
                  setPinModalOpen(true);
                }}
                className={`flex items-center justify-center gap-1.5 px-3 py-2.5 rounded-xl border ${borderClass} text-xs font-extrabold hover:opacity-90`}
                style={{ backgroundColor: theme.card }}
              >
                <Link2 className="w-3.5 h-3.5" style={{ color: theme.accent }} />
                <span>Import URL / Text</span>
              </button>
            </div>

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

            {/* Quick-Filter Chips */}
            <div className="flex gap-1.5 overflow-x-auto pb-0.5">
              {[
                { id: 'all', label: 'All' },
                { id: 'highProtein', label: 'High Protein (30g+)' },
                { id: 'under30', label: 'Under 30 Min' },
                { id: 'favorites', label: `Favorites (${favoriteIds.length})` },
              ].map((chip) => {
                const active = quickFilter === chip.id;
                return (
                  <button
                    key={chip.id}
                    type="button"
                    onClick={() => setQuickFilter(chip.id)}
                    className={`shrink-0 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                      active ? 'border-transparent' : borderClass
                    }`}
                    style={
                      active
                        ? { backgroundColor: theme.accent, color: theme.accentText }
                        : { backgroundColor: theme.card }
                    }
                  >
                    {chip.label}
                  </button>
                );
              })}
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

            {bookView === 'community' ? (
              <div className="space-y-2.5">
                <div className="rounded-xl p-2.5 border border-cyan-500/30 bg-cyan-500/10 flex items-center justify-between gap-2 text-[11px]">
                  <span>
                    Browse recipes shared by other <strong>NeatList</strong> users. Always verify
                    ingredients for allergies.
                  </span>
                  <button
                    type="button"
                    onClick={fetchCommunityRecipes}
                    className="p-1.5 rounded-lg bg-white/10 hover:bg-white/20 shrink-0"
                    title="Refresh Community"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                  </button>
                </div>

                {communityLoading ? (
                  <p className={`text-center text-xs py-6 ${mutedText}`}>
                    Loading community recipes...
                  </p>
                ) : communityRecipes.length === 0 ? (
                  <div
                    className={`rounded-2xl p-6 border border-dashed ${borderClass} text-center space-y-1.5`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <p className="text-xs font-bold">No community recipes shared yet</p>
                    <p className={`text-[11px] ${mutedText}`}>
                      Switch to <strong>My Book</strong> and opt in on any recipe to share it
                      sitewide.
                    </p>
                  </div>
                ) : (
                  communityRecipes
                    .filter(
                      (r) =>
                        !bookSearch.trim() ||
                        r.title.toLowerCase().includes(bookSearch.trim().toLowerCase()) ||
                        r.mealType.toLowerCase().includes(bookSearch.trim().toLowerCase())
                    )
                    .map((r) => {
                      const conflicts = getRecipeConflicts(r, state.household);
                      return (
                        <div
                          key={r.id}
                          className={`rounded-2xl p-3 border ${borderClass} space-y-2`}
                          style={{ backgroundColor: theme.card }}
                        >
                          {r?.imageUrl && (
                            <div
                              className={`w-full h-40 rounded-xl overflow-hidden -mt-1 mb-2 border ${borderClass}`}
                            >
                              <img
                                src={r.imageUrl}
                                alt={r.title || 'Community recipe'}
                                className="w-full h-full object-cover"
                                loading="lazy"
                              />
                            </div>
                          )}
              <div className="flex items-start justify-between gap-2">
                            <button
                              onClick={() =>
                                setViewingRecipe({ recipe: r, servings: defaultServings })
                              }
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
                                By {r.authorLabel} • {r.mealType} • Prep {r.prepMinutes}m • Est. $
                                {Number(r.estimatedCost).toFixed(2)}
                              </p>
                            </button>
                            {state.recipes.some(
                              (saved) =>
                                saved.communityId === r.communityId ||
                                saved.id === r.id ||
                                (saved.title || '').trim().toLowerCase() ===
                                  (r.title || '').trim().toLowerCase()
                            ) ? (
                              <span
                                className={`shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-bold border ${borderClass} opacity-70`}
                              >
                                In My Book
                              </span>
                            ) : (
                              <button
                                type="button"
                                onClick={() => addCommunityToMyBook(r)}
                                className="shrink-0 inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold"
                                style={{ backgroundColor: theme.accent, color: theme.accentText }}
                              >
                                <BookmarkPlus className="w-3.5 h-3.5" />
                                <span>Add to My Book</span>
                              </button>
                            )}
                          </div>
                        </div>
                      );
                    })
                )}
              </div>
            ) : (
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
                        onClick={() => setViewingRecipe({ recipe: r, servings: defaultServings })}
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
                        {r.macros && (
                          <p className="text-[10px] font-semibold text-cyan-400 mt-0.5">
                            {r.macros.calories} cal • {r.macros.protein}g P • {r.macros.carbs}g C •{' '}
                            {r.macros.fat}g F
                          </p>
                        )}
                        {(r.tags || []).length > 0 && (
                          <div className="flex flex-wrap gap-1 mt-1">
                            {r.tags.slice(0, 3).map((t) => (
                              <span
                                key={t}
                                className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-white/10"
                              >
                                {t}
                              </span>
                            ))}
                          </div>
                        )}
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
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => deleteRecipeFromBook(r)}
                        className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border border-rose-500/40 text-rose-400 hover:bg-rose-500/15"
                        title="Delete recipe from My Book"
                      >
                        <Trash2 className="w-3 h-3" />
                        <span>Delete</span>
                      </button>
                      <div className="flex items-center gap-1.5">
                        {r.sharedToCommunity && r.communityId && (
                          <button
                            type="button"
                            onClick={() => pushUpdateToCommunity(r)}
                            className="inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/15"
                            title="Push your latest changes to the Community copy"
                          >
                            <RefreshCw className="w-3 h-3" />
                            <span>Push Update</span>
                          </button>
                        )}
                        {!RECIPE_POOL.some((builtIn) => builtIn.id === r.id) && (
                          <button
                            type="button"
                            onClick={() => {
                              if (r.sharedToCommunity && r.communityId) {
                                unshareRecipeFromCommunity(r);
                              } else {
                                publishRecipeToCommunity(r).then((cid) => {
                                  if (cid) {
                                    setState((prev) => ({
                                      ...prev,
                                      recipes: prev.recipes.map((x) =>
                                        x.id === r.id
                                          ? { ...x, sharedToCommunity: true, communityId: cid }
                                          : x
                                      ),
                                    }));
                                  }
                                });
                              }
                            }}
                            className={`inline-flex items-center gap-1 text-[10px] font-bold px-2.5 py-1 rounded-full border ${
                              r.sharedToCommunity
                                ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                                : borderClass
                            }`}
                          >
                            <Share2 className="w-3 h-3" />
                            <span>{r.sharedToCommunity ? 'Shared (Opt Out)' : 'Share to Community'}</span>
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
            )}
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
              {state.krogerConnected && (
                <button
                  type="button"
                  onClick={() => setConfirmPushOpen(true)}
                  className="w-full py-2.5 rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Review &amp; Push {cartItems.length + customCartItems.length} Items to Kroger
                </button>
              )}

              {false && state.krogerConnected && (
                <button
                  onClick={async () => {
                    const token = await getValidKrogerToken();
                    if (!token) {
                      showToast('Kroger connection needs refresh. Reconnect in Settings.');
                      return;
                    }
                    try {
                      showToast('Matching ingredients & pushing to Kroger...');
                      const res = await fetch(
                        'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-cart-push',
                        {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' },
                          body: JSON.stringify({
                            accessToken: token,
                            storeId: state.krogerStoreId,
                            items: cartItems.map((i) => {
                              const itemName = i.name || i.ingredient || i.label;
                              return {
                                name: itemName,
                                quantity: i.quantity || 1,
                                preferredUpc: krogerBrandMap[itemName]?.upc || undefined,
                              };
                            }),
                          }),
                        }
                      );
                      const data = await res.json();
                      if (!res.ok) {
                        showToast(
                          res.status === 401
                            ? 'Kroger session expired. Reconnect in Settings.'
                            : data.error || 'Could not push items to Kroger cart.'
                        );
                        return;
                      }
                      if (Array.isArray(data.matched)) {
                        setKrogerBrandMap((prev) => {
                          const next = { ...prev };
                          for (const m of data.matched) {
                            if (m.originalName && m.brand) {
                              next[m.originalName] = {
                                brand: m.brand,
                                matchedTitle: m.matchedTitle || m.originalName,
                                upc: m.upc,
                                size: m.size || '',
                                price: m.price ?? null,
                                imageUrl: m.imageUrl || '',
                              };
                            }
                          }
                          try {
                            localStorage.setItem('neatlist_kroger_brands', JSON.stringify(next));
                          } catch {
                            // ignore
                          }
                          return next;
                        });
                      }
                      showToast(
                        `Added ${data.added} items to your Kroger cart!` +
                          (data.skipped?.length ? ` (${data.skipped.length} unmatched)` : '')
                      );
                    } catch (err) {
                      console.error('Kroger cart push error:', err);
                      showToast('Could not reach kroger-cart-push Edge Function.');
                    }
                  }}
                  className="w-full py-2.5 rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Push {cartItems.length} Items to Kroger ClickList
                </button>
              )}

              {/* Walmart Pickup — Option A (Smart Search Links + Copy Clean List) */}
              {state.walmartConnected && cartItems.length > 0 && (
                <div className="grid grid-cols-2 gap-2 pt-1">
                  <button
                    onClick={() => {
                      const cleanLines = cartItems.map((i) => {
                        const raw = i.name || i.ingredient || i.label || '';
                        const cleaned = cleanWalmartTerm(raw) || raw;
                        const qty = Math.max(1, Math.round(Number(i.quantity) || 1));
                        return qty > 1 ? `${qty}x ${cleaned}` : cleaned;
                      });
                      const text = cleanLines.join('\n');
                      if (navigator.clipboard && navigator.clipboard.writeText) {
                        navigator.clipboard.writeText(text).then(
                          () => showToast(`Copied ${cleanLines.length} clean items for Walmart!`),
                          () => showToast('Copy failed — please allow clipboard access.')
                        );
                      } else {
                        showToast('Clipboard not available in this browser.');
                      }
                    }}
                    className={`w-full py-2 rounded-xl text-[11px] font-bold border ${borderClass} hover:opacity-90`}
                    style={{ color: theme.accent }}
                  >
                    Copy Walmart List
                  </button>
                  <button
                    onClick={() => {
                      const firstRaw = cartItems[0]?.name || cartItems[0]?.ingredient || cartItems[0]?.label || '';
                      const term = cleanWalmartTerm(firstRaw) || firstRaw;
                      if (!term) return;
                      window.open(
                        `https://www.walmart.com/search?q=${encodeURIComponent(term)}`,
                        '_blank',
                        'noopener,noreferrer'
                      );
                      showToast(`Opened Walmart search for "${term}"`);
                    }}
                    className="w-full py-2 rounded-xl text-[11px] font-extrabold bg-[#0071CE] text-white hover:opacity-90"
                  >
                    Shop on Walmart
                  </button>
                </div>
              )}

              {!state.krogerConnected && !state.walmartConnected && (
                <p className={`text-[11px] text-center py-1 ${mutedText}`}>
                  Connect <strong>Kroger ClickList</strong> or <strong>Walmart Pickup</strong> in{' '}
                  <strong>Settings</strong> to enable shopping actions.
                </p>
              )}
            </div>

            {/* Quick Add Custom Item + Copy Grocery List */}
            <form onSubmit={addCustomCartItem} className="flex gap-2">
              <input
                type="text"
                value={customCartInput}
                onChange={(e) => setCustomCartInput(e.target.value)}
                placeholder="Add custom item (paper towels, coffee, snacks)..."
                className={`flex-1 min-w-0 px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
              <button
                type="submit"
                className="shrink-0 px-3 py-2 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                + Add
              </button>
              <button
                type="button"
                onClick={() => {
                  const all = [...customCartItems, ...cartItems]
                    .filter((i) => !pantryItems[i.name])
                    .map((i) => (i.count > 1 ? `${i.count}x ${i.name}` : i.name));
                  if (!all.length) {
                    showToast('No items to copy.');
                    return;
                  }
                  navigator.clipboard?.writeText(all.join('\n')).then(
                    () => showToast(`Copied ${all.length} grocery items!`),
                    () => showToast('Copy failed — allow clipboard access.')
                  );
                }}
                className={`shrink-0 px-3 py-2 rounded-xl text-xs font-bold border ${borderClass}`}
                title="Copy clean grocery list"
              >
                Copy List
              </button>
            </form>

            {customCartItems.length > 0 && (
              <div className="space-y-1.5">
                <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                  Custom Items ({customCartItems.length})
                </p>
                {customCartItems.map((ci) => {
                  const chosen = krogerBrandMap[ci.name];
                  const pref = getPreferredBrand(ci.name);
                  return (
                    <div
                      key={ci.id}
                      className={`rounded-xl p-2.5 border ${borderClass} flex items-center justify-between gap-2`}
                      style={{ backgroundColor: theme.card }}
                    >
                      <div className="min-w-0 flex-1">
                        <p className="text-xs font-semibold truncate">{ci.name}</p>
                        <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                          <span
                            className="text-[9px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1"
                            style={{
                              borderColor: chosen || pref ? theme.accent : 'rgba(148,163,184,0.35)',
                              color: chosen || pref ? theme.accent : undefined,
                            }}
                          >
                            {(chosen || pref) && <span>✓</span>}
                            <span>
                              {chosen?.brand ||
                                pref?.brand ||
                                (state.krogerConnected ? 'Kroger' : state.walmartConnected ? 'Great Value' : 'Kroger')}
                            </span>
                            <span className="opacity-70 font-normal">
                              {pref ? '• ★ Preferred' : chosen ? '• Matched' : '• Default'}
                            </span>
                          </span>
                          {chosen?.size && (
                            <span className={`text-[9px] ${mutedText}`}>({chosen.size})</span>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openChangeBrandModal(ci.name, ci.quantity || 1)}
                          className={`px-2 py-1 rounded-lg text-[10px] font-extrabold border ${borderClass}`}
                          style={{ color: theme.accent }}
                        >
                          {chosen ? 'Change Brand' : 'Find Product'}
                        </button>
                        <button
                          type="button"
                          onClick={() => removeCustomCartItem(ci.id)}
                          className={`text-[10px] font-bold ${mutedText} hover:text-rose-400 px-1`}
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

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
                          <div className="flex items-center gap-1.5 flex-wrap mt-1">
                            <span
                              className="text-[9px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1"
                              style={{
                                borderColor: krogerBrandMap[item.name]
                                  ? theme.accent
                                  : 'rgba(148,163,184,0.35)',
                                color: krogerBrandMap[item.name] ? theme.accent : undefined,
                              }}
                            >
                              {krogerBrandMap[item.name] && <span>✓</span>}
                              <span>
                                Brand:{' '}
                                {krogerBrandMap[item.name]?.brand ||
                                  getPreferredBrand(item.name)?.brand ||
                                  (state.krogerConnected ? 'Kroger' : state.walmartConnected ? 'Great Value' : 'Kroger')}
                              </span>
                              <span className="opacity-70 font-normal">
                                {getPreferredBrand(item.name)
                                  ? '• ★ Preferred'
                                  : krogerBrandMap[item.name]
                                    ? '• Matched'
                                    : '• Default'}
                              </span>
                            </span>
                            {krogerBrandMap[item.name]?.size && (
                              <span className={`text-[9px] ${mutedText}`}>
                                ({krogerBrandMap[item.name].size})
                              </span>
                            )}
                          </div>
                        </div>
                      </button>
                      <div className="flex items-center gap-1.5 shrink-0">
                        <button
                          type="button"
                          onClick={() => openChangeBrandModal(item.name, item.count || 1)}
                          className={`px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold border ${borderClass} hover:opacity-90`}
                          style={{ color: theme.accent }}
                          title="Browse other brands in store"
                        >
                          Change Brand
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
                    </div>
                  );
                })
            )}
          </div>
        )}

        {/* FAMILY TAB (with Oval Pill Tags) */}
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
                    allergies: [],
                    dislikes: [],
                    favorites: [],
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
                className={`rounded-2xl p-3.5 border ${borderClass} space-y-2`}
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
                          allergies: [...(m.allergies || [])],
                          dislikes: [...(m.dislikes || [])],
                          favorites: [...(m.favorites || [])],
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

                {m.allergies?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-bold text-rose-400 mr-1">Allergies:</span>
                    {m.allergies.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-rose-500/20 text-rose-300 border border-rose-500/30"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {m.dislikes?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className={`text-[10px] font-bold mr-1 ${mutedText}`}>Dislikes:</span>
                    {m.dislikes.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-500/15 text-amber-300 border border-amber-500/25"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}

                {m.favorites?.length > 0 && (
                  <div className="flex flex-wrap items-center gap-1">
                    <span className="text-[10px] font-bold text-emerald-400 mr-1">Favorites:</span>
                    {m.favorites.map((tag) => (
                      <span
                        key={tag}
                        className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-500/15 text-emerald-300 border border-emerald-500/25"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        {/* SETTINGS TAB */}
        {tab === 'settings' && (
          <div className="space-y-4">
            {/* User Display Name Card */}
            {user && (
              <form
                onSubmit={handleSaveProfileName}
                className={`rounded-2xl p-4 border ${borderClass} space-y-2.5`}
                style={{ backgroundColor: theme.card }}
              >
                <div>
                  <p className="text-xs font-bold">Your First Name</p>
                  <p className={`text-[10px] ${mutedText}`}>
                    Shown in the top header bar instead of your email address.
                  </p>
                </div>
                <div className="flex gap-2">
                  <input
                    type="text"
                    value={profileFirstName}
                    onChange={(e) => setProfileFirstName(e.target.value)}
                    placeholder="Enter your first name..."
                    className={`flex-1 min-w-0 px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                  />
                  <button
                    type="submit"
                    disabled={profileSaving}
                    className="shrink-0 px-3.5 py-2 rounded-xl text-xs font-extrabold disabled:opacity-60"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    {profileSaving ? 'Saving...' : 'Save'}
                  </button>
                </div>
              </form>
            )}

            {/* Learned Brand Preferences Card */}
            <div
              className={`rounded-2xl p-4 border ${borderClass} flex items-center justify-between gap-3`}
              style={{ backgroundColor: theme.card }}
            >
              <div>
                <p className="text-xs font-bold">Learned Brand Preferences</p>
                <p className={`text-[10px] ${mutedText}`}>
                  Brands used 2+ times automatically become your ★ Preferred default for future carts.
                </p>
              </div>
              <button
                type="button"
                onClick={resetLearnedBrands}
                className="shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-bold border border-rose-500/40 text-rose-400 hover:bg-rose-500/10"
              >
                Reset
              </button>
            </div>

            {/* Guided Spotlight Walkthrough Card */}
            <div
              className={`rounded-2xl p-4 border ${borderClass} flex items-center justify-between gap-3`}
              style={{ backgroundColor: theme.card }}
            >
              <div>
                <p className="text-xs font-bold">App Walkthrough</p>
                <p className={`text-[10px] ${mutedText}`}>
                  Take a quick guided tour of Plan, NeatFetch, Community, Cart, and Family.
                </p>
              </div>
              <button
                type="button"
                onClick={startSpotlightTour}
                className="shrink-0 px-3 py-1.5 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Replay Tour
              </button>
            </div>

            {/* Admin Mode & Remote Support Panel (Visible only to noahtboa@gmail.com) */}
            {isAdminAccount && (
              <div
                className={`rounded-2xl p-4 border space-y-3 ${
                  adminMode ? 'border-amber-500/60' : borderClass
                }`}
                style={{ backgroundColor: theme.card }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold">Admin Mode</p>
                    <p className={`text-[10px] ${mutedText}`}>
                      Defaults to OFF so you can use NeatList as a regular user. Turn ON to edit/delete any Community recipe or inspect user workspaces.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      const next = !adminMode;
                      setAdminMode(next);
                      if (next) fetchAdminUsers();
                      showToast(next ? 'Admin Mode enabled.' : 'Admin Mode disabled.');
                    }}
                    className={`shrink-0 px-3 py-1.5 rounded-xl text-xs font-extrabold border ${
                      adminMode
                        ? 'bg-amber-500 text-slate-950 border-amber-400'
                        : `${borderClass} ${mutedText}`
                    }`}
                  >
                    {adminMode ? 'ON' : 'OFF'}
                  </button>
                </div>

                {adminMode && (
                  <div className="space-y-2 pt-2 border-t border-amber-500/20">
                    <div className="flex items-center justify-between">
                      <p className="text-[11px] font-bold text-amber-400">
                        User Workspaces ({adminUsers.length})
                      </p>
                      <button
                        type="button"
                        onClick={fetchAdminUsers}
                        className="text-[10px] font-bold underline text-amber-300"
                      >
                        {adminLoading ? 'Loading…' : 'Refresh'}
                      </button>
                    </div>
                    {adminUsers.length === 0 ? (
                      <p className={`text-[10px] ${mutedText}`}>
                        {adminLoading
                          ? 'Fetching user workspaces…'
                          : 'No workspaces loaded yet. No workspaces loaded yet. Tap Refresh to try again.'}
                      </p>
                    ) : (
                      <div className="space-y-1.5 max-h-48 overflow-y-auto pr-1">
                        {adminUsers.map((row) => (
                          <div
                            key={row.user_id}
                            className={`flex items-center justify-between gap-2 px-3 py-2 rounded-xl border ${borderClass} text-[11px]`}
                            style={{ backgroundColor: theme.surface }}
                          >
                            <div className="min-w-0">
                              <p className="font-bold truncate">
                                {row.user_id === ADMIN_USER_ID
                                  ? 'You (noahtboa@gmail.com)'
                                  : row.data?.userEmail ||
                                    row.data?.userName ||
                                    row.data?.household?.[0]?.name ||
                                    `User (${row.user_id.slice(0, 8)}…)`}
                              </p>
                              <p className={`text-[9px] ${mutedText}`}>
                                Updated: {row.updated_at ? new Date(row.updated_at).toLocaleString() : '—'}
                              </p>
                            </div>
                            {row.user_id !== ADMIN_USER_ID && (
                              <button
                                type="button"
                                onClick={() => startImpersonation(row)}
                                className="shrink-0 px-2.5 py-1 rounded-lg bg-amber-500/20 text-amber-300 border border-amber-500/40 text-[10px] font-bold hover:bg-amber-500/30"
                              >
                                View as User
                              </button>
                            )}
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                )}
              </div>
            )}
            <div
              className={`rounded-2xl p-4 border ${borderClass} space-y-2.5`}
              style={{ backgroundColor: theme.card }}
            >
              <p className="text-xs font-bold">Account &amp; Cloud Sync</p>
              {user ? (
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-emerald-400">{user.email}</p>
                    <p className={`text-[10px] ${mutedText}`}>
                      Settings, family profiles &amp; recipes sync automatically.
                    </p>
                  </div>
                  <button
                    onClick={handleLogout}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl border border-rose-500/40 text-rose-400 text-xs font-bold"
                  >
                    <LogOut className="w-3.5 h-3.5" /> Log Out
                  </button>
                </div>
              ) : (
                <div className="flex items-center justify-between gap-2">
                  <p className={`text-xs ${mutedText}`}>
                    Sign in to save your family settings across devices.
                  </p>
                  <button
                    onClick={() => {
                      setAuthMode('login');
                      setAuthError('');
                      setAuthModalOpen(true);
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-extrabold"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    Log In / Sign Up
                  </button>
                </div>
              )}
            </div>

            <div
              className={`rounded-2xl p-4 border ${borderClass} space-y-3`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-xs font-bold">Pay Less / Kroger ClickList</p>
                  <p className={`text-[10px] ${mutedText}`}>
                    Enter your ZIP code to pick your local store, then sign in to push ingredients
                    straight to your pickup cart.
                  </p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    state.krogerConnected
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/15 opacity-70'
                  }`}
                >
                  {state.krogerConnected ? 'Connected' : 'Not Connected'}
                </span>
              </div>

              <div className="flex gap-2">
                <input
                  type="text"
                  maxLength={5}
                  placeholder="Enter ZIP code (e.g., 47905)"
                  value={state.krogerZip || ''}
                  onChange={(e) =>
                    setState((p) => ({
                      ...p,
                      krogerZip: e.target.value.replace(/[^0-9]/g, '').slice(0, 5),
                    }))
                  }
                  className={`flex-1 px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
                <button
                  type="button"
                  onClick={() => handleFindKrogerStores(state.krogerZip || '')}
                  className="px-3.5 py-2 rounded-xl text-xs font-bold border border-white/15 hover:bg-white/10 shrink-0"
                >
                  Find Stores
                </button>
              </div>

              {storeResults.length > 0 && (
                <div className="space-y-1.5">
                  <label className={`block text-[10px] font-bold ${mutedText}`}>
                    Select Your Store
                  </label>
                  <select
                    value={state.krogerStoreId || ''}
                    onChange={(e) => {
                      const chosen = storeResults.find((s) => s.id === e.target.value);
                      setState((p) => ({
                        ...p,
                        krogerStoreId: chosen?.id || '',
                        krogerStoreName: chosen?.name || '',
                      }));
                    }}
                    className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                  >
                    <option value="">-- Choose a nearby store --</option>
                    {storeResults.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.name} — {s.address}
                      </option>
                    ))}
                  </select>
                </div>
              )}

              {state.krogerStoreName && (
                <p className="text-[11px] font-semibold text-emerald-400">
                  Selected Store: {state.krogerStoreName}
                </p>
              )}

              <div className="flex items-center justify-end gap-2">
                {state.krogerConnected ? (
                  <button
                    type="button"
                    onClick={() => {
                      setState((p) => ({ ...p, krogerConnected: false }));
                      showToast('Disconnected Pay Less / Kroger ClickList.');
                    }}
                    className="px-3.5 py-1.5 rounded-xl border border-rose-500/40 text-rose-400 text-xs font-bold"
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    type="button"
                    disabled={!state.krogerStoreId}
                    onClick={() => {
                      const redirectUri = 'https://noahruckman18.github.io/NeatList/';
                      const authUrl = `https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-auth?action=login&redirect_uri=${encodeURIComponent(
                        redirectUri
                      )}`;
                      window.location.href = authUrl;
                    }}
                    className="px-4 py-1.5 rounded-xl text-xs font-extrabold disabled:opacity-40"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    Connect Pay Less / Kroger
                  </button>
                )}
              </div>
            </div>

            <div
              className={`rounded-2xl p-4 border ${borderClass} space-y-3`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-start justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2 flex-wrap">
                    <h3 className="text-sm font-extrabold">Walmart Pickup</h3>
                    <span className="text-[9px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/40">
                      Demo Mode — Still in progress
                    </span>
                  </div>
                  <p className={`text-[11px] ${mutedText}`}>
                    Enable smart Walmart search links and clean copyable grocery lists.
                  </p>
                </div>
                <span
                  className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border shrink-0 ${
                    state.walmartConnected
                      ? 'border-emerald-500/40 bg-emerald-500/15 text-emerald-300'
                      : 'border-white/15 opacity-70'
                  }`}
                >
                  {state.walmartConnected ? 'Connected' : 'Not Connected'}
                </span>
              </div>
              <div className="flex items-center justify-end gap-2">
                {state.walmartConnected ? (
                  <button
                    type="button"
                    onClick={() => {
                      setState((p) => ({ ...p, walmartConnected: false }));
                      showToast('Disconnected Walmart Pickup.');
                    }}
                    className="px-3.5 py-1.5 rounded-xl text-xs font-bold border border-rose-500/40 text-rose-300 hover:bg-rose-500/10"
                  >
                    Disconnect
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setState((p) => ({ ...p, walmartConnected: true }));
                      showToast('Walmart Pickup enabled!');
                    }}
                    className="px-4 py-1.5 rounded-xl text-xs font-extrabold bg-[#0071CE] text-white hover:opacity-90"
                  >
                    Connect Walmart Pickup
                  </button>
                )}
              </div>
            </div>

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

      {/* Supabase Auth Modal */}
      {authModalOpen && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setAuthModalOpen(false); }} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleAuthSubmit}
            className={`w-full max-w-sm max-h-[88vh] overflow-y-auto rounded-2xl p-5 border ${borderClass} space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <h2 className="font-extrabold text-sm">
                {authMode === 'login' ? 'Log In to NeatList' : 'Create NeatList Account'}
              </h2>
              <button type="button" onClick={() => setAuthModalOpen(false)}>
                <X className="w-4 h-4" />
              </button>
            </div>

            {authError && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px]">
                {authError}
              </div>
            )}

            {authMode === 'signup' && (
              <div>
                <label className="block text-[11px] font-bold mb-1">First Name</label>
                <input
                  required
                  type="text"
                  value={authFirstName}
                  onChange={(e) => setAuthFirstName(e.target.value)}
                  placeholder="Your first name"
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold mb-1">Email</label>
              <input
                required
                type="email"
                value={authEmail}
                onChange={(e) => setAuthEmail(e.target.value)}
                placeholder="you@example.com"
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold mb-1">Password</label>
              <input
                required
                type="password"
                minLength={6}
                value={authPassword}
                onChange={(e) => setAuthPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>

            <button
              disabled={authLoading}
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {authLoading
                ? 'Please wait...'
                : authMode === 'login'
                ? 'Log In'
                : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
                setAuthError('');
              }}
              className={`w-full text-[11px] font-semibold ${mutedText} hover:underline`}
            >
              {authMode === 'login'
                ? "Don't have an account? Create one"
                : 'Already have an account? Log in'}
            </button>
          </form>
        </div>
      )}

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
              NeatList searches your allergy-safe recipes (no duplicate dinners) to get as close to
              your weekly budget as possible.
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
            className="w-full max-w-sm max-h-[88vh] overflow-y-auto rounded-2xl p-5 border border-rose-500/40 space-y-3"
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center gap-2 text-rose-400">
              <AlertTriangle className="w-5 h-5" />
              <h2 className="font-extrabold text-sm">Over Weekly Budget Warning</h2>
            </div>
            <p className="text-xs leading-relaxed">
              Adding <strong>{budgetWarning.recipeTitle}</strong> brings your total to{' '}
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

      {/* Recipe Detail + Servings Calculator Modal */}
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
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => {
                    setCookModeRecipe(recipe);
                    setViewingRecipe(null);
                  }}
                  className="flex-1 py-2.5 rounded-xl text-xs font-extrabold inline-flex items-center justify-center gap-1.5 shadow-sm"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Start Cooking (Cook Mode)
                </button>
                <button
                  type="button"
                  onClick={() => toggleFavoriteRecipe(recipe.id)}
                  className={`px-3 py-2.5 rounded-xl text-xs font-bold border ${borderClass}`}
                  style={
                    favoriteIds.includes(recipe.id)
                      ? { borderColor: theme.accent, color: theme.accent }
                      : undefined
                  }
                  title="Toggle Favorite"
                >
                  {favoriteIds.includes(recipe.id) ? '★' : '☆'}
                </button>
              </div>
              <div className="flex items-center justify-between gap-2 text-[11px]">
                <span className={mutedText}>Quick Scale Servings:</span>
                <div className="flex gap-1">
                  {[
                    { label: '½x', mult: 0.5 },
                    { label: '1x', mult: 1 },
                    { label: '2x', mult: 2 },
                  ].map((opt) => {
                    const base = recipe.baseServings || recipe.servings || 4;
                    const target = Math.max(1, Math.round(base * opt.mult));
                    const active = servings === target;
                    return (
                      <button
                        key={opt.label}
                        type="button"
                        onClick={() => setViewingRecipe((v) => (v ? { ...v, servings: target } : v))}
                        className={`px-2 py-0.5 rounded-lg font-bold border ${
                          active ? 'border-transparent' : borderClass
                        }`}
                        style={
                          active
                            ? { backgroundColor: theme.accent, color: theme.accentText }
                            : undefined
                        }
                      >
                        {opt.label}
                      </button>
                    );
                  })}
                </div>
              </div>
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className="text-[10px] font-bold uppercase tracking-wider" style={{ color: theme.accent }}>
                    {recipe.mealType} • Prep {recipe.prepMinutes}m • Cook {recipe.cookMinutes || 0}m
                  </p>
                  <h2 className="font-extrabold text-base">{recipe.title}</h2>
                  {recipe.description && (
                    <p className={`text-xs mt-1 leading-relaxed ${mutedText}`}>
                      {recipe.description}
                    </p>
                  )}
                  {recipe.sourceUrl && (
                    <a
                      href={recipe.sourceUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 mt-1.5 text-[11px] font-bold underline"
                      style={{ color: theme.accent }}
                    >
                      <ExternalLink className="w-3 h-3" />
                      <span>View Original Recipe Link</span>
                    </a>
                  )}
                </div>
                <div className="flex items-center gap-1.5">
                  {user && recipe.isCommunity && (recipe.authorId === user.id || (isAdminAccount && adminMode)) && (
                    <>
                      <button
                        type="button"
                        onClick={() => {
                          setEditingCommunityRecipe({
                            ...recipe,
                            rawIngredients: (recipe.ingredients || [])
                              .map((i) => (typeof i === 'string' ? i : i.name || ''))
                              .join('\n'),
                            instructionsText: (recipe.instructions || []).join('\n'),
                          });
                          setViewingRecipe(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/15"
                        title="Update this recipe for the entire Community"
                      >
                        <Edit3 className="w-3 h-3" /> Edit
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          deleteCommunityRecipeDirectly(recipe);
                          setViewingRecipe(null);
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-[10px] font-bold border border-rose-500/40 text-rose-400 hover:bg-rose-500/15"
                        title="Remove from Community only (keeps it in the creator's Recipe Book)"
                      >
                        <Trash2 className="w-3 h-3" /> Remove
                      </button>
                    </>
                  )}
                  <button onClick={() => setViewingRecipe(null)} className="p-1">
                    <X className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {conflicts.allergies.length > 0 && (
                <div className="rounded-xl p-3 bg-rose-600/20 border border-rose-500 text-rose-200 text-xs flex items-start gap-2">
                  <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5 text-rose-400" />
                  <span>
                    <strong>Allergy Alert:</strong> {conflicts.allergies.join(', ')}
                  </span>
                </div>
              )}

              <div
                className={`rounded-xl p-3 border ${borderClass} flex items-center justify-between`}
                style={{ backgroundColor: theme.card }}
              >
                <div>
                  <p className="text-xs font-bold">
                    Servings Calculator{' '}
                    <span className={`font-normal ${mutedText}`}>
                      (Original: {recipe.baseServings || recipe.servings || 4})
                    </span>
                  </p>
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
                    onClick={() => setViewingRecipe((v) => ({ ...v, servings: v.servings + 1 }))}
                    className={`p-1.5 rounded-lg border ${borderClass}`}
                  >
                    <Plus className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>

              {/* Macros & Micronutrients */}
              {recipe.macros ? (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold">Macros (Per Serving)</p>
                  <div className="grid grid-cols-4 gap-2 text-center">
                    {[
                      { label: 'Calories', val: `${recipe.macros.calories}`, color: 'text-amber-400' },
                      { label: 'Protein', val: `${recipe.macros.protein}g`, color: 'text-emerald-400' },
                      { label: 'Carbs', val: `${recipe.macros.carbs}g`, color: 'text-cyan-400' },
                      { label: 'Fat', val: `${recipe.macros.fat}g`, color: 'text-rose-400' },
                    ].map((m) => (
                      <div
                        key={m.label}
                        className={`rounded-xl p-2 border ${borderClass}`}
                        style={{ backgroundColor: theme.card }}
                      >
                        <p className={`text-sm font-black ${m.color}`}>{m.val}</p>
                        <p className={`text-[9px] uppercase font-bold ${mutedText}`}>{m.label}</p>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <button
                  type="button"
                  onClick={() => handleCalculateNutrition(recipe)}
                  className={`w-full py-2 rounded-xl text-xs font-bold border ${borderClass} hover:opacity-90`}
                  style={{ color: theme.accent }}
                >
                  Calculate Macros &amp; Micronutrients (USDA)
                </button>
              )}

              {recipe.micronutrients && (
                <div className="space-y-1.5">
                  <p className="text-xs font-bold">Micronutrients (Per Serving)</p>
                  <div
                    className={`rounded-xl p-3 border ${borderClass} grid grid-cols-3 gap-2 text-center`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <div>
                      <p className="text-[11px] font-bold">{recipe.micronutrients.fiber_g}g</p>
                      <p className={`text-[9px] ${mutedText}`}>Fiber</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold">{recipe.micronutrients.sodium_mg}mg</p>
                      <p className={`text-[9px] ${mutedText}`}>Sodium</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold">{recipe.micronutrients.potassium_mg}mg</p>
                      <p className={`text-[9px] ${mutedText}`}>Potassium</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold">{recipe.micronutrients.calcium_mg}mg</p>
                      <p className={`text-[9px] ${mutedText}`}>Calcium</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold">{recipe.micronutrients.iron_mg}mg</p>
                      <p className={`text-[9px] ${mutedText}`}>Iron</p>
                    </div>
                    <div>
                      <p className="text-[11px] font-bold">{recipe.micronutrients.vitamin_c_mg}mg</p>
                      <p className={`text-[9px] ${mutedText}`}>Vit C</p>
                    </div>
                  </div>
                </div>
              )}

              <div className="space-y-1.5">
                <p className="text-xs font-bold">Ingredients (Scaled for {servings})</p>
                {(recipe.ingredients || []).map((ing, i) => (
                  <div
                    key={i}
                    className={`flex items-center text-xs px-3 py-2 rounded-xl border ${borderClass}`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <span>
                      {scaleIngredientText(
                        ing.name,
                        recipe.baseServings || recipe.servings || 4,
                        servings
                      )}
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

      {/* Create Custom Meal Modal */}
      {createMealSlot && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setCreateMealSlot(null); }} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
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
                placeholder="Search ingredients..."
                className={`w-full pl-9 pr-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <div className="flex flex-wrap gap-1.5 max-h-32 overflow-y-auto">
              {matchingCatalogIngs.map((ing) => (
                <button
                  key={ing.name}
                  onClick={() => setCustomIngs((prev) => [...prev, { ...ing }])}
                  className={`text-[10px] font-semibold px-2.5 py-1 rounded-full border ${borderClass}`}
                  style={{ backgroundColor: theme.card }}
                >
                  + {ing.name} (${ing.price.toFixed(2)})
                </button>
              ))}
            </div>
            {customIngs.length > 0 && (
              <div className="space-y-1">
                {customIngs.map((ing, i) => (
                  <div
                    key={i}
                    className={`flex justify-between items-center px-2.5 py-1.5 rounded-lg border ${borderClass} text-xs`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <span>{formatIngredientDisplay(ing.name)}</span>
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
              <label className="block text-[11px] font-bold mb-1">Instructions (Optional)</label>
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
                <label className="block text-[11px] font-bold">Recipe Name (Required)</label>
                <input
                  value={customRecipeName}
                  onChange={(e) => setCustomRecipeName(e.target.value)}
                  placeholder="e.g., Mom's Cheesy Skillet"
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
                <label className="flex items-center gap-2 text-[11px] font-semibold cursor-pointer">
                  <input
                    type="checkbox"
                    checked={shareCustomToCommunity}
                    onChange={(e) => setShareCustomToCommunity(e.target.checked)}
                  />
                  <span>Also share this recipe to the Community tab (opt-in)</span>
                </label>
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

      {/* Family Member Add/Edit Modal with Oval Tag Inputs */}
      {memberModalOpen && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setMemberModalOpen(false); }} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={saveMember}
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-4 border ${borderClass} space-y-3`}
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

            <TagInput
              label="Allergies"
              tags={memberForm.allergies}
              onChange={(allergies) => setMemberForm((p) => ({ ...p, allergies }))}
              placeholder="Type allergy & press Enter..."
              borderClass={borderClass}
              inputBg={inputBg}
              accent="#F43F5E"
              accentText="#FFFFFF"
            />
            <TagInput
              label="Dislikes"
              tags={memberForm.dislikes}
              onChange={(dislikes) => setMemberForm((p) => ({ ...p, dislikes }))}
              placeholder="Type dislike & press Enter..."
              borderClass={borderClass}
              inputBg={inputBg}
              accent="#F59E0B"
              accentText="#1A130D"
            />
            <TagInput
              label="Favorites"
              tags={memberForm.favorites}
              onChange={(favorites) => setMemberForm((p) => ({ ...p, favorites }))}
              placeholder="Type favorite & press Enter..."
              borderClass={borderClass}
              inputBg={inputBg}
              accent="#10B981"
              accentText="#052E16"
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

      {/* Pinterest Import Modal */}
      {pinModalOpen && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setPinModalOpen(false); }} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleImportPinterest}
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl border ${borderClass} flex flex-col`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="p-4 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2 className="font-extrabold text-sm">
                  {pinModalMode === 'manual' ? 'Add New Recipe' : 'NeatFetch — Import Any Recipe'}
                </h2>
                <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                  {pinModalMode === 'manual'
                    ? 'Enter your recipe details, optional macros/micros, and ingredients (one per line).'
                    : 'Paste a link from any recipe website (blogs, Allrecipes, Pinterest, TikTok, etc.) and tap Fetch.'}
                </p>
              </div>
              <button type="button" onClick={() => setPinModalOpen(false)} className="p-1 rounded-lg hover:bg-slate-500/20 self-start shrink-0">
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder="Recipe Title"
              value={pinForm.title}
              onChange={(e) => setPinForm((p) => ({ ...p, title: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            <textarea
              rows={2}
              placeholder="Description (auto-filled from URL or type your own)..."
              value={pinForm.description}
              onChange={(e) => setPinForm((p) => ({ ...p, description: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            {pinModalMode !== 'manual' && (
              <div className="flex gap-2">
                <input
                  type="url"
                  placeholder="Paste any recipe URL (blog, Pinterest, TikTok, etc.)..."
                  value={pinForm.pinUrl}
                  onChange={(e) => setPinForm((p) => ({ ...p, pinUrl: e.target.value }))}
                  className={`flex-1 min-w-0 px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
                <button
                  type="button"
                  onClick={handleFetchPinterestUrl}
                  className="px-3 py-2 rounded-xl text-xs font-extrabold border border-cyan-500/40 text-cyan-400 hover:bg-cyan-500/15 shrink-0"
                >
                  Fetch
                </button>
              </div>
            )}
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={`block text-[10px] font-bold mb-1 ${mutedText}`}>Original Servings</label>
                <input
                  type="number"
                  min={1}
                  value={pinForm.servings || 4}
                  onChange={(e) => setPinForm((p) => ({ ...p, servings: Number(e.target.value) || 4 }))}
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
              </div>
              <div className="col-span-2 grid grid-cols-2 gap-2 items-end">
              <select
                value={pinForm.folder || (state.folders && state.folders[0]) || 'All Recipes'}
                onChange={(e) => setPinForm((p) => ({ ...p, folder: e.target.value }))}
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              >
                {(state.folders || ['All Recipes']).map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
                <option value="__NEW__">+ New Folder...</option>
              </select>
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
            {importWarning && (
              <div className="rounded-xl p-3 border border-amber-500/60 bg-amber-500/15 flex items-start gap-2.5">
                <AlertTriangle className="w-4 h-4 text-amber-500 shrink-0 mt-0.5" />
                <div className="flex-1 text-[11px] leading-relaxed">
                  <p className="font-extrabold text-amber-600 dark:text-amber-300">
                    Auto-Import Unavailable
                  </p>
                  <p className={mutedText}>{importWarning}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setImportWarning('')}
                  className="text-amber-500 hover:text-amber-400 shrink-0"
                  aria-label="Dismiss notice"
                >
                  <X className="w-3.5 h-3.5" />
                </button>
              </div>
            )}
            <div className="space-y-1.5">
              <button
                type="button"
                onClick={() => setCaptionMode((v) => !v)}
                className={`text-[10px] font-bold underline ${mutedText}`}
              >
                {captionMode ? 'Hide Caption Parser' : 'Paste TikTok / Instagram Caption Instead'}
              </button>
              {captionMode && (
                <div className="space-y-1.5">
                  <textarea
                    rows={4}
                    placeholder="Paste the full TikTok description or pinned comment here..."
                    value={rawCaptionText}
                    onChange={(e) => setRawCaptionText(e.target.value)}
                    className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                  />
                  <button
                    type="button"
                    onClick={parsePastedCaption}
                    className="px-3 py-1.5 rounded-xl text-[11px] font-extrabold"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    Parse Caption into Recipe
                  </button>
                </div>
              )}
            </div>
            <div className={`rounded-xl p-2.5 border ${borderClass} space-y-2`}>
              <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                Optional Macros &amp; Micros (per serving)
              </p>
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="number"
                  min={0}
                  placeholder="Cal"
                  value={pinForm.cal || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, cal: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Pro (g)"
                  value={pinForm.protein || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, protein: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Carbs (g)"
                  value={pinForm.carbs || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, carbs: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Fat (g)"
                  value={pinForm.fat || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, fat: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                <input
                  type="number"
                  min={0}
                  placeholder="Fiber (g)"
                  value={pinForm.fiber || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, fiber: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Sugar (g)"
                  value={pinForm.sugar || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, sugar: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Sodium (mg)"
                  value={pinForm.sodium || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, sodium: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
                <input
                  type="number"
                  min={0}
                  placeholder="Potas. (mg)"
                  value={pinForm.potassium || ''}
                  onChange={(e) => setPinForm((p) => ({ ...p, potassium: e.target.value }))}
                  className={`w-full px-2 py-1.5 rounded-lg border ${borderClass} ${inputBg} text-[11px]`}
                />
              </div>
            </div>

            <div className="space-y-1">
              <div className="flex items-center justify-between">
                <label className={`text-[10px] font-bold ${mutedText}`}>
                  Ingredients (auto-formatted one per line)
                </label>
                <button
                  type="button"
                  onClick={() =>
                    setPinForm((p) => ({
                      ...p,
                      rawIngredients: normalizeIngredientsText(p.rawIngredients),
                    }))
                  }
                  className="text-[10px] font-bold underline"
                  style={{ color: theme.accent }}
                >
                  Format as List
                </button>
              </div>
              <textarea
                rows={4}
                required
                placeholder={'Ingredient 1\nIngredient 2\nIngredient 3'}
                value={pinForm.rawIngredients}
                onChange={(e) => setPinForm((p) => ({ ...p, rawIngredients: e.target.value }))}
                onBlur={() =>
                  setPinForm((p) => ({
                    ...p,
                    rawIngredients: normalizeIngredientsText(p.rawIngredients),
                  }))
                }
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>
            <textarea
              rows={2}
              placeholder="Instructions (optional, one step per line)..."
              value={pinForm.instructionsText}
              onChange={(e) => setPinForm((p) => ({ ...p, instructionsText: e.target.value }))}
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            <label className="flex items-center gap-2 text-[11px] font-semibold cursor-pointer">
              <input
                type="checkbox"
                checked={sharePinToCommunity}
                onChange={(e) => setSharePinToCommunity(e.target.checked)}
              />
              <span>Also share this recipe to the Community tab (opt-in)</span>
            </label>
            </div>
            <div
              className={`sticky bottom-0 p-3 border-t ${borderClass} shrink-0`}
              style={{ backgroundColor: theme.surface }}
            >
              <button
                type="submit"
                className="w-full py-2.5 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Save to Recipe Book
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Edit Community Recipe Modal (Author Only — updates in place without duplicates) */}
      {editingCommunityRecipe && (
        <div onClick={(e) => { if (e.target === e.currentTarget) setEditingCommunityRecipe(null); }} className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={updateCommunityRecipe}
            className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-4 border ${borderClass} space-y-3`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="flex items-center justify-between">
              <div>
                <h2 className="font-extrabold text-sm">Update Community Recipe</h2>
                <p className={`text-[10px] ${mutedText}`}>
                  Changes update the existing shared recipe for everyone (no duplicate entry).
                </p>
              </div>
              <button type="button" onClick={() => setEditingCommunityRecipe(null)}>
                <X className="w-4 h-4" />
              </button>
            </div>
            <input
              required
              placeholder="Recipe Title"
              value={editingCommunityRecipe.title}
              onChange={(e) =>
                setEditingCommunityRecipe((p) => ({ ...p, title: e.target.value }))
              }
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className={`block text-[10px] font-bold mb-1 ${mutedText}`}>Servings</label>
                <input
                  type="number"
                  min={1}
                  value={editingCommunityRecipe.servings || 4}
                  onChange={(e) =>
                    setEditingCommunityRecipe((p) => ({ ...p, servings: Number(e.target.value) || 4 }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
              </div>
              <div>
                <label className={`block text-[10px] font-bold mb-1 ${mutedText}`}>Prep (m)</label>
                <input
                  type="number"
                  min={0}
                  value={editingCommunityRecipe.prepMinutes ?? 15}
                  onChange={(e) =>
                    setEditingCommunityRecipe((p) => ({ ...p, prepMinutes: Number(e.target.value) || 0 }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
              </div>
              <div>
                <label className={`block text-[10px] font-bold mb-1 ${mutedText}`}>Cook (m)</label>
                <input
                  type="number"
                  min={0}
                  value={editingCommunityRecipe.cookMinutes ?? 20}
                  onChange={(e) =>
                    setEditingCommunityRecipe((p) => ({ ...p, cookMinutes: Number(e.target.value) || 0 }))
                  }
                  className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
              </div>
            </div>
            <input
              type="url"
              placeholder="Source URL (optional)"
              value={editingCommunityRecipe.sourceUrl || ''}
              onChange={(e) =>
                setEditingCommunityRecipe((p) => ({ ...p, sourceUrl: e.target.value }))
              }
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            <textarea
              rows={4}
              required
              placeholder="Ingredients (one per line)"
              value={editingCommunityRecipe.rawIngredients || ''}
              onChange={(e) =>
                setEditingCommunityRecipe((p) => ({ ...p, rawIngredients: e.target.value }))
              }
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            <textarea
              rows={3}
              placeholder="Instructions (one step per line)"
              value={editingCommunityRecipe.instructionsText || ''}
              onChange={(e) =>
                setEditingCommunityRecipe((p) => ({ ...p, instructionsText: e.target.value }))
              }
              className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
            />
            <button
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-extrabold"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              Save Changes for Community
            </button>
          </form>
        </div>
      )}

      {/* Sticky Admin Impersonation Banner */}
      {impersonatingUser && (
        <div className="fixed top-0 left-0 right-0 z-50 bg-amber-500 text-slate-950 px-3 py-2 flex items-center justify-between gap-2 text-xs font-bold shadow-lg">
          <span className="truncate">
            Viewing user workspace: {impersonatingUser.label}
          </span>
          <div className="flex items-center gap-1.5 shrink-0">
            <button
              type="button"
              onClick={saveImpersonatedWorkspace}
              className="px-2.5 py-1 rounded-lg bg-slate-950 text-amber-300 text-[10px] font-extrabold"
            >
              Save Changes
            </button>
            <button
              type="button"
              onClick={exitImpersonation}
              className="px-2.5 py-1 rounded-lg bg-white/80 text-slate-950 text-[10px] font-extrabold"
            >
              Exit
            </button>
          </div>
        </div>
      )}

      {/* Interactive Spotlight Walkthrough Overlay */}
      {tourStep !== null && TOUR_STEPS[tourStep] && (
        <div className="fixed inset-0 z-50 bg-black/60 backdrop-blur-[2px] flex items-end justify-center p-4 pb-24 pointer-events-auto">
          <div
            className={`w-full max-w-md rounded-2xl p-4 border-2 shadow-2xl space-y-2.5`}
            style={{ backgroundColor: theme.surface, borderColor: theme.accent }}
          >
            <div className="flex items-center justify-between">
              <p className="text-xs font-extrabold" style={{ color: theme.accent }}>
                {TOUR_STEPS[tourStep].title}
              </p>
              <button
                type="button"
                onClick={() => setTourStep(null)}
                className={`text-[10px] font-bold ${mutedText} hover:underline`}
              >
                Skip
              </button>
            </div>
            <p className="text-xs leading-relaxed">{TOUR_STEPS[tourStep].body}</p>
            <div className="flex items-center justify-between pt-1">
              <button
                type="button"
                disabled={tourStep === 0}
                onClick={() => {
                  const prev = Math.max(0, tourStep - 1);
                  setTourStep(prev);
                  setTab(TOUR_STEPS[prev].tab);
                }}
                className={`px-3 py-1.5 rounded-xl text-[11px] font-bold border ${borderClass} disabled:opacity-40`}
              >
                Back
              </button>
              <button
                type="button"
                onClick={() => {
                  if (tourStep >= TOUR_STEPS.length - 1) {
                    setTourStep(null);
                    showToast('Walkthrough complete!');
                  } else {
                    const next = tourStep + 1;
                    setTourStep(next);
                    setTab(TOUR_STEPS[next].tab);
                  }
                }}
                className="px-4 py-1.5 rounded-xl text-[11px] font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                {tourStep >= TOUR_STEPS.length - 1 ? 'Finish' : 'Next'}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Bottom Navigation */}
      <nav
        className={`fixed bottom-0 inset-x-0 border-t backdrop-blur-xl flex justify-around py-2.5 ${tourStep !== null ? 'z-[60]' : 'z-30'} ${borderClass}`}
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
            className={`flex flex-col items-center gap-0.5 text-[10px] font-bold rounded-xl px-3 py-1 transition-all ${
              tourStep !== null && TOUR_STEPS[tourStep]?.navId === id
                ? 'ring-2 ring-cyan-400 bg-cyan-500/20 scale-110 shadow-lg'
                : ''
            }`}
            style={{ color: tab === id ? theme.accent : isLight ? '#64748B' : '#94A3B8' }}
          >
            <Icon className="w-5 h-5" />
            <span>{label}</span>
          </button>
        ))}
      </nav>

      {toast && (
        <div
          className="fixed bottom-20 left-1/2 -translate-x-1/2 px-4 py-2 rounded-full text-xs font-bold shadow-lg z-40 flex items-center gap-2.5 max-w-[92vw]"
          style={{ backgroundColor: theme.accent, color: theme.accentText }}
        >
          <span className="truncate">{toast}</span>
          {toastUndo && (
            <button
              type="button"
              onClick={() => {
                try { toastUndo(); } finally { setToast(''); setToastUndo(null); }
              }}
              className="px-2 py-0.5 rounded-full bg-black/20 hover:bg-black/30 text-[11px] font-extrabold shrink-0"
            >
              Undo
            </button>
          )}
        </div>
      )}

      {/* Interactive Cook Mode Modal */}
      <CookModeModal
        recipe={cookModeRecipe}
        open={Boolean(cookModeRecipe)}
        onClose={() => setCookModeRecipe(null)}
        theme={theme}
        borderClass={borderClass}
        mutedText={mutedText}
        onToast={showToast}
      />

      {/* Confirm Kroger Cart Push Modal (Product & Brand Review) */}
      {confirmPushOpen && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setConfirmPushOpen(false);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            className={`w-full max-w-md max-h-[88vh] flex flex-col rounded-2xl border ${borderClass} shadow-2xl overflow-hidden`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className={`flex items-start justify-between gap-2 px-4 py-3 border-b ${borderClass} shrink-0`}>
              <div>
                <h2 className="font-extrabold text-sm">Confirm Kroger Cart Push</h2>
                <p className={`text-[11px] mt-0.5 ${mutedText}`}>
                  Review each item and brand before pushing to Kroger. Tap Change Brand to pick another store option.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setConfirmPushOpen(false)}
                className="p-1 rounded-lg hover:bg-slate-500/20 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-2 overflow-y-auto flex-1">
              {[...customCartItems, ...cartItems].map((item) => {
                const chosen = krogerBrandMap[item.name];
                return (
                  <div
                    key={item.name}
                    className={`rounded-xl p-2.5 border ${borderClass} flex items-center justify-between gap-2`}
                    style={{ backgroundColor: theme.card }}
                  >
                    <div className="min-w-0 flex-1">
                      <p className="text-xs font-bold truncate">
                        {item.name} {item.count > 1 ? `×${item.count}` : ''}
                      </p>
                      <div className="flex items-center gap-1.5 flex-wrap mt-0.5">
                        <span
                          className="text-[10px] font-bold px-2 py-0.5 rounded-full border inline-flex items-center gap-1"
                          style={{
                            borderColor: chosen ? theme.accent : 'rgba(148,163,184,0.35)',
                            color: chosen ? theme.accent : undefined,
                          }}
                        >
                          <span>{chosen ? '✓' : ''}</span>
                          <span>
                            {chosen?.brand ||
                              getPreferredBrand(item.name)?.brand ||
                              (state.krogerConnected ? 'Kroger' : state.walmartConnected ? 'Great Value' : 'Kroger')}
                          </span>
                          <span className="opacity-70 font-normal">
                            {getPreferredBrand(item.name)
                              ? '• ★ Preferred'
                              : chosen
                                ? '• Matched'
                                : '• Default'}
                          </span>
                        </span>
                        {chosen?.size && (
                          <span className={`text-[10px] ${mutedText}`}>{chosen.size}</span>
                        )}
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => openChangeBrandModal(item.name, item.count || 1)}
                      className={`shrink-0 px-2.5 py-1.5 rounded-xl text-[10px] font-extrabold border ${borderClass}`}
                      style={{ color: theme.accent }}
                    >
                      Change Brand
                    </button>
                  </div>
                );
              })}
            </div>

            <div className={`p-3 border-t ${borderClass} flex gap-2 shrink-0`}>
              <button
                type="button"
                onClick={() => setConfirmPushOpen(false)}
                className={`flex-1 py-2.5 rounded-xl text-xs font-bold border ${borderClass}`}
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={async () => {
                  setConfirmPushOpen(false);
                  const token = await getValidKrogerToken();
                  if (!token) {
                    showToast('Kroger connection needs refresh. Reconnect in Settings.');
                    return;
                  }
                  try {
                    showToast('Matching ingredients & pushing to Kroger...');
                    const res = await fetch(
                      'https://qsudzimahgzeamahewkw.supabase.co/functions/v1/kroger-cart-push',
                      {
                        method: 'POST',
                        headers: { 'Content-Type': 'application/json' },
                        body: JSON.stringify({
                          accessToken: token,
                          storeId: state.krogerStoreId,
                          items: [...customCartItems, ...cartItems].map((i) => {
                            const itemName = i.name || i.ingredient || i.label;
                            return {
                              name: itemName,
                              quantity: i.quantity || 1,
                              preferredUpc: krogerBrandMap[itemName]?.upc || getPreferredBrand(itemName)?.upc || undefined,
                            };
                          }),
                        }),
                      }
                    );
                    const data = await res.json();
                    if (!res.ok) {
                      showToast(
                        res.status === 401
                          ? 'Kroger session expired. Reconnect in Settings.'
                          : data.error || 'Could not push items to Kroger cart.'
                      );
                      return;
                    }
                    if (Array.isArray(data.matched)) {
                      setKrogerBrandMap((prev) => {
                        const next = { ...prev };
                        for (const m of data.matched) {
                          if (m.originalName && m.brand) {
                            recordBrandUsage(m.originalName, m.brand, m);
                            next[m.originalName] = {
                              brand: m.brand,
                              matchedTitle: m.matchedTitle || m.originalName,
                              upc: m.upc,
                              size: m.size || '',
                              price: m.price ?? null,
                              imageUrl: m.imageUrl || '',
                            };
                          }
                        }
                        try {
                          localStorage.setItem('neatlist_kroger_brands', JSON.stringify(next));
                        } catch {
                          // ignore
                        }
                        return next;
                      });
                    }
                    showToast(
                      `Added ${data.added} items to your Kroger cart!` +
                        (data.skipped?.length ? ` (${data.skipped.length} unmatched)` : '')
                    );
                  } catch (err) {
                    console.error('Kroger cart push error:', err);
                    showToast('Could not reach kroger-cart-push Edge Function.');
                  }
                }}
                className="flex-1 py-2.5 rounded-xl text-xs font-extrabold"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                Confirm &amp; Push
              </button>
            </div>
          </div>
        </div>
      )}

      {/* In-Store Brand Picker Modal */}
      {brandPickerItem && (
        <div
          onClick={(e) => {
            if (e.target === e.currentTarget) setBrandPickerItem(null);
          }}
          className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4"
        >
          <div
            className={`w-full max-w-md max-h-[88vh] flex flex-col rounded-2xl border ${borderClass} shadow-2xl overflow-hidden`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className={`flex items-start justify-between gap-2 px-4 py-3 border-b ${borderClass} shrink-0`}>
              <div className="min-w-0">
                <h2 className="font-extrabold text-sm">Change Brand in Store</h2>
                <p className={`text-[11px] truncate ${mutedText}`}>
                  Item: <strong>{brandPickerItem.name}</strong>
                  {brandPickerItem.currentBrand ? ` • Current: ${brandPickerItem.currentBrand}` : ''}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setBrandPickerItem(null)}
                className="p-1 rounded-lg hover:bg-slate-500/20 shrink-0"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-4 space-y-3 overflow-y-auto flex-1">
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  openChangeBrandModal(
                    brandPickerItem.name,
                    brandPickerItem.quantity,
                    brandSearchQuery
                  );
                }}
                className="flex gap-2"
              >
                <input
                  type="text"
                  value={brandSearchQuery}
                  onChange={(e) => setBrandSearchQuery(e.target.value)}
                  placeholder="Search store brands..."
                  className={`flex-1 min-w-0 px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
                />
                <button
                  type="submit"
                  className="px-3 py-2 rounded-xl text-xs font-extrabold shrink-0"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  Search
                </button>
              </form>

              {!state.krogerConnected ? (
                <div className={`rounded-xl p-3 border ${borderClass} text-xs space-y-1.5`}>
                  <p className="font-bold">Kroger Not Connected</p>
                  <p className={`text-[11px] ${mutedText}`}>
                    Connect your Kroger account in <strong>Settings</strong> to browse real-time
                    brands, sizes, and prices from your local store.
                  </p>
                </div>
              ) : brandLoading ? (
                <p className={`text-center text-xs py-6 ${mutedText}`}>
                  Searching Kroger store inventory...
                </p>
              ) : brandOptions.length === 0 ? (
                <p className={`text-center text-xs py-6 ${mutedText}`}>
                  No matching store products found. Try a broader search term above.
                </p>
              ) : (
                <div className="space-y-2">
                  {brandOptions.map((opt) => {
                    const isSelected = brandPickerItem.currentUpc === opt.upc;
                    return (
                      <div
                        key={opt.upc}
                        className={`rounded-xl p-2.5 border ${
                          isSelected ? 'border-emerald-500' : borderClass
                        } flex items-center justify-between gap-2.5`}
                        style={{ backgroundColor: theme.card }}
                      >
                        <div className="flex items-center gap-2.5 min-w-0 flex-1">
                          {opt.imageUrl && (
                            <img
                              src={opt.imageUrl}
                              alt={opt.description}
                              className="w-11 h-11 rounded-lg object-contain bg-white p-1 shrink-0"
                            />
                          )}
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5 flex-wrap">
                              <span
                                className="text-[10px] font-extrabold px-2 py-0.5 rounded-full"
                                style={{ backgroundColor: theme.accent, color: theme.accentText }}
                              >
                                {opt.brand}
                              </span>
                              {opt.price != null && (
                                <span className="text-[11px] font-extrabold">
                                  ${Number(opt.price).toFixed(2)}
                                </span>
                              )}
                              {opt.size && (
                                <span className={`text-[10px] ${mutedText}`}>{opt.size}</span>
                              )}
                            </div>
                            <p className="text-xs font-semibold mt-1 leading-snug line-clamp-2">
                              {opt.description}
                            </p>
                          </div>
                        </div>
                        <button
                          type="button"
                          onClick={() => selectStoreBrandOption(opt)}
                          className="shrink-0 px-3 py-1.5 rounded-xl text-[11px] font-extrabold"
                          style={{ backgroundColor: theme.accent, color: theme.accentText }}
                        >
                          {isSelected ? 'Selected' : 'Select'}
                        </button>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>
        </div>
      )}

      {/* First-Time Guided Walkthrough Tutorial */}
      {walkthroughOpen && (() => {
        const steps = [
          {
            title: 'Welcome to NeatList',
            body: 'Let\'s take a quick 30-second tour of your meal planner, recipe book, grocery cart, and store integrations.',
          },
          {
            title: 'Meal Plan & Categories',
            body: 'Plan Breakfast, Lunch, Dinner, Snack, and Dessert across the week. Tap any slot to pick a recipe or swap meals.',
          },
          {
            title: 'Recipe Book & NeatFetch',
            body: 'Open your Recipe Book to browse saved meals, create custom recipes, or tap NeatFetch to paste any recipe URL and automatically import it.',
          },
          {
            title: 'Smart Grocery Cart',
            body: 'Your cart combines ingredients across your weekly plan. Connect Pay Less / Kroger ClickList or Walmart Pickup in Settings to unlock one-tap cart push or clean Walmart lists.',
          },
          {
            title: 'Settings & Replay',
            body: 'Connect your preferred stores, set your weekly grocery budget, and tap Replay Walkthrough anytime if you want to see this tour again.',
          },
        ];
        const current = steps[walkthroughStep] || steps[0];
        const isLast = walkthroughStep >= steps.length - 1;
        const finishWalkthrough = () => {
          try {
            localStorage.setItem('neatlist_walkthrough_done', '1');
          } catch {}
          setWalkthroughOpen(false);
        };
        return (
          <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
            <div
              className={`w-full max-w-md max-h-[88vh] overflow-y-auto rounded-2xl p-5 border ${borderClass} space-y-4`}
              style={{ backgroundColor: theme.card }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <p className={`text-[10px] font-bold uppercase tracking-wider ${mutedText}`}>
                    Step {walkthroughStep + 1} of {steps.length}
                  </p>
                  <h2 className="font-extrabold text-base mt-0.5">{current.title}</h2>
                </div>
                <button
                  type="button"
                  onClick={finishWalkthrough}
                  className={`text-[11px] font-bold ${mutedText} hover:opacity-100`}
                >
                  Skip
                </button>
              </div>
              <p className={`text-xs leading-relaxed ${mutedText}`}>{current.body}</p>
              <div className="flex items-center justify-between pt-1">
                <button
                  type="button"
                  disabled={walkthroughStep === 0}
                  onClick={() => setWalkthroughStep((s) => Math.max(0, s - 1))}
                  className={`px-3 py-1.5 rounded-xl text-xs font-bold border ${borderClass} disabled:opacity-30`}
                >
                  Back
                </button>
                <div className="flex gap-1.5">
                  {steps.map((_, i) => (
                    <span
                      key={i}
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: i === walkthroughStep ? theme.accent : 'rgba(255,255,255,0.2)',
                      }}
                    />
                  ))}
                </div>
                <button
                  type="button"
                  onClick={() => {
                    if (isLast) finishWalkthrough();
                    else setWalkthroughStep((s) => s + 1);
                  }}
                  className="px-4 py-1.5 rounded-xl text-xs font-extrabold"
                  style={{ backgroundColor: theme.accent, color: theme.accentText }}
                >
                  {isLast ? 'Done' : 'Next'}
                </button>
              </div>
            </div>
          </div>
        );
      })()}

    </div>
  );
}
