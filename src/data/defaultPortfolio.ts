import devAcademyImg from '../assets/images/project_devacademy_1796594132540.jpg';
import smartLibraryImg from '../assets/images/project_smart_library_1796594133220.jpg';
import marsSpaceAppsImg from '../assets/images/project_mars_space_apps_1796594133515.jpg';
import certificateFolioImg from '../assets/images/certificate_academic_folio_1796594134312.jpg';
import {
  AchievementItem,
  CertificateItem,
  EducationItem,
  ExperienceItem,
  GalleryMediaItem,
  InsightItem,
  ProfileData,
  ProjectItem,
  ServiceItem,
  SiteSettingsData,
  SkillItem,
} from '../types/portfolio';

export const LEGACY_AI_PORTRAIT_KEY = '/src/assets/images/hero_developer_portrait_1796594132271.jpg';

export const BUNDLED_ASSET_KEYS = {
  heroPortrait: '/assets/aistudio/file_000000005d488210b600c34422f384d3_2c4c61e6.png',
  cvPdf: '/assets/aistudio/Abdo_Ashour_CV__1__f46b7a43.pdf',
  devAcademy: '/src/assets/images/project_devacademy_1796594132540.jpg',
  smartLibrary: '/src/assets/images/project_smart_library_1796594133220.jpg',
  marsSpaceApps: '/src/assets/images/project_mars_space_apps_1796594133515.jpg',
  certificateFolio: '/src/assets/images/certificate_academic_folio_1796594134312.jpg',
} as const;

export const BUNDLED_ASSET_MAP: Record<string, string> = {
  [LEGACY_AI_PORTRAIT_KEY]: `.${BUNDLED_ASSET_KEYS.heroPortrait}`,
  [BUNDLED_ASSET_KEYS.devAcademy]: devAcademyImg,
  [BUNDLED_ASSET_KEYS.smartLibrary]: smartLibraryImg,
  [BUNDLED_ASSET_KEYS.marsSpaceApps]: marsSpaceAppsImg,
  [BUNDLED_ASSET_KEYS.certificateFolio]: certificateFolioImg,
};

export function resolvePortfolioImage(url?: string): string {
  if (!url) return '';
  if (BUNDLED_ASSET_MAP[url]) return BUNDLED_ASSET_MAP[url];
  if (url.startsWith('/assets/')) return `.${url}`;
  return url;
}

export function normalizeProfileData(doc: ProfileData | null): ProfileData {
  if (!doc) return DEFAULT_PROFILE;
  const avatarUrl =
    !doc.avatarUrl || doc.avatarUrl === LEGACY_AI_PORTRAIT_KEY
      ? DEFAULT_PROFILE.avatarUrl
      : doc.avatarUrl;
  return {
    ...DEFAULT_PROFILE,
    ...doc,
    avatarUrl,
    cvUrl: doc.cvUrl || DEFAULT_PROFILE.cvUrl,
    whatsappLink: doc.whatsappLink || DEFAULT_PROFILE.whatsappLink,
    publicEmail: doc.publicEmail || DEFAULT_PROFILE.publicEmail,
  };
}

export const DEFAULT_PROFILE: ProfileData = {
  id: 'main',
  fullNameEn: 'Abdelrahman Ashour',
  fullNameAr: 'عبدالرحمن عاشور',
  titleEn: 'Software Developer | AI Student | Creative Builder',
  titleAr: 'مطور برمجيات | طالب ذكاء اصطناعي | صانع مشاريع إبداعية',
  introEn:
    'Artificial Intelligence student at Luxor University focused on practical web platforms, clean database design, problem solving, and AI-assisted digital creation.',
  introAr:
    'طالب ذكاء اصطناعي بجامعة الأقصر مهتم ببناء المنصات التعليمية والتطبيقات العملية، وتصميم قواعد البيانات، وحل المشكلات البرمجية وصناعة المحتوى الرقمي المدعوم بالذكاء الاصطناعي.',
  bioEn:
    'I am Abdelrahman Ashour, an Artificial Intelligence student at the Faculty of Computers and Information, Luxor University. My technical journey combines structured software development (C++, C#, HTML, CSS, and SQL) with competitive problem solving through ICPC training and hands-on community instruction at the Egyptian Public Library in Luxor.\n\nAlongside software engineering and educational platforms like DevAcademy, I explore AI-powered digital workflows and creative production, collaborating with youth initiatives such as YLY and participating in technical challenges including NASA Space Apps.',
  bioAr:
    'أنا عبدالرحمن عاشور، طالب في قسم الذكاء الاصطناعي بكلية الحاسبات والمعلومات – جامعة الأقصر. تجمع رحلتي التقنية بين تطوير البرمجيات وهيكلة قواعد البيانات (C++، C#، HTML، CSS، SQL) وحل المشكلات التنافسية عبر تدريبات ICPC، إلى جانب تقديم ورش عمل برمجية في مكتبة مصر العامة بالأقصر.\n\nوإلى جانب تطوير المنصات التعليمية مثل DevAcademy، أعمل على استكشاف الحلول الرقمية المدعومة بالذكاء الاصطناعي والإنتاج الإبداعي، والمشاركة الفعالة في المبادرات الشبابية مثل YLY والمسابقات التقنية مثل NASA Space Apps.',
  locationEn: 'Luxor, Egypt',
  locationAr: 'الأقصر، مصر',
  avatarUrl: BUNDLED_ASSET_KEYS.heroPortrait,
  avatarPublicId: '',
  cvUrl: BUNDLED_ASSET_KEYS.cvPdf,
  publicEmail: 'Abdoashour10112007@gmail.com',
  whatsappLink: 'https://wa.me/201013116719',
  availabilityEn: 'Open to freelance projects, internships & technical collaborations',
  availabilityAr: 'متاح للمشاريع الحرة والتدريب والتعاون التقني',
  needsReview: true,
  isPublished: true,
};

export const DEFAULT_PROJECTS: ProjectItem[] = [
  {
    id: 'devacademy',
    titleEn: 'DevAcademy',
    titleAr: 'أكاديمية ديف (DevAcademy)',
    summaryEn:
      'Educational platform featuring role-based authentication, structured courses and lessons, instructor/student dashboards, and an SQL database.',
    summaryAr:
      'منصة تعليمية متكاملة تتضمن نظام تسجيل دخول وصلاحيات، إدارة الدورات والدروس، لوحات تحكم للمعلم والطالب، وقاعدة بيانات SQL.',
    descriptionEn:
      'DevAcademy is an educational web platform designed to organize structured programming courses and interactive lessons. It includes user authentication, separate instructor and student dashboards, course/lesson management workflows, and a relational SQL database architecture.\n\nNote: Project links and deployment status are kept editable in the admin dashboard for owner verification.',
    descriptionAr:
      'منصة تعليمية مصممة لتنظيم المسارات والدروس البرمجية بشكل واضح. تتضمن نظام مصادقة، ولوحات تحكم مخصصة للمدربين والطلاب، وإدارة الدورات والدروس عبر قاعدة بيانات SQL علائقية.\n\nملاحظة: حالة المشروع وروابط العرض قابلة للتحديث والمراجعة من لوحة التحكم.',
    category: 'web_platform',
    status: 'in_progress',
    coverImage: BUNDLED_ASSET_KEYS.devAcademy,
    coverPublicId: '',
    galleryImages: [BUNDLED_ASSET_KEYS.devAcademy],
    technologies: ['C#', 'HTML', 'CSS', 'SQL'],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    needsReview: true,
    order: 1,
    isPublished: true,
  },
  {
    id: 'smart-egyptian-public-library',
    titleEn: 'Smart Egyptian Public Library',
    titleAr: 'المكتبة العامة الذكية',
    summaryEn:
      'Book discovery concept created to help library visitors find suitable books based on interests and reading goals.',
    summaryAr:
      'مشروع يهدف إلى مساعدة القراء وزوار المكتبة العامة في اكتشاف الكتب المناسبة لاهتماماتهم وأهدافهم القرائية.',
    descriptionEn:
      'Inspired by hands-on community workshops at the Egyptian Public Library in Luxor, the Smart Egyptian Public Library project focuses on making catalog discovery intuitive for students and general readers—guiding visitors toward relevant books efficiently.\n\nMarked as Concept / In Review until final repository and scope details are published by the owner.',
    descriptionAr:
      'استلهاماً من الورش والأنشطة الميدانية في مكتبة مصر العامة بالأقصر، يهدف مشروع المكتبة العامة الذكية إلى تسهيل رحلة القارئ في الوصول إلى الكتب المناسبة لاهتماماته بسرعة وسهولة.\n\nموسوم كفكرة قيد التطوير وقابل للمراجعة من المالك.',
    category: 'community_initiative',
    status: 'concept',
    coverImage: BUNDLED_ASSET_KEYS.smartLibrary,
    coverPublicId: '',
    galleryImages: [BUNDLED_ASSET_KEYS.smartLibrary],
    technologies: ['HTML', 'CSS', 'SQL', 'AI Concepts'],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    needsReview: true,
    order: 2,
    isPublished: true,
  },
  {
    id: 'mars-in-5-minutes',
    titleEn: 'Mars in 5 Minutes (NASA Space Apps)',
    titleAr: 'المريخ في 5 دقائق (NASA Space Apps)',
    summaryEn:
      'Collaborative challenge project built during NASA Space Apps participation to communicate Martian science clearly.',
    summaryAr:
      'مشروع مشاركة جماعية ضمن تحدي NASA Space Apps لتقديم علوم استكشاف المريخ بأسلوب مبسط وسريع.',
    descriptionEn:
      'Developed as part of NASA Space Apps participation, "Mars in 5 Minutes" distills planetary exploration concepts into an accessible, engaging experience for learners and space enthusiasts.\n\nAdditional team documentation and links can be attached via the admin dashboard.',
    descriptionAr:
      'مشروع تم تطويره خلال المشاركة في تحدي تطبيقات الفضاء NASA Space Apps، يركز على تبسيط مفاهيم استكشاف المريخ وتقديمها في تجربة معرفية موجزة وجذابة.\n\nيمكن إضافة روابط العرض أو التفاصيل الإضافية من لوحة التحكم.',
    category: 'creative_media',
    status: 'completed',
    coverImage: BUNDLED_ASSET_KEYS.marsSpaceApps,
    coverPublicId: '',
    galleryImages: [BUNDLED_ASSET_KEYS.marsSpaceApps],
    technologies: ['HTML', 'CSS', 'Creative Storytelling', 'Team Collaboration'],
    liveUrl: '',
    githubUrl: '',
    featured: true,
    needsReview: true,
    order: 3,
    isPublished: true,
  },
];

export const DEFAULT_SKILLS: SkillItem[] = [
  {
    id: 'skill-cpp',
    nameEn: 'C++',
    nameAr: 'لغة C++',
    category: 'programming_languages',
    noteEn: 'Competitive programming & algorithmic foundations',
    noteAr: 'البرمجة التنافسية وأساسيات الخوارزميات',
    order: 1,
    isPublished: true,
  },
  {
    id: 'skill-csharp',
    nameEn: 'C#',
    nameAr: 'لغة C#',
    category: 'programming_languages',
    noteEn: 'Application logic & structured backend development',
    noteAr: 'تطوير منطق التطبيقات والبرمجة الكائنية',
    order: 2,
    isPublished: true,
  },
  {
    id: 'skill-html',
    nameEn: 'HTML',
    nameAr: 'HTML',
    category: 'web_development',
    noteEn: 'Semantic document structure & accessibility',
    noteAr: 'هيكلة صفحات الويب الدلالية وإمكانية الوصول',
    order: 3,
    isPublished: true,
  },
  {
    id: 'skill-css',
    nameEn: 'CSS',
    nameAr: 'CSS',
    category: 'web_development',
    noteEn: 'Responsive layouts, RTL/LTR styling & UI systems',
    noteAr: 'تصميم الواجهات المتجاوبة ودعم العربية والإنجليزية',
    order: 4,
    isPublished: true,
  },
  {
    id: 'skill-ai-foundations',
    nameEn: 'AI Foundations & Applied Workflows',
    nameAr: 'أساسيات الذكاء الاصطناعي وتطبيقاته',
    category: 'artificial_intelligence',
    noteEn: 'Academic AI coursework & Creativa / MCIT training',
    noteAr: 'الدراسة الأكاديمية وتدريب Creativa / وزارة الاتصالات',
    order: 5,
    isPublished: true,
  },
  {
    id: 'skill-sql',
    nameEn: 'SQL',
    nameAr: 'قواعد بيانات SQL',
    category: 'database_technologies',
    noteEn: 'Relational schema design & structured querying',
    noteAr: 'تصميم الجداول العلائقية وكتابة الاستعلامات',
    order: 6,
    isPublished: true,
  },
  {
    id: 'skill-problem-solving',
    nameEn: 'Problem Solving',
    nameAr: 'حل المشكلات البرمجية',
    category: 'problem_solving',
    noteEn: 'ICPC algorithmic practice & structured debugging',
    noteAr: 'تدريبات ICPC والتفكير الخوارزمي المنظم',
    order: 7,
    isPublished: true,
  },
  {
    id: 'skill-office',
    nameEn: 'Microsoft Office',
    nameAr: 'مايكروسوفت أوفيس',
    category: 'soft_skills',
    noteEn: 'Technical documentation, presentations & reporting',
    noteAr: 'إعداد التقارير والعروض التقديمية والتوثيق',
    order: 8,
    isPublished: true,
  },
  {
    id: 'skill-communication',
    nameEn: 'Communication',
    nameAr: 'التواصل الفعال',
    category: 'soft_skills',
    noteEn: 'Workshop instruction & clear technical explanation',
    noteAr: 'تقديم الورش والشرح التقني المبسط',
    order: 9,
    isPublished: true,
  },
  {
    id: 'skill-teamwork',
    nameEn: 'Teamwork',
    nameAr: 'العمل الجماعي',
    category: 'soft_skills',
    noteEn: 'Hackathons, ICPC teams & youth initiatives',
    noteAr: 'العمل ضمن فرق الهاكاثون وICPC والمبادرات الشبابية',
    order: 10,
    isPublished: true,
  },
  {
    id: 'skill-leadership',
    nameEn: 'Leadership',
    nameAr: 'القيادة والتنظيم',
    category: 'soft_skills',
    noteEn: 'Student community coordination & mentoring',
    noteAr: 'تنظيم الأنشطة الطلابية وتوجيه المتعلمين',
    order: 11,
    isPublished: true,
  },
];

export const DEFAULT_EXPERIENCE: ExperienceItem[] = [
  {
    id: 'exp-library-instructor',
    roleEn: 'Programming Workshop Instructor',
    roleAr: 'مدرب ورش برمجة',
    organizationEn: 'Egyptian Public Library in Luxor',
    organizationAr: 'مكتبة مصر العامة بالأقصر',
    periodEn: 'Activity / Teaching (Date pending review)',
    periodAr: 'نشاط تدريبي وتعليمي (التاريخ قيد المراجعة)',
    descriptionEn:
      'Delivered introductory programming workshops and guided learners through core coding concepts and problem-solving exercises in a community learning environment.',
    descriptionAr:
      'تقديم ورش عمل تأسيسية في البرمجة ومساعدة المشاركين على فهم المفاهيم الأساسية والتدرب على حل المشكلات.',
    entryType: 'teaching',
    needsReview: true,
    order: 1,
    isPublished: true,
  },
  {
    id: 'exp-icpc-training',
    roleEn: 'ICPC Team Training Participant',
    roleAr: 'متدرب ضمن فريق ICPC',
    organizationEn: 'Luxor University',
    organizationAr: 'جامعة الأقصر',
    periodEn: 'Competitive Programming Training',
    periodAr: 'تدريب برمجة تنافسية',
    descriptionEn:
      'Practiced algorithms, data structures, and team-based problem solving in C++ as part of Luxor University ICPC training.',
    descriptionAr:
      'التدرب على الخوارزميات وهياكل البيانات وحل المسائل البرمجية بلغة C++ ضمن تدريبات ICPC بجامعة الأقصر.',
    entryType: 'training',
    needsReview: true,
    order: 2,
    isPublished: true,
  },
  {
    id: 'exp-nasa-space-apps',
    roleEn: 'Challenge Participant — "Mars in 5 Minutes"',
    roleAr: 'مشارك في تحدي NASA Space Apps',
    organizationEn: 'NASA Space Apps Challenge',
    organizationAr: 'مسابقة NASA Space Apps',
    periodEn: 'Team Project Participation',
    periodAr: 'مشاركة بمشروع جماعي',
    descriptionEn:
      'Collaborated on the "Mars in 5 Minutes" project, combining technical research, clear visual communication, and team presentation under hackathon timelines.',
    descriptionAr:
      'المشاركة ضمن فريق في بناء مشروع "المريخ في 5 دقائق" عبر البحث العلمي وتقديم المحتوى المعرفي بشكل مبسط.',
    entryType: 'competition',
    needsReview: true,
    order: 3,
    isPublished: true,
  },
  {
    id: 'exp-yly',
    roleEn: 'Youth & Student Activities Participant (YLY)',
    roleAr: 'مشارك في الأنشطة الشبابية والطلابية (YLY)',
    organizationEn: 'YLY & Community Youth Initiatives',
    organizationAr: 'مبادرة YLY والأنشطة الشبابية',
    periodEn: 'Volunteering & Community Engagement',
    periodAr: 'تطوع ومشاركة مجتمعية',
    descriptionEn:
      'Participated in youth leadership, teamwork, and community coordination initiatives supporting student engagement and collaborative events.',
    descriptionAr:
      'المساهمة في الأنشطة التطوعية والطلابية وتنظيم الفعاليات الشبابية لتعزيز العمل الجماعي والمهارات القيادية.',
    entryType: 'volunteering',
    needsReview: true,
    order: 4,
    isPublished: true,
  },
];

export const DEFAULT_EDUCATION: EducationItem[] = [
  {
    id: 'edu-luxor-university',
    institutionEn: 'Luxor University – Faculty of Computers and Information',
    institutionAr: 'جامعة الأقصر – كلية الحاسبات والمعلومات',
    degreeEn: 'Artificial Intelligence Department',
    degreeAr: 'قسم الذكاء الاصطناعي',
    periodEn: 'Undergraduate Studies (Dates editable in admin)',
    periodAr: 'الدراسة الجامعية (التواريخ قابلة للتحديث)',
    descriptionEn:
      'Studying computer science fundamentals, algorithms, database systems, software engineering, and artificial intelligence.',
    descriptionAr:
      'دراسة أساسيات علوم الحاسب، الخوارزميات، قواعد البيانات، هندسة البرمجيات، ومفاهيم الذكاء الاصطناعي.',
    needsReview: true,
    order: 1,
    isPublished: true,
  },
  {
    id: 'edu-creativa-ai',
    institutionEn: 'Creativa Innovation Hub / Ministry of Communications (MCIT)',
    institutionAr: 'مراكز إبداع مصر الرقمية (Creativa) / وزارة الاتصالات',
    degreeEn: 'Artificial Intelligence Training Program',
    degreeAr: 'تدريب في مجال الذكاء الاصطناعي',
    periodEn: 'Specialized Training',
    periodAr: 'برنامج تدريبي متخصص',
    descriptionEn:
      'Completed applied AI training sessions organized through Creativa and the Ministry of Communications.',
    descriptionAr:
      'الالتحاق بتدريب متخصص في الذكاء الاصطناعي وتطبيقاته العملية تحت إشراف كرياتيفا ووزارة الاتصالات.',
    needsReview: true,
    order: 2,
    isPublished: true,
  },
];

export const DEFAULT_CERTIFICATES: CertificateItem[] = [
  {
    id: 'cert-cs50',
    titleEn: 'CS50 Programming Fundamentals Certificate',
    titleAr: 'شهادة أساسيات البرمجة CS50',
    issuerEn: 'CS50 / Computer Science Curriculum',
    issuerAr: 'منهج CS50 لعلوم الحاسب',
    issueDateLabel: 'Owner review: add date & verification link',
    descriptionEn:
      'Covers foundational programming concepts, memory, algorithms, data structures, and computational thinking.',
    descriptionAr:
      'تغطي أساسيات البرمجة والتفكير الحسابي والخوارزميات وهياكل البيانات.',
    imageUrl: BUNDLED_ASSET_KEYS.certificateFolio,
    imagePublicId: '',
    pdfUrl: '',
    needsReview: true,
    order: 1,
    isPublished: true,
  },
  {
    id: 'cert-creativa-ai',
    titleEn: 'Artificial Intelligence Training',
    titleAr: 'تدريب الذكاء الاصطناعي',
    issuerEn: 'Creativa / Ministry of Communications',
    issuerAr: 'كرياتيفا / وزارة الاتصالات وتكنولوجيا المعلومات',
    issueDateLabel: 'Owner review: upload scan & date',
    descriptionEn:
      'Training program focused on artificial intelligence fundamentals and practical technology adoption.',
    descriptionAr:
      'برنامج تدريبي يركز على مفاهيم الذكاء الاصطناعي وتطبيقاته العملية.',
    imageUrl: BUNDLED_ASSET_KEYS.certificateFolio,
    imagePublicId: '',
    pdfUrl: '',
    needsReview: true,
    order: 2,
    isPublished: true,
  },
];

export const DEFAULT_ACHIEVEMENTS: AchievementItem[] = [
  {
    id: 'ach-icpc-luxor',
    titleEn: 'ICPC Second Place — Luxor Governorate Level',
    titleAr: 'المركز الثاني في مسابقة ICPC على مستوى محافظة الأقصر',
    organizerEn: 'ICPC Luxor Community / Luxor University',
    organizerAr: 'مجتمع ICPC بالأقصر / جامعة الأقصر',
    dateLabel: 'As previously reported (verify date in admin)',
    descriptionEn:
      'Achieved second place at the Luxor governorate level in competitive programming problem-solving challenges.',
    descriptionAr:
      'تحقيق المركز الثاني على مستوى محافظة الأقصر في تحديات البرمجة التنافسية وحل المشكلات الخوارزمية.',
    needsReview: true,
    order: 1,
    isPublished: true,
  },
];

export const DEFAULT_SERVICES: ServiceItem[] = [
  {
    id: 'website-development',
    titleEn: 'Website Development',
    titleAr: 'تطوير المواقع الإلكترونية',
    descriptionEn:
      'Fast, responsive, bilingual websites engineered with modern frontend architecture, semantic SEO structure, and clean maintainability.',
    descriptionAr:
      'تصميم وتطوير مواقع إلكترونية سريعة ومتجاوبة ثنائية اللغة وفق أحدث معايير الأداء وتحسين محركات البحث.',
    deliverablesEn: [
      'Responsive desktop, tablet, and mobile layout',
      'Arabic (RTL) & English (LTR) support',
      'Clean SEO metadata and accessible UI',
    ],
    deliverablesAr: [
      'تصميم متجاوب لجميع الشاشات',
      'دعم كامل للغتين العربية والإنجليزية',
      'هيكلة متوافقة مع محركات البحث وسهولة الوصول',
    ],
    slug: 'website-development',
    order: 1,
    isPublished: true,
  },
  {
    id: 'educational-platforms',
    titleEn: 'Educational Platforms Development',
    titleAr: 'تطوير المنصات التعليمية',
    descriptionEn:
      'Structured learning platforms with course organization, student and instructor dashboards, authentication, and relational SQL databases.',
    descriptionAr:
      'بناء منصات تعليمية منظمة تشمل إدارة الدورات والدروس، ولوحات تحكم للمدربين والطلاب، ونظام صلاحيات وقواعد بيانات.',
    deliverablesEn: [
      'Course, module, and lesson architecture',
      'Instructor & learner dashboard workflows',
      'Reliable relational database schema',
    ],
    deliverablesAr: [
      'هيكلة الدورات والوحدات والدروس',
      'لوحات تحكم للمعلم والمتدرب',
      'تصميم قاعدة بيانات منظمة وقابلة للتوسع',
    ],
    slug: 'educational-platforms',
    order: 2,
    isPublished: true,
  },
  {
    id: 'ai-digital-solutions',
    titleEn: 'AI-Powered Digital Solutions',
    titleAr: 'الحلول الرقمية المدعومة بالذكاء الاصطناعي',
    descriptionEn:
      'Practical integration of modern AI APIs and automation tools into web applications, content workflows, and smart search experiences.',
    descriptionAr:
      'دمج تقنيات وأدوات الذكاء الاصطناعي الحديثة عملياً داخل تطبيقات الويب لتسريع سير العمل وتحسين تجربة المستخدم.',
    deliverablesEn: [
      'AI workflow and API integration',
      'Smart content discovery and assistance',
      'Clear guardrails and user-friendly UX',
    ],
    deliverablesAr: [
      'ربط واجهات برمجة الذكاء الاصطناعي',
      'تجارب بحث واكتشاف ذكية للمحتوى',
      'واجهات واضحة وسهلة الاستخدام',
    ],
    slug: 'ai-digital-solutions',
    order: 3,
    isPublished: true,
  },
  {
    id: 'ai-creative-filmmaking',
    titleEn: 'AI Creative Production & Filmmaking',
    titleAr: 'الإنتاج الإبداعي وصناعة الفيديو بالذكاء الاصطناعي',
    descriptionEn:
      'Visual storytelling, concept trailers, educational explainers, and creative media production leveraging modern AI creative pipelines.',
    descriptionAr:
      'إنتاج محتوى بصري وقصصي وإعلانات مفاهيمية وفيديوهات تعليمية باستخدام أدوات الإنتاج الإبداعي الحديثة.',
    deliverablesEn: [
      'Visual concepting and storyboarding',
      'Short-form promotional or educational reels',
      'Consistent brand pacing and visual polish',
    ],
    deliverablesAr: [
      'تطوير الفكرة البصرية والسيناريو',
      'إنتاج مقاطع تعريفية أو تعليمية قصيرة',
      'إخراج متناسق يخدم هوية المشروع',
    ],
    slug: 'ai-creative-filmmaking',
    order: 4,
    isPublished: true,
  },
  {
    id: 'technical-collaboration',
    titleEn: 'Technical Projects & Digital Collaboration',
    titleAr: 'المشاريع التقنية والتعاون الرقمي',
    descriptionEn:
      'Collaborating with student teams, educators, startups, and community initiatives on prototypes, workshops, and technical builds.',
    descriptionAr:
      'التعاون مع الفرق الطلابية والمبادرات والمؤسسات التعليمية في بناء النماذج الأولية وتقديم الورش التقنية.',
    deliverablesEn: [
      'Hackathon & prototype engineering',
      'Programming workshops & technical mentoring',
      'Collaborative codebase & documentation',
    ],
    deliverablesAr: [
      'تنفيذ النماذج الأولية ومشاريع المسابقات',
      'تقديم ورش العمل والتوجيه البرمجي',
      'توثيق تقني واضح وتعاون مستمر',
    ],
    slug: 'technical-collaboration',
    order: 5,
    isPublished: true,
  },
];

export const DEFAULT_INSIGHTS: InsightItem[] = [
  {
    id: 'insight-icpc-mindset',
    titleEn: 'How Competitive Programming Shapes Everyday Software Engineering',
    titleAr: 'كيف تصقل البرمجة التنافسية طريقة تفكير مهندس البرمجيات',
    categoryEn: 'Problem Solving',
    categoryAr: 'حل المشكلات',
    summaryEn:
      'Lessons from C++ ICPC practice on breaking down ambiguous problems, verifying edge cases, and writing predictable code.',
    summaryAr:
      'دروس مستفادة من تدريبات ICPC بلغة C++ حول تحليل المشكلات المعقدة، وفحص الحالات الحدية، وكتابة كود منظم.',
    contentEn:
      'Practicing competitive programming with C++ trains more than algorithm speed. It builds a habit of reading constraints carefully before writing a single line of code, separating data representation from execution steps, and testing boundary inputs systematically.\n\nWhen designing web platforms or SQL schemas, that same discipline helps catch performance bottlenecks and edge-case bugs early.',
    contentAr:
      'التدرب على البرمجة التنافسية بلغة C++ لا يقتصر على سرعة كتابة الخوارزميات فحسب، بل يرسخ عادة قراءة القيود بدقة قبل بدء التنفيذ، وفصل تمثيل البيانات عن خطوات المعالجة، واختبار الحالات الحدية بشكل منهجي.\n\nوعند الانتقال لبناء منصات الويب أو تصميم قواعد بيانات SQL، تساعد هذه المنهجية في اكتشاف الأخطاء المنطقية مبكراً وبناء أنظمة أكثر استقراراً.',
    readTimeEn: '3 min read',
    readTimeAr: '3 دقائق قراءة',
    order: 1,
    isPublished: true,
  },
  {
    id: 'insight-teaching-beginners',
    titleEn: 'Teaching Programming Fundamentals at the Public Library',
    titleAr: 'تجربة تدريس أساسيات البرمجة في المكتبة العامة',
    categoryEn: 'Teaching & Community',
    categoryAr: 'التعليم والمجتمع',
    summaryEn:
      'Reflections on explaining variables, loops, and logic clearly to first-time learners during community workshops in Luxor.',
    summaryAr:
      'تأملات من تقديم ورش البرمجة للمبتدئين في مكتبة مصر العامة بالأقصر وكيفية تبسيط المفاهيم الأساسية.',
    contentEn:
      'Leading programming workshops at the Egyptian Public Library in Luxor reinforced a core rule of communication: complexity hides behind unfamiliar vocabulary.\n\nConnecting code concepts to tangible everyday decisions turns initial hesitation into curiosity and empowers students to build their first working programs with confidence.',
    contentAr:
      'أثبتت تجربة تقديم ورش البرمجة في مكتبة مصر العامة بالأقصر قاعدة مهمة في التواصل التقني: الصعوبة غالباً تكمن في المصطلحات غير المألوفة لا في المنطق نفسه.\n\nربط المفاهيم البرمجية بأمثلة حياتية ملموسة يحول رهبة البداية إلى شغف بالاستكشاف ويمكّن المتدربين من كتابة برامجهم الأولى بثقة.',
    readTimeEn: '4 min read',
    readTimeAr: '4 دقائق قراءة',
    order: 2,
    isPublished: true,
  },
];

export const DEFAULT_GALLERY: GalleryMediaItem[] = [
  {
    id: 'media-portrait',
    titleEn: 'Studio Portrait',
    titleAr: 'صورة شخصية احترافية',
    category: 'profile',
    imageUrl: BUNDLED_ASSET_KEYS.heroPortrait,
    publicId: 'local_hero_portrait',
    format: 'png',
    order: 1,
    isPublished: true,
  },
  {
    id: 'media-devacademy',
    titleEn: 'DevAcademy Interface Preview',
    titleAr: 'معاينة واجهة DevAcademy',
    category: 'projects',
    imageUrl: BUNDLED_ASSET_KEYS.devAcademy,
    publicId: 'local_devacademy',
    format: 'jpg',
    order: 2,
    isPublished: true,
  },
  {
    id: 'media-smart-library',
    titleEn: 'Smart Egyptian Public Library Concept',
    titleAr: 'تصور المكتبة العامة الذكية',
    category: 'projects',
    imageUrl: BUNDLED_ASSET_KEYS.smartLibrary,
    publicId: 'local_smart_library',
    format: 'jpg',
    order: 3,
    isPublished: true,
  },
  {
    id: 'media-mars',
    titleEn: 'Mars in 5 Minutes Visual',
    titleAr: 'مشروع المريخ في 5 دقائق',
    category: 'events',
    imageUrl: BUNDLED_ASSET_KEYS.marsSpaceApps,
    publicId: 'local_mars',
    format: 'jpg',
    order: 4,
    isPublished: true,
  },
];

export const DEFAULT_SITE_SETTINGS: SiteSettingsData = {
  id: 'main',
  siteNameEn: 'Abdelrahman Ashour',
  siteNameAr: 'عبدالرحمن عاشور',
  seoTitleEn: 'Abdelrahman Ashour | Software Developer & AI Student',
  seoTitleAr: 'عبدالرحمن عاشور | مطور برمجيات وطالب ذكاء اصطناعي',
  seoDescriptionEn:
    'Portfolio of Abdelrahman Ashour — Software Developer, AI Student at Luxor University, and Creative Builder.',
  seoDescriptionAr:
    'الموقع الشخصي لعبدالرحمن عاشور — مطور برمجيات، طالب ذكاء اصطناعي بجامعة الأقصر، وصانع مشاريع تقنية وإبداعية.',
  ogImageUrl: BUNDLED_ASSET_KEYS.heroPortrait,
  socialGithub: '',
  socialLinkedin: 'https://www.linkedin.com/in/abdo-ashour-81483b44a',
  socialX: '',
  socialYoutube: '',
  socialFacebook: '',
  socialInstagram: '',
  footerNoteEn: 'Built with precision in Luxor, Egypt. Managed via Firebase & Cloudinary.',
  footerNoteAr: 'صُمم بعناية في الأقصر، مصر. يُدار عبر Firebase و Cloudinary.',
  showInsightsSection: true,
  showCertificatesSection: true,
  isPublished: true,
};
