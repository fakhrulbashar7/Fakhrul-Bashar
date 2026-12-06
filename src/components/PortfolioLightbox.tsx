import { useEffect } from 'react';
import { ArrowUpRight, X } from 'lucide-react';
import { sanitizeExternalUrl } from '../shared/studioLogic';
import type { PortfolioItem } from '../shared/studioTypes';
import { ResilientImage } from './ResilientImage';

interface PortfolioLightboxProps {
  item: PortfolioItem | null;
  onClose: () => void;
}

export function PortfolioLightbox({ item, onClose }: PortfolioLightboxProps) {
  useEffect(() => {
    if (!item) return;
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKey);
    return () => window.removeEventListener('keydown', handleKey);
  }, [item, onClose]);

  if (!item) return null;

  const safeProjectUrl = sanitizeExternalUrl(item.projectUrl);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={item.title}
      className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 backdrop-blur-sm p-4 sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative w-full max-w-4xl bg-white rounded-2xl border border-[#E2E8F0] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close project preview"
          className="absolute top-4 right-4 z-10 inline-flex items-center justify-center w-10 h-10 rounded-full bg-white/95 text-[#111827] border border-[#E2E8F0] shadow-sm hover:bg-slate-50 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>

        <div className="bg-slate-100 max-h-[65vh] overflow-hidden flex items-center justify-center">
          <ResilientImage
            src={item.imageUrl}
            alt={item.title}
            fallbackTitle={item.title}
            className="w-full max-h-[65vh] object-contain"
          />
        </div>

        <div className="p-6 sm:p-8 flex flex-col sm:flex-row sm:items-end justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <p className="text-xs font-medium text-[#2563EB]">{item.category}</p>
            <h3 className="font-display text-xl sm:text-2xl font-bold text-[#111827]">
              {item.title}
            </h3>
            {item.description && (
              <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                {item.description}
              </p>
            )}
          </div>

          {safeProjectUrl && (
            <a
              href={safeProjectUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors whitespace-nowrap shrink-0"
            >
              <span>Visit Project</span>
              <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
