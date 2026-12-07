import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  limit,
  query,
  serverTimestamp,
  setDoc,
  updateDoc,
  where,
  writeBatch,
} from 'firebase/firestore';
import { User } from 'firebase/auth';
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
} from '../data/defaultPortfolio';
import {
  AchievementItem,
  AdminConfigData,
  CertificateItem,
  ContactMessageItem,
  EducationItem,
  ExperienceItem,
  FreelanceRequestItem,
  GalleryMediaItem,
  InsightItem,
  ProfileData,
  ProjectItem,
  ServiceItem,
  SiteSettingsData,
  SkillItem,
} from '../types/portfolio';
import { ADMIN_OWNER_EMAIL, db, handleFirestoreError, OperationType } from './firebase';
import { generateDocId } from './validation';

function sortByOrder<T extends { order?: number }>(items: T[]): T[] {
  return [...items].sort((a, b) => (a.order ?? 999) - (b.order ?? 999));
}

export async function syncSignedInUserProfile(user: User): Promise<boolean> {
  if (!user.emailVerified) return false;
  const userRef = doc(db, 'users', user.uid);
  const isOwnerEmail = user.email?.toLowerCase() === ADMIN_OWNER_EMAIL.toLowerCase();
  try {
    const existingSnap = await getDoc(userRef);
    if (!existingSnap.exists()) {
      await setDoc(userRef, {
        uid: user.uid,
        email: user.email || '',
        displayName: (user.displayName || user.email || 'User').slice(0, 120),
        photoURL: user.photoURL || '',
        role: isOwnerEmail ? 'admin' : 'viewer',
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
      return isOwnerEmail;
    }
    const existingData = existingSnap.data();
    return isOwnerEmail || existingData?.role === 'admin';
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, `users/${user.uid}`);
  }
}

export async function fetchPublishedPortfolio() {
  const fetchPublishedCol = async <T extends { id: string; order?: number }>(
    colName: string
  ): Promise<T[]> => {
    try {
      const q = query(
        collection(db, colName),
        where('isPublished', '==', true),
        limit(60)
      );
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
      return sortByOrder(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }
  };

  const fetchSinglePublishedDoc = async <T extends { id: string }>(
    colName: string,
    docId: string
  ): Promise<T | null> => {
    try {
      const snap = await getDoc(doc(db, colName, docId));
      if (!snap.exists()) return null;
      const data = snap.data();
      if (!data?.isPublished) return null;
      return { id: snap.id, ...data } as T;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${colName}/${docId}`);
    }
  };

  const [
    profileDoc,
    siteSettingsDoc,
    projects,
    skills,
    experience,
    education,
    certificates,
    achievements,
    services,
    insights,
    gallery,
  ] = await Promise.all([
    fetchSinglePublishedDoc<ProfileData>('profile', 'main'),
    fetchSinglePublishedDoc<SiteSettingsData>('siteSettings', 'main'),
    fetchPublishedCol<ProjectItem>('projects'),
    fetchPublishedCol<SkillItem>('skills'),
    fetchPublishedCol<ExperienceItem>('experience'),
    fetchPublishedCol<EducationItem>('education'),
    fetchPublishedCol<CertificateItem>('certificates'),
    fetchPublishedCol<AchievementItem>('achievements'),
    fetchPublishedCol<ServiceItem>('services'),
    fetchPublishedCol<InsightItem>('insights'),
    fetchPublishedCol<GalleryMediaItem>('gallery'),
  ]);

  return {
    profileDoc,
    siteSettingsDoc,
    projects,
    skills,
    experience,
    education,
    certificates,
    achievements,
    services,
    insights,
    gallery,
  };
}

export async function fetchAdminPortfolio() {
  const fetchAllCol = async <T extends { id: string; order?: number }>(
    colName: string
  ): Promise<T[]> => {
    try {
      const q = query(collection(db, colName), limit(100));
      const snap = await getDocs(q);
      const list = snap.docs.map((d) => ({ id: d.id, ...d.data() }) as T);
      return sortByOrder(list);
    } catch (error) {
      handleFirestoreError(error, OperationType.LIST, colName);
    }
  };

  const fetchDocAdmin = async <T>(colName: string, docId: string): Promise<T | null> => {
    try {
      const snap = await getDoc(doc(db, colName, docId));
      if (!snap.exists()) return null;
      return { id: snap.id, ...snap.data() } as T;
    } catch (error) {
      handleFirestoreError(error, OperationType.GET, `${colName}/${docId}`);
    }
  };

  const [
    profile,
    siteSettings,
    adminConfig,
    projects,
    skills,
    experience,
    education,
    certificates,
    achievements,
    services,
    insights,
    gallery,
    messages,
    freelanceRequests,
  ] = await Promise.all([
    fetchDocAdmin<ProfileData>('profile', 'main'),
    fetchDocAdmin<SiteSettingsData>('siteSettings', 'main'),
    fetchDocAdmin<AdminConfigData & { id: string }>('adminConfig', 'cloudinary'),
    fetchAllCol<ProjectItem>('projects'),
    fetchAllCol<SkillItem>('skills'),
    fetchAllCol<ExperienceItem>('experience'),
    fetchAllCol<EducationItem>('education'),
    fetchAllCol<CertificateItem>('certificates'),
    fetchAllCol<AchievementItem>('achievements'),
    fetchAllCol<ServiceItem>('services'),
    fetchAllCol<InsightItem>('insights'),
    fetchAllCol<GalleryMediaItem>('gallery'),
    fetchAllCol<ContactMessageItem>('messages'),
    fetchAllCol<FreelanceRequestItem>('freelanceRequests'),
  ]);

  return {
    profile,
    siteSettings,
    adminConfig,
    projects,
    skills,
    experience,
    education,
    certificates,
    achievements,
    services,
    insights,
    gallery,
    messages,
    freelanceRequests,
  };
}

export async function saveEntityDoc(
  colName: string,
  docId: string,
  payload: Record<string, unknown>,
  isNew: boolean
): Promise<void> {
  const path = `${colName}/${docId}`;
  try {
    if (isNew) {
      await setDoc(doc(db, colName, docId), {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const cleanPayload = { ...payload };
      delete cleanPayload.id;
      delete cleanPayload.createdAt;
      await updateDoc(doc(db, colName, docId), {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, isNew ? OperationType.CREATE : OperationType.UPDATE, path);
  }
}

export async function upsertSingletonDoc(
  colName: string,
  docId: string,
  payload: Record<string, unknown>
): Promise<void> {
  const path = `${colName}/${docId}`;
  try {
    const ref = doc(db, colName, docId);
    const snap = await getDoc(ref);
    if (!snap.exists()) {
      await setDoc(ref, {
        ...payload,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      });
    } else {
      const cleanPayload = { ...payload };
      delete cleanPayload.id;
      delete cleanPayload.createdAt;
      await updateDoc(ref, {
        ...cleanPayload,
        updatedAt: serverTimestamp(),
      });
    }
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function saveAdminCloudinaryConfig(config: {
  cloudinaryCloudName: string;
  cloudinaryUploadPreset: string;
}): Promise<void> {
  const path = 'adminConfig/cloudinary';
  try {
    await setDoc(doc(db, 'adminConfig', 'cloudinary'), {
      cloudinaryCloudName: config.cloudinaryCloudName.trim().slice(0, 120),
      cloudinaryUploadPreset: config.cloudinaryUploadPreset.trim().slice(0, 120),
      updatedAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, path);
  }
}

export async function deleteEntityDoc(colName: string, docId: string): Promise<void> {
  const path = `${colName}/${docId}`;
  try {
    await deleteDoc(doc(db, colName, docId));
  } catch (error) {
    handleFirestoreError(error, OperationType.DELETE, path);
  }
}

export async function submitContactMessage(input: {
  fullName: string;
  email: string;
  subject: string;
  message: string;
}): Promise<void> {
  const id = generateDocId('msg');
  try {
    await setDoc(doc(db, 'messages', id), {
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().slice(0, 200),
      subject: input.subject.trim().slice(0, 180),
      message: input.message.trim().slice(0, 4000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `messages/${id}`);
  }
}

export async function submitFreelanceRequest(input: {
  fullName: string;
  email: string;
  whatsapp?: string;
  requestType: string;
  projectDescription: string;
  budget?: string;
  referenceUrl?: string;
}): Promise<void> {
  const id = generateDocId('req');
  try {
    await setDoc(doc(db, 'freelanceRequests', id), {
      fullName: input.fullName.trim().slice(0, 120),
      email: input.email.trim().slice(0, 200),
      whatsapp: (input.whatsapp || '').trim().slice(0, 40),
      requestType: input.requestType.trim().slice(0, 120),
      projectDescription: input.projectDescription.trim().slice(0, 5000),
      budget: (input.budget || '').trim().slice(0, 120),
      referenceUrl: (input.referenceUrl || '').trim().slice(0, 1000),
      status: 'new',
      createdAt: serverTimestamp(),
    });
  } catch (error) {
    handleFirestoreError(error, OperationType.CREATE, `freelanceRequests/${id}`);
  }
}

export async function updateSubmissionStatus(
  colName: 'messages' | 'freelanceRequests',
  docId: string,
  status: string
): Promise<void> {
  const path = `${colName}/${docId}`;
  try {
    await updateDoc(doc(db, colName, docId), { status });
  } catch (error) {
    handleFirestoreError(error, OperationType.UPDATE, path);
  }
}

export async function seedStarterPortfolioToFirestore(): Promise<void> {
  try {
    const batch = writeBatch(db);
    const stripId = <T extends { id: string }>(item: T) => {
      const copy = { ...item } as Record<string, unknown>;
      delete copy.id;
      return {
        ...copy,
        createdAt: serverTimestamp(),
        updatedAt: serverTimestamp(),
      };
    };

    batch.set(doc(db, 'profile', 'main'), stripId(DEFAULT_PROFILE));
    batch.set(doc(db, 'siteSettings', 'main'), stripId(DEFAULT_SITE_SETTINGS));
    DEFAULT_PROJECTS.forEach((p) => batch.set(doc(db, 'projects', p.id), stripId(p)));
    DEFAULT_SKILLS.forEach((s) => batch.set(doc(db, 'skills', s.id), stripId(s)));
    DEFAULT_EXPERIENCE.forEach((e) => batch.set(doc(db, 'experience', e.id), stripId(e)));
    DEFAULT_EDUCATION.forEach((e) => batch.set(doc(db, 'education', e.id), stripId(e)));
    DEFAULT_CERTIFICATES.forEach((c) => batch.set(doc(db, 'certificates', c.id), stripId(c)));
    DEFAULT_ACHIEVEMENTS.forEach((a) => batch.set(doc(db, 'achievements', a.id), stripId(a)));
    DEFAULT_SERVICES.forEach((s) => batch.set(doc(db, 'services', s.id), stripId(s)));
    DEFAULT_INSIGHTS.forEach((i) => batch.set(doc(db, 'insights', i.id), stripId(i)));
    DEFAULT_GALLERY.forEach((g) => batch.set(doc(db, 'gallery', g.id), stripId(g)));

    await batch.commit();
  } catch (error) {
    handleFirestoreError(error, OperationType.WRITE, 'batch_seed');
  }
}
