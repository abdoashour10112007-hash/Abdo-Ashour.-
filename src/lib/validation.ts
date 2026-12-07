import { FIELD_LIMITS } from '../types/portfolio';

const SAFE_ID_REGEX = /^[a-zA-Z0-9_-]+$/;
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function sanitizeId(raw: string): string {
  const cleaned = raw
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 80);
  return cleaned || `item-${Date.now()}`;
}

export function generateDocId(prefix: string): string {
  const rand = Math.random().toString(36).slice(2, 8);
  const candidate = `${prefix}_${Date.now()}_${rand}`;
  return SAFE_ID_REGEX.test(candidate) ? candidate.slice(0, FIELD_LIMITS.id) : `doc_${Date.now()}`;
}

export function isValidHttpUrl(url: string, allowEmpty = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.length > FIELD_LIMITS.url) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
}

export function isValidAssetOrHttpUrl(url: string, allowEmpty = true): boolean {
  const trimmed = url.trim();
  if (!trimmed) return allowEmpty;
  if (trimmed.startsWith('/assets/') || trimmed.startsWith('/src/assets/images/')) {
    return trimmed.length <= FIELD_LIMITS.url;
  }
  return isValidHttpUrl(trimmed, allowEmpty);
}

export function isValidEmail(email: string): boolean {
  const trimmed = email.trim();
  return trimmed.length >= 5 && trimmed.length <= FIELD_LIMITS.email && EMAIL_REGEX.test(trimmed);
}

export function clampString(value: string, maxLen: number): string {
  return value.trim().slice(0, maxLen);
}

export function clampStringList(items: string[], maxItems: number, maxItemLen = 120): string[] {
  return items
    .map((item) => item.trim().slice(0, maxItemLen))
    .filter(Boolean)
    .slice(0, maxItems);
}
