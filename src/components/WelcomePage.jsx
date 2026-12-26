import React, { useState } from 'react';
import {
  Sparkles,
  Calendar,
  ShoppingCart,
  Users,
  ShieldCheck,
  ArrowRight,
  LogIn,
  UserPlus,
  X,
} from 'lucide-react';

export default function WelcomePage({
  theme,
  user,
  supabaseReady,
  onEnterApp,
  onAuthSuccess,
}) {
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [authMode, setAuthMode] = useState('login'); // 'login' | 'signup'
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const isLight = theme.light;
  const borderClass = isLight ? 'border-slate-200' : 'border-white/10';
  const mutedText = isLight ? 'text-slate-600' : 'text-slate-300';
  const inputBg = isLight ? 'bg-white text-slate-900' : 'bg-[#0B1626] text-slate-100';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);
    try {
      await onAuthSuccess({ mode: authMode, email: email.trim(), password });
      setAuthModalOpen(false);
      setPassword('');
    } catch (err) {
      setError(err.message || 'Authentication failed.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div
      className="min-h-screen flex flex-col justify-between transition-colors"
      style={{ backgroundColor: theme.bg, color: isLight ? '#0F172A' : '#F8FAFC' }}
    >
      {/* Top Bar */}
      <header
        className={`px-4 sm:px-6 py-4 border-b backdrop-blur-xl ${borderClass}`}
        style={{ backgroundColor: isLight ? 'rgba(255,255,255,0.9)' : 'rgba(15,27,45,0.9)' }}
      >
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div
              className="w-9 h-9 rounded-xl flex items-center justify-center font-black text-base shadow-lg"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              N
            </div>
            <div>
              <h1 className="text-base font-extrabold tracking-tight leading-none">NeatList</h1>
              <p className={`text-[10px] font-semibold mt-0.5 ${mutedText}`}>
                By NTB Development
              </p>
            </div>
          </div>

          <button
            onClick={() => {
              if (user) {
                onEnterApp();
              } else {
                setAuthMode('login');
                setError('');
                setAuthModalOpen(true);
              }
            }}
            className={`inline-flex items-center gap-1.5 text-xs font-bold px-3.5 py-2 rounded-xl border ${borderClass} hover:opacity-90 transition`}
          >
            <LogIn className="w-3.5 h-3.5" />
            <span>{user ? 'Open My Plan' : 'Log In'}</span>
          </button>
        </div>
      </header>

      {/* Main Hero */}
      <main className="flex-1 flex items-center justify-center px-4 py-10">
        <div className="max-w-4xl w-full space-y-8">
          <section
            className={`rounded-3xl border ${borderClass} p-6 sm:p-10 shadow-2xl relative overflow-hidden`}
            style={{ backgroundColor: theme.surface }}
          >
            <div className="relative z-10 space-y-5 max-w-2xl">
              <div
                className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[11px] font-extrabold border"
                style={{
                  backgroundColor: `${theme.accent}1A`,
                  borderColor: `${theme.accent}44`,
                  color: theme.accent,
                }}
              >
                <Sparkles className="w-3.5 h-3.5" />
                <span>Family Meal Planning • Budget &amp; SNAP Ready</span>
              </div>

              <h2 className="text-3xl sm:text-4xl font-black tracking-tight leading-tight">
                Welcome to <span style={{ color: theme.accent }}>NeatList</span>
              </h2>

              <p className={`text-sm sm:text-base leading-relaxed ${mutedText}`}>
                Plan your family&apos;s meals around allergies, dislikes, and weekly grocery
                budgets—then sync your saved household profiles, recipes, and color theme
                across any device.
              </p>

              <div className="flex flex-wrap items-center gap-3 pt-2">
                {user ? (
                  <button
                    onClick={onEnterApp}
                    className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-extrabold shadow-lg transition hover:opacity-95"
                    style={{ backgroundColor: theme.accent, color: theme.accentText }}
                  >
                    <span>Continue as {user.email}</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                ) : (
                  <>
                    <button
                      onClick={() => {
                        setAuthMode('login');
                        setError('');
                        setAuthModalOpen(true);
                      }}
                      className="inline-flex items-center gap-2 px-6 py-3 rounded-2xl text-sm font-extrabold shadow-lg transition hover:opacity-95"
                      style={{ backgroundColor: theme.accent, color: theme.accentText }}
                    >
                      <LogIn className="w-4 h-4" />
                      <span>Log In to Load My Household</span>
                    </button>

                    <button
                      onClick={() => {
                        setAuthMode('signup');
                        setError('');
                        setAuthModalOpen(true);
                      }}
                      className={`inline-flex items-center gap-2 px-5 py-3 rounded-2xl text-sm font-bold border ${borderClass} hover:opacity-90 transition`}
                    >
                      <UserPlus className="w-4 h-4" />
                      <span>Create Account</span>
                    </button>

                    <button
                      onClick={onEnterApp}
                      className={`text-xs font-bold underline underline-offset-4 px-2 py-2 ${mutedText} hover:opacity-100`}
                    >
                      Continue in Local Guest Mode →
                    </button>
                  </>
                )}
              </div>
            </div>
          </section>

          {/* Feature Highlights */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              {
                icon: Users,
                title: 'Household Profiles',
                desc: 'Save family members with oval pill tags for allergies, dislikes, favorites, and spice levels.',
              },
              {
                icon: Calendar,
                title: '7-Day Meal Planner',
                desc: 'Collapsible day menus, per-day meal slot controls, 50+ recipes, and Pinterest imports.',
              },
              {
                icon: ShoppingCart,
                title: 'Budget & SNAP Cart',
                desc: 'Auto-fill to your weekly budget, swap to store brands, and filter SNAP/EBT eligible items.',
              },
            ].map(({ icon: Icon, title, desc }) => (
              <div
                key={title}
                className={`rounded-2xl p-5 border ${borderClass} space-y-2`}
                style={{ backgroundColor: theme.card }}
              >
                <div
                  className="w-9 h-9 rounded-xl flex items-center justify-center"
                  style={{ backgroundColor: `${theme.accent}20`, color: theme.accent }}
                >
                  <Icon className="w-4 h-4" />
                </div>
                <h3 className="text-sm font-extrabold">{title}</h3>
                <p className={`text-xs leading-relaxed ${mutedText}`}>{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className={`px-4 py-4 border-t ${borderClass} text-center text-[11px] ${mutedText}`}>
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="w-3.5 h-3.5" style={{ color: theme.accent }} />
          <span>© {new Date().getFullYear()} NTB Enterprises LLC • NTB Development</span>
        </span>
      </footer>

      {/* Auth Modal */}
      {authModalOpen && (
        <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4">
          <form
            onSubmit={handleSubmit}
            className={`w-full max-w-sm rounded-2xl p-5 border ${borderClass} space-y-3`}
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

            {error && (
              <div className="p-2.5 rounded-xl bg-rose-500/15 border border-rose-500/40 text-rose-300 text-[11px]">
                {error}
              </div>
            )}

            {!supabaseReady && (
              <div className="p-2.5 rounded-xl bg-amber-500/15 border border-amber-500/40 text-amber-200 text-[11px]">
                Cloud auth is not configured. Use Local Guest Mode to explore.
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold mb-1">Email</label>
              <input
                required
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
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
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="At least 6 characters"
                className={`w-full px-3 py-2 rounded-xl border ${borderClass} ${inputBg} text-xs`}
              />
            </div>

            <button
              disabled={loading || !supabaseReady}
              type="submit"
              className="w-full py-2.5 rounded-xl text-xs font-extrabold disabled:opacity-50"
              style={{ backgroundColor: theme.accent, color: theme.accentText }}
            >
              {loading
                ? 'Loading your household...'
                : authMode === 'login'
                ? 'Log In & Load My Data'
                : 'Create Account'}
            </button>

            <button
              type="button"
              onClick={() => {
                setAuthMode(authMode === 'login' ? 'signup' : 'login');
                setError('');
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
    </div>
  );
}
