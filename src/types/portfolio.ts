export type Language = 'en' | 'ar';

export type ProjectCategory =
  | 'web_platform'
  | 'ai_solution'
  | 'creative_media'
  | 'community_initiative'
  | 'other';

export type ProjectStatus = 'completed' | 'in_progress' | 'concept';

export type SkillCategory =
  | 'programming_languages'
  | 'web_development'
  | 'artificial_intelligence'
  | 'database_technologies'
  | 'problem_solving'
  | 'soft_skills';

export type ExperienceType =
  | 'teaching'
  | 'training'
  | 'volunteering'
  | 'competition'
  | 'collaboration';

export type GalleryCategory =
  | 'profile'
  | 'projects'
  | 'certificates'
  | 'events'
  | 'general';

export type MessageStatus = 'new' | 'read' | 'archived';
export type RequestStatus = 'new' | 'reviewing' | 'replied' | 'archived';

export interface ProfileData {
  id: string;
  fullNameEn: string;
  fullNameAr: string;
  titleEn: string;
  titleAr: string;
  introEn: string;
  introAr: string;
  bioEn: string;
  bioAr: string;
  locationEn: string;
  locationAr: string;
  avatarUrl?: string;
  avatarPublicId?: string;
  cvUrl?: string;
  publicEmail?: string;
  whatsappLink?: string;
  availabilityEn?: string;
  availabilityAr?: string;
  needsReview?: boolean;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ProjectItem {
  id: string;
  titleEn: string;
  titleAr: string;
  summaryEn: string;
  summaryAr: string;
  descriptionEn: string;
  descriptionAr: string;
  category: ProjectCategory;
  status: ProjectStatus;
  coverImage?: string;
  coverPublicId?: string;
  galleryImages: string[];
  technologies: string[];
  liveUrl?: string;
  githubUrl?: string;
  featured?: boolean;
  needsReview?: boolean;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface SkillItem {
  id: string;
  nameEn: string;
  nameAr: string;
  category: SkillCategory;
  noteEn?: string;
  noteAr?: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ExperienceItem {
  id: string;
  roleEn: string;
  roleAr: string;
  organizationEn: string;
  organizationAr: string;
  periodEn?: string;
  periodAr?: string;
  descriptionEn: string;
  descriptionAr: string;
  entryType: ExperienceType;
  needsReview?: boolean;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface EducationItem {
  id: string;
  institutionEn: string;
  institutionAr: string;
  degreeEn: string;
  degreeAr: string;
  periodEn?: string;
  periodAr?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  needsReview?: boolean;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface CertificateItem {
  id: string;
  titleEn: string;
  titleAr: string;
  issuerEn: string;
  issuerAr: string;
  issueDateLabel?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  imageUrl?: string;
  imagePublicId?: string;
  pdfUrl?: string;
  needsReview?: boolean;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AchievementItem {
  id: string;
  titleEn: string;
  titleAr: string;
  organizerEn: string;
  organizerAr: string;
  dateLabel?: string;
  descriptionEn?: string;
  descriptionAr?: string;
  needsReview?: boolean;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ServiceItem {
  id: string;
  titleEn: string;
  titleAr: string;
  descriptionEn: string;
  descriptionAr: string;
  deliverablesEn?: string[];
  deliverablesAr?: string[];
  slug: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface InsightItem {
  id: string;
  titleEn: string;
  titleAr: string;
  categoryEn: string;
  categoryAr: string;
  summaryEn: string;
  summaryAr: string;
  contentEn: string;
  contentAr: string;
  readTimeEn?: string;
  readTimeAr?: string;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface GalleryMediaItem {
  id: string;
  titleEn: string;
  titleAr: string;
  category: GalleryCategory;
  imageUrl: string;
  publicId: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  order: number;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface ContactMessageItem {
  id: string;
  fullName: string;
  email: string;
  subject: string;
  message: string;
  status: MessageStatus;
  createdAt?: unknown;
}

export interface FreelanceRequestItem {
  id: string;
  fullName: string;
  email: string;
  whatsapp?: string;
  requestType: string;
  projectDescription: string;
  budget?: string;
  referenceUrl?: string;
  status: RequestStatus;
  createdAt?: unknown;
}

export interface SiteSettingsData {
  id: string;
  siteNameEn: string;
  siteNameAr: string;
  seoTitleEn: string;
  seoTitleAr: string;
  seoDescriptionEn: string;
  seoDescriptionAr: string;
  ogImageUrl?: string;
  socialGithub?: string;
  socialLinkedin?: string;
  socialX?: string;
  socialYoutube?: string;
  socialFacebook?: string;
  socialInstagram?: string;
  footerNoteEn?: string;
  footerNoteAr?: string;
  showInsightsSection?: boolean;
  showCertificatesSection?: boolean;
  isPublished: boolean;
  createdAt?: unknown;
  updatedAt?: unknown;
}

export interface AdminConfigData {
  cloudinaryCloudName: string;
  cloudinaryUploadPreset: string;
  updatedAt?: unknown;
}

export const FIELD_LIMITS = {
  id: 128,
  title: 160,
  shortText: 180,
  summary: 400,
  description: 4000,
  longContent: 6000,
  url: 1000,
  publicId: 300,
  email: 200,
  whatsapp: 40,
  maxTechnologies: 15,
  maxGalleryImages: 10,
  maxDeliverables: 8,
} as const;
