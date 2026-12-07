import { useEffect } from 'react';
import { FileText, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';
import { CertificateItem } from '../types/portfolio';
import { SafeImage } from './SafeImage';

export function CertificateModal({
  certificate,
  onClose,
}: {
  certificate: CertificateItem | null;
  onClose: () => void;
}) {
  const { lang } = useApp();
  const copy = getCopy(lang);

  useEffect(() => {
    if (!certificate) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [certificate, onClose]);

  if (!certificate) return null;

  const title = lang === 'ar' ? certificate.titleAr : certificate.titleEn;
  const issuer = lang === 'ar' ? certificate.issuerAr : certificate.issuerEn;
  const description = lang === 'ar' ? certificate.descriptionAr : certificate.descriptionEn;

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
          <div className="text-xs text-slate-300">
            {issuer}
            {certificate.issueDateLabel ? ` · ${certificate.issueDateLabel}` : ''}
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

        <div className="aspect-[4/3] bg-[#101B35]">
          <SafeImage src={certificate.imageUrl} alt={title} fallbackTitle={title} widthHint={1200} />
        </div>

        <div className="p-6 space-y-4">
          <h2 className="font-display text-xl font-bold text-white">{title}</h2>
          {description && <p className="text-sm text-slate-300 leading-relaxed">{description}</p>}
          {certificate.pdfUrl && (
            <a
              href={certificate.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] transition-colors"
            >
              <FileText className="w-4 h-4" />
              <span>{copy.actions.openPdf}</span>
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
