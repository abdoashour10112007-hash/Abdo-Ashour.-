import React, { useMemo, useState } from 'react';
import {
  ArrowRight,
  ArrowLeft,
  Award,
  BookOpen,
  Briefcase,
  Download,
  ExternalLink,
  FolderGit2,
  GraduationCap,
  Mail,
  Send,
} from 'lucide-react';
import { useApp } from '../context/AppContext';
import { resolvePortfolioImage } from '../data/defaultPortfolio';
import { getCopy } from '../data/i18n';
import { submitContactMessage, submitFreelanceRequest } from '../lib/firestoreService';
import { isValidEmail, isValidHttpUrl } from '../lib/validation';
import {
  CertificateItem,
  InsightItem,
  ProjectCategory,
  ProjectItem,
  ProjectStatus,
  SkillCategory,
} from '../types/portfolio';
import { SafeImage } from './SafeImage';
import { WhatsAppIcon } from './WhatsAppIcon';

export function SectionHeader({
  kicker,
  title,
  action,
}: {
  kicker: string;
  title: string;
  action?: React.ReactNode;
}) {
  return (
    <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
      <div className="space-y-2 max-w-2xl">
        <p className="text-xs font-semibold tracking-wide text-[#299BFF]">{kicker}</p>
        <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
          {title}
        </h2>
      </div>
      {action && <div className="shrink-0">{action}</div>}
    </div>
  );
}

export function HeroSection() {
  const { lang, navigate, profile, siteSettings, showToast } = useApp();
  const copy = getCopy(lang);
  const Arrow = lang === 'ar' ? ArrowLeft : ArrowRight;

  const fullName = lang === 'ar' ? profile.fullNameAr : profile.fullNameEn;
  const title = lang === 'ar' ? profile.titleAr : profile.titleEn;
  const intro = lang === 'ar' ? profile.introAr : profile.introEn;
  const location = lang === 'ar' ? profile.locationAr : profile.locationEn;
  const availability = lang === 'ar' ? profile.availabilityAr : profile.availabilityEn;

  const socialLinks = [
    { label: 'GitHub', url: siteSettings.socialGithub },
    { label: 'LinkedIn', url: siteSettings.socialLinkedin },
    { label: 'X', url: siteSettings.socialX },
    { label: 'YouTube', url: siteSettings.socialYoutube },
    { label: 'Facebook', url: siteSettings.socialFacebook },
    { label: 'Instagram', url: siteSettings.socialInstagram },
  ].filter((item) => Boolean(item.url));

  const resolvedCvUrl = resolvePortfolioImage(profile.cvUrl);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 pt-8 pb-16">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
        <div className="lg:col-span-7 flex flex-col justify-center space-y-6">
          <div className="text-xs sm:text-sm text-slate-300 flex flex-wrap items-center gap-2">
            <span className="text-[#299BFF] font-medium">{location}</span>
            {availability && (
              <>
                <span aria-hidden="true">·</span>
                <span>{availability}</span>
              </>
            )}
          </div>

          <div className="space-y-3">
            <h1 className="font-display text-4xl sm:text-5xl lg:text-[3.4rem] font-bold tracking-tight text-white leading-[1.12] text-balance">
              {fullName}
            </h1>
            <p className="font-display text-lg sm:text-xl font-medium text-[#299BFF]">
              {title}
            </p>
          </div>

          <p className="text-base sm:text-lg text-slate-300 leading-relaxed max-w-2xl">
            {intro}
          </p>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-[#080D1B] bg-[#299BFF] rounded-lg hover:bg-[#52AEFF] transition-colors whitespace-nowrap min-h-[44px]"
            >
              <span>{copy.hero.exploreProjects}</span>
              <Arrow className="w-4 h-4" />
            </button>

            {profile.whatsappLink && (
              <a
                href={profile.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#101B35] border border-emerald-500/40 rounded-lg hover:border-emerald-400 hover:bg-emerald-500/10 transition-colors whitespace-nowrap min-h-[44px]"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-400" />
                <span>{copy.hero.whatsappMe}</span>
              </a>
            )}

            <button
              type="button"
              onClick={() => navigate('/contact')}
              className="inline-flex items-center gap-2 px-5 py-3 text-sm font-semibold text-white bg-[#101B35] border border-white/15 rounded-lg hover:border-[#299BFF]/60 transition-colors whitespace-nowrap min-h-[44px]"
            >
              <Mail className="w-4 h-4 text-[#299BFF]" />
              <span>{copy.hero.contactMe}</span>
            </button>

            {resolvedCvUrl ? (
              <a
                href={resolvedCvUrl}
                target="_blank"
                rel="noopener noreferrer"
                download="Abdelrahman_Ashour_CV.pdf"
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-200 border border-white/15 rounded-lg hover:bg-white/5 transition-colors whitespace-nowrap min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                <span>{copy.hero.downloadCv}</span>
              </a>
            ) : (
              <button
                type="button"
                onClick={() => showToast(copy.hero.cvPending, 'info')}
                className="inline-flex items-center gap-2 px-4 py-3 text-sm font-medium text-slate-200 border border-white/15 rounded-lg hover:bg-white/5 transition-colors whitespace-nowrap min-h-[44px]"
              >
                <Download className="w-4 h-4" />
                <span>{copy.hero.downloadCv}</span>
              </button>
            )}
          </div>

          {socialLinks.length > 0 && (
            <div className="pt-3 flex flex-wrap items-center gap-4 text-sm text-slate-300">
              {socialLinks.map((s) => (
                <a
                  key={s.label}
                  href={s.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 hover:text-[#299BFF] transition-colors"
                >
                  <span>{s.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 opacity-70" />
                </a>
              ))}
            </div>
          )}
        </div>

        <div className="lg:col-span-5">
          <div className="relative aspect-[5/4] lg:aspect-auto lg:h-full min-h-[320px] max-h-[460px] lg:max-h-none rounded-2xl overflow-hidden bg-[#0B1020] border border-white/10">
            <SafeImage
              src={profile.avatarUrl}
              alt={fullName}
              fallbackTitle={fullName}
              widthHint={1000}
              eager
              className="w-full h-full object-cover object-top"
            />
            <div
              className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#080D1B]/75 via-transparent to-transparent"
              aria-hidden="true"
            />
          </div>
        </div>
      </div>

      {/* 4-column Highlights strip below the split */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 border-t border-white/10 pt-8">
        {copy.hero.highlights.map((item) => (
          <div
            key={item.label}
            className="bg-[#0B1020] border border-white/10 rounded-xl p-4 space-y-1"
          >
            <div className="text-xs text-slate-400">{item.label}</div>
            <div className="text-sm font-semibold text-white">{item.value}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AboutAndSkillsSection() {
  const { lang, profile, skills } = useApp();
  const copy = getCopy(lang);

  const bio = lang === 'ar' ? profile.bioAr : profile.bioEn;

  const categoryOrder: SkillCategory[] = [
    'programming_languages',
    'web_development',
    'artificial_intelligence',
    'database_technologies',
    'problem_solving',
    'soft_skills',
  ];

  const groupedSkills = useMemo(() => {
    return categoryOrder
      .map((cat) => ({
        category: cat,
        label: copy.skillCategories[cat],
        items: skills.filter((s) => s.category === cat),
      }))
      .filter((group) => group.items.length > 0);
  }, [skills, copy]);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        <div className="lg:col-span-5 space-y-4">
          <p className="text-xs font-semibold tracking-wide text-[#299BFF]">
            {copy.sections.aboutKicker}
          </p>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight text-balance">
            {copy.sections.aboutTitle}
          </h2>
          <div className="text-sm sm:text-base text-slate-300 leading-relaxed whitespace-pre-line pt-2">
            {bio}
          </div>
        </div>

        <div className="lg:col-span-7 space-y-6">
          <div>
            <p className="text-xs font-semibold tracking-wide text-[#299BFF]">
              {copy.sections.skillsKicker}
            </p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-white mt-1">
              {copy.sections.skillsTitle}
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {groupedSkills.map((group) => (
              <div
                key={group.category}
                className="bg-[#0B1020] border border-white/10 rounded-xl p-5 space-y-3"
              >
                <h4 className="font-display text-sm font-semibold text-white border-b border-white/10 pb-2">
                  {group.label}
                </h4>
                <ul className="space-y-2.5">
                  {group.items.map((skill) => {
                    const name = lang === 'ar' ? skill.nameAr : skill.nameEn;
                    const note = lang === 'ar' ? skill.noteAr : skill.noteEn;
                    return (
                      <li key={skill.id} className="space-y-0.5">
                        <div className="text-sm font-medium text-slate-100">{name}</div>
                        {note && <div className="text-xs text-slate-400 leading-snug">{note}</div>}
                      </li>
                    );
                  })}
                </ul>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}

export function ProjectsShowcaseSection({
  limitCount,
  showFilters = false,
  onSelectProject,
}: {
  limitCount?: number;
  showFilters?: boolean;
  onSelectProject: (project: ProjectItem) => void;
}) {
  const { lang, navigate, projects } = useApp();
  const copy = getCopy(lang);
  const [categoryFilter, setCategoryFilter] = useState<ProjectCategory | 'all'>('all');
  const [statusFilter, setStatusFilter] = useState<ProjectStatus | 'all'>('all');

  const filtered = useMemo(() => {
    const list = projects.filter((p) => {
      if (categoryFilter !== 'all' && p.category !== categoryFilter) return false;
      if (statusFilter !== 'all' && p.status !== statusFilter) return false;
      return true;
    });
    return limitCount ? list.slice(0, limitCount) : list;
  }, [projects, categoryFilter, statusFilter, limitCount]);

  const categories: (ProjectCategory | 'all')[] = [
    'all',
    'web_platform',
    'ai_solution',
    'creative_media',
    'community_initiative',
  ];

  const statuses: (ProjectStatus | 'all')[] = ['all', 'completed', 'in_progress', 'concept'];

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10">
      <SectionHeader
        kicker={copy.sections.projectsKicker}
        title={copy.sections.projectsTitle}
        action={
          limitCount ? (
            <button
              type="button"
              onClick={() => navigate('/projects')}
              className="text-sm font-semibold text-[#299BFF] hover:text-white transition-colors whitespace-nowrap"
            >
              {copy.actions.viewAllProjects}
            </button>
          ) : undefined
        }
      />

      {showFilters && (
        <div className="mb-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1020] border border-white/10 rounded-lg">
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setCategoryFilter(cat)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  categoryFilter === cat
                    ? 'bg-[#101B35] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {copy.projectCategories[cat]}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1 p-1 bg-[#0B1020] border border-white/10 rounded-lg">
            {statuses.map((st) => (
              <button
                key={st}
                type="button"
                onClick={() => setStatusFilter(st)}
                className={`px-3 py-1.5 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                  statusFilter === st
                    ? 'bg-[#101B35] text-white'
                    : 'text-slate-400 hover:text-white'
                }`}
              >
                {copy.projectStatuses[st]}
              </button>
            ))}
          </div>
        </div>
      )}

      {filtered.length === 0 ? (
        <div className="bg-[#0B1020] border border-white/10 rounded-xl p-10 text-center text-sm text-slate-300">
          {copy.emptyStates.projects}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filtered.map((project) => {
            const title = lang === 'ar' ? project.titleAr : project.titleEn;
            const summary = lang === 'ar' ? project.summaryAr : project.summaryEn;
            const statusText = copy.projectStatuses[project.status];
            const categoryText = copy.projectCategories[project.category];

            return (
              <article
                key={project.id}
                className="group bg-[#0B1020] border border-white/10 rounded-2xl overflow-hidden flex flex-col hover:border-[#299BFF]/50 transition-colors"
              >
                <button
                  type="button"
                  onClick={() => onSelectProject(project)}
                  className="aspect-[4/3] w-full bg-[#101B35] overflow-hidden text-start"
                >
                  <SafeImage
                    src={project.coverImage}
                    alt={title}
                    fallbackTitle={title}
                    widthHint={800}
                    className="w-full h-full object-cover group-hover:scale-[1.02] transition-transform duration-200"
                  />
                </button>

                <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                  <div className="space-y-2.5">
                    <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                      <span>{categoryText}</span>
                      <span aria-hidden="true">·</span>
                      <span className="text-[#299BFF] font-medium">{statusText}</span>
                    </div>

                    <h3 className="font-display text-lg font-bold text-white leading-snug">
                      {title}
                    </h3>

                    <p className="text-sm text-slate-300 leading-relaxed line-clamp-3">
                      {summary}
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 space-y-3">
                    {project.technologies.length > 0 && (
                      <p className="text-xs text-slate-400 font-mono-tabular truncate">
                        {project.technologies.join(' · ')}
                      </p>
                    )}

                    <div className="flex items-center justify-between gap-3">
                      <button
                        type="button"
                        onClick={() => onSelectProject(project)}
                        className="text-xs sm:text-sm font-semibold text-white hover:text-[#299BFF] transition-colors inline-flex items-center gap-1.5"
                      >
                        <FolderGit2 className="w-4 h-4 text-[#299BFF]" />
                        <span>{copy.actions.viewDetails}</span>
                      </button>

                      <div className="flex items-center gap-3 text-xs text-slate-300">
                        {project.liveUrl && (
                          <a
                            href={project.liveUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors"
                          >
                            {copy.actions.liveDemo}
                          </a>
                        )}
                        {project.githubUrl && (
                          <a
                            href={project.githubUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="hover:text-white transition-colors"
                          >
                            {copy.actions.sourceCode}
                          </a>
                        )}
                      </div>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function TimelineAndEducationSection() {
  const { lang, experience, education } = useApp();
  const copy = getCopy(lang);

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
        {/* Experience & Activities Timeline */}
        <div className="lg:col-span-7 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#299BFF]">
              {copy.sections.experienceKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {copy.sections.experienceTitle}
            </h2>
          </div>

          <div className="space-y-4">
            {experience.map((item) => {
              const role = lang === 'ar' ? item.roleAr : item.roleEn;
              const org = lang === 'ar' ? item.organizationAr : item.organizationEn;
              const period = lang === 'ar' ? item.periodAr : item.periodEn;
              const desc = lang === 'ar' ? item.descriptionAr : item.descriptionEn;
              const typeLabel = copy.experienceTypes[item.entryType];

              return (
                <div
                  key={item.id}
                  className="bg-[#0B1020] border border-white/10 rounded-xl p-5 space-y-2"
                >
                  <div className="text-xs text-slate-400 flex flex-wrap items-center gap-2">
                    <span className="text-[#299BFF] font-medium">{typeLabel}</span>
                    {period && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{period}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                    {role}
                  </h3>
                  <div className="text-sm font-medium text-slate-300">{org}</div>
                  <p className="text-sm text-slate-300 leading-relaxed pt-1">{desc}</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Education & Training */}
        <div className="lg:col-span-5 space-y-8">
          <div className="space-y-2">
            <p className="text-xs font-semibold tracking-wide text-[#299BFF]">
              {copy.sections.educationKicker}
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-white tracking-tight">
              {copy.sections.educationTitle}
            </h2>
          </div>

          <div className="space-y-4">
            {education.map((edu) => {
              const inst = lang === 'ar' ? edu.institutionAr : edu.institutionEn;
              const deg = lang === 'ar' ? edu.degreeAr : edu.degreeEn;
              const period = lang === 'ar' ? edu.periodAr : edu.periodEn;
              const desc = lang === 'ar' ? edu.descriptionAr : edu.descriptionEn;

              return (
                <div
                  key={edu.id}
                  className="bg-[#0B1020] border border-white/10 rounded-xl p-5 space-y-2"
                >
                  <div className="flex items-center gap-2 text-xs text-[#299BFF] font-medium">
                    <GraduationCap className="w-4 h-4 shrink-0" aria-hidden="true" />
                    <span>{period || (lang === 'ar' ? 'التعليم والتدريب' : 'Academic & Training')}</span>
                  </div>
                  <h3 className="font-display text-base sm:text-lg font-semibold text-white">
                    {inst}
                  </h3>
                  <div className="text-sm font-medium text-slate-200">{deg}</div>
                  {desc && <p className="text-sm text-slate-300 leading-relaxed pt-1">{desc}</p>}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}

export function CertificatesAndAchievementsSection({
  onSelectCertificate,
}: {
  onSelectCertificate: (cert: CertificateItem) => void;
}) {
  const { lang, certificates, achievements, siteSettings } = useApp();
  const copy = getCopy(lang);

  const showCertificates = siteSettings.showCertificatesSection !== false;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10 space-y-16">
      {showCertificates && (
        <div>
          <SectionHeader
            kicker={copy.sections.certificatesKicker}
            title={copy.sections.certificatesTitle}
          />
          {certificates.length === 0 ? (
            <div className="bg-[#0B1020] border border-white/10 rounded-xl p-8 text-sm text-slate-300">
              {copy.emptyStates.certificates}
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {certificates.map((cert) => {
                const title = lang === 'ar' ? cert.titleAr : cert.titleEn;
                const issuer = lang === 'ar' ? cert.issuerAr : cert.issuerEn;
                const desc = lang === 'ar' ? cert.descriptionAr : cert.descriptionEn;
                return (
                  <article
                    key={cert.id}
                    className="bg-[#0B1020] border border-white/10 rounded-2xl overflow-hidden grid grid-cols-1 sm:grid-cols-12 hover:border-[#299BFF]/50 transition-colors"
                  >
                    <button
                      type="button"
                      onClick={() => onSelectCertificate(cert)}
                      className="sm:col-span-5 aspect-[4/3] sm:aspect-auto bg-[#101B35] overflow-hidden"
                    >
                      <SafeImage
                        src={cert.imageUrl}
                        alt={title}
                        fallbackTitle={title}
                        widthHint={600}
                      />
                    </button>
                    <div className="sm:col-span-7 p-5 flex flex-col justify-between space-y-3">
                      <div className="space-y-1.5">
                        <div className="text-xs text-slate-400">
                          {issuer}
                          {cert.issueDateLabel ? ` · ${cert.issueDateLabel}` : ''}
                        </div>
                        <h3 className="font-display text-base font-bold text-white">{title}</h3>
                        {desc && (
                          <p className="text-xs sm:text-sm text-slate-300 leading-relaxed line-clamp-3">
                            {desc}
                          </p>
                        )}
                      </div>
                      <div className="flex flex-wrap items-center gap-3 pt-2">
                        <button
                          type="button"
                          onClick={() => onSelectCertificate(cert)}
                          className="text-xs font-semibold text-[#299BFF] hover:text-white transition-colors"
                        >
                          {copy.actions.viewCertificate}
                        </button>
                        {cert.pdfUrl && (
                          <a
                            href={cert.pdfUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-xs font-medium text-slate-300 hover:text-white transition-colors"
                          >
                            {copy.actions.openPdf}
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      )}

      <div>
        <SectionHeader
          kicker={copy.sections.achievementsKicker}
          title={copy.sections.achievementsTitle}
        />
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {achievements.map((ach) => {
            const title = lang === 'ar' ? ach.titleAr : ach.titleEn;
            const org = lang === 'ar' ? ach.organizerAr : ach.organizerEn;
            const desc = lang === 'ar' ? ach.descriptionAr : ach.descriptionEn;
            return (
              <div
                key={ach.id}
                className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-2.5"
              >
                <div className="flex items-center gap-2 text-xs text-[#299BFF] font-medium">
                  <Award className="w-4 h-4 shrink-0" aria-hidden="true" />
                  <span>
                    {org}
                    {ach.dateLabel ? ` · ${ach.dateLabel}` : ''}
                  </span>
                </div>
                <h3 className="font-display text-lg font-bold text-white">{title}</h3>
                {desc && <p className="text-sm text-slate-300 leading-relaxed">{desc}</p>}
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
}

export function ServicesSection({ limitCount }: { limitCount?: number }) {
  const { lang, navigate, services } = useApp();
  const copy = getCopy(lang);
  const visible = limitCount ? services.slice(0, limitCount) : services;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10">
      <SectionHeader
        kicker={copy.sections.servicesKicker}
        title={copy.sections.servicesTitle}
        action={
          limitCount ? (
            <button
              type="button"
              onClick={() => navigate('/services')}
              className="text-sm font-semibold text-[#299BFF] hover:text-white transition-colors whitespace-nowrap"
            >
              {copy.actions.viewAllServices}
            </button>
          ) : undefined
        }
      />

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {visible.map((service, idx) => {
          const title = lang === 'ar' ? service.titleAr : service.titleEn;
          const desc = lang === 'ar' ? service.descriptionAr : service.descriptionEn;
          const deliverables =
            lang === 'ar' ? service.deliverablesAr || [] : service.deliverablesEn || [];
          const indexNum = String(idx + 1).padStart(2, '0');

          return (
            <div
              key={service.id}
              className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-6 hover:border-[#299BFF]/50 transition-colors"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-slate-400">
                  <span className="font-mono-tabular text-[#299BFF] font-semibold">
                    {indexNum}.
                  </span>
                  <Briefcase className="w-4 h-4 text-slate-400" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-white">{title}</h3>
                <p className="text-sm text-slate-300 leading-relaxed">{desc}</p>
                {deliverables.length > 0 && (
                  <ul className="pt-2 space-y-1.5 text-xs text-slate-300 border-t border-white/10">
                    {deliverables.map((d, i) => (
                      <li key={i}>· {d}</li>
                    ))}
                  </ul>
                )}
              </div>

              <button
                type="button"
                onClick={() => navigate(`/request?service=${encodeURIComponent(service.slug)}`)}
                className="w-full py-2.5 px-4 text-xs sm:text-sm font-semibold text-[#080D1B] bg-[#299BFF] rounded-lg hover:bg-[#52AEFF] transition-colors whitespace-nowrap"
              >
                {copy.actions.requestThisService}
              </button>
            </div>
          );
        })}
      </div>
    </section>
  );
}

export function InsightsSection({
  onSelectInsight,
}: {
  onSelectInsight: (item: InsightItem) => void;
}) {
  const { lang, insights, siteSettings } = useApp();
  const copy = getCopy(lang);

  if (siteSettings.showInsightsSection === false) return null;

  return (
    <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10">
      <SectionHeader
        kicker={copy.sections.insightsKicker}
        title={copy.sections.insightsTitle}
      />

      {insights.length === 0 ? (
        <div className="bg-[#0B1020] border border-white/10 rounded-xl p-8 text-sm text-slate-300">
          {copy.emptyStates.insights}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {insights.map((item) => {
            const title = lang === 'ar' ? item.titleAr : item.titleEn;
            const category = lang === 'ar' ? item.categoryAr : item.categoryEn;
            const summary = lang === 'ar' ? item.summaryAr : item.summaryEn;
            const readTime = lang === 'ar' ? item.readTimeAr : item.readTimeEn;

            return (
              <article
                key={item.id}
                className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 flex flex-col justify-between space-y-4 hover:border-[#299BFF]/50 transition-colors"
              >
                <div className="space-y-2.5">
                  <div className="text-xs text-slate-400 flex items-center gap-2">
                    <span className="text-[#299BFF] font-medium">{category}</span>
                    {readTime && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span>{readTime}</span>
                      </>
                    )}
                  </div>
                  <h3 className="font-display text-lg font-bold text-white leading-snug">
                    {title}
                  </h3>
                  <p className="text-sm text-slate-300 leading-relaxed">{summary}</p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={() => onSelectInsight(item)}
                    className="inline-flex items-center gap-2 text-xs sm:text-sm font-semibold text-white hover:text-[#299BFF] transition-colors"
                  >
                    <BookOpen className="w-4 h-4 text-[#299BFF]" />
                    <span>{copy.actions.readArticle}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </section>
  );
}

export function ContactFormPanel() {
  const { lang, profile, siteSettings, showToast } = useApp();
  const copy = getCopy(lang);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [subject, setSubject] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);

  const socialLinks = [
    { label: 'GitHub', url: siteSettings.socialGithub },
    { label: 'LinkedIn', url: siteSettings.socialLinkedin },
    { label: 'X', url: siteSettings.socialX },
    { label: 'YouTube', url: siteSettings.socialYoutube },
    { label: 'Facebook', url: siteSettings.socialFacebook },
    { label: 'Instagram', url: siteSettings.socialInstagram },
  ].filter((item) => Boolean(item.url));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (
      fullName.trim().length < 2 ||
      !isValidEmail(email) ||
      subject.trim().length < 2 ||
      message.trim().length < 10
    ) {
      setErrorMsg(copy.forms.validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitContactMessage({ fullName, email, subject, message });
      setSent(true);
      setFullName('');
      setEmail('');
      setSubject('');
      setMessage('');
      showToast(copy.forms.contactSuccess, 'success');
    } catch {
      setErrorMsg(copy.forms.submitError);
      showToast(copy.forms.submitError, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
      <div className="lg:col-span-5 bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-5">
        <div className="space-y-2">
          <p className="text-xs font-semibold text-[#299BFF]">{copy.sections.contactKicker}</p>
          <h3 className="font-display text-xl font-bold text-white">
            {copy.sections.contactTitle}
          </h3>
          <p className="text-sm text-slate-300 leading-relaxed">{copy.forms.contactIntro}</p>
        </div>

        <div className="pt-2 border-t border-white/10 space-y-3 text-sm">
          <div>
            <span className="text-xs text-slate-400 block">
              {lang === 'ar' ? 'الموقع' : 'Location'}
            </span>
            <span className="text-white font-medium">
              {lang === 'ar' ? profile.locationAr : profile.locationEn}
            </span>
          </div>

          {profile.publicEmail ? (
            <div>
              <span className="text-xs text-slate-400 block">Email</span>
              <a
                href={`mailto:${profile.publicEmail}`}
                className="text-[#299BFF] hover:underline break-all"
              >
                {profile.publicEmail}
              </a>
            </div>
          ) : (
            <p className="text-xs text-slate-400">{copy.forms.noPublicContact}</p>
          )}

          {profile.whatsappLink && (
            <div className="pt-1">
              <a
                href={profile.whatsappLink}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2.5 px-4 py-2.5 text-sm font-semibold text-white bg-[#101B35] border border-emerald-500/40 rounded-lg hover:border-emerald-400 hover:bg-emerald-500/10 transition-colors"
              >
                <WhatsAppIcon className="w-4 h-4 text-emerald-400 shrink-0" />
                <span>{copy.hero.whatsappMe}</span>
                {(() => {
                  const digits = profile.whatsappLink.replace(/^https?:\/\/(wa\.me|api\.whatsapp\.com\/send\?phone=)\/?/i, '').replace(/\D/g, '');
                  const displayNum = digits.startsWith('20') && digits.length === 12 ? `0${digits.slice(2)}` : digits;
                  return displayNum ? (
                    <span className="font-mono-tabular text-xs text-slate-300" dir="ltr">
                      {displayNum}
                    </span>
                  ) : null;
                })()}
              </a>
            </div>
          )}

          {socialLinks.length > 0 && (
            <div className="pt-2">
              <span className="text-xs text-slate-400 block mb-2">
                {lang === 'ar' ? 'الحسابات الرسمية' : 'Social Profiles'}
              </span>
              <div className="flex flex-wrap gap-3">
                {socialLinks.map((s) => (
                  <a
                    key={s.label}
                    href={s.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-xs font-medium text-slate-200 border border-white/15 px-3 py-1.5 rounded-lg hover:border-[#299BFF] transition-colors"
                  >
                    {s.label}
                  </a>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="lg:col-span-7 bg-[#0B1020] border border-white/10 rounded-2xl p-6 space-y-4"
        noValidate
      >
        {sent && (
          <div className="p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
            {copy.forms.contactSuccess}
          </div>
        )}
        {errorMsg && (
          <div className="p-3 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
            {errorMsg}
          </div>
        )}

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">{copy.forms.fullName}</span>
            <input
              type="text"
              required
              minLength={2}
              maxLength={120}
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
            />
          </label>
          <label className="block space-y-1.5">
            <span className="text-xs font-medium text-slate-300">{copy.forms.email}</span>
            <input
              type="email"
              required
              maxLength={200}
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
            />
          </label>
        </div>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.subject}</span>
          <input
            type="text"
            required
            minLength={2}
            maxLength={180}
            value={subject}
            onChange={(e) => setSubject(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.message}</span>
          <textarea
            required
            minLength={10}
            maxLength={4000}
            rows={4}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none resize-y"
          />
        </label>

        <button
          type="submit"
          disabled={submitting}
          className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] disabled:opacity-60 transition-colors"
        >
          <Send className="w-4 h-4" />
          <span>{submitting ? copy.actions.sending : copy.actions.sendMessage}</span>
        </button>
      </form>
    </div>
  );
}

export function FreelanceRequestFormPanel({ preselectedSlug }: { preselectedSlug?: string }) {
  const { lang, services, showToast } = useApp();
  const copy = getCopy(lang);

  const initialServiceTitle = useMemo(() => {
    if (!preselectedSlug) return '';
    const found = services.find((s) => s.slug === preselectedSlug || s.id === preselectedSlug);
    if (!found) return '';
    return lang === 'ar' ? found.titleAr : found.titleEn;
  }, [preselectedSlug, services, lang]);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [whatsapp, setWhatsapp] = useState('');
  const [requestType, setRequestType] = useState(initialServiceTitle || '');
  const [projectDescription, setProjectDescription] = useState('');
  const [budget, setBudget] = useState('');
  const [referenceUrl, setReferenceUrl] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [sent, setSent] = useState(false);

  const serviceOptions = services.map((s) => (lang === 'ar' ? s.titleAr : s.titleEn));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');

    const resolvedType = requestType || serviceOptions[0] || 'Website Development';

    if (
      fullName.trim().length < 2 ||
      !isValidEmail(email) ||
      resolvedType.trim().length < 2 ||
      projectDescription.trim().length < 15 ||
      !isValidHttpUrl(referenceUrl, true)
    ) {
      setErrorMsg(copy.forms.validationError);
      return;
    }

    setSubmitting(true);
    try {
      await submitFreelanceRequest({
        fullName,
        email,
        whatsapp,
        requestType: resolvedType,
        projectDescription,
        budget,
        referenceUrl,
      });
      setSent(true);
      setFullName('');
      setEmail('');
      setWhatsapp('');
      setProjectDescription('');
      setBudget('');
      setReferenceUrl('');
      showToast(copy.forms.requestSuccess, 'success');
    } catch {
      setErrorMsg(copy.forms.submitError);
      showToast(copy.forms.submitError, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="bg-[#0B1020] border border-white/10 rounded-2xl p-6 sm:p-8 space-y-5"
      noValidate
    >
      <div className="space-y-1.5">
        <p className="text-xs font-semibold text-[#299BFF]">{copy.sections.freelanceKicker}</p>
        <h3 className="font-display text-2xl font-bold text-white">
          {copy.sections.freelanceTitle}
        </h3>
        <p className="text-sm text-slate-300 leading-relaxed">{copy.forms.freelanceIntro}</p>
      </div>

      {sent && (
        <div className="p-3.5 rounded-lg bg-emerald-500/10 border border-emerald-500/30 text-sm text-emerald-300">
          {copy.forms.requestSuccess}
        </div>
      )}
      {errorMsg && (
        <div className="p-3.5 rounded-lg bg-red-500/10 border border-red-500/30 text-sm text-red-300">
          {errorMsg}
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.fullName}</span>
          <input
            type="text"
            required
            minLength={2}
            maxLength={120}
            value={fullName}
            onChange={(e) => setFullName(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.email}</span>
          <input
            type="email"
            required
            maxLength={200}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.whatsapp}</span>
          <input
            type="text"
            maxLength={40}
            value={whatsapp}
            onChange={(e) => setWhatsapp(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.requestType}</span>
          <select
            value={requestType || serviceOptions[0] || ''}
            onChange={(e) => setRequestType(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          >
            {serviceOptions.map((opt) => (
              <option key={opt} value={opt}>
                {opt}
              </option>
            ))}
            <option value={lang === 'ar' ? 'تعاون تقني مخصص' : 'Custom Technical Collaboration'}>
              {lang === 'ar' ? 'تعاون تقني مخصص' : 'Custom Technical Collaboration'}
            </option>
          </select>
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.budget}</span>
          <input
            type="text"
            maxLength={120}
            value={budget}
            onChange={(e) => setBudget(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />
        </label>

        <label className="block space-y-1.5">
          <span className="text-xs font-medium text-slate-300">{copy.forms.referenceUrl}</span>
          <input
            type="url"
            maxLength={1000}
            placeholder="https://"
            value={referenceUrl}
            onChange={(e) => setReferenceUrl(e.target.value)}
            className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />
        </label>
      </div>

      <label className="block space-y-1.5">
        <span className="text-xs font-medium text-slate-300">{copy.forms.projectDescription}</span>
        <textarea
          required
          minLength={15}
          maxLength={5000}
          rows={5}
          value={projectDescription}
          onChange={(e) => setProjectDescription(e.target.value)}
          className="w-full px-3.5 py-2.5 text-sm bg-[#080D1B] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none resize-y"
        />
      </label>

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex items-center gap-2 px-6 py-3 text-sm font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] disabled:opacity-60 transition-colors"
      >
        <Send className="w-4 h-4" />
        <span>{submitting ? copy.actions.sending : copy.actions.submitRequest}</span>
      </button>
    </form>
  );
}
