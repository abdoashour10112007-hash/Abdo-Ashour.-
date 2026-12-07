import { useState } from 'react';
import { CertificateModal } from '../components/CertificateModal';
import { InsightModal } from '../components/InsightModal';
import { LanguageToolbar } from '../components/LanguageToolbar';
import {
  AboutAndSkillsSection,
  CertificatesAndAchievementsSection,
  ContactFormPanel,
  FreelanceRequestFormPanel,
  HeroSection,
  InsightsSection,
  ProjectsShowcaseSection,
  SectionHeader,
  ServicesSection,
  TimelineAndEducationSection,
} from '../components/PortfolioSections';
import { ProjectModal } from '../components/ProjectModal';
import { useApp } from '../context/AppContext';
import { getCopy } from '../data/i18n';
import { CertificateItem, InsightItem, ProjectItem } from '../types/portfolio';

export function HomePage() {
  const { lang } = useApp();
  const copy = getCopy(lang);
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);
  const [selectedInsight, setSelectedInsight] = useState<InsightItem | null>(null);

  return (
    <main>
      <LanguageToolbar />
      <HeroSection />
      <ProjectsShowcaseSection limitCount={3} onSelectProject={setSelectedProject} />
      <AboutAndSkillsSection />
      <TimelineAndEducationSection />
      <CertificatesAndAchievementsSection onSelectCertificate={setSelectedCertificate} />
      <ServicesSection limitCount={3} />
      <InsightsSection onSelectInsight={setSelectedInsight} />

      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-16 border-t border-white/10 space-y-14">
        <ContactFormPanel />
        <div className="pt-8 border-t border-white/10">
          <SectionHeader
            kicker={copy.sections.freelanceKicker}
            title={copy.sections.freelanceTitle}
          />
          <FreelanceRequestFormPanel />
        </div>
      </section>

      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
      <CertificateModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
      <InsightModal insight={selectedInsight} onClose={() => setSelectedInsight(null)} />
    </main>
  );
}

export function AboutPage() {
  const [selectedCertificate, setSelectedCertificate] = useState<CertificateItem | null>(null);

  return (
    <main>
      <LanguageToolbar showBackHome />
      <AboutAndSkillsSection />
      <TimelineAndEducationSection />
      <CertificatesAndAchievementsSection onSelectCertificate={setSelectedCertificate} />
      <CertificateModal
        certificate={selectedCertificate}
        onClose={() => setSelectedCertificate(null)}
      />
    </main>
  );
}

export function ProjectsPage() {
  const [selectedProject, setSelectedProject] = useState<ProjectItem | null>(null);

  return (
    <main>
      <LanguageToolbar showBackHome />
      <ProjectsShowcaseSection showFilters onSelectProject={setSelectedProject} />
      <ProjectModal project={selectedProject} onClose={() => setSelectedProject(null)} />
    </main>
  );
}

export function ServicesPage() {
  return (
    <main>
      <LanguageToolbar showBackHome />
      <ServicesSection />
    </main>
  );
}

export function InsightsPage() {
  const [selectedInsight, setSelectedInsight] = useState<InsightItem | null>(null);

  return (
    <main>
      <LanguageToolbar showBackHome />
      <InsightsSection onSelectInsight={setSelectedInsight} />
      <InsightModal insight={selectedInsight} onClose={() => setSelectedInsight(null)} />
    </main>
  );
}

export function ContactPage() {
  return (
    <main>
      <LanguageToolbar showBackHome />
      <section className="max-w-6xl mx-auto px-4 sm:px-6 py-12">
        <ContactFormPanel />
      </section>
    </main>
  );
}

export function RequestPage() {
  const { queryParams } = useApp();
  const serviceSlug = queryParams.get('service') || undefined;

  return (
    <main>
      <LanguageToolbar showBackHome />
      <section className="max-w-4xl mx-auto px-4 sm:px-6 py-12">
        <FreelanceRequestFormPanel preselectedSlug={serviceSlug} />
      </section>
    </main>
  );
}
