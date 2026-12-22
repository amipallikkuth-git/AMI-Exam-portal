import React, { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { Lock, User, AlertCircle, ArrowRight, RefreshCw, Loader2, Check, Eye, EyeOff } from 'lucide-react';

export const LoginForm: React.FC = () => {
  const { login, lang, institutionSettings, authError, clearAuthError, token, refreshUser, logout } = useAuth();
  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isSuccess, setIsSuccess] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (isSubmitting || isSuccess) return;
    setError(null);
    clearAuthError();

    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      setError(
        lang === 'ml'
          ? 'ഇന്റർനെറ്റ് കണക്ഷൻ ഇല്ല. ദയവായി മൊബൈൽ ഡാറ്റയോ വൈഫൈയോ പരിശോധിച്ച് വീണ്ടും ശ്രമിക്കുക.'
          : 'No internet connection. Please check your mobile data or Wi-Fi and try again.'
      );
      return;
    }

    if (!username.trim() || !password) {
      setError('Please provide both username and password.');
      return;
    }

    setIsSubmitting(true);
    const result = await login(username.trim(), password);

    if (result.success) {
      setIsSubmitting(false);
      setIsSuccess(true);
    } else {
      setIsSubmitting(false);
      setError(result.error || 'Authentication failed. Please check your credentials.');
    }
  };

  const displayError = error || authError;
  const isMl = lang === 'ml';

  return (
    <div className="w-full max-w-sm sm:max-w-md mx-auto my-auto">
      <div className="bg-white rounded-2xl sm:rounded-3xl shadow-xl sm:shadow-2xl border border-[#047857]/15 overflow-hidden">
        {/* Madrasa Top Banner */}
        <div className="bg-gradient-to-br from-[#065f46] via-[#047857] to-[#059669] text-white px-4 py-4 sm:px-6 sm:py-5 text-center relative border-b-2 border-[#7CC21F]">
          <div className="font-serif text-[#c8f087] text-xs sm:text-sm mb-1.5" dir="rtl">
            بِسْمِ اللَّهِ الرَّحْمَٰنِ الرَّحِيمِ
          </div>
          <div className="w-12 h-12 sm:w-14 sm:h-14 bg-white rounded-full mx-auto flex items-center justify-center mb-2 shadow-md ring-2 ring-[#7CC21F]/70 overflow-hidden">
            <img
              src="/logo.png"
              alt="Al Madrasathul Islamiya Pallikkuth"
              className="w-full h-full object-contain rounded-full"
            />
          </div>
          <h1 className={`text-base sm:text-xl font-bold uppercase tracking-tight ${isMl ? 'font-ml' : 'font-title'}`}>
            {isMl
              ? institutionSettings?.madrasaNameMl || institutionSettings?.institutionNameMl || institutionSettings?.madrasaNameEn || 'അൽ മദ്റസത്തുൽ ഇസ്ലാമിയ്യ'
              : institutionSettings?.madrasaNameEn || institutionSettings?.institutionName || institutionSettings?.madrasaNameMl || 'Islamic Madrasa Portal'}
          </h1>
          <p className="text-[10px] sm:text-xs font-semibold text-[#c8f087] mt-0.5 tracking-wide text-center leading-snug">
            {(() => {
              const subtitleText =
                institutionSettings?.institutionSubtitle ||
                (isMl ? institutionSettings?.locationMl : institutionSettings?.locationEn) ||
                'Islamic Education & Digital Learning';
              const match = subtitleText.match(/^(.*?)\s*(Kerala\b.*)$/i);
              if (match && match[1].trim()) {
                return (
                  <>
                    {match[1].trim()}
                    <br />
                    {match[2].trim()}
                  </>
                );
              }
              return subtitleText;
            })()}
          </p>
        </div>

        {/* Login Form */}
        <div className="p-4 sm:p-6 bg-white">
          {displayError && (
            <div className="mb-3 p-2.5 rounded-xl bg-rose-50/90 border border-rose-200 text-rose-800 text-xs space-y-2 shadow-2xs">
              <div className="flex items-start gap-2">
                <AlertCircle className="w-4 h-4 shrink-0 mt-0.5" />
                <span>{displayError}</span>
              </div>
              {authError && token && (
                <div className="flex items-center gap-2 pt-1 pl-6">
                  <button
                    type="button"
                    onClick={() => refreshUser()}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg bg-rose-700 hover:bg-rose-800 text-white font-semibold text-[11px] transition cursor-pointer"
                  >
                    <RefreshCw className="w-3 h-3" />
                    Retry Connection
                  </button>
                  <button
                    type="button"
                    onClick={() => logout()}
                    className="px-2.5 py-1 rounded-lg bg-white border border-rose-200 text-rose-700 hover:bg-rose-100 font-semibold text-[11px] transition cursor-pointer"
                  >
                    Sign Out
                  </button>
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3 sm:space-y-4">
            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Username / Login ID
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <User className="w-4 h-4" />
                </div>
                <input
                  type="text"
                  value={username}
                  onChange={e => setUsername(e.target.value)}
                  placeholder="e.g. admin, teacher, parent"
                  className="w-full pl-9 pr-3 py-2 sm:py-2.5 text-sm border border-[#047857]/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:border-[#047857] bg-[#F7FBF6] text-slate-800 placeholder:text-slate-400 shadow-2xs focus:bg-white transition"
                  required
                />
              </div>
            </div>

            <div>
              <label className="block text-[11px] sm:text-xs font-bold text-slate-700 uppercase tracking-wider mb-1">
                Password
              </label>
              <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                  <Lock className="w-4 h-4" />
                </div>
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  placeholder="••••••••"
                  className="w-full pl-9 pr-11 py-2 sm:py-2.5 text-sm border border-[#047857]/20 rounded-xl focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:border-[#047857] bg-[#F7FBF6] text-slate-800 placeholder:text-slate-400 shadow-2xs focus:bg-white transition"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(prev => !prev)}
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                  className="absolute inset-y-0 right-0 pr-3 flex items-center text-slate-400 hover:text-emerald-700 focus:outline-none cursor-pointer transition"
                >
                  {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              disabled={isSubmitting || isSuccess}
              className={`group w-full mt-2 sm:mt-3 py-2.5 sm:py-3 px-4 font-semibold rounded-xl shadow-md border-b-2 border-[#7CC21F] focus:outline-none focus:ring-2 focus:ring-[#7CC21F] focus:ring-offset-1 transition-all duration-200 flex items-center justify-center gap-2 text-sm cursor-pointer ${
                isSuccess
                  ? 'bg-[#059669] text-white scale-[1.01] cursor-default'
                  : isSubmitting
                  ? 'bg-[#047857]/90 text-white opacity-95 cursor-wait'
                  : 'login-btn-shimmer bg-[#047857] hover:bg-[#065f46] hover:shadow-lg hover:scale-[1.015] active:scale-[0.975] text-white'
              }`}
            >
              {isSuccess ? (
                <span className="inline-flex items-center gap-2 transition-opacity duration-200">
                  <Check className="w-4 h-4 text-[#d9f4a6] stroke-[3]" />
                  <span>Signed In</span>
                </span>
              ) : isSubmitting ? (
                <span className="inline-flex items-center gap-2">
                  <Loader2 className="w-4 h-4 text-[#d9f4a6] animate-spin" />
                  <span>Signing In...</span>
                </span>
              ) : (
                <span className="relative z-10 inline-flex items-center gap-2">
                  <span>Sign In</span>
                  <ArrowRight className="w-4 h-4 text-[#b9e86f] transition-transform duration-200 group-hover:translate-x-1 group-active:translate-x-1.5" />
                </span>
              )}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};
