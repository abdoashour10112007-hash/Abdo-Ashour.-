import { Globe } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';

export function LanguageToolbar({ showBackHome = false }: { showBackHome?: boolean }) {
  const { lang, setLang, navigate } = useApp();
  const copy = getCopy(lang);

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 pt-5 pb-1 flex flex-wrap items-center justify-between gap-4">
      <div>
        {showBackHome ? (
          <button
            type="button"
            onClick={() => navigate('/')}
            className="text-xs sm:text-sm font-medium text-slate-300 hover:text-[#299BFF] transition-colors whitespace-nowrap"
          >
            {lang === 'ar' ? `→ ${copy.actions.backHome}` : `← ${copy.actions.backHome}`}
          </button>
        ) : (
          <span className="text-xs text-slate-400">
            {lang === 'ar' ? 'الأقصر، مصر · تطوير البرمجيات والذكاء الاصطناعي' : 'Luxor, Egypt · Software & AI Portfolio'}
          </span>
        )}
      </div>

      <div className="inline-flex items-center gap-1 p-1 bg-[#0B1020] border border-white/10 rounded-lg">
        <Globe className="w-3.5 h-3.5 text-[#299BFF] mx-1.5" aria-hidden="true" />
        <button
          type="button"
          onClick={() => setLang('en')}
          className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            lang === 'en'
              ? 'bg-[#101B35] text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          EN
        </button>
        <button
          type="button"
          onClick={() => setLang('ar')}
          className={`px-3 py-1 text-xs font-semibold rounded-md transition-colors whitespace-nowrap shrink-0 ${
            lang === 'ar'
              ? 'bg-[#101B35] text-white'
              : 'text-slate-400 hover:text-white'
          }`}
        >
          العربية
        </button>
      </div>
    </div>
  );
}
