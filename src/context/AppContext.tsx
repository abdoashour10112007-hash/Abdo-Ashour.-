import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import { onAuthStateChanged, signInWithPopup, signOut, User } from 'firebase/auth';
import {
  DEFAULT_ACHIEVEMENTS,
  DEFAULT_CERTIFICATES,
  DEFAULT_EDUCATION,
  DEFAULT_EXPERIENCE,
  DEFAULT_GALLERY,
  DEFAULT_INSIGHTS,
  DEFAULT_PROFILE,
  DEFAULT_PROJECTS,
  DEFAULT_SERVICES,
  DEFAULT_SITE_SETTINGS,
  DEFAULT_SKILLS,
  normalizeProfileData,
} from '../data/defaultPortfolio';
import { auth, googleProvider } from '../lib/firebase';
import { fetchPublishedPortfolio, syncSignedInUserProfile } from '../lib/firestoreService';
import {
  AchievementItem,
  CertificateItem,
  EducationItem,
  ExperienceItem,
  GalleryMediaItem,
  InsightItem,
  Language,
  ProfileData,
  ProjectItem,
  ServiceItem,
  SiteSettingsData,
  SkillItem,
} from '../types/portfolio';

export type AppRoute =
  | '/'
  | '/about'
  | '/projects'
  | '/services'
  | '/insights'
  | '/contact'
  | '/request'
  | '/admin';

interface ToastState {
  id: number;
  message: string;
  tone: 'info' | 'success' | 'error';
}

interface AppContextValue {
  lang: Language;
  dir: 'ltr' | 'rtl';
  setLang: (lang: Language) => void;
  toggleLang: () => void;
  route: AppRoute;
  queryParams: URLSearchParams;
  navigate: (to: string) => void;
  user: User | null;
  authReady: boolean;
  isAdmin: boolean;
  signInWithGoogle: () => Promise<void>;
  signOutUser: () => Promise<void>;
  profile: ProfileData;
  siteSettings: SiteSettingsData;
  projects: ProjectItem[];
  skills: SkillItem[];
  experience: ExperienceItem[];
  education: EducationItem[];
  certificates: CertificateItem[];
  achievements: AchievementItem[];
  services: ServiceItem[];
  insights: InsightItem[];
  gallery: GalleryMediaItem[];
  isUsingFallbackData: boolean;
  loadingData: boolean;
  reloadPublicData: () => Promise<void>;
  toast: ToastState | null;
  showToast: (message: string, tone?: 'info' | 'success' | 'error') => void;
  clearToast: () => void;
}

const AppContext = createContext<AppContextValue | null>(null);

const LANG_STORAGE_KEY = 'abdelrahman_portfolio_lang';

function parseHashLocation(): { route: AppRoute; queryParams: URLSearchParams } {
  const rawHash = window.location.hash || '#/';
  const cleaned = rawHash.startsWith('#') ? rawHash.slice(1) : rawHash;
  const [pathPart, queryPart = ''] = cleaned.split('?');
  const normalizedPath = pathPart.startsWith('/') ? pathPart : `/${pathPart}`;
  const validRoutes: AppRoute[] = [
    '/',
    '/about',
    '/projects',
    '/services',
    '/insights',
    '/contact',
    '/request',
    '/admin',
  ];
  const route = validRoutes.includes(normalizedPath as AppRoute)
    ? (normalizedPath as AppRoute)
    : '/';
  return { route, queryParams: new URLSearchParams(queryPart) };
}

export function AppProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Language>(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'ar' ? 'ar' : 'en';
    } catch {
      return 'en';
    }
  });

  const [{ route, queryParams }, setLocationState] = useState(parseHashLocation);
  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);

  const [profile, setProfile] = useState<ProfileData>(DEFAULT_PROFILE);
  const [siteSettings, setSiteSettings] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [projects, setProjects] = useState<ProjectItem[]>(DEFAULT_PROJECTS);
  const [skills, setSkills] = useState<SkillItem[]>(DEFAULT_SKILLS);
  const [experience, setExperience] = useState<ExperienceItem[]>(DEFAULT_EXPERIENCE);
  const [education, setEducation] = useState<EducationItem[]>(DEFAULT_EDUCATION);
  const [certificates, setCertificates] = useState<CertificateItem[]>(DEFAULT_CERTIFICATES);
  const [achievements, setAchievements] = useState<AchievementItem[]>(DEFAULT_ACHIEVEMENTS);
  const [services, setServices] = useState<ServiceItem[]>(DEFAULT_SERVICES);
  const [insights, setInsights] = useState<InsightItem[]>(DEFAULT_INSIGHTS);
  const [gallery, setGallery] = useState<GalleryMediaItem[]>(DEFAULT_GALLERY);
  const [isUsingFallbackData, setIsUsingFallbackData] = useState(true);
  const [loadingData, setLoadingData] = useState(true);
  const [toast, setToast] = useState<ToastState | null>(null);

  const dir: 'ltr' | 'rtl' = lang === 'ar' ? 'rtl' : 'ltr';

  const setLang = useCallback((next: Language) => {
    setLangState(next);
    try {
      localStorage.setItem(LANG_STORAGE_KEY, next);
    } catch {
      // Ignore storage errors in restricted contexts
    }
  }, []);

  const toggleLang = useCallback(() => {
    setLang(lang === 'en' ? 'ar' : 'en');
  }, [lang, setLang]);

  useEffect(() => {
    document.documentElement.lang = lang;
    document.documentElement.dir = dir;
  }, [lang, dir]);

  useEffect(() => {
    const onHashChange = () => {
      setLocationState(parseHashLocation());
      window.scrollTo({ top: 0, behavior: 'smooth' });
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const navigate = useCallback((to: string) => {
    const normalized = to.startsWith('#') ? to : `#${to.startsWith('/') ? to : `/${to}`}`;
    if (window.location.hash === normalized) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    window.location.hash = normalized;
  }, []);

  useEffect(() => {
    const unsub = onAuthStateChanged(auth, async (nextUser) => {
      setUser(nextUser);
      if (nextUser) {
        try {
          const adminFlag = await syncSignedInUserProfile(nextUser);
          setIsAdmin(adminFlag);
        } catch {
          setIsAdmin(false);
        }
      } else {
        setIsAdmin(false);
      }
      setAuthReady(true);
    });
    return unsub;
  }, []);

  const reloadPublicData = useCallback(async () => {
    setLoadingData(true);
    try {
      const data = await fetchPublishedPortfolio();
      const hasFirestoreDocs =
        Boolean(data.profileDoc) ||
        data.projects.length > 0 ||
        data.skills.length > 0 ||
        data.services.length > 0;

      if (hasFirestoreDocs) {
        setIsUsingFallbackData(false);
        setProfile(normalizeProfileData(data.profileDoc));
        setSiteSettings(data.siteSettingsDoc ?? DEFAULT_SITE_SETTINGS);
        setProjects(data.projects);
        setSkills(data.skills);
        setExperience(data.experience);
        setEducation(data.education);
        setCertificates(data.certificates);
        setAchievements(data.achievements);
        setServices(data.services);
        setInsights(data.insights);
        setGallery(data.gallery);
      } else {
        setIsUsingFallbackData(true);
        setProfile(DEFAULT_PROFILE);
        setSiteSettings(DEFAULT_SITE_SETTINGS);
        setProjects(DEFAULT_PROJECTS);
        setSkills(DEFAULT_SKILLS);
        setExperience(DEFAULT_EXPERIENCE);
        setEducation(DEFAULT_EDUCATION);
        setCertificates(DEFAULT_CERTIFICATES);
        setAchievements(DEFAULT_ACHIEVEMENTS);
        setServices(DEFAULT_SERVICES);
        setInsights(DEFAULT_INSIGHTS);
        setGallery(DEFAULT_GALLERY);
      }
    } catch {
      setIsUsingFallbackData(true);
    } finally {
      setLoadingData(false);
    }
  }, []);

  useEffect(() => {
    void reloadPublicData();
  }, [reloadPublicData]);

  // Dynamic SEO Title & Meta Description synchronization
  useEffect(() => {
    const baseName = lang === 'ar' ? siteSettings.siteNameAr : siteSettings.siteNameEn;
    const homeTitle = lang === 'ar' ? siteSettings.seoTitleAr : siteSettings.seoTitleEn;
    const homeDesc = lang === 'ar' ? siteSettings.seoDescriptionAr : siteSettings.seoDescriptionEn;

    const routeTitles: Record<AppRoute, { en: string; ar: string }> = {
      '/': { en: homeTitle, ar: homeTitle },
      '/about': { en: `About & Skills | ${baseName}`, ar: `نبذة والمهارات | ${baseName}` },
      '/projects': { en: `Projects | ${baseName}`, ar: `المشاريع | ${baseName}` },
      '/services': { en: `Services | ${baseName}`, ar: `الخدمات | ${baseName}` },
      '/insights': { en: `Learning & Insights | ${baseName}`, ar: `التعلم والرؤى | ${baseName}` },
      '/contact': { en: `Contact | ${baseName}`, ar: `تواصل معي | ${baseName}` },
      '/request': { en: `Freelance Request | ${baseName}`, ar: `طلب تعاون أو عمل حر | ${baseName}` },
      '/admin': { en: `Admin Studio | ${baseName}`, ar: `لوحة الإدارة | ${baseName}` },
    };

    const activeTitle = routeTitles[route][lang];
    document.title = activeTitle;

    const updateMeta = (selector: string, content: string) => {
      const el = document.querySelector(selector);
      if (el) el.setAttribute('content', content);
    };
    updateMeta('meta[name="description"]', homeDesc);
    updateMeta('meta[property="og:title"]', activeTitle);
    updateMeta('meta[property="og:description"]', homeDesc);
    updateMeta('meta[name="twitter:title"]', activeTitle);
    updateMeta('meta[name="twitter:description"]', homeDesc);
  }, [lang, route, siteSettings]);

  const showToast = useCallback(
    (message: string, tone: 'info' | 'success' | 'error' = 'info') => {
      const id = Date.now();
      setToast({ id, message, tone });
      window.setTimeout(() => {
        setToast((prev) => (prev?.id === id ? null : prev));
      }, 4500);
    },
    []
  );

  const clearToast = useCallback(() => setToast(null), []);

  const signInWithGoogle = useCallback(async () => {
    await signInWithPopup(auth, googleProvider);
  }, []);

  const signOutUser = useCallback(async () => {
    await signOut(auth);
  }, []);

  const value = useMemo<AppContextValue>(
    () => ({
      lang,
      dir,
      setLang,
      toggleLang,
      route,
      queryParams,
      navigate,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      profile,
      siteSettings,
      projects,
      skills,
      experience,
      education,
      certificates,
      achievements,
      services,
      insights,
      gallery,
      isUsingFallbackData,
      loadingData,
      reloadPublicData,
      toast,
      showToast,
      clearToast,
    }),
    [
      lang,
      dir,
      setLang,
      toggleLang,
      route,
      queryParams,
      navigate,
      user,
      authReady,
      isAdmin,
      signInWithGoogle,
      signOutUser,
      profile,
      siteSettings,
      projects,
      skills,
      experience,
      education,
      certificates,
      achievements,
      services,
      insights,
      gallery,
      isUsingFallbackData,
      loadingData,
      reloadPublicData,
      toast,
      showToast,
      clearToast,
    ]
  );

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
