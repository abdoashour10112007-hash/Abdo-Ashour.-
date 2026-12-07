export const ALLOWED_IMAGE_MIME_TYPES = [
  'image/jpeg',
  'image/jpg',
  'image/png',
  'image/webp',
] as const;

export const MAX_IMAGE_SIZE_BYTES = 5 * 1024 * 1024; // 5 MB

export interface CloudinaryUploadResult {
  secureUrl: string;
  publicId: string;
  format: string;
  bytes: number;
  width: number;
  height: number;
}

export interface CloudinarySettings {
  cloudName: string;
  uploadPreset: string;
}

export function getEnvCloudinarySettings(): CloudinarySettings {
  return {
    cloudName: (import.meta.env.VITE_CLOUDINARY_CLOUD_NAME as string | undefined)?.trim() || '',
    uploadPreset: (import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET as string | undefined)?.trim() || '',
  };
}

export function validateImageFile(file: File): { valid: boolean; reason?: 'format' | 'size' } {
  if (!ALLOWED_IMAGE_MIME_TYPES.includes(file.type as (typeof ALLOWED_IMAGE_MIME_TYPES)[number])) {
    return { valid: false, reason: 'format' };
  }
  if (file.size > MAX_IMAGE_SIZE_BYTES) {
    return { valid: false, reason: 'size' };
  }
  return { valid: true };
}

export async function uploadImageToCloudinary(
  file: File,
  settings: CloudinarySettings,
  folder = 'portfolio'
): Promise<CloudinaryUploadResult> {
  const cloudName = settings.cloudName.trim();
  const uploadPreset = settings.uploadPreset.trim();

  if (!cloudName || !uploadPreset || cloudName === 'your_cloudinary_cloud_name') {
    throw new Error('CLOUDINARY_NOT_CONFIGURED');
  }

  const validation = validateImageFile(file);
  if (!validation.valid) {
    throw new Error(validation.reason === 'format' ? 'INVALID_IMAGE_FORMAT' : 'IMAGE_TOO_LARGE');
  }

  const formData = new FormData();
  formData.append('file', file);
  formData.append('upload_preset', uploadPreset);
  formData.append('folder', folder);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(cloudName)}/image/upload`,
    {
      method: 'POST',
      body: formData,
    }
  );

  if (!response.ok) {
    const errText = await response.text();
    throw new Error(`Cloudinary upload failed (${response.status}): ${errText}`);
  }

  const data = (await response.json()) as {
    secure_url: string;
    public_id: string;
    format: string;
    bytes: number;
    width: number;
    height: number;
  };

  return {
    secureUrl: data.secure_url,
    publicId: data.public_id,
    format: data.format,
    bytes: data.bytes,
    width: data.width,
    height: data.height,
  };
}

/**
 * Applies responsive Cloudinary transformations (f_auto, q_auto, w_<width>)
 * while safely passing local bundled assets and non-Cloudinary URLs unchanged.
 */
export function getOptimizedImageUrl(url?: string, width = 1200): string {
  if (!url) return '';
  if (!url.includes('res.cloudinary.com') || !url.includes('/image/upload/')) {
    return url;
  }
  if (url.includes('/image/upload/f_auto')) {
    return url;
  }
  return url.replace('/image/upload/', `/image/upload/f_auto,q_auto,w_${width},c_limit/`);
}
