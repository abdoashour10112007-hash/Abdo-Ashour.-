import { useEffect, useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { resolvePortfolioImage } from '../data/defaultPortfolio';
import { getOptimizedImageUrl } from '../lib/cloudinary';

interface SafeImageProps {
  src?: string;
  alt: string;
  className?: string;
  widthHint?: number;
  eager?: boolean;
  fallbackTitle?: string;
}

export function SafeImage({
  src,
  alt,
  className = 'w-full h-full object-cover',
  widthHint = 1200,
  eager = false,
  fallbackTitle,
}: SafeImageProps) {
  const [errored, setErrored] = useState(false);

  const resolved = resolvePortfolioImage(src);
  const optimized = getOptimizedImageUrl(resolved, widthHint);

  useEffect(() => {
    setErrored(false);
  }, [optimized]);

  if (!optimized || errored) {
    return (
      <div
        className="w-full h-full flex flex-col items-center justify-center bg-gradient-to-br from-[#0B1020] via-[#101B35] to-[#080D1B] text-slate-300 p-6 text-center select-none"
        role="img"
        aria-label={alt}
      >
        <ImageIcon className="w-8 h-8 text-[#299BFF]/70 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-300 max-w-[22ch] line-clamp-2">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  return (
    <img
      src={optimized}
      alt={alt}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      referrerPolicy="no-referrer"
      onError={() => setErrored(true)}
      className={className}
    />
  );
}
