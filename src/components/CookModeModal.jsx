import React, { useEffect, useState } from 'react';
import { X, Check, Share2, Flame, Minus, Plus } from 'lucide-react';
import { formatRecipeShareText } from '../utils/groceryHelpers';

export default function CookModeModal({ recipe, open, onClose, theme, borderClass, mutedText, onToast }) {
  const [scale, setScale] = useState(1);
  const [checkedIngs, setCheckedIngs] = useState({});
  const [checkedSteps, setCheckedSteps] = useState({});
  const [wakeActive, setWakeActive] = useState(false);

  useEffect(() => {
    if (!open) return;
    setScale(1);
    setCheckedIngs({});
    setCheckedSteps({});

    let wakeLock = null;
    const requestWakeLock = async () => {
      try {
        if ('wakeLock' in navigator) {
          wakeLock = await navigator.wakeLock.request('screen');
          setWakeActive(true);
        }
      } catch {
        setWakeActive(false);
      }
    };
    requestWakeLock();

    const onKey = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKey);

    return () => {
      window.removeEventListener('keydown', onKey);
      if (wakeLock) {
        wakeLock.release().catch(() => {});
        setWakeActive(false);
      }
    };
  }, [open, onClose]);

  if (!open || !recipe) return null;

  const baseServings = Number(recipe.servings) || 4;
  const displayServings = Math.max(1, Math.round(baseServings * scale));
  const ings = Array.isArray(recipe.ingredients) ? recipe.ingredients : [];
  const steps = Array.isArray(recipe.instructions) ? recipe.instructions : [];
  const isEstimated = !recipe.macrosVerified && !recipe.parsedMacros;

  const toggleIng = (i) => setCheckedIngs((p) => ({ ...p, [i]: !p[i] }));
  const toggleStep = (i) => setCheckedSteps((p) => ({ ...p, [i]: !p[i] }));

  const handleShare = async () => {
    const text = formatRecipeShareText(recipe, scale);
    try {
      if (navigator.share) {
        await navigator.share({ title: recipe.title || 'NeatList Recipe', text });
      } else {
        await navigator.clipboard.writeText(text);
        onToast?.('Recipe copied to clipboard!');
      }
    } catch {
      try {
        await navigator.clipboard.writeText(text);
        onToast?.('Recipe copied to clipboard!');
      } catch {
        onToast?.('Could not copy recipe text.');
      }
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-3">
      <div
        className={`w-full max-w-lg max-h-[90vh] flex flex-col rounded-2xl border ${borderClass} shadow-2xl overflow-hidden`}
        style={{ backgroundColor: theme.surface }}
      >
        {/* Pinned Header */}
        <div className={`flex items-start justify-between gap-3 px-4 py-3 border-b ${borderClass} shrink-0`}>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <span
                className="text-[10px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full inline-flex items-center gap-1"
                style={{ backgroundColor: theme.accent, color: theme.accentText }}
              >
                <Flame className="w-3 h-3" /> Cook Mode
              </span>
              {wakeActive && (
                <span className="text-[10px] font-bold text-emerald-500">Screen awake</span>
              )}
              {isEstimated && (
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-500/15 text-amber-500 border border-amber-500/40">
                  Macros estimated
                </span>
              )}
            </div>
            <h2 className="font-extrabold text-base mt-1 leading-snug">{recipe.title}</h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-lg hover:bg-slate-500/20 shrink-0"
            aria-label="Exit Cook Mode"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-4 space-y-5">
          {/* Serving Scaler */}
          <div className={`flex items-center justify-between gap-3 p-3 rounded-xl border ${borderClass}`}>
            <div>
              <p className="text-xs font-extrabold">Servings: {displayServings}</p>
              <p className={`text-[11px] ${mutedText}`}>
                {recipe.calories || 0} cal • {recipe.protein || 0}g P • {recipe.carbs || 0}g C • {recipe.fat || 0}g F / serving
              </p>
            </div>
            <div className="flex items-center gap-1.5 shrink-0">
              {[0.5, 1, 2].map((mult) => (
                <button
                  key={mult}
                  type="button"
                  onClick={() => setScale(mult)}
                  className={`px-2 py-1 rounded-lg text-[11px] font-bold border ${
                    scale === mult ? 'border-transparent' : borderClass
                  }`}
                  style={
                    scale === mult
                      ? { backgroundColor: theme.accent, color: theme.accentText }
                      : undefined
                  }
                >
                  {mult === 0.5 ? '½x' : `${mult}x`}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setScale((s) => Math.max(0.25, +(s - 0.25).toFixed(2)))}
                className={`p-1 rounded-lg border ${borderClass}`}
                aria-label="Decrease servings"
              >
                <Minus className="w-3.5 h-3.5" />
              </button>
              <button
                type="button"
                onClick={() => setScale((s) => +(s + 0.25).toFixed(2))}
                className={`p-1 rounded-lg border ${borderClass}`}
                aria-label="Increase servings"
              >
                <Plus className="w-3.5 h-3.5" />
              </button>
            </div>
          </div>

          {/* Ingredients */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider">
              Ingredients ({ings.length})
            </h3>
            <ul className="space-y-1.5">
              {ings.map((ing, i) => {
                const label = typeof ing === 'string' ? ing : ing.raw || ing.name || '';
                const done = !!checkedIngs[i];
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => toggleIng(i)}
                      className={`w-full text-left flex items-start gap-2.5 p-2.5 rounded-xl border text-sm transition ${
                        done ? 'opacity-50 line-through' : ''
                      } ${borderClass}`}
                    >
                      <span
                        className="w-5 h-5 rounded-md border flex items-center justify-center shrink-0 mt-0.5"
                        style={
                          done
                            ? { backgroundColor: theme.accent, borderColor: theme.accent, color: theme.accentText }
                            : undefined
                        }
                      >
                        {done && <Check className="w-3.5 h-3.5" />}
                      </span>
                      <span className="leading-snug">{label}</span>
                    </button>
                  </li>
                );
              })}
            </ul>
          </div>

          {/* Instructions */}
          <div className="space-y-2">
            <h3 className="text-xs font-extrabold uppercase tracking-wider">
              Instructions ({steps.length})
            </h3>
            <ol className="space-y-2">
              {steps.map((step, i) => {
                const done = !!checkedSteps[i];
                return (
                  <li key={i}>
                    <button
                      type="button"
                      onClick={() => toggleStep(i)}
                      className={`w-full text-left flex items-start gap-3 p-3 rounded-xl border text-sm transition ${
                        done ? 'opacity-50 line-through' : ''
                      } ${borderClass}`}
                    >
                      <span
                        className="w-6 h-6 rounded-full text-xs font-extrabold flex items-center justify-center shrink-0 mt-0.5"
                        style={{
                          backgroundColor: done ? theme.accent : 'rgba(100,116,139,0.2)',
                          color: done ? theme.accentText : undefined,
                        }}
                      >
                        {done ? <Check className="w-3.5 h-3.5" /> : i + 1}
                      </span>
                      <span className="leading-relaxed">{step}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        {/* Pinned Footer */}
        <div className={`px-4 py-3 border-t ${borderClass} flex items-center gap-2 shrink-0`}>
          <button
            type="button"
            onClick={handleShare}
            className={`flex-1 py-2.5 rounded-xl text-xs font-bold border ${borderClass} inline-flex items-center justify-center gap-1.5`}
          >
            <Share2 className="w-3.5 h-3.5" /> Share / Copy Recipe
          </button>
          <button
            type="button"
            onClick={onClose}
            className="flex-1 py-2.5 rounded-xl text-xs font-extrabold"
            style={{ backgroundColor: theme.accent, color: theme.accentText }}
          >
            Done Cooking
          </button>
        </div>
      </div>
    </div>
  );
}
