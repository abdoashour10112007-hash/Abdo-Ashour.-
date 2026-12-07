import { useEffect, useState } from 'react';
import { ExternalLink, Github, X } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';
import { ProjectItem } from '../types/portfolio';
import { SafeImage } from './SafeImage';

export function ProjectModal({
  project,
  onClose,
}: {
  project: ProjectItem | null;
  onClose: () => void;
}) {
  const { lang } = useApp();
  const copy = getCopy(lang);

  const images = project
    ? [project.coverImage, ...(project.galleryImages || [])].filter(
        (img, idx, arr): img is string => Boolean(img) && arr.indexOf(img) === idx
      )
    : [];

  const [activeImage, setActiveImage] = useState<string>('');

  useEffect(() => {
    setActiveImage(images[0] || '');
  }, [project?.id]);

  useEffect(() => {
    if (!project) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [project, onClose]);

  if (!project) return null;

  const title = lang === 'ar' ? project.titleAr : project.titleEn;
  const description = lang === 'ar' ? project.descriptionAr : project.descriptionEn;
  const statusLabel = copy.projectStatuses[project.status];
  const categoryLabel = copy.projectCategories[project.category];

  return (
    <div
      className="fixed inset-0 z-50 bg-[#080D1B]/85 backdrop-blur-sm flex items-center justify-center p-4 overflow-y-auto"
      role="dialog"
      aria-modal="true"
      aria-label={title}
      onClick={onClose}
    >
      <div
        className="w-full max-w-3xl bg-[#0B1020] border border-white/15 rounded-2xl overflow-hidden shadow-2xl my-8"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-6 py-4 border-b border-white/10">
          <div className="text-xs text-slate-300 flex items-center gap-2">
            <span>{categoryLabel}</span>
            <span aria-hidden="true">·</span>
            <span className="text-[#299BFF] font-medium">{statusLabel}</span>
            {project.needsReview && (
              <>
                <span aria-hidden="true">·</span>
                <span className="text-amber-300">{copy.actions.reviewNotice}</span>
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

        <div className="aspect-[16/9] bg-[#101B35] overflow-hidden">
          <SafeImage src={activeImage} alt={title} fallbackTitle={title} widthHint={1400} />
        </div>

        {images.length > 1 && (
          <div className="px-6 pt-4 flex items-center gap-3 overflow-x-auto">
            {images.map((img, i) => (
              <button
                key={`${img}-${i}`}
                type="button"
                onClick={() => setActiveImage(img)}
                className={`w-20 h-14 rounded-lg overflow-hidden border transition-colors shrink-0 ${
                  activeImage === img ? 'border-[#299BFF]' : 'border-white/10 opacity-70 hover:opacity-100'
                }`}
              >
                <SafeImage src={img} alt={`${title} ${i + 1}`} widthHint={300} />
              </button>
            ))}
          </div>
        )}

        <div className="p-6 space-y-5">
          <h2 className="font-display text-2xl font-bold text-white">{title}</h2>
          <div className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line">
            {description}
          </div>

          {project.technologies?.length > 0 && (
            <div className="pt-2 border-t border-white/10">
              <div className="text-xs font-medium text-slate-400 mb-2">
                {lang === 'ar' ? 'التقنيات المستخدمة' : 'Technologies'}
              </div>
              <p className="text-sm text-slate-200 font-mono-tabular">
                {project.technologies.join(' · ')}
              </p>
            </div>
          )}

          {(project.liveUrl || project.githubUrl) && (
            <div className="pt-3 flex flex-wrap items-center gap-3">
              {project.liveUrl && (
                <a
                  href={project.liveUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                  <span>{copy.actions.liveDemo}</span>
                </a>
              )}
              {project.githubUrl && (
                <a
                  href={project.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium border border-white/15 text-white rounded-lg hover:bg-white/5 transition-colors"
                >
                  <Github className="w-4 h-4" />
                  <span>{copy.actions.sourceCode}</span>
                </a>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
