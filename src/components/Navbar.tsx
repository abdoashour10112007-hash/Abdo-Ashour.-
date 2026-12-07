import { useState } from 'react';
import { Menu, X } from 'lucide-react';
import { AppRoute, useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';

export function Navbar() {
  const { lang, route, navigate, profile, toggleLang } = useApp();
  const copy = getCopy(lang);
  const [mobileOpen, setMobileOpen] = useState(false);

  const brandName = lang === 'ar' ? profile.fullNameAr : profile.fullNameEn;

  const navItems: { label: string; to: AppRoute }[] = [
    { label: copy.nav.projects, to: '/projects' },
    { label: copy.nav.about, to: '/about' },
    { label: copy.nav.services, to: '/services' },
    { label: copy.nav.insights, to: '/insights' },
    { label: copy.nav.contact, to: '/contact' },
  ];

  const handleNav = (to: AppRoute) => {
    setMobileOpen(false);
    navigate(to);
  };

  return (
    <header className="sticky top-0 z-40 w-full bg-[#080D1B]/90 backdrop-blur-md border-b border-white/10">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <a
          href="#/"
          onClick={(e) => {
            e.preventDefault();
            handleNav('/');
          }}
          className="font-display text-base sm:text-lg font-bold tracking-tight text-white hover:text-[#299BFF] transition-colors whitespace-nowrap shrink-0"
        >
          {brandName}
        </a>

        {/* Zone 2: Concise Single-line Navigation Links */}
        <nav
          aria-label="Primary Navigation"
          className="hidden md:flex items-center gap-7 text-sm font-medium text-slate-300"
        >
          {navItems.map((item) => {
            const active = route === item.to;
            return (
              <a
                key={item.to}
                href={`#${item.to}`}
                onClick={(e) => {
                  e.preventDefault();
                  handleNav(item.to);
                }}
                className={`whitespace-nowrap shrink-0 py-1 border-b-2 transition-colors ${
                  active
                    ? 'text-white border-[#299BFF]'
                    : 'border-transparent hover:text-white hover:border-white/30'
                }`}
              >
                {item.label}
              </a>
            );
          })}
        </nav>

        {/* Zone 3: Single Primary Action (+ mobile menu trigger) */}
        <div className="flex items-center gap-3 shrink-0">
          <a
            href="#/request"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/request');
            }}
            className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-xs sm:text-sm font-semibold text-[#080D1B] bg-[#299BFF] rounded-lg hover:bg-[#52AEFF] transition-colors whitespace-nowrap shrink-0 min-h-[40px]"
          >
            {copy.nav.requestService}
          </a>

          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? 'Close navigation menu' : 'Open navigation menu'}
            className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-white/15 text-slate-200 hover:bg-white/5 transition-colors"
          >
            {mobileOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="md:hidden bg-[#0B1020] border-t border-white/10 px-4 py-4 space-y-2">
          <a
            href="#/"
            onClick={(e) => {
              e.preventDefault();
              handleNav('/');
            }}
            className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
              route === '/' ? 'bg-[#101B35] text-white' : 'text-slate-300 hover:bg-white/5'
            }`}
          >
            {copy.nav.home}
          </a>
          {navItems.map((item) => (
            <a
              key={item.to}
              href={`#${item.to}`}
              onClick={(e) => {
                e.preventDefault();
                handleNav(item.to);
              }}
              className={`block px-3 py-2.5 rounded-lg text-sm font-medium ${
                route === item.to ? 'bg-[#101B35] text-white' : 'text-slate-300 hover:bg-white/5'
              }`}
            >
              {item.label}
            </a>
          ))}
          <div className="pt-2 border-t border-white/10 flex items-center justify-between gap-3">
            <a
              href="#/request"
              onClick={(e) => {
                e.preventDefault();
                handleNav('/request');
              }}
              className="flex-1 text-center px-4 py-2.5 text-sm font-semibold text-[#080D1B] bg-[#299BFF] rounded-lg"
            >
              {copy.nav.requestService}
            </a>
            <button
              type="button"
              onClick={() => {
                toggleLang();
                setMobileOpen(false);
              }}
              className="px-4 py-2.5 text-sm font-medium border border-white/15 rounded-lg text-slate-200"
            >
              {copy.langSwitch.label}
            </button>
          </div>
        </div>
      )}
    </header>
  );
}
