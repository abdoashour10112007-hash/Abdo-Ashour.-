import { useEffect } from 'react';
import { X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';
import { InsightItem } from '../types/portfolio';

export function InsightModal({
  insight,
  onClose,
}: {
  insight: InsightItem | null;
  onClose: () => void;
}) {
  const { lang } = useApp();
  const copy = getCopy(lang);

  useEffect(() => {
    if (!insight) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [insight, onClose]);

  if (!insight) return null;

  const title = lang === 'ar' ? insight.titleAr : insight.titleEn;
  const category = lang === 'ar' ? insight.categoryAr : insight.categoryEn;
  const readTime = lang === 'ar' ? insight.readTimeAr : insight.readTimeEn;
  const content = lang === 'ar' ? insight.contentAr : insight.contentEn;

  return (
    <div
      className="fixed inset-0 z-50 bg-[#080D1B]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-2xl bg-[#0B1020] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="text-xs text-slate-300 flex items-center gap-2">
            <span className="text-[#299BFF] font-medium">{category}</span>
            {readTime && (
              <>
                <span aria-hidden="true">·</span>
                <span>{readTime}</span>
              </>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label={copy.actions.close}
            className="w-9 h-9 inline-flex items-center justify-center rounded-lg border border-white/15 text-slate-300 hover:text-white hover:bg-white/5 transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <article className="p-6 sm:p-8 space-y-5">
          <h2 className="font-display text-2xl font-bold text-white leading-snug">{title}</h2>
          <div className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
            {content}
          </div>
        </article>
      </div>
    </div>
  );
}
