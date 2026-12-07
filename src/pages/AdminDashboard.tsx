import React, { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertTriangle,
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  Database,
  Eye,
  EyeOff,
  Globe,
  Info,
  Loader2,
  LogIn,
  LogOut,
  Plus,
  RefreshCw,
  Save,
  ShieldAlert,
  Trash2,
  UploadCloud,
} from 'lucide-react';
import { CloudinaryField } from '../components/CloudinaryField';
import { SafeImage } from '../components/SafeImage';
import { useApp } from '../context/AppContext';
import { DEFAULT_PROFILE, DEFAULT_SITE_SETTINGS, normalizeProfileData } from '../data/defaultPortfolio';
import { getCopy } from '../data/i18n';
import {
  CloudinarySettings,
  getEnvCloudinarySettings,
  uploadImageToCloudinary,
  validateImageFile,
} from '../lib/cloudinary';
import { ADMIN_OWNER_EMAIL } from '../lib/firebase';
import {
  deleteEntityDoc,
  fetchAdminPortfolio,
  saveAdminCloudinaryConfig,
  saveEntityDoc,
  seedStarterPortfolioToFirestore,
  updateSubmissionStatus,
  upsertSingletonDoc,
} from '../lib/firestoreService';
import {
  clampString,
  clampStringList,
  generateDocId,
  isValidAssetOrHttpUrl,
  isValidHttpUrl,
  sanitizeId,
} from '../lib/validation';
import {
  AchievementItem,
  CertificateItem,
  ContactMessageItem,
  EducationItem,
  ExperienceItem,
  ExperienceType,
  FIELD_LIMITS,
  FreelanceRequestItem,
  GalleryCategory,
  GalleryMediaItem,
  InsightItem,
  MessageStatus,
  ProfileData,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  RequestStatus,
  ServiceItem,
  SiteSettingsData,
  SkillCategory,
  SkillItem,
} from '../types/portfolio';

type AdminTab =
  | 'overview'
  | 'profile'
  | 'projects'
  | 'skills'
  | 'experience'
  | 'education'
  | 'certificates'
  | 'achievements'
  | 'services'
  | 'insights'
  | 'gallery'
  | 'messages'
  | 'requests'
  | 'seo'
  | 'social'
  | 'settings';

export function AdminDashboard() {
  const {
    lang,
    toggleLang,
    navigate,
    user,
    authReady,
    isAdmin,
    signInWithGoogle,
    signOutUser,
    reloadPublicData,
    showToast,
  } = useApp();
  const copy = getCopy(lang);

  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [seeding, setSeeding] = useState(false);
  const [errorBanner, setErrorBanner] = useState('');

  // Admin datasets
  const [profileForm, setProfileForm] = useState<ProfileData>(DEFAULT_PROFILE);
  const [siteSettingsForm, setSiteSettingsForm] = useState<SiteSettingsData>(DEFAULT_SITE_SETTINGS);
  const [cloudinaryForm, setCloudinaryForm] = useState<CloudinarySettings>(getEnvCloudinarySettings());

  const [projects, setProjects] = useState<ProjectItem[]>([]);
  const [skills, setSkills] = useState<SkillItem[]>([]);
  const [experience, setExperience] = useState<ExperienceItem[]>([]);
  const [education, setEducation] = useState<EducationItem[]>([]);
  const [certificates, setCertificates] = useState<CertificateItem[]>([]);
  const [achievements, setAchievements] = useState<AchievementItem[]>([]);
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [insights, setInsights] = useState<InsightItem[]>([]);
  const [gallery, setGallery] = useState<GalleryMediaItem[]>([]);
  const [messages, setMessages] = useState<ContactMessageItem[]>([]);
  const [requests, setRequests] = useState<FreelanceRequestItem[]>([]);

  // Modal/Editor drafts
  const [editingProject, setEditingProject] = useState<ProjectItem | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);

  const [editingSkill, setEditingSkill] = useState<SkillItem | null>(null);
  const [isNewSkill, setIsNewSkill] = useState(false);

  const [editingExp, setEditingExp] = useState<ExperienceItem | null>(null);
  const [isNewExp, setIsNewExp] = useState(false);

  const [editingEdu, setEditingEdu] = useState<EducationItem | null>(null);
  const [isNewEdu, setIsNewEdu] = useState(false);

  const [editingCert, setEditingCert] = useState<CertificateItem | null>(null);
  const [isNewCert, setIsNewCert] = useState(false);

  const [editingAch, setEditingAch] = useState<AchievementItem | null>(null);
  const [isNewAch, setIsNewAch] = useState(false);

  const [editingService, setEditingService] = useState<ServiceItem | null>(null);
  const [isNewService, setIsNewService] = useState(false);

  const [editingInsight, setEditingInsight] = useState<InsightItem | null>(null);
  const [isNewInsight, setIsNewInsight] = useState(false);

  const [pendingDelete, setPendingDelete] = useState<{ col: string; id: string; label: string } | null>(
    null
  );

  // Batch media upload state
  const [mediaCategoryFilter, setMediaCategoryFilter] = useState<GalleryCategory | 'all'>('all');
  const [uploadCategory, setUploadCategory] = useState<GalleryCategory>('general');
  const [queuedFiles, setQueuedFiles] = useState<{ file: File; preview: string }[]>([]);
  const [uploadingBatch, setUploadingBatch] = useState(false);

  // Inbox filters
  const [messageFilter, setMessageFilter] = useState<MessageStatus | 'all'>('all');
  const [requestFilter, setRequestFilter] = useState<RequestStatus | 'all'>('all');

  const loadAdminData = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setErrorBanner('');
    try {
      const data = await fetchAdminPortfolio();
      setProfileForm(normalizeProfileData(data.profile));
      setSiteSettingsForm(data.siteSettings ?? DEFAULT_SITE_SETTINGS);
      if (data.adminConfig && data.adminConfig.cloudinaryCloudName) {
        setCloudinaryForm({
          cloudName: data.adminConfig.cloudinaryCloudName,
          uploadPreset: data.adminConfig.cloudinaryUploadPreset,
        });
      } else {
        setCloudinaryForm(getEnvCloudinarySettings());
      }
      setProjects(data.projects);
      setSkills(data.skills);
      setExperience(data.experience);
      setEducation(data.education);
      setCertificates(data.certificates);
      setAchievements(data.achievements);
      setServices(data.services);
      setInsights(data.insights);
      setGallery(data.gallery);
      setMessages(data.messages);
      setRequests(data.freelanceRequests);
    } catch {
      setErrorBanner(copy.admin.saveError);
    } finally {
      setLoading(false);
    }
  }, [isAdmin, copy.admin.saveError]);

  useEffect(() => {
    if (authReady && isAdmin) {
      void loadAdminData();
    }
  }, [authReady, isAdmin, loadAdminData]);

  const handleSeedDatabase = async () => {
    setSeeding(true);
    try {
      await seedStarterPortfolioToFirestore();
      await loadAdminData();
      await reloadPublicData();
      showToast(copy.admin.seedDone, 'success');
    } catch {
      showToast(copy.admin.saveError, 'error');
    } finally {
      setSeeding(false);
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (
      !isValidAssetOrHttpUrl(profileForm.avatarUrl || '', true) ||
      !isValidAssetOrHttpUrl(profileForm.cvUrl || '', true) ||
      !isValidHttpUrl(profileForm.whatsappLink || '', true)
    ) {
      showToast(copy.forms.validationError, 'error');
      return;
    }
    setSaving(true);
    try {
      await upsertSingletonDoc('profile', 'main', {
        fullNameEn: clampString(profileForm.fullNameEn, 120),
        fullNameAr: clampString(profileForm.fullNameAr, 120),
        titleEn: clampString(profileForm.titleEn, 180),
        titleAr: clampString(profileForm.titleAr, 180),
        introEn: clampString(profileForm.introEn, 600),
        introAr: clampString(profileForm.introAr, 600),
        bioEn: clampString(profileForm.bioEn, 4000),
        bioAr: clampString(profileForm.bioAr, 4000),
        locationEn: clampString(profileForm.locationEn, 120),
        locationAr: clampString(profileForm.locationAr, 120),
        avatarUrl: clampString(profileForm.avatarUrl || '', FIELD_LIMITS.url),
        avatarPublicId: clampString(profileForm.avatarPublicId || '', FIELD_LIMITS.publicId),
        cvUrl: clampString(profileForm.cvUrl || '', FIELD_LIMITS.url),
        publicEmail: clampString(profileForm.publicEmail || '', FIELD_LIMITS.email),
        whatsappLink: clampString(profileForm.whatsappLink || '', 300),
        availabilityEn: clampString(profileForm.availabilityEn || '', 160),
        availabilityAr: clampString(profileForm.availabilityAr || '', 160),
        needsReview: Boolean(profileForm.needsReview),
        isPublished: Boolean(profileForm.isPublished),
      });
      await reloadPublicData();
      showToast(copy.admin.saveSuccess, 'success');
    } catch {
      showToast(copy.admin.saveError, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSiteSettings = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    const urlFields = [
      siteSettingsForm.ogImageUrl,
      siteSettingsForm.socialGithub,
      siteSettingsForm.socialLinkedin,
      siteSettingsForm.socialX,
      siteSettingsForm.socialYoutube,
      siteSettingsForm.socialFacebook,
      siteSettingsForm.socialInstagram,
    ];
    if (urlFields.some((u, idx) => (idx === 0 ? !isValidAssetOrHttpUrl(u || '', true) : !isValidHttpUrl(u || '', true)))) {
      showToast(copy.forms.validationError, 'error');
      return;
    }

    setSaving(true);
    try {
      await upsertSingletonDoc('siteSettings', 'main', {
        siteNameEn: clampString(siteSettingsForm.siteNameEn, 120),
        siteNameAr: clampString(siteSettingsForm.siteNameAr, 120),
        seoTitleEn: clampString(siteSettingsForm.seoTitleEn, 120),
        seoTitleAr: clampString(siteSettingsForm.seoTitleAr, 120),
        seoDescriptionEn: clampString(siteSettingsForm.seoDescriptionEn, 300),
        seoDescriptionAr: clampString(siteSettingsForm.seoDescriptionAr, 300),
        ogImageUrl: clampString(siteSettingsForm.ogImageUrl || '', FIELD_LIMITS.url),
        socialGithub: clampString(siteSettingsForm.socialGithub || '', 500),
        socialLinkedin: clampString(siteSettingsForm.socialLinkedin || '', 500),
        socialX: clampString(siteSettingsForm.socialX || '', 500),
        socialYoutube: clampString(siteSettingsForm.socialYoutube || '', 500),
        socialFacebook: clampString(siteSettingsForm.socialFacebook || '', 500),
        socialInstagram: clampString(siteSettingsForm.socialInstagram || '', 500),
        footerNoteEn: clampString(siteSettingsForm.footerNoteEn || '', 300),
        footerNoteAr: clampString(siteSettingsForm.footerNoteAr || '', 300),
        showInsightsSection: siteSettingsForm.showInsightsSection !== false,
        showCertificatesSection: siteSettingsForm.showCertificatesSection !== false,
        isPublished: Boolean(siteSettingsForm.isPublished),
      });
      await reloadPublicData();
      showToast(copy.admin.saveSuccess, 'success');
    } catch {
      showToast(copy.admin.saveError, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCloudinarySettings = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      await saveAdminCloudinaryConfig({
        cloudinaryCloudName: cloudinaryForm.cloudName,
        cloudinaryUploadPreset: cloudinaryForm.uploadPreset,
      });
      showToast(copy.admin.saveSuccess, 'success');
    } catch {
      showToast(copy.admin.saveError, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleTogglePublish = async <T extends { id: string; isPublished: boolean }>(
    colName: string,
    item: T
  ) => {
    try {
      await saveEntityDoc(colName, item.id, { ...item, isPublished: !item.isPublished }, false);
      await loadAdminData();
      await reloadPublicData();
      showToast(copy.admin.saveSuccess, 'success');
    } catch {
      showToast(copy.admin.saveError, 'error');
    }
  };

  const handleMoveOrder = async <T extends { id: string; order: number }>(
    colName: string,
    items: T[],
    index: number,
    direction: -1 | 1
  ) => {
    const targetIdx = index + direction;
    if (targetIdx < 0 || targetIdx >= items.length) return;
    const current = items[index];
    const swapWith = items[targetIdx];
    try {
      await Promise.all([
        saveEntityDoc(colName, current.id, { ...current, order: targetIdx + 1 }, false),
        saveEntityDoc(colName, swapWith.id, { ...swapWith, order: index + 1 }, false),
      ]);
      await loadAdminData();
      await reloadPublicData();
    } catch {
      showToast(copy.admin.saveError, 'error');
    }
  };

  const handleConfirmDelete = async () => {
    if (!pendingDelete) return;
    setSaving(true);
    try {
      await deleteEntityDoc(pendingDelete.col, pendingDelete.id);
      setPendingDelete(null);
      await loadAdminData();
      await reloadPublicData();
      showToast(copy.admin.deleteSuccess, 'success');
    } catch {
      showToast(copy.admin.saveError, 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleBatchFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    const accepted: { file: File; preview: string }[] = [];
    for (const file of files) {
      const check = validateImageFile(file);
      if (!check.valid) {
        showToast(
          `${file.name}: ${check.reason === 'format' ? 'Invalid format (JPG/PNG/WEBP only)' : 'Exceeds 5 MB limit'}`,
          'error'
        );
        continue;
      }
      accepted.push({ file, preview: URL.createObjectURL(file) });
    }
    setQueuedFiles((prev) => [...prev, ...accepted].slice(0, 8));
    e.target.value = '';
  };

  const handleUploadQueuedMedia = async () => {
    if (queuedFiles.length === 0) return;
    setUploadingBatch(true);
    try {
      let idx = gallery.length;
      for (const item of queuedFiles) {
        const res = await uploadImageToCloudinary(
          item.file,
          cloudinaryForm,
          `portfolio/${uploadCategory}`
        );
        idx += 1;
        await saveEntityDoc(
          'gallery',
          generateDocId('media'),
          {
            titleEn: item.file.name.replace(/\.[^.]+$/, '').slice(0, 140),
            titleAr: item.file.name.replace(/\.[^.]+$/, '').slice(0, 140),
            category: uploadCategory,
            imageUrl: res.secureUrl,
            publicId: res.publicId,
            format: res.format,
            bytes: res.bytes,
            width: res.width,
            height: res.height,
            order: idx,
            isPublished: true,
          },
          true
        );
        URL.revokeObjectURL(item.preview);
      }
      setQueuedFiles([]);
      await loadAdminData();
      await reloadPublicData();
      showToast(copy.admin.saveSuccess, 'success');
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'CLOUDINARY_NOT_CONFIGURED'
          ? lang === 'ar'
            ? 'يرجى ضبط Cloud Name و Unsigned Preset في إعدادات الموقع أولاً.'
            : 'Configure Cloudinary Cloud Name & Unsigned Upload Preset in Website Settings first.'
          : copy.admin.saveError;
      showToast(msg, 'error');
    } finally {
      setUploadingBatch(false);
    }
  };

  const needsReviewCount = useMemo(() => {
    return (
      (profileForm.needsReview ? 1 : 0) +
      projects.filter((x) => x.needsReview).length +
      experience.filter((x) => x.needsReview).length +
      education.filter((x) => x.needsReview).length +
      certificates.filter((x) => x.needsReview).length +
      achievements.filter((x) => x.needsReview).length
    );
  }, [profileForm.needsReview, projects, experience, education, certificates, achievements]);

  // --- Gate 1: Auth loading ---
  if (!authReady) {
    return (
      <div className="min-h-screen bg-[#080D1B] flex items-center justify-center p-6 text-slate-300">
        <div className="flex items-center gap-3 text-sm">
          <Loader2 className="w-5 h-5 animate-spin text-[#299BFF]" />
          <span>{copy.admin.loading}</span>
        </div>
      </div>
    );
  }

  // --- Gate 2: Not signed in ---
  if (!user) {
    return (
      <div className="min-h-screen bg-[#080D1B] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0B1020] border border-white/10 rounded-2xl p-8 space-y-6">
          <div className="space-y-2">
            <p className="text-xs font-semibold text-[#299BFF]">{copy.admin.title}</p>
            <h1 className="font-display text-2xl font-bold text-white">
              {copy.admin.signInTitle}
            </h1>
            <p className="text-sm text-slate-300 leading-relaxed">{copy.admin.signInDesc}</p>
          </div>

          <button
            type="button"
            onClick={() => void signInWithGoogle()}
            className="w-full inline-flex items-center justify-center gap-2.5 px-5 py-3 text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] transition-colors"
          >
            <LogIn className="w-4 h-4" />
            <span>{copy.admin.signInBtn}</span>
          </button>

          <div className="pt-4 border-t border-white/10 flex items-center justify-between text-xs text-slate-400">
            <button
              type="button"
              onClick={() => navigate('/')}
              className="hover:text-white transition-colors"
            >
              {copy.actions.backHome}
            </button>
            <button
              type="button"
              onClick={toggleLang}
              className="hover:text-white transition-colors"
            >
              {copy.langSwitch.label}
            </button>
          </div>
        </div>
      </div>
    );
  }

  // --- Gate 3: Signed in but NOT authorized admin ---
  if (!isAdmin) {
    return (
      <div className="min-h-screen bg-[#080D1B] flex items-center justify-center p-6">
        <div className="max-w-md w-full bg-[#0B1020] border border-red-500/30 rounded-2xl p-8 space-y-5">
          <div className="flex items-center gap-3 text-red-400">
            <ShieldAlert className="w-6 h-6 shrink-0" />
            <h1 className="font-display text-xl font-bold text-white">
              {copy.admin.accessDeniedTitle}
            </h1>
          </div>
          <p className="text-sm text-slate-300 leading-relaxed">{copy.admin.accessDeniedDesc}</p>
          <p className="text-xs text-slate-400 font-mono-tabular">
            Signed in as: {user.email} (Owner required: {ADMIN_OWNER_EMAIL})
          </p>
          <div className="flex items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => void signOutUser()}
              className="px-4 py-2.5 text-sm font-semibold bg-white/10 text-white rounded-lg hover:bg-white/15 transition-colors"
            >
              {copy.admin.signOutBtn}
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="px-4 py-2.5 text-sm font-medium border border-white/15 text-slate-300 rounded-lg hover:text-white"
            >
              {copy.actions.backHome}
            </button>
          </div>
        </div>
      </div>
    );
  }

  const tabs: { id: AdminTab; label: string }[] = [
    { id: 'overview', label: copy.admin.tabs.overview },
    { id: 'profile', label: copy.admin.tabs.profile },
    { id: 'projects', label: copy.admin.tabs.projects },
    { id: 'skills', label: copy.admin.tabs.skills },
    { id: 'experience', label: copy.admin.tabs.experience },
    { id: 'education', label: copy.admin.tabs.education },
    { id: 'certificates', label: copy.admin.tabs.certificates },
    { id: 'achievements', label: copy.admin.tabs.achievements },
    { id: 'services', label: copy.admin.tabs.services },
    { id: 'insights', label: copy.admin.tabs.insights },
    { id: 'gallery', label: copy.admin.tabs.gallery },
    { id: 'messages', label: `${copy.admin.tabs.messages} (${messages.filter((m) => m.status === 'new').length})` },
    { id: 'requests', label: `${copy.admin.tabs.requests} (${requests.filter((r) => r.status === 'new').length})` },
    { id: 'seo', label: copy.admin.tabs.seo },
    { id: 'social', label: copy.admin.tabs.social },
    { id: 'settings', label: copy.admin.tabs.settings },
  ];

  const isDatabaseEmpty =
    projects.length === 0 && skills.length === 0 && services.length === 0 && experience.length === 0;

  return (
    <div className="min-h-screen bg-[#080D1B] text-white flex flex-col lg:flex-row">
      {/* Sidebar */}
      <aside className="w-full lg:w-64 shrink-0 bg-[#0B1020] border-b lg:border-b-0 lg:border-e border-white/10 p-4 flex flex-col justify-between">
        <div className="space-y-4">
          <div className="flex items-center justify-between px-2 pb-3 border-b border-white/10">
            <span className="font-display text-sm font-bold text-white">{copy.admin.title}</span>
            <button
              type="button"
              onClick={toggleLang}
              className="text-xs font-medium text-[#299BFF] hover:text-white inline-flex items-center gap-1"
            >
              <Globe className="w-3.5 h-3.5" />
              <span>{copy.langSwitch.label}</span>
            </button>
          </div>

          <nav className="flex lg:flex-col gap-1 overflow-x-auto lg:overflow-visible pb-2 lg:pb-0">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                className={`px-3 py-2 text-xs font-medium rounded-lg text-start whitespace-nowrap transition-colors ${
                  activeTab === tab.id
                    ? 'bg-[#101B35] text-white border border-[#299BFF]/40'
                    : 'text-slate-300 hover:bg-white/5 hover:text-white border border-transparent'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </nav>
        </div>

        <div className="hidden lg:block pt-4 border-t border-white/10 space-y-2">
          <button
            type="button"
            onClick={() => navigate('/')}
            className="w-full px-3 py-2 text-xs font-medium text-slate-300 border border-white/15 rounded-lg hover:text-white text-center"
          >
            {copy.actions.backHome}
          </button>
          <button
            type="button"
            onClick={() => void signOutUser()}
            className="w-full px-3 py-2 text-xs font-medium text-red-300 border border-red-500/20 rounded-lg hover:bg-red-500/10 inline-flex items-center justify-center gap-1.5"
          >
            <LogOut className="w-3.5 h-3.5" />
            <span>{copy.admin.signOutBtn}</span>
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 min-w-0 p-4 sm:p-8 space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 pb-4 border-b border-white/10">
          <div>
            <p className="text-xs text-slate-400">
              {copy.admin.title} / {tabs.find((t) => t.id === activeTab)?.label}
            </p>
            <h1 className="font-display text-xl sm:text-2xl font-bold text-white mt-0.5">
              {tabs.find((t) => t.id === activeTab)?.label}
            </h1>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => void loadAdminData()}
              disabled={loading}
              className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#0B1020] border border-white/15 rounded-lg text-slate-200 hover:border-[#299BFF]"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${loading ? 'animate-spin' : ''}`} />
              <span>{lang === 'ar' ? 'تحديث' : 'Refresh'}</span>
            </button>
            <button
              type="button"
              onClick={() => navigate('/')}
              className="lg:hidden px-3 py-2 text-xs font-medium border border-white/15 rounded-lg text-slate-200"
            >
              {copy.actions.backHome}
            </button>
          </div>
        </div>

        {errorBanner && (
          <div className="p-4 rounded-xl bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            {errorBanner}
          </div>
        )}

        {loading && (
          <div className="py-12 flex items-center justify-center gap-2 text-sm text-slate-300">
            <Loader2 className="w-4 h-4 animate-spin text-[#299BFF]" />
            <span>{copy.admin.loading}</span>
          </div>
        )}

        {/* TAB 1: OVERVIEW */}
        {!loading && activeTab === 'overview' && (
          <div className="space-y-6">
            {isDatabaseEmpty && (
              <div className="p-6 rounded-2xl bg-[#101B35] border border-[#299BFF]/40 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div className="space-y-1">
                  <h2 className="font-display text-base font-bold text-white">
                    {lang === 'ar'
                      ? 'قاعدة بيانات Firestore فارغة حالياً'
                      : 'Firestore collections are currently empty'}
                  </h2>
                  <p className="text-xs sm:text-sm text-slate-300">
                    {lang === 'ar'
                      ? 'يمكنك تهيئة البيانات الأولية الموثقة بضغطة واحدة للبدء في التعديل والنشر.'
                      : 'Populate Firestore with the verified initial portfolio records in one click so you can customize and manage everything live.'}
                  </p>
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedDatabase()}
                  className="inline-flex items-center gap-2 px-4 py-2.5 text-xs sm:text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] shrink-0"
                >
                  <Database className="w-4 h-4" />
                  <span>{seeding ? copy.admin.seeding : copy.admin.seedBtn}</span>
                </button>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {[
                { label: copy.admin.tabs.projects, value: projects.length, tab: 'projects' as AdminTab },
                { label: copy.admin.tabs.skills, value: skills.length, tab: 'skills' as AdminTab },
                { label: copy.admin.tabs.certificates, value: certificates.length, tab: 'certificates' as AdminTab },
                { label: copy.admin.tabs.services, value: services.length, tab: 'services' as AdminTab },
                {
                  label: copy.admin.tabs.messages,
                  value: messages.filter((m) => m.status === 'new').length,
                  tab: 'messages' as AdminTab,
                },
                {
                  label: copy.admin.tabs.requests,
                  value: requests.filter((r) => r.status === 'new').length,
                  tab: 'requests' as AdminTab,
                },
                { label: copy.admin.tabs.gallery, value: gallery.length, tab: 'gallery' as AdminTab },
                { label: copy.admin.needsReview, value: needsReviewCount, tab: 'projects' as AdminTab },
              ].map((stat) => (
                <button
                  key={stat.label}
                  type="button"
                  onClick={() => setActiveTab(stat.tab)}
                  className="bg-[#0B1020] border border-white/10 rounded-xl p-5 text-start hover:border-[#299BFF]/50 transition-colors"
                >
                  <div className="text-xs text-slate-400">{stat.label}</div>
                  <div className="font-mono-tabular text-2xl font-bold text-white mt-2">
                    {stat.value}
                  </div>
                </button>
              ))}
            </div>

            {!isDatabaseEmpty && (
              <div className="bg-[#0B1020] border border-white/10 rounded-xl p-5 flex flex-wrap items-center justify-between gap-4">
                <div className="text-xs sm:text-sm text-slate-300">
                  {lang === 'ar'
                    ? `يوجد ${needsReviewCount} عناصر موسومة للمراجعة لتحديث التواريخ أو الروابط النهائية.`
                    : `${needsReviewCount} portfolio entries are flagged for owner review (dates, external links, or certificate scans).`}
                </div>
                <button
                  type="button"
                  disabled={seeding}
                  onClick={() => void handleSeedDatabase()}
                  className="text-xs px-3 py-2 rounded-lg border border-white/15 text-slate-300 hover:text-white"
                >
                  {lang === 'ar' ? 'إعادة ضبط البيانات الأولية' : 'Reset / Reseed Starter Content'}
                </button>
              </div>
            )}
          </div>
        )}

        {/* TAB 2: PROFILE & BIO */}
        {!loading && activeTab === 'profile' && (
          <form
            onSubmit={handleSaveProfile}
            className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-5"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Full Name (English)"
                value={profileForm.fullNameEn}
                maxLength={120}
                onChange={(v) => setProfileForm({ ...profileForm, fullNameEn: v })}
              />
              <FieldInput
                label="الاسم الكامل (عربي)"
                value={profileForm.fullNameAr}
                maxLength={120}
                onChange={(v) => setProfileForm({ ...profileForm, fullNameAr: v })}
              />
              <FieldInput
                label="Title (English)"
                value={profileForm.titleEn}
                maxLength={180}
                onChange={(v) => setProfileForm({ ...profileForm, titleEn: v })}
              />
              <FieldInput
                label="المسمى المهني (عربي)"
                value={profileForm.titleAr}
                maxLength={180}
                onChange={(v) => setProfileForm({ ...profileForm, titleAr: v })}
              />
              <FieldInput
                label="Location (English)"
                value={profileForm.locationEn}
                maxLength={120}
                onChange={(v) => setProfileForm({ ...profileForm, locationEn: v })}
              />
              <FieldInput
                label="الموقع (عربي)"
                value={profileForm.locationAr}
                maxLength={120}
                onChange={(v) => setProfileForm({ ...profileForm, locationAr: v })}
              />
              <FieldInput
                label="Availability Label (English)"
                value={profileForm.availabilityEn || ''}
                maxLength={160}
                onChange={(v) => setProfileForm({ ...profileForm, availabilityEn: v })}
              />
              <FieldInput
                label="حالة التوفر (عربي)"
                value={profileForm.availabilityAr || ''}
                maxLength={160}
                onChange={(v) => setProfileForm({ ...profileForm, availabilityAr: v })}
              />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldTextarea
                label="Short Hero Intro (English)"
                value={profileForm.introEn}
                rows={3}
                maxLength={600}
                onChange={(v) => setProfileForm({ ...profileForm, introEn: v })}
              />
              <FieldTextarea
                label="مقدمة قصيرة (عربي)"
                value={profileForm.introAr}
                rows={3}
                maxLength={600}
                onChange={(v) => setProfileForm({ ...profileForm, introAr: v })}
              />
              <FieldTextarea
                label="Biography (English)"
                value={profileForm.bioEn}
                rows={6}
                maxLength={4000}
                onChange={(v) => setProfileForm({ ...profileForm, bioEn: v })}
              />
              <FieldTextarea
                label="النبذة التعريفية (عربي)"
                value={profileForm.bioAr}
                rows={6}
                maxLength={4000}
                onChange={(v) => setProfileForm({ ...profileForm, bioAr: v })}
              />
            </div>

            <CloudinaryField
              label={lang === 'ar' ? 'الصورة الشخصية (Hero Portrait)' : 'Profile Portrait Image'}
              value={profileForm.avatarUrl || ''}
              publicId={profileForm.avatarPublicId}
              category="profile"
              cloudinarySettings={cloudinaryForm}
              galleryItems={gallery}
              onChange={(url, publicId) =>
                setProfileForm({ ...profileForm, avatarUrl: url, avatarPublicId: publicId })
              }
              onMediaCreated={loadAdminData}
            />

            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              <FieldInput
                label="CV Download URL (https://...)"
                value={profileForm.cvUrl || ''}
                maxLength={1000}
                placeholder="https://"
                onChange={(v) => setProfileForm({ ...profileForm, cvUrl: v })}
              />
              <FieldInput
                label="Public Contact Email (Optional)"
                value={profileForm.publicEmail || ''}
                maxLength={200}
                onChange={(v) => setProfileForm({ ...profileForm, publicEmail: v })}
              />
              <FieldInput
                label="WhatsApp URL (https://wa.me/...)"
                value={profileForm.whatsappLink || ''}
                maxLength={300}
                placeholder="https://wa.me/..."
                onChange={(v) => setProfileForm({ ...profileForm, whatsappLink: v })}
              />
            </div>

            <div className="flex flex-wrap items-center gap-6 pt-2">
              <ToggleCheck
                label={copy.admin.publish}
                checked={profileForm.isPublished}
                onChange={(c) => setProfileForm({ ...profileForm, isPublished: c })}
              />
              <ToggleCheck
                label={copy.admin.needsReview}
                checked={Boolean(profileForm.needsReview)}
                onChange={(c) => setProfileForm({ ...profileForm, needsReview: c })}
              />
            </div>

            <SaveButton saving={saving} label={copy.admin.saveChanges} />
          </form>
        )}

        {/* TAB 3: PROJECTS */}
        {!loading && activeTab === 'projects' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewProject(true);
                  setEditingProject({
                    id: generateDocId('proj'),
                    titleEn: '',
                    titleAr: '',
                    summaryEn: '',
                    summaryAr: '',
                    descriptionEn: '',
                    descriptionAr: '',
                    category: 'web_platform',
                    status: 'in_progress',
                    coverImage: '',
                    coverPublicId: '',
                    galleryImages: [],
                    technologies: [],
                    liveUrl: '',
                    githubUrl: '',
                    featured: true,
                    needsReview: false,
                    order: projects.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingProject && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    !isValidAssetOrHttpUrl(editingProject.coverImage || '', true) ||
                    !isValidHttpUrl(editingProject.liveUrl || '', true) ||
                    !isValidHttpUrl(editingProject.githubUrl || '', true)
                  ) {
                    showToast(copy.forms.validationError, 'error');
                    return;
                  }
                  setSaving(true);
                  try {
                    const id = isNewProject
                      ? sanitizeId(editingProject.titleEn || editingProject.id)
                      : editingProject.id;
                    await saveEntityDoc(
                      'projects',
                      id,
                      {
                        titleEn: clampString(editingProject.titleEn, 160),
                        titleAr: clampString(editingProject.titleAr, 160),
                        summaryEn: clampString(editingProject.summaryEn, 400),
                        summaryAr: clampString(editingProject.summaryAr, 400),
                        descriptionEn: clampString(editingProject.descriptionEn, 4000),
                        descriptionAr: clampString(editingProject.descriptionAr, 4000),
                        category: editingProject.category,
                        status: editingProject.status,
                        coverImage: clampString(editingProject.coverImage || '', FIELD_LIMITS.url),
                        coverPublicId: clampString(editingProject.coverPublicId || '', FIELD_LIMITS.publicId),
                        galleryImages: clampStringList(editingProject.galleryImages, 10, FIELD_LIMITS.url),
                        technologies: clampStringList(editingProject.technologies, 15, 60),
                        liveUrl: clampString(editingProject.liveUrl || '', FIELD_LIMITS.url),
                        githubUrl: clampString(editingProject.githubUrl || '', FIELD_LIMITS.url),
                        featured: Boolean(editingProject.featured),
                        needsReview: Boolean(editingProject.needsReview),
                        order: Number(editingProject.order) || 1,
                        isPublished: Boolean(editingProject.isPublished),
                      },
                      isNewProject
                    );
                    setEditingProject(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Title (English)"
                    required
                    value={editingProject.titleEn}
                    onChange={(v) => setEditingProject({ ...editingProject, titleEn: v })}
                  />
                  <FieldInput
                    label="العنوان (عربي)"
                    required
                    value={editingProject.titleAr}
                    onChange={(v) => setEditingProject({ ...editingProject, titleAr: v })}
                  />
                  <FieldTextarea
                    label="Summary (English)"
                    required
                    rows={2}
                    value={editingProject.summaryEn}
                    onChange={(v) => setEditingProject({ ...editingProject, summaryEn: v })}
                  />
                  <FieldTextarea
                    label="ملخص قصير (عربي)"
                    required
                    rows={2}
                    value={editingProject.summaryAr}
                    onChange={(v) => setEditingProject({ ...editingProject, summaryAr: v })}
                  />
                  <FieldTextarea
                    label="Full Description (English)"
                    required
                    rows={4}
                    value={editingProject.descriptionEn}
                    onChange={(v) => setEditingProject({ ...editingProject, descriptionEn: v })}
                  />
                  <FieldTextarea
                    label="الوصف الكامل (عربي)"
                    required
                    rows={4}
                    value={editingProject.descriptionAr}
                    onChange={(v) => setEditingProject({ ...editingProject, descriptionAr: v })}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Category</span>
                    <select
                      value={editingProject.category}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          category: e.target.value as ProjectCategory,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white"
                    >
                      <option value="web_platform">Web Platform</option>
                      <option value="ai_solution">AI Solution</option>
                      <option value="creative_media">Creative Media</option>
                      <option value="community_initiative">Community Initiative</option>
                      <option value="other">Other</option>
                    </select>
                  </label>

                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Status</span>
                    <select
                      value={editingProject.status}
                      onChange={(e) =>
                        setEditingProject({
                          ...editingProject,
                          status: e.target.value as ProjectStatus,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white"
                    >
                      <option value="completed">Completed</option>
                      <option value="in_progress">In Progress</option>
                      <option value="concept">Concept</option>
                    </select>
                  </label>

                  <FieldInput
                    label="Order"
                    value={String(editingProject.order)}
                    onChange={(v) => setEditingProject({ ...editingProject, order: Number(v) || 1 })}
                  />
                </div>

                <FieldInput
                  label="Technologies (comma-separated, e.g. C#, HTML, CSS, SQL)"
                  value={editingProject.technologies.join(', ')}
                  onChange={(v) =>
                    setEditingProject({
                      ...editingProject,
                      technologies: v
                        .split(',')
                        .map((s) => s.trim())
                        .filter(Boolean),
                    })
                  }
                />

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Live Demo URL (optional, https://)"
                    value={editingProject.liveUrl || ''}
                    placeholder="https://"
                    onChange={(v) => setEditingProject({ ...editingProject, liveUrl: v })}
                  />
                  <FieldInput
                    label="GitHub URL (optional, https://)"
                    value={editingProject.githubUrl || ''}
                    placeholder="https://"
                    onChange={(v) => setEditingProject({ ...editingProject, githubUrl: v })}
                  />
                </div>

                <CloudinaryField
                  label="Cover Image"
                  value={editingProject.coverImage || ''}
                  publicId={editingProject.coverPublicId}
                  category="projects"
                  cloudinarySettings={cloudinaryForm}
                  galleryItems={gallery}
                  onChange={(url, publicId) =>
                    setEditingProject({ ...editingProject, coverImage: url, coverPublicId: publicId })
                  }
                  onMediaCreated={loadAdminData}
                />

                <FieldTextarea
                  label="Gallery Image URLs (one URL per line, max 10)"
                  rows={3}
                  value={editingProject.galleryImages.join('\n')}
                  onChange={(v) =>
                    setEditingProject({
                      ...editingProject,
                      galleryImages: v
                        .split('\n')
                        .map((s) => s.trim())
                        .filter(Boolean)
                        .slice(0, 10),
                    })
                  }
                />

                <div className="flex flex-wrap items-center gap-6">
                  <ToggleCheck
                    label={copy.admin.publish}
                    checked={editingProject.isPublished}
                    onChange={(c) => setEditingProject({ ...editingProject, isPublished: c })}
                  />
                  <ToggleCheck
                    label={copy.admin.needsReview}
                    checked={Boolean(editingProject.needsReview)}
                    onChange={(c) => setEditingProject({ ...editingProject, needsReview: c })}
                  />
                </div>

                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={projects}
              lang={lang}
              getTitle={(p) => (lang === 'ar' ? p.titleAr : p.titleEn)}
              getSubtitle={(p) => `${copy.projectCategories[p.category]} · ${copy.projectStatuses[p.status]}`}
              onEdit={(p) => {
                setIsNewProject(false);
                setEditingProject(p);
              }}
              onTogglePublish={(p) => void handleTogglePublish('projects', p)}
              onMoveUp={(idx) => void handleMoveOrder('projects', projects, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('projects', projects, idx, 1)}
              onDelete={(p) =>
                setPendingDelete({ col: 'projects', id: p.id, label: p.titleEn })
              }
            />
          </div>
        )}

        {/* TAB 4: SKILLS */}
        {!loading && activeTab === 'skills' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewSkill(true);
                  setEditingSkill({
                    id: generateDocId('skill'),
                    nameEn: '',
                    nameAr: '',
                    category: 'programming_languages',
                    noteEn: '',
                    noteAr: '',
                    order: skills.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingSkill && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await saveEntityDoc(
                      'skills',
                      editingSkill.id,
                      {
                        nameEn: clampString(editingSkill.nameEn, 100),
                        nameAr: clampString(editingSkill.nameAr, 100),
                        category: editingSkill.category,
                        noteEn: clampString(editingSkill.noteEn || '', 300),
                        noteAr: clampString(editingSkill.noteAr || '', 300),
                        order: Number(editingSkill.order) || 1,
                        isPublished: Boolean(editingSkill.isPublished),
                      },
                      isNewSkill
                    );
                    setEditingSkill(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Skill Name (English)"
                    required
                    value={editingSkill.nameEn}
                    onChange={(v) => setEditingSkill({ ...editingSkill, nameEn: v })}
                  />
                  <FieldInput
                    label="اسم المهارة (عربي)"
                    required
                    value={editingSkill.nameAr}
                    onChange={(v) => setEditingSkill({ ...editingSkill, nameAr: v })}
                  />
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Category</span>
                    <select
                      value={editingSkill.category}
                      onChange={(e) =>
                        setEditingSkill({
                          ...editingSkill,
                          category: e.target.value as SkillCategory,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white"
                    >
                      <option value="programming_languages">Programming Languages</option>
                      <option value="web_development">Web Development</option>
                      <option value="artificial_intelligence">Artificial Intelligence</option>
                      <option value="database_technologies">Database Technologies</option>
                      <option value="problem_solving">Problem Solving</option>
                      <option value="soft_skills">Soft Skills</option>
                    </select>
                  </label>
                  <FieldInput
                    label="Order"
                    value={String(editingSkill.order)}
                    onChange={(v) => setEditingSkill({ ...editingSkill, order: Number(v) || 1 })}
                  />
                  <FieldInput
                    label="Context Note (English, optional)"
                    value={editingSkill.noteEn || ''}
                    onChange={(v) => setEditingSkill({ ...editingSkill, noteEn: v })}
                  />
                  <FieldInput
                    label="ملاحظة توضيحية (عربي، اختياري)"
                    value={editingSkill.noteAr || ''}
                    onChange={(v) => setEditingSkill({ ...editingSkill, noteAr: v })}
                  />
                </div>
                <ToggleCheck
                  label={copy.admin.publish}
                  checked={editingSkill.isPublished}
                  onChange={(c) => setEditingSkill({ ...editingSkill, isPublished: c })}
                />
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingSkill(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={skills}
              lang={lang}
              getTitle={(s) => (lang === 'ar' ? s.nameAr : s.nameEn)}
              getSubtitle={(s) => copy.skillCategories[s.category]}
              onEdit={(s) => {
                setIsNewSkill(false);
                setEditingSkill(s);
              }}
              onTogglePublish={(s) => void handleTogglePublish('skills', s)}
              onMoveUp={(idx) => void handleMoveOrder('skills', skills, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('skills', skills, idx, 1)}
              onDelete={(s) => setPendingDelete({ col: 'skills', id: s.id, label: s.nameEn })}
            />
          </div>
        )}

        {/* TAB 5: EXPERIENCE */}
        {!loading && activeTab === 'experience' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewExp(true);
                  setEditingExp({
                    id: generateDocId('exp'),
                    roleEn: '',
                    roleAr: '',
                    organizationEn: '',
                    organizationAr: '',
                    periodEn: '',
                    periodAr: '',
                    descriptionEn: '',
                    descriptionAr: '',
                    entryType: 'teaching',
                    needsReview: false,
                    order: experience.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingExp && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await saveEntityDoc(
                      'experience',
                      editingExp.id,
                      {
                        roleEn: clampString(editingExp.roleEn, 160),
                        roleAr: clampString(editingExp.roleAr, 160),
                        organizationEn: clampString(editingExp.organizationEn, 160),
                        organizationAr: clampString(editingExp.organizationAr, 160),
                        periodEn: clampString(editingExp.periodEn || '', 100),
                        periodAr: clampString(editingExp.periodAr || '', 100),
                        descriptionEn: clampString(editingExp.descriptionEn, 2000),
                        descriptionAr: clampString(editingExp.descriptionAr, 2000),
                        entryType: editingExp.entryType,
                        needsReview: Boolean(editingExp.needsReview),
                        order: Number(editingExp.order) || 1,
                        isPublished: Boolean(editingExp.isPublished),
                      },
                      isNewExp
                    );
                    setEditingExp(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Role / Activity Title (English)"
                    required
                    value={editingExp.roleEn}
                    onChange={(v) => setEditingExp({ ...editingExp, roleEn: v })}
                  />
                  <FieldInput
                    label="المسمى / النشاط (عربي)"
                    required
                    value={editingExp.roleAr}
                    onChange={(v) => setEditingExp({ ...editingExp, roleAr: v })}
                  />
                  <FieldInput
                    label="Organization (English)"
                    required
                    value={editingExp.organizationEn}
                    onChange={(v) => setEditingExp({ ...editingExp, organizationEn: v })}
                  />
                  <FieldInput
                    label="الجهة / المؤسسة (عربي)"
                    required
                    value={editingExp.organizationAr}
                    onChange={(v) => setEditingExp({ ...editingExp, organizationAr: v })}
                  />
                  <FieldInput
                    label="Period Label (English)"
                    value={editingExp.periodEn || ''}
                    onChange={(v) => setEditingExp({ ...editingExp, periodEn: v })}
                  />
                  <FieldInput
                    label="الفترة (عربي)"
                    value={editingExp.periodAr || ''}
                    onChange={(v) => setEditingExp({ ...editingExp, periodAr: v })}
                  />
                  <label className="block space-y-1.5">
                    <span className="text-xs font-medium text-slate-300">Entry Type</span>
                    <select
                      value={editingExp.entryType}
                      onChange={(e) =>
                        setEditingExp({
                          ...editingExp,
                          entryType: e.target.value as ExperienceType,
                        })
                      }
                      className="w-full px-3 py-2 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white"
                    >
                      <option value="teaching">Teaching / Workshop</option>
                      <option value="training">Training</option>
                      <option value="volunteering">Volunteering</option>
                      <option value="competition">Competition</option>
                      <option value="collaboration">Collaboration</option>
                    </select>
                  </label>
                  <FieldInput
                    label="Order"
                    value={String(editingExp.order)}
                    onChange={(v) => setEditingExp({ ...editingExp, order: Number(v) || 1 })}
                  />
                  <FieldTextarea
                    label="Description (English)"
                    required
                    rows={3}
                    value={editingExp.descriptionEn}
                    onChange={(v) => setEditingExp({ ...editingExp, descriptionEn: v })}
                  />
                  <FieldTextarea
                    label="الوصف (عربي)"
                    required
                    rows={3}
                    value={editingExp.descriptionAr}
                    onChange={(v) => setEditingExp({ ...editingExp, descriptionAr: v })}
                  />
                </div>
                <div className="flex flex-wrap gap-6">
                  <ToggleCheck
                    label={copy.admin.publish}
                    checked={editingExp.isPublished}
                    onChange={(c) => setEditingExp({ ...editingExp, isPublished: c })}
                  />
                  <ToggleCheck
                    label={copy.admin.needsReview}
                    checked={Boolean(editingExp.needsReview)}
                    onChange={(c) => setEditingExp({ ...editingExp, needsReview: c })}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingExp(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={experience}
              lang={lang}
              getTitle={(x) => (lang === 'ar' ? x.roleAr : x.roleEn)}
              getSubtitle={(x) => (lang === 'ar' ? x.organizationAr : x.organizationEn)}
              onEdit={(x) => {
                setIsNewExp(false);
                setEditingExp(x);
              }}
              onTogglePublish={(x) => void handleTogglePublish('experience', x)}
              onMoveUp={(idx) => void handleMoveOrder('experience', experience, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('experience', experience, idx, 1)}
              onDelete={(x) => setPendingDelete({ col: 'experience', id: x.id, label: x.roleEn })}
            />
          </div>
        )}

        {/* TAB 6: EDUCATION */}
        {!loading && activeTab === 'education' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewEdu(true);
                  setEditingEdu({
                    id: generateDocId('edu'),
                    institutionEn: '',
                    institutionAr: '',
                    degreeEn: '',
                    degreeAr: '',
                    periodEn: '',
                    periodAr: '',
                    descriptionEn: '',
                    descriptionAr: '',
                    needsReview: false,
                    order: education.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingEdu && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await saveEntityDoc(
                      'education',
                      editingEdu.id,
                      {
                        institutionEn: clampString(editingEdu.institutionEn, 180),
                        institutionAr: clampString(editingEdu.institutionAr, 180),
                        degreeEn: clampString(editingEdu.degreeEn, 180),
                        degreeAr: clampString(editingEdu.degreeAr, 180),
                        periodEn: clampString(editingEdu.periodEn || '', 100),
                        periodAr: clampString(editingEdu.periodAr || '', 100),
                        descriptionEn: clampString(editingEdu.descriptionEn || '', 2000),
                        descriptionAr: clampString(editingEdu.descriptionAr || '', 2000),
                        needsReview: Boolean(editingEdu.needsReview),
                        order: Number(editingEdu.order) || 1,
                        isPublished: Boolean(editingEdu.isPublished),
                      },
                      isNewEdu
                    );
                    setEditingEdu(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Institution (English)"
                    required
                    value={editingEdu.institutionEn}
                    onChange={(v) => setEditingEdu({ ...editingEdu, institutionEn: v })}
                  />
                  <FieldInput
                    label="الجامعة / الجهة (عربي)"
                    required
                    value={editingEdu.institutionAr}
                    onChange={(v) => setEditingEdu({ ...editingEdu, institutionAr: v })}
                  />
                  <FieldInput
                    label="Degree / Department (English)"
                    required
                    value={editingEdu.degreeEn}
                    onChange={(v) => setEditingEdu({ ...editingEdu, degreeEn: v })}
                  />
                  <FieldInput
                    label="الدرجة / القسم (عربي)"
                    required
                    value={editingEdu.degreeAr}
                    onChange={(v) => setEditingEdu({ ...editingEdu, degreeAr: v })}
                  />
                  <FieldInput
                    label="Period (English)"
                    value={editingEdu.periodEn || ''}
                    onChange={(v) => setEditingEdu({ ...editingEdu, periodEn: v })}
                  />
                  <FieldInput
                    label="الفترة (عربي)"
                    value={editingEdu.periodAr || ''}
                    onChange={(v) => setEditingEdu({ ...editingEdu, periodAr: v })}
                  />
                  <FieldTextarea
                    label="Description (English)"
                    rows={3}
                    value={editingEdu.descriptionEn || ''}
                    onChange={(v) => setEditingEdu({ ...editingEdu, descriptionEn: v })}
                  />
                  <FieldTextarea
                    label="الوصف (عربي)"
                    rows={3}
                    value={editingEdu.descriptionAr || ''}
                    onChange={(v) => setEditingEdu({ ...editingEdu, descriptionAr: v })}
                  />
                </div>
                <div className="flex flex-wrap gap-6">
                  <ToggleCheck
                    label={copy.admin.publish}
                    checked={editingEdu.isPublished}
                    onChange={(c) => setEditingEdu({ ...editingEdu, isPublished: c })}
                  />
                  <ToggleCheck
                    label={copy.admin.needsReview}
                    checked={Boolean(editingEdu.needsReview)}
                    onChange={(c) => setEditingEdu({ ...editingEdu, needsReview: c })}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingEdu(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={education}
              lang={lang}
              getTitle={(x) => (lang === 'ar' ? x.institutionAr : x.institutionEn)}
              getSubtitle={(x) => (lang === 'ar' ? x.degreeAr : x.degreeEn)}
              onEdit={(x) => {
                setIsNewEdu(false);
                setEditingEdu(x);
              }}
              onTogglePublish={(x) => void handleTogglePublish('education', x)}
              onMoveUp={(idx) => void handleMoveOrder('education', education, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('education', education, idx, 1)}
              onDelete={(x) =>
                setPendingDelete({ col: 'education', id: x.id, label: x.institutionEn })
              }
            />
          </div>
        )}

        {/* TAB 7: CERTIFICATES */}
        {!loading && activeTab === 'certificates' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewCert(true);
                  setEditingCert({
                    id: generateDocId('cert'),
                    titleEn: '',
                    titleAr: '',
                    issuerEn: '',
                    issuerAr: '',
                    issueDateLabel: '',
                    descriptionEn: '',
                    descriptionAr: '',
                    imageUrl: '',
                    imagePublicId: '',
                    pdfUrl: '',
                    needsReview: false,
                    order: certificates.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingCert && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (
                    !isValidAssetOrHttpUrl(editingCert.imageUrl || '', true) ||
                    !isValidHttpUrl(editingCert.pdfUrl || '', true)
                  ) {
                    showToast(copy.forms.validationError, 'error');
                    return;
                  }
                  setSaving(true);
                  try {
                    await saveEntityDoc(
                      'certificates',
                      editingCert.id,
                      {
                        titleEn: clampString(editingCert.titleEn, 180),
                        titleAr: clampString(editingCert.titleAr, 180),
                        issuerEn: clampString(editingCert.issuerEn, 160),
                        issuerAr: clampString(editingCert.issuerAr, 160),
                        issueDateLabel: clampString(editingCert.issueDateLabel || '', 80),
                        descriptionEn: clampString(editingCert.descriptionEn || '', 1500),
                        descriptionAr: clampString(editingCert.descriptionAr || '', 1500),
                        imageUrl: clampString(editingCert.imageUrl || '', FIELD_LIMITS.url),
                        imagePublicId: clampString(editingCert.imagePublicId || '', FIELD_LIMITS.publicId),
                        pdfUrl: clampString(editingCert.pdfUrl || '', FIELD_LIMITS.url),
                        needsReview: Boolean(editingCert.needsReview),
                        order: Number(editingCert.order) || 1,
                        isPublished: Boolean(editingCert.isPublished),
                      },
                      isNewCert
                    );
                    setEditingCert(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Certificate Title (English)"
                    required
                    value={editingCert.titleEn}
                    onChange={(v) => setEditingCert({ ...editingCert, titleEn: v })}
                  />
                  <FieldInput
                    label="اسم الشهادة (عربي)"
                    required
                    value={editingCert.titleAr}
                    onChange={(v) => setEditingCert({ ...editingCert, titleAr: v })}
                  />
                  <FieldInput
                    label="Issuer (English)"
                    required
                    value={editingCert.issuerEn}
                    onChange={(v) => setEditingCert({ ...editingCert, issuerEn: v })}
                  />
                  <FieldInput
                    label="الجهة المانحة (عربي)"
                    required
                    value={editingCert.issuerAr}
                    onChange={(v) => setEditingCert({ ...editingCert, issuerAr: v })}
                  />
                  <FieldInput
                    label="Date Label"
                    value={editingCert.issueDateLabel || ''}
                    onChange={(v) => setEditingCert({ ...editingCert, issueDateLabel: v })}
                  />
                  <FieldInput
                    label="Optional PDF Link (https://...)"
                    value={editingCert.pdfUrl || ''}
                    placeholder="https://"
                    onChange={(v) => setEditingCert({ ...editingCert, pdfUrl: v })}
                  />
                  <FieldTextarea
                    label="Description (English)"
                    rows={3}
                    value={editingCert.descriptionEn || ''}
                    onChange={(v) => setEditingCert({ ...editingCert, descriptionEn: v })}
                  />
                  <FieldTextarea
                    label="الوصف (عربي)"
                    rows={3}
                    value={editingCert.descriptionAr || ''}
                    onChange={(v) => setEditingCert({ ...editingCert, descriptionAr: v })}
                  />
                </div>

                <CloudinaryField
                  label="Certificate Preview Image"
                  value={editingCert.imageUrl || ''}
                  publicId={editingCert.imagePublicId}
                  category="certificates"
                  cloudinarySettings={cloudinaryForm}
                  galleryItems={gallery}
                  onChange={(url, publicId) =>
                    setEditingCert({ ...editingCert, imageUrl: url, imagePublicId: publicId })
                  }
                  onMediaCreated={loadAdminData}
                />

                <div className="flex flex-wrap gap-6">
                  <ToggleCheck
                    label={copy.admin.publish}
                    checked={editingCert.isPublished}
                    onChange={(c) => setEditingCert({ ...editingCert, isPublished: c })}
                  />
                  <ToggleCheck
                    label={copy.admin.needsReview}
                    checked={Boolean(editingCert.needsReview)}
                    onChange={(c) => setEditingCert({ ...editingCert, needsReview: c })}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingCert(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={certificates}
              lang={lang}
              getTitle={(x) => (lang === 'ar' ? x.titleAr : x.titleEn)}
              getSubtitle={(x) => (lang === 'ar' ? x.issuerAr : x.issuerEn)}
              onEdit={(x) => {
                setIsNewCert(false);
                setEditingCert(x);
              }}
              onTogglePublish={(x) => void handleTogglePublish('certificates', x)}
              onMoveUp={(idx) => void handleMoveOrder('certificates', certificates, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('certificates', certificates, idx, 1)}
              onDelete={(x) =>
                setPendingDelete({ col: 'certificates', id: x.id, label: x.titleEn })
              }
            />
          </div>
        )}

        {/* TAB 8: ACHIEVEMENTS */}
        {!loading && activeTab === 'achievements' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewAch(true);
                  setEditingAch({
                    id: generateDocId('ach'),
                    titleEn: '',
                    titleAr: '',
                    organizerEn: '',
                    organizerAr: '',
                    dateLabel: '',
                    descriptionEn: '',
                    descriptionAr: '',
                    needsReview: false,
                    order: achievements.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingAch && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await saveEntityDoc(
                      'achievements',
                      editingAch.id,
                      {
                        titleEn: clampString(editingAch.titleEn, 180),
                        titleAr: clampString(editingAch.titleAr, 180),
                        organizerEn: clampString(editingAch.organizerEn, 160),
                        organizerAr: clampString(editingAch.organizerAr, 160),
                        dateLabel: clampString(editingAch.dateLabel || '', 80),
                        descriptionEn: clampString(editingAch.descriptionEn || '', 2000),
                        descriptionAr: clampString(editingAch.descriptionAr || '', 2000),
                        needsReview: Boolean(editingAch.needsReview),
                        order: Number(editingAch.order) || 1,
                        isPublished: Boolean(editingAch.isPublished),
                      },
                      isNewAch
                    );
                    setEditingAch(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Achievement Title (English)"
                    required
                    value={editingAch.titleEn}
                    onChange={(v) => setEditingAch({ ...editingAch, titleEn: v })}
                  />
                  <FieldInput
                    label="عنوان الإنجاز (عربي)"
                    required
                    value={editingAch.titleAr}
                    onChange={(v) => setEditingAch({ ...editingAch, titleAr: v })}
                  />
                  <FieldInput
                    label="Organizer (English)"
                    required
                    value={editingAch.organizerEn}
                    onChange={(v) => setEditingAch({ ...editingAch, organizerEn: v })}
                  />
                  <FieldInput
                    label="الجهة المنظمة (عربي)"
                    required
                    value={editingAch.organizerAr}
                    onChange={(v) => setEditingAch({ ...editingAch, organizerAr: v })}
                  />
                  <FieldInput
                    label="Date Label"
                    value={editingAch.dateLabel || ''}
                    onChange={(v) => setEditingAch({ ...editingAch, dateLabel: v })}
                  />
                  <FieldInput
                    label="Order"
                    value={String(editingAch.order)}
                    onChange={(v) => setEditingAch({ ...editingAch, order: Number(v) || 1 })}
                  />
                  <FieldTextarea
                    label="Description (English)"
                    rows={3}
                    value={editingAch.descriptionEn || ''}
                    onChange={(v) => setEditingAch({ ...editingAch, descriptionEn: v })}
                  />
                  <FieldTextarea
                    label="الوصف (عربي)"
                    rows={3}
                    value={editingAch.descriptionAr || ''}
                    onChange={(v) => setEditingAch({ ...editingAch, descriptionAr: v })}
                  />
                </div>
                <div className="flex flex-wrap gap-6">
                  <ToggleCheck
                    label={copy.admin.publish}
                    checked={editingAch.isPublished}
                    onChange={(c) => setEditingAch({ ...editingAch, isPublished: c })}
                  />
                  <ToggleCheck
                    label={copy.admin.needsReview}
                    checked={Boolean(editingAch.needsReview)}
                    onChange={(c) => setEditingAch({ ...editingAch, needsReview: c })}
                  />
                </div>
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingAch(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={achievements}
              lang={lang}
              getTitle={(x) => (lang === 'ar' ? x.titleAr : x.titleEn)}
              getSubtitle={(x) => (lang === 'ar' ? x.organizerAr : x.organizerEn)}
              onEdit={(x) => {
                setIsNewAch(false);
                setEditingAch(x);
              }}
              onTogglePublish={(x) => void handleTogglePublish('achievements', x)}
              onMoveUp={(idx) => void handleMoveOrder('achievements', achievements, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('achievements', achievements, idx, 1)}
              onDelete={(x) =>
                setPendingDelete({ col: 'achievements', id: x.id, label: x.titleEn })
              }
            />
          </div>
        )}

        {/* TAB 9: SERVICES */}
        {!loading && activeTab === 'services' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewService(true);
                  setEditingService({
                    id: generateDocId('srv'),
                    titleEn: '',
                    titleAr: '',
                    descriptionEn: '',
                    descriptionAr: '',
                    deliverablesEn: [],
                    deliverablesAr: [],
                    slug: `service-${Date.now()}`,
                    order: services.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingService && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    const safeSlug = sanitizeId(editingService.slug || editingService.titleEn);
                    await saveEntityDoc(
                      'services',
                      isNewService ? safeSlug : editingService.id,
                      {
                        titleEn: clampString(editingService.titleEn, 160),
                        titleAr: clampString(editingService.titleAr, 160),
                        descriptionEn: clampString(editingService.descriptionEn, 2000),
                        descriptionAr: clampString(editingService.descriptionAr, 2000),
                        deliverablesEn: clampStringList(editingService.deliverablesEn || [], 8, 120),
                        deliverablesAr: clampStringList(editingService.deliverablesAr || [], 8, 120),
                        slug: safeSlug,
                        order: Number(editingService.order) || 1,
                        isPublished: Boolean(editingService.isPublished),
                      },
                      isNewService
                    );
                    setEditingService(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Service Title (English)"
                    required
                    value={editingService.titleEn}
                    onChange={(v) => setEditingService({ ...editingService, titleEn: v })}
                  />
                  <FieldInput
                    label="اسم الخدمة (عربي)"
                    required
                    value={editingService.titleAr}
                    onChange={(v) => setEditingService({ ...editingService, titleAr: v })}
                  />
                  <FieldInput
                    label="URL Slug (letters/numbers/hyphens)"
                    required
                    value={editingService.slug}
                    onChange={(v) => setEditingService({ ...editingService, slug: v })}
                  />
                  <FieldInput
                    label="Order"
                    value={String(editingService.order)}
                    onChange={(v) =>
                      setEditingService({ ...editingService, order: Number(v) || 1 })
                    }
                  />
                  <FieldTextarea
                    label="Description (English)"
                    required
                    rows={3}
                    value={editingService.descriptionEn}
                    onChange={(v) => setEditingService({ ...editingService, descriptionEn: v })}
                  />
                  <FieldTextarea
                    label="الوصف (عربي)"
                    required
                    rows={3}
                    value={editingService.descriptionAr}
                    onChange={(v) => setEditingService({ ...editingService, descriptionAr: v })}
                  />
                  <FieldTextarea
                    label="Deliverables (English, one per line)"
                    rows={3}
                    value={(editingService.deliverablesEn || []).join('\n')}
                    onChange={(v) =>
                      setEditingService({
                        ...editingService,
                        deliverablesEn: v.split('\n').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                  />
                  <FieldTextarea
                    label="المخرجات (عربي، سطر لكل بند)"
                    rows={3}
                    value={(editingService.deliverablesAr || []).join('\n')}
                    onChange={(v) =>
                      setEditingService({
                        ...editingService,
                        deliverablesAr: v.split('\n').map((s) => s.trim()).filter(Boolean),
                      })
                    }
                  />
                </div>
                <ToggleCheck
                  label={copy.admin.publish}
                  checked={editingService.isPublished}
                  onChange={(c) => setEditingService({ ...editingService, isPublished: c })}
                />
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingService(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={services}
              lang={lang}
              getTitle={(x) => (lang === 'ar' ? x.titleAr : x.titleEn)}
              getSubtitle={(x) => x.slug}
              onEdit={(x) => {
                setIsNewService(false);
                setEditingService(x);
              }}
              onTogglePublish={(x) => void handleTogglePublish('services', x)}
              onMoveUp={(idx) => void handleMoveOrder('services', services, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('services', services, idx, 1)}
              onDelete={(x) => setPendingDelete({ col: 'services', id: x.id, label: x.titleEn })}
            />
          </div>
        )}

        {/* TAB 10: LEARNING & INSIGHTS */}
        {!loading && activeTab === 'insights' && (
          <div className="space-y-4">
            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => {
                  setIsNewInsight(true);
                  setEditingInsight({
                    id: generateDocId('insight'),
                    titleEn: '',
                    titleAr: '',
                    categoryEn: 'Engineering',
                    categoryAr: 'الهندسة البرمجية',
                    summaryEn: '',
                    summaryAr: '',
                    contentEn: '',
                    contentAr: '',
                    readTimeEn: '3 min read',
                    readTimeAr: '3 دقائق قراءة',
                    order: insights.length + 1,
                    isPublished: true,
                  });
                }}
                className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg"
              >
                <Plus className="w-4 h-4" />
                <span>{copy.admin.addItem}</span>
              </button>
            </div>

            {editingInsight && (
              <form
                onSubmit={async (e) => {
                  e.preventDefault();
                  setSaving(true);
                  try {
                    await saveEntityDoc(
                      'insights',
                      editingInsight.id,
                      {
                        titleEn: clampString(editingInsight.titleEn, 180),
                        titleAr: clampString(editingInsight.titleAr, 180),
                        categoryEn: clampString(editingInsight.categoryEn, 80),
                        categoryAr: clampString(editingInsight.categoryAr, 80),
                        summaryEn: clampString(editingInsight.summaryEn, 500),
                        summaryAr: clampString(editingInsight.summaryAr, 500),
                        contentEn: clampString(editingInsight.contentEn, 6000),
                        contentAr: clampString(editingInsight.contentAr, 6000),
                        readTimeEn: clampString(editingInsight.readTimeEn || '', 40),
                        readTimeAr: clampString(editingInsight.readTimeAr || '', 40),
                        order: Number(editingInsight.order) || 1,
                        isPublished: Boolean(editingInsight.isPublished),
                      },
                      isNewInsight
                    );
                    setEditingInsight(null);
                    await loadAdminData();
                    await reloadPublicData();
                    showToast(copy.admin.saveSuccess, 'success');
                  } catch {
                    showToast(copy.admin.saveError, 'error');
                  } finally {
                    setSaving(false);
                  }
                }}
                className="bg-[#0B1020] border border-[#299BFF]/40 rounded-2xl p-6 space-y-4"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <FieldInput
                    label="Title (English)"
                    required
                    value={editingInsight.titleEn}
                    onChange={(v) => setEditingInsight({ ...editingInsight, titleEn: v })}
                  />
                  <FieldInput
                    label="العنوان (عربي)"
                    required
                    value={editingInsight.titleAr}
                    onChange={(v) => setEditingInsight({ ...editingInsight, titleAr: v })}
                  />
                  <FieldInput
                    label="Category (English)"
                    required
                    value={editingInsight.categoryEn}
                    onChange={(v) => setEditingInsight({ ...editingInsight, categoryEn: v })}
                  />
                  <FieldInput
                    label="التصنيف (عربي)"
                    required
                    value={editingInsight.categoryAr}
                    onChange={(v) => setEditingInsight({ ...editingInsight, categoryAr: v })}
                  />
                  <FieldInput
                    label="Read Time (English)"
                    value={editingInsight.readTimeEn || ''}
                    onChange={(v) => setEditingInsight({ ...editingInsight, readTimeEn: v })}
                  />
                  <FieldInput
                    label="مدة القراءة (عربي)"
                    value={editingInsight.readTimeAr || ''}
                    onChange={(v) => setEditingInsight({ ...editingInsight, readTimeAr: v })}
                  />
                  <FieldTextarea
                    label="Summary (English)"
                    required
                    rows={2}
                    value={editingInsight.summaryEn}
                    onChange={(v) => setEditingInsight({ ...editingInsight, summaryEn: v })}
                  />
                  <FieldTextarea
                    label="الملخص (عربي)"
                    required
                    rows={2}
                    value={editingInsight.summaryAr}
                    onChange={(v) => setEditingInsight({ ...editingInsight, summaryAr: v })}
                  />
                  <FieldTextarea
                    label="Article Content (English)"
                    required
                    rows={6}
                    value={editingInsight.contentEn}
                    onChange={(v) => setEditingInsight({ ...editingInsight, contentEn: v })}
                  />
                  <FieldTextarea
                    label="المحتوى الكامل (عربي)"
                    required
                    rows={6}
                    value={editingInsight.contentAr}
                    onChange={(v) => setEditingInsight({ ...editingInsight, contentAr: v })}
                  />
                </div>
                <ToggleCheck
                  label={copy.admin.publish}
                  checked={editingInsight.isPublished}
                  onChange={(c) => setEditingInsight({ ...editingInsight, isPublished: c })}
                />
                <div className="flex items-center gap-3">
                  <SaveButton saving={saving} label={copy.admin.saveChanges} />
                  <button
                    type="button"
                    onClick={() => setEditingInsight(null)}
                    className="px-4 py-2.5 text-sm border border-white/15 rounded-lg text-slate-300"
                  >
                    {copy.admin.cancel}
                  </button>
                </div>
              </form>
            )}

            <AdminListTable
              items={insights}
              lang={lang}
              getTitle={(x) => (lang === 'ar' ? x.titleAr : x.titleEn)}
              getSubtitle={(x) => (lang === 'ar' ? x.categoryAr : x.categoryEn)}
              onEdit={(x) => {
                setIsNewInsight(false);
                setEditingInsight(x);
              }}
              onTogglePublish={(x) => void handleTogglePublish('insights', x)}
              onMoveUp={(idx) => void handleMoveOrder('insights', insights, idx, -1)}
              onMoveDown={(idx) => void handleMoveOrder('insights', insights, idx, 1)}
              onDelete={(x) => setPendingDelete({ col: 'insights', id: x.id, label: x.titleEn })}
            />
          </div>
        )}

        {/* TAB 11: GALLERY / CLOUDINARY MEDIA MANAGER */}
        {!loading && activeTab === 'gallery' && (
          <div className="space-y-6">
            {/* Security Transparency Notice */}
            <div className="p-4 rounded-xl bg-[#101B35] border border-[#299BFF]/30 flex items-start gap-3 text-xs sm:text-sm text-slate-200">
              <Info className="w-5 h-5 text-[#299BFF] shrink-0 mt-0.5" />
              <div className="space-y-1">
                <p className="font-semibold text-white">
                  {lang === 'ar'
                    ? 'إدارة الوسائط عبر Cloudinary (Unsigned Preset)'
                    : 'Cloudinary Media Security & Reference Deletion Policy'}
                </p>
                <p className="text-slate-300 leading-relaxed">
                  {lang === 'ar'
                    ? 'يتم التحقق من الصيغ (JPG, JPEG, PNG, WEBP) والحد الأقصى للحجم (5MB) قبل الرفع. تذكر أن قيود المتصفح تحسن التجربة لكن الحماية الكاملة تتطلب ضبط نفس القيود داخل إعدادات Unsigned Upload Preset في لوحة Cloudinary. عند حذف صورة هنا، يتم حذف مرجعها من Firestore فقط ولا يتم حذف الملف الأصلي من خوادم Cloudinary تلقائياً لعدم وجود API Secret في الواجهة.'
                    : 'Client-side format (JPG, JPEG, PNG, WEBP) and size (5 MB) checks validate uploads before transfer, but must also be enforced inside your Cloudinary Unsigned Upload Preset settings. Deleting an item here safely removes its Firestore reference only—remote asset deletion from Cloudinary requires a signed backend call or manual removal in the Cloudinary Media Library.'}
                </p>
              </div>
            </div>

            {/* Batch Uploader */}
            <div className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-base font-bold text-white">
                    {lang === 'ar' ? 'رفع صور جديدة' : 'Upload Images to Cloudinary'}
                  </h2>
                  <p className="text-xs text-slate-400">
                    Cloud Name: {cloudinaryForm.cloudName || 'Not set'} · Preset:{' '}
                    {cloudinaryForm.uploadPreset || 'Not set'}
                  </p>
                </div>

                <div className="flex items-center gap-3">
                  <select
                    value={uploadCategory}
                    onChange={(e) => setUploadCategory(e.target.value as GalleryCategory)}
                    className="px-3 py-2 text-xs bg-[#080D1B] border border-white/15 rounded-lg text-white"
                  >
                    <option value="profile">Profile</option>
                    <option value="projects">Projects</option>
                    <option value="certificates">Certificates</option>
                    <option value="events">Events</option>
                    <option value="general">General</option>
                  </select>

                  <label className="inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold bg-[#101B35] border border-white/15 rounded-lg text-white hover:border-[#299BFF] cursor-pointer">
                    <UploadCloud className="w-4 h-4 text-[#299BFF]" />
                    <span>{lang === 'ar' ? 'اختيار صور' : 'Select Images'}</span>
                    <input
                      type="file"
                      multiple
                      accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                      onChange={handleBatchFileSelect}
                      className="sr-only"
                    />
                  </label>
                </div>
              </div>

              {queuedFiles.length > 0 && (
                <div className="space-y-4 pt-3 border-t border-white/10">
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    {queuedFiles.map((q, idx) => (
                      <div
                        key={idx}
                        className="relative aspect-[4/3] rounded-lg overflow-hidden border border-white/15 bg-[#080D1B]"
                      >
                        <img
                          src={q.preview}
                          alt={q.file.name}
                          className="w-full h-full object-cover"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            URL.revokeObjectURL(q.preview);
                            setQueuedFiles((prev) => prev.filter((_, i) => i !== idx));
                          }}
                          className="absolute top-1.5 right-1.5 px-2 py-0.5 text-[10px] bg-black/80 text-white rounded"
                        >
                          Remove
                        </button>
                      </div>
                    ))}
                  </div>
                  <button
                    type="button"
                    disabled={uploadingBatch}
                    onClick={() => void handleUploadQueuedMedia()}
                    className="inline-flex items-center gap-2 px-5 py-2.5 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF]"
                  >
                    {uploadingBatch && <Loader2 className="w-4 h-4 animate-spin" />}
                    <span>
                      {uploadingBatch
                        ? 'Uploading...'
                        : `Upload ${queuedFiles.length} Image(s) & Save`}
                    </span>
                  </button>
                </div>
              )}
            </div>

            {/* Category Filter & Gallery Grid */}
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1020] border border-white/10 rounded-lg w-fit">
              {(['all', 'profile', 'projects', 'certificates', 'events', 'general'] as const).map(
                (cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setMediaCategoryFilter(cat)}
                    className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
                      mediaCategoryFilter === cat
                        ? 'bg-[#101B35] text-white'
                        : 'text-slate-400 hover:text-white'
                    }`}
                  >
                    {cat}
                  </button>
                )
              )}
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
              {gallery
                .filter((g) => mediaCategoryFilter === 'all' || g.category === mediaCategoryFilter)
                .map((media) => (
                  <div
                    key={media.id}
                    className="bg-[#0B1020] border border-white/10 rounded-xl overflow-hidden flex flex-col"
                  >
                    <div className="aspect-[4/3] bg-[#101B35]">
                      <SafeImage src={media.imageUrl} alt={media.titleEn} widthHint={600} />
                    </div>
                    <div className="p-4 space-y-2 flex-1 flex flex-col justify-between">
                      <div>
                        <div className="text-[11px] text-[#299BFF] font-medium capitalize">
                          {media.category}
                        </div>
                        <div className="text-sm font-semibold text-white truncate">
                          {lang === 'ar' ? media.titleAr : media.titleEn}
                        </div>
                        <div className="text-[11px] text-slate-400 font-mono-tabular truncate">
                          ID: {media.publicId}
                        </div>
                      </div>

                      <div className="flex items-center justify-between gap-2 pt-2 border-t border-white/10">
                        <button
                          type="button"
                          onClick={() => {
                            void navigator.clipboard?.writeText(media.imageUrl);
                            showToast(
                              lang === 'ar' ? 'تم نسخ رابط الصورة.' : 'Image URL copied.',
                              'info'
                            );
                          }}
                          className="text-xs text-slate-300 hover:text-white"
                        >
                          {lang === 'ar' ? 'نسخ الرابط' : 'Copy URL'}
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            setPendingDelete({
                              col: 'gallery',
                              id: media.id,
                              label: `${media.titleEn} (Firestore reference only)`,
                            })
                          }
                          className="text-xs text-red-300 hover:text-red-200 inline-flex items-center gap-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          <span>{copy.admin.deleteItem}</span>
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* TAB 12: CONTACT MESSAGES */}
        {!loading && activeTab === 'messages' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1020] border border-white/10 rounded-lg w-fit">
              {(['all', 'new', 'read', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setMessageFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
                    messageFilter === st
                      ? 'bg-[#101B35] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {messages.filter((m) => messageFilter === 'all' || m.status === messageFilter).length ===
            0 ? (
              <div className="bg-[#0B1020] border border-white/10 rounded-xl p-8 text-sm text-slate-300">
                {lang === 'ar' ? 'لا توجد رسائل مطابقة.' : 'No contact messages found.'}
              </div>
            ) : (
              <div className="space-y-3">
                {messages
                  .filter((m) => messageFilter === 'all' || m.status === messageFilter)
                  .map((msg) => (
                    <div
                      key={msg.id}
                      className="bg-[#0B1020] border border-white/10 rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div>
                          <div className="text-xs text-[#299BFF] font-medium uppercase">
                            {msg.status}
                          </div>
                          <h3 className="font-display text-base font-bold text-white">
                            {msg.subject}
                          </h3>
                          <p className="text-xs text-slate-400">
                            {msg.fullName} · {msg.email}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={msg.status}
                            onChange={async (e) => {
                              try {
                                await updateSubmissionStatus('messages', msg.id, e.target.value);
                                await loadAdminData();
                                showToast(copy.admin.saveSuccess, 'success');
                              } catch {
                                showToast(copy.admin.saveError, 'error');
                              }
                            }}
                            className="px-2.5 py-1.5 text-xs bg-[#080D1B] border border-white/15 rounded-lg text-white"
                          >
                            <option value="new">New</option>
                            <option value="read">Read</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                col: 'messages',
                                id: msg.id,
                                label: msg.subject,
                              })
                            }
                            className="p-2 text-red-300 hover:bg-red-500/10 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-200 whitespace-pre-line">{msg.message}</p>
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 13: FREELANCE REQUESTS */}
        {!loading && activeTab === 'requests' && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1020] border border-white/10 rounded-lg w-fit">
              {(['all', 'new', 'reviewing', 'replied', 'archived'] as const).map((st) => (
                <button
                  key={st}
                  type="button"
                  onClick={() => setRequestFilter(st)}
                  className={`px-3 py-1.5 text-xs font-medium rounded-md capitalize ${
                    requestFilter === st
                      ? 'bg-[#101B35] text-white'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  {st}
                </button>
              ))}
            </div>

            {requests.filter((r) => requestFilter === 'all' || r.status === requestFilter)
              .length === 0 ? (
              <div className="bg-[#0B1020] border border-white/10 rounded-xl p-8 text-sm text-slate-300">
                {lang === 'ar' ? 'لا توجد طلبات مطابقة.' : 'No freelance requests found.'}
              </div>
            ) : (
              <div className="space-y-3">
                {requests
                  .filter((r) => requestFilter === 'all' || r.status === requestFilter)
                  .map((req) => (
                    <div
                      key={req.id}
                      className="bg-[#0B1020] border border-white/10 rounded-xl p-5 space-y-3"
                    >
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="space-y-1">
                          <div className="text-xs text-[#299BFF] font-medium">
                            {req.requestType} · {req.status}
                          </div>
                          <h3 className="font-display text-base font-bold text-white">
                            {req.fullName}
                          </h3>
                          <p className="text-xs text-slate-400">
                            {req.email}
                            {req.whatsapp ? ` · WhatsApp: ${req.whatsapp}` : ''}
                            {req.budget ? ` · Budget: ${req.budget}` : ''}
                          </p>
                        </div>

                        <div className="flex items-center gap-2">
                          <select
                            value={req.status}
                            onChange={async (e) => {
                              try {
                                await updateSubmissionStatus(
                                  'freelanceRequests',
                                  req.id,
                                  e.target.value
                                );
                                await loadAdminData();
                                showToast(copy.admin.saveSuccess, 'success');
                              } catch {
                                showToast(copy.admin.saveError, 'error');
                              }
                            }}
                            className="px-2.5 py-1.5 text-xs bg-[#080D1B] border border-white/15 rounded-lg text-white"
                          >
                            <option value="new">New</option>
                            <option value="reviewing">Reviewing</option>
                            <option value="replied">Replied</option>
                            <option value="archived">Archived</option>
                          </select>
                          <button
                            type="button"
                            onClick={() =>
                              setPendingDelete({
                                col: 'freelanceRequests',
                                id: req.id,
                                label: `${req.fullName} (${req.requestType})`,
                              })
                            }
                            className="p-2 text-red-300 hover:bg-red-500/10 rounded-lg"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                      <p className="text-sm text-slate-200 whitespace-pre-line">
                        {req.projectDescription}
                      </p>
                      {req.referenceUrl && (
                        <a
                          href={req.referenceUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block text-xs text-[#299BFF] hover:underline"
                        >
                          Reference: {req.referenceUrl}
                        </a>
                      )}
                    </div>
                  ))}
              </div>
            )}
          </div>
        )}

        {/* TAB 14: SEO SETTINGS */}
        {!loading && activeTab === 'seo' && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="Site Name (English)"
                value={siteSettingsForm.siteNameEn}
                maxLength={120}
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, siteNameEn: v })}
              />
              <FieldInput
                label="اسم الموقع (عربي)"
                value={siteSettingsForm.siteNameAr}
                maxLength={120}
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, siteNameAr: v })}
              />
              <FieldInput
                label="SEO Title (English)"
                value={siteSettingsForm.seoTitleEn}
                maxLength={120}
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, seoTitleEn: v })}
              />
              <FieldInput
                label="عنوان SEO (عربي)"
                value={siteSettingsForm.seoTitleAr}
                maxLength={120}
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, seoTitleAr: v })}
              />
              <FieldTextarea
                label="Meta Description (English)"
                rows={3}
                maxLength={300}
                value={siteSettingsForm.seoDescriptionEn}
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, seoDescriptionEn: v })}
              />
              <FieldTextarea
                label="الوصف التعريفي لمحركات البحث (عربي)"
                rows={3}
                maxLength={300}
                value={siteSettingsForm.seoDescriptionAr}
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, seoDescriptionAr: v })}
              />
            </div>

            <CloudinaryField
              label="Open Graph Share Image"
              value={siteSettingsForm.ogImageUrl || ''}
              category="general"
              cloudinarySettings={cloudinaryForm}
              galleryItems={gallery}
              onChange={(url) => setSiteSettingsForm({ ...siteSettingsForm, ogImageUrl: url })}
              onMediaCreated={loadAdminData}
            />

            <SaveButton saving={saving} label={copy.admin.saveChanges} />
          </form>
        )}

        {/* TAB 15: SOCIAL LINKS */}
        {!loading && activeTab === 'social' && (
          <form
            onSubmit={handleSaveSiteSettings}
            className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-4"
          >
            <p className="text-xs text-slate-400">
              {lang === 'ar'
                ? 'أدخل روابط الحسابات الحقيقية فقط بصيغة https://. الحقول الفارغة لا تظهر للزوار.'
                : 'Enter only verified https:// URLs. Empty links stay hidden on the public website.'}
            </p>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <FieldInput
                label="GitHub URL"
                value={siteSettingsForm.socialGithub || ''}
                placeholder="https://github.com/..."
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, socialGithub: v })}
              />
              <FieldInput
                label="LinkedIn URL"
                value={siteSettingsForm.socialLinkedin || ''}
                placeholder="https://linkedin.com/in/..."
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, socialLinkedin: v })}
              />
              <FieldInput
                label="X (Twitter) URL"
                value={siteSettingsForm.socialX || ''}
                placeholder="https://x.com/..."
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, socialX: v })}
              />
              <FieldInput
                label="YouTube URL"
                value={siteSettingsForm.socialYoutube || ''}
                placeholder="https://youtube.com/..."
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, socialYoutube: v })}
              />
              <FieldInput
                label="Facebook URL"
                value={siteSettingsForm.socialFacebook || ''}
                placeholder="https://facebook.com/..."
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, socialFacebook: v })}
              />
              <FieldInput
                label="Instagram URL"
                value={siteSettingsForm.socialInstagram || ''}
                placeholder="https://instagram.com/..."
                onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, socialInstagram: v })}
              />
            </div>

            <SaveButton saving={saving} label={copy.admin.saveChanges} />
          </form>
        )}

        {/* TAB 16: WEBSITE SETTINGS + CLOUDINARY CONFIG */}
        {!loading && activeTab === 'settings' && (
          <div className="space-y-6">
            <form
              onSubmit={handleSaveSiteSettings}
              className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-base font-bold text-white">
                {lang === 'ar' ? 'عرض الأقسام والتذييل' : 'Section Visibility & Footer'}
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FieldInput
                  label="Footer Note (English)"
                  value={siteSettingsForm.footerNoteEn || ''}
                  maxLength={300}
                  onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, footerNoteEn: v })}
                />
                <FieldInput
                  label="ملاحظة التذييل (عربي)"
                  value={siteSettingsForm.footerNoteAr || ''}
                  maxLength={300}
                  onChange={(v) => setSiteSettingsForm({ ...siteSettingsForm, footerNoteAr: v })}
                />
              </div>

              <div className="flex flex-wrap gap-6 pt-2">
                <ToggleCheck
                  label={lang === 'ar' ? 'إظهار قسم التعلم والرؤى' : 'Show Learning & Insights Section'}
                  checked={siteSettingsForm.showInsightsSection !== false}
                  onChange={(c) =>
                    setSiteSettingsForm({ ...siteSettingsForm, showInsightsSection: c })
                  }
                />
                <ToggleCheck
                  label={lang === 'ar' ? 'إظهار قسم الشهادات' : 'Show Certificates Section'}
                  checked={siteSettingsForm.showCertificatesSection !== false}
                  onChange={(c) =>
                    setSiteSettingsForm({ ...siteSettingsForm, showCertificatesSection: c })
                  }
                />
                <ToggleCheck
                  label={copy.admin.publish}
                  checked={siteSettingsForm.isPublished}
                  onChange={(c) => setSiteSettingsForm({ ...siteSettingsForm, isPublished: c })}
                />
              </div>
              <SaveButton saving={saving} label={copy.admin.saveChanges} />
            </form>

            <form
              onSubmit={handleSaveCloudinarySettings}
              className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-4"
            >
              <h2 className="font-display text-base font-bold text-white">
                {lang === 'ar' ? 'إعدادات Cloudinary (Admin Only)' : 'Cloudinary Upload Settings (Admin Only)'}
              </h2>
              <p className="text-xs text-slate-400 leading-relaxed">
                {lang === 'ar'
                  ? 'هذه الإعدادات محفوظة في adminConfig ومقيدة للمالك فقط. لا تضع API Secret هنا أبداً.'
                  : 'Stored in admin-only Firestore config (adminConfig/cloudinary) and never exposed to public visitors. Never store API Secret in frontend settings.'}
              </p>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <FieldInput
                  label="Cloudinary Cloud Name"
                  value={cloudinaryForm.cloudName}
                  maxLength={120}
                  onChange={(v) => setCloudinaryForm({ ...cloudinaryForm, cloudName: v })}
                />
                <FieldInput
                  label="Unsigned Upload Preset"
                  value={cloudinaryForm.uploadPreset}
                  maxLength={120}
                  onChange={(v) => setCloudinaryForm({ ...cloudinaryForm, uploadPreset: v })}
                />
              </div>
              <SaveButton saving={saving} label={copy.admin.saveChanges} />
            </form>
          </div>
        )}

        {/* Inline Delete Confirmation Dialog */}
        {pendingDelete && (
          <div
            className="fixed inset-0 z-50 bg-[#080D1B]/80 backdrop-blur-sm flex items-center justify-center p-4"
            role="dialog"
            aria-modal="true"
          >
            <div className="max-w-md w-full bg-[#0B1020] border border-red-500/40 rounded-2xl p-6 space-y-4">
              <div className="flex items-center gap-2 text-red-400">
                <AlertTriangle className="w-5 h-5" />
                <h2 className="font-display text-lg font-bold text-white">
                  {copy.admin.confirmDelete}
                </h2>
              </div>
              <p className="text-sm text-slate-300">
                {lang === 'ar'
                  ? `هل أنت متأكد من حذف: "${pendingDelete.label}"؟`
                  : `Are you sure you want to delete "${pendingDelete.label}" from Firestore?`}
              </p>
              <div className="flex items-center justify-end gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => setPendingDelete(null)}
                  className="px-4 py-2 text-xs font-medium border border-white/15 rounded-lg text-slate-300"
                >
                  {copy.admin.cancel}
                </button>
                <button
                  type="button"
                  disabled={saving}
                  onClick={() => void handleConfirmDelete()}
                  className="px-4 py-2 text-xs font-semibold bg-red-500 text-white rounded-lg hover:bg-red-600"
                >
                  {copy.admin.deleteItem}
                </button>
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}

// --- Helper UI Primitives for Admin Forms ---

function FieldInput({
  label,
  value,
  onChange,
  required = false,
  maxLength,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  required?: boolean;
  maxLength?: number;
  placeholder?: string;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <input
        type="text"
        required={required}
        maxLength={maxLength}
        placeholder={placeholder}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
      />
    </label>
  );
}

function FieldTextarea({
  label,
  value,
  onChange,
  rows = 3,
  required = false,
  maxLength,
}: {
  label: string;
  value: string;
  onChange: (val: string) => void;
  rows?: number;
  required?: boolean;
  maxLength?: number;
}) {
  return (
    <label className="block space-y-1.5">
      <span className="text-xs font-medium text-slate-300">{label}</span>
      <textarea
        required={required}
        rows={rows}
        maxLength={maxLength}
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3.5 py-2 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none resize-y"
      />
    </label>
  );
}

function ToggleCheck({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (checked: boolean) => void;
}) {
  return (
    <label className="inline-flex items-center gap-2 text-xs sm:text-sm text-slate-200 cursor-pointer select-none">
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        className="w-4 h-4 accent-[#299BFF] rounded"
      />
      <span>{label}</span>
    </label>
  );
}

function SaveButton({ saving, label }: { saving: boolean; label: string }) {
  return (
    <button
      type="submit"
      disabled={saving}
      className="inline-flex items-center gap-2 px-5 py-2.5 text-xs sm:text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] disabled:opacity-60 transition-colors"
    >
      {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
      <span>{label}</span>
    </button>
  );
}

function AdminListTable<T extends { id: string; order: number; isPublished: boolean; needsReview?: boolean }>({
  items,
  lang,
  getTitle,
  getSubtitle,
  onEdit,
  onTogglePublish,
  onMoveUp,
  onMoveDown,
  onDelete,
}: {
  items: T[];
  lang: 'en' | 'ar';
  getTitle: (item: T) => string;
  getSubtitle: (item: T) => string;
  onEdit: (item: T) => void;
  onTogglePublish: (item: T) => void;
  onMoveUp: (index: number) => void;
  onMoveDown: (index: number) => void;
  onDelete: (item: T) => void;
}) {
  if (items.length === 0) {
    return (
      <div className="bg-[#0B1020] border border-white/10 rounded-xl p-8 text-center text-sm text-slate-300">
        {lang === 'ar' ? 'لا توجد عناصر محفوظة بعد.' : 'No entries in Firestore yet.'}
      </div>
    );
  }

  return (
    <div className="bg-[#0B1020] border border-white/10 rounded-2xl divide-y divide-white/10 overflow-hidden">
      {items.map((item, idx) => (
        <div
          key={item.id}
          className="px-5 py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:bg-white/[0.02]"
        >
          <div className="min-w-0 space-y-0.5">
            <div className="flex items-center gap-2 text-xs text-slate-400">
              <span className="font-mono-tabular">#{item.order}</span>
              <span aria-hidden="true">·</span>
              <span className={item.isPublished ? 'text-emerald-400' : 'text-amber-300'}>
                {item.isPublished
                  ? lang === 'ar'
                    ? 'منشور'
                    : 'Published'
                  : lang === 'ar'
                    ? 'مسودة'
                    : 'Draft'}
              </span>
              {item.needsReview && (
                <>
                  <span aria-hidden="true">·</span>
                  <span className="text-amber-300">
                    {lang === 'ar' ? 'مراجعة' : 'Needs Review'}
                  </span>
                </>
              )}
            </div>
            <div className="font-display text-sm font-semibold text-white truncate">
              {getTitle(item)}
            </div>
            <div className="text-xs text-slate-400 truncate">{getSubtitle(item)}</div>
          </div>

          <div className="flex flex-wrap items-center gap-1.5 shrink-0">
            <button
              type="button"
              disabled={idx === 0}
              onClick={() => onMoveUp(idx)}
              aria-label="Move up"
              className="p-2 rounded-lg border border-white/10 text-slate-300 hover:text-white disabled:opacity-30"
            >
              <ArrowUp className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              disabled={idx === items.length - 1}
              onClick={() => onMoveDown(idx)}
              aria-label="Move down"
              className="p-2 rounded-lg border border-white/10 text-slate-300 hover:text-white disabled:opacity-30"
            >
              <ArrowDown className="w-3.5 h-3.5" />
            </button>
            <button
              type="button"
              onClick={() => onTogglePublish(item)}
              aria-label={item.isPublished ? 'Unpublish' : 'Publish'}
              className="p-2 rounded-lg border border-white/10 text-slate-300 hover:text-white"
            >
              {item.isPublished ? <Eye className="w-3.5 h-3.5" /> : <EyeOff className="w-3.5 h-3.5" />}
            </button>
            <button
              type="button"
              onClick={() => onEdit(item)}
              className="px-3 py-1.5 text-xs font-medium rounded-lg border border-white/15 text-slate-200 hover:border-[#299BFF]"
            >
              {lang === 'ar' ? 'تعديل' : 'Edit'}
            </button>
            <button
              type="button"
              onClick={() => onDelete(item)}
              aria-label="Delete"
              className="p-2 rounded-lg border border-red-500/20 text-red-300 hover:bg-red-500/10"
            >
              <Trash2 className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      ))}
    </div>
  );
}
