import { useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';
import { WhatsAppIcon } from './WhatsAppIcon';

export function Footer() {
  const { lang, toggleLang, navigate, profile, siteSettings } = useApp();
  const copy = getCopy(lang);

  const name = lang === 'ar' ? profile.fullNameAr : profile.fullNameEn;
  const title = lang === 'ar' ? profile.titleAr : profile.titleEn;
  const footerNote = lang === 'ar' ? siteSettings.footerNoteAr : siteSettings.footerNoteEn;

  const socialLinks = [
    { label: 'GitHub', url: siteSettings.socialGithub },
    { label: 'LinkedIn', url: siteSettings.socialLinkedin },
    { label: 'X', url: siteSettings.socialX },
    { label: 'YouTube', url: siteSettings.socialYoutube },
    { label: 'Facebook', url: siteSettings.socialFacebook },
    { label: 'Instagram', url: siteSettings.socialInstagram },
  ].filter((item) => Boolean(item.url));

  const year = new Date().getFullYear();

  return (
    <footer className="border-t border-white/10 bg-[#080D1B] mt-20">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 py-12 grid grid-cols-1 md:grid-cols-3 gap-10">
        <div className="space-y-3">
          <h2 className="font-display text-lg font-bold text-white">{name}</h2>
          <p className="text-sm text-slate-300 leading-relaxed">{title}</p>
          {footerNote && <p className="text-xs text-slate-400 leading-relaxed">{footerNote}</p>}
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">{copy.footer.navigation}</h3>
          <ul className="grid grid-cols-2 gap-y-2 gap-x-4 text-sm text-slate-300">
            <li>
              <a
                href="#/"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/');
                }}
                className="hover:text-[#299BFF] transition-colors"
              >
                {copy.nav.home}
              </a>
            </li>
            <li>
              <a
                href="#/projects"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/projects');
                }}
                className="hover:text-[#299BFF] transition-colors"
              >
                {copy.nav.projects}
              </a>
            </li>
            <li>
              <a
                href="#/about"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/about');
                }}
                className="hover:text-[#299BFF] transition-colors"
              >
                {copy.nav.about}
              </a>
            </li>
            <li>
              <a
                href="#/services"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/services');
                }}
                className="hover:text-[#299BFF] transition-colors"
              >
                {copy.nav.services}
              </a>
            </li>
            <li>
              <a
                href="#/insights"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/insights');
                }}
                className="hover:text-[#299BFF] transition-colors"
              >
                {copy.nav.insights}
              </a>
            </li>
            <li>
              <a
                href="#/contact"
                onClick={(e) => {
                  e.preventDefault();
                  navigate('/contact');
                }}
                className="hover:text-[#299BFF] transition-colors"
              >
                {copy.nav.contact}
              </a>
            </li>
          </ul>
        </div>

        <div className="space-y-3">
          <h3 className="text-sm font-semibold text-white">{copy.footer.connect}</h3>
          <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-300">
            {profile.whatsappLink && (
              <a
                href={profile.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 text-emerald-300 hover:text-emerald-200 transition-colors font-medium"
              >
                <WhatsAppIcon className="w-4 h-4" />
                <span>{copy.hero.whatsappMe}</span>
              </a>
            )}
            {socialLinks.length > 0 ? (
              socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-[#299BFF] transition-colors"
                >
                  {s.label}
                </a>
              ))
            ) : !profile.whatsappLink ? (
              <span className="text-xs text-slate-400">{copy.forms.noSocialLinks}</span>
            ) : null}
          </div>
          <div className="pt-2 flex flex-wrap items-center gap-4">
            <button
              type="button"
              onClick={toggleLang}
              className="text-xs font-medium text-slate-300 hover:text-white border border-white/15 px-3 py-1.5 rounded-lg transition-colors"
            >
              {copy.langSwitch.label}
            </button>
            <a
              href="#/admin"
              onClick={(e) => {
                e.preventDefault();
                navigate('/admin');
              }}
              className="text-xs font-medium text-slate-400 hover:text-[#299BFF] transition-colors"
            >
              {copy.nav.adminPortal}
            </a>
          </div>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-400">
          <span className="font-mono-tabular">
            © {year} {name}. {copy.footer.rights}
          </span>
          <span>{lang === 'ar' ? profile.locationAr : profile.locationEn}</span>
        </div>
      </div>
    </footer>
  );
}
