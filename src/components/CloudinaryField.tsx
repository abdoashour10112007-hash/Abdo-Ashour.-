import React, { useRef, useState } from 'react';
import { ImagePlus, Loader2, Trash2, UploadCloud } from 'lucide-react';
import { SafeImage } from './SafeImage';
import { useApp } from '../context/AppContext';
import {
  CloudinarySettings,
  uploadImageToCloudinary,
  validateImageFile,
} from '../lib/cloudinary';
import { saveEntityDoc } from '../lib/firestoreService';
import { generateDocId } from '../lib/validation';
import { GalleryCategory, GalleryMediaItem } from '../types/portfolio';

interface CloudinaryFieldProps {
  label: string;
  value: string;
  publicId?: string;
  category: GalleryCategory;
  cloudinarySettings: CloudinarySettings;
  galleryItems: GalleryMediaItem[];
  onChange: (url: string, publicId: string) => void;
  onMediaCreated?: () => Promise<void>;
}

export function CloudinaryField({
  label,
  value,
  category,
  cloudinarySettings,
  galleryItems,
  onChange,
  onMediaCreated,
}: CloudinaryFieldProps) {
  const { lang, showToast } = useApp();
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [previewUrl, setPreviewUrl] = useState<string>('');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [uploading, setUploading] = useState(false);
  const [showPicker, setShowPicker] = useState(false);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const check = validateImageFile(file);
    if (!check.valid) {
      const msg =
        check.reason === 'format'
          ? lang === 'ar'
            ? 'صيغة الصورة غير مدعومة. المسموح: JPG, JPEG, PNG, WEBP.'
            : 'Unsupported format. Allowed: JPG, JPEG, PNG, WEBP.'
          : lang === 'ar'
            ? 'حجم الصورة يتجاوز الحد الأقصى (5 ميجابايت).'
            : 'File size exceeds 5 MB limit.';
      showToast(msg, 'error');
      e.target.value = '';
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        setPreviewUrl(reader.result);
      }
    };
    reader.readAsDataURL(file);
    setSelectedFile(file);
  };

  const handleUploadConfirm = async () => {
    if (!selectedFile) return;
    setUploading(true);
    try {
      const uploaded = await uploadImageToCloudinary(
        selectedFile,
        cloudinarySettings,
        `portfolio/${category}`
      );
      const docId = generateDocId('media');
      await saveEntityDoc(
        'gallery',
        docId,
        {
          titleEn: selectedFile.name.replace(/\.[^.]+$/, '').slice(0, 140),
          titleAr: selectedFile.name.replace(/\.[^.]+$/, '').slice(0, 140),
          category,
          imageUrl: uploaded.secureUrl,
          publicId: uploaded.publicId,
          format: uploaded.format,
          bytes: uploaded.bytes,
          width: uploaded.width,
          height: uploaded.height,
          order: galleryItems.length + 1,
          isPublished: true,
        },
        true
      );
      onChange(uploaded.secureUrl, uploaded.publicId);
      setPreviewUrl('');
      setSelectedFile(null);
      if (inputRef.current) inputRef.current.value = '';
      if (onMediaCreated) await onMediaCreated();
      showToast(
        lang === 'ar' ? 'تم رفع الصورة وحفظ مرجعها بنجاح.' : 'Image uploaded to Cloudinary and saved.',
        'success'
      );
    } catch (err) {
      const msg =
        err instanceof Error && err.message === 'CLOUDINARY_NOT_CONFIGURED'
          ? lang === 'ar'
            ? 'يرجى إعداد Cloud Name و Unsigned Upload Preset في إعدادات الموقع أو .env أولاً.'
            : 'Configure Cloudinary Cloud Name & Unsigned Upload Preset in Website Settings or .env first.'
          : lang === 'ar'
            ? 'فشل رفع الصورة إلى Cloudinary.'
            : 'Cloudinary upload failed.';
      showToast(msg, 'error');
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="space-y-3 p-4 rounded-xl bg-[#080D1B] border border-white/10">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-300">{label}</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setShowPicker((p) => !p)}
            className="text-xs px-2.5 py-1 rounded-md border border-white/15 text-slate-300 hover:text-white transition-colors"
          >
            {lang === 'ar' ? 'اختيار من المعرض' : 'Choose from Gallery'}
          </button>
          {value && (
            <button
              type="button"
              onClick={() => onChange('', '')}
              className="text-xs px-2.5 py-1 rounded-md border border-red-500/30 text-red-300 hover:bg-red-500/10 inline-flex items-center gap-1"
            >
              <Trash2 className="w-3 h-3" />
              <span>{lang === 'ar' ? 'إزالة' : 'Clear'}</span>
            </button>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-12 gap-4 items-center">
        <div className="sm:col-span-4 aspect-[4/3] rounded-lg overflow-hidden bg-[#101B35] border border-white/10">
          {previewUrl ? (
            <img src={previewUrl} alt="Upload preview" className="w-full h-full object-cover" />
          ) : (
            <SafeImage src={value} alt={label} widthHint={500} />
          )}
        </div>

        <div className="sm:col-span-8 space-y-2.5">
          <input
            type="url"
            value={value}
            onChange={(e) => onChange(e.target.value, '')}
            placeholder="https://res.cloudinary.com/..."
            className="w-full px-3 py-2 text-xs bg-[#0B1020] border border-white/15 rounded-lg text-white focus:border-[#299BFF] outline-none"
          />

          <div className="flex flex-wrap items-center gap-2">
            <label className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#101B35] border border-white/15 rounded-lg text-slate-200 hover:border-[#299BFF] cursor-pointer">
              <ImagePlus className="w-3.5 h-3.5 text-[#299BFF]" />
              <span>{lang === 'ar' ? 'اختيار ملف (JPG/PNG/WEBP)' : 'Select Image (JPG/PNG/WEBP)'}</span>
              <input
                ref={inputRef}
                type="file"
                accept=".jpg,.jpeg,.png,.webp,image/jpeg,image/png,image/webp"
                onChange={handleFileSelect}
                className="sr-only"
              />
            </label>

            {selectedFile && (
              <button
                type="button"
                disabled={uploading}
                onClick={handleUploadConfirm}
                className="inline-flex items-center gap-1.5 px-3 py-2 text-xs font-semibold bg-[#299BFF] text-[#080D1B] rounded-lg hover:bg-[#52AEFF] disabled:opacity-60"
              >
                {uploading ? (
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                ) : (
                  <UploadCloud className="w-3.5 h-3.5" />
                )}
                <span>{uploading ? (lang === 'ar' ? 'جارٍ الرفع...' : 'Uploading...') : lang === 'ar' ? 'تأكيد الرفع' : 'Upload to Cloudinary'}</span>
              </button>
            )}
          </div>
          <p className="text-[11px] text-slate-400">
            {lang === 'ar'
              ? 'الحد الأقصى 5 ميجابايت. الصيغ المسموحة: JPG, JPEG, PNG, WEBP.'
              : 'Max 5 MB. Allowed formats: JPG, JPEG, PNG, WEBP.'}
          </p>
        </div>
      </div>

      {showPicker && (
        <div className="pt-3 border-t border-white/10">
          <div className="grid grid-cols-3 sm:grid-cols-5 gap-2 max-h-48 overflow-y-auto">
            {galleryItems.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  onChange(item.imageUrl, item.publicId);
                  setShowPicker(false);
                }}
                className="aspect-[4/3] rounded-md overflow-hidden border border-white/15 hover:border-[#299BFF] transition-colors"
                title={lang === 'ar' ? item.titleAr : item.titleEn}
              >
                <SafeImage src={item.imageUrl} alt={item.titleEn} widthHint={300} />
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
