import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';
import { sanitizeExternalUrl } from '../shared/studioLogic';

interface ResilientImageProps {
  src?: string;
  alt: string;
  className?: string;
  fallbackTitle?: string;
  priority?: boolean;
  autoFitPortrait?: boolean;
}

export function ResilientImage({
  src,
  alt,
  className = '',
  fallbackTitle,
  priority = false,
  autoFitPortrait = false,
}: ResilientImageProps) {
  const [failed, setFailed] = useState(false);
  const [isPortrait, setIsPortrait] = useState(false);
  const safeSrc = sanitizeExternalUrl(src);

  if (!safeSrc || failed) {
    return (
      <div
        role="img"
        aria-label={alt}
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-slate-100 via-slate-50 to-blue-50/70 text-slate-500 p-6 text-center ${className}`}
      >
        <ImageIcon className="w-7 h-7 text-slate-400 mb-2" aria-hidden="true" />
        <span className="text-xs font-medium text-slate-600 max-w-[200px] truncate">
          {fallbackTitle || alt}
        </span>
      </div>
    );
  }

  const resolvedClassName =
    autoFitPortrait && isPortrait
      ? className.replace(/\bobject-cover\b/, 'object-contain')
      : className;

  return (
    <img
      src={safeSrc}
      alt={alt}
      referrerPolicy="no-referrer"
      loading={priority ? 'eager' : 'lazy'}
      onLoad={(e) => {
        if (autoFitPortrait) {
          const img = e.currentTarget;
          const aspect = img.naturalHeight > 0 ? img.naturalWidth / img.naturalHeight : 1;
          if (img.naturalHeight >= img.naturalWidth || aspect > 1.48) {
            setIsPortrait(true);
          }
        }
      }}
      onError={() => setFailed(true)}
      className={resolvedClassName}
    />
  );
}
