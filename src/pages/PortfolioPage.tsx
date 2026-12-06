import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowUpRight, Maximize2, Settings2 } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { PortfolioLightbox } from '../components/PortfolioLightbox';
import { ResilientImage } from '../components/ResilientImage';
import { useStudio } from '../context/StudioContext';
import { filterPortfolioItems, sanitizeExternalUrl } from '../shared/studioLogic';
import type { PortfolioItem } from '../shared/studioTypes';

export function PortfolioPage() {
  const { data } = useStudio();
  const { portfolioCategories, portfolioItems } = data;
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  const visibleItems = useMemo(
    () => filterPortfolioItems(portfolioItems, selectedCategory),
    [portfolioItems, selectedCategory]
  );

  return (
    <>
      <PageMeta
        title="Portfolio Gallery — Bashar AI Studio"
        description="Explore AI photography and creatives, website development, and social media design work from Bashar AI Studio."
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <div className="max-w-2xl space-y-3">
            <p className="text-xs font-semibold text-[#2563EB]">Work &amp; Visual Samples</p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827]">
              Portfolio Gallery
            </h1>
            <p className="text-base text-[#64748B] leading-relaxed">
              Browse sample deliverables across our three creative and engineering disciplines. Click any project to inspect it in full view, or manage your gallery directly from the Admin Dashboard.
            </p>
          </div>

          <Link
            to="/admin?tab=portfolio"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] text-sm font-semibold text-[#111827] transition-colors whitespace-nowrap self-start lg:self-auto"
          >
            <Settings2 className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
            <span>Manage Gallery in Admin</span>
          </Link>
        </div>
      </section>

      <section className="py-14 sm:py-18 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          {/* Category Filter Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
            <div
              role="group"
              aria-label="Filter portfolio by category"
              className="flex flex-wrap items-center gap-2"
            >
              {['All', ...portfolioCategories].map((category) => {
                const active = selectedCategory === category;
                return (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-medium transition-colors whitespace-nowrap ${
                      active
                        ? 'bg-[#2563EB] text-white'
                        : 'bg-white text-[#64748B] border border-[#E2E8F0] hover:text-[#111827]'
                    }`}
                  >
                    {category}
                  </button>
                );
              })}
            </div>
            <p className="text-xs font-mono-tabular text-[#64748B]">
              Showing {visibleItems.length} {visibleItems.length === 1 ? 'project' : 'projects'}
            </p>
          </div>

          {/* Responsive Clean Grid */}
          {visibleItems.length === 0 ? (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-12 text-center space-y-4">
              <p className="text-base font-semibold text-[#111827]">
                No projects in &ldquo;{selectedCategory}&rdquo; yet.
              </p>
              <p className="text-sm text-[#64748B]">
                Upload new project images and descriptions from the Admin Dashboard.
              </p>
              <Link
                to="/admin?tab=portfolio"
                className="inline-flex items-center justify-center px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold hover:bg-[#1D4ED8] transition-colors"
              >
                Upload in Admin
              </Link>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {visibleItems.map((item) => {
                const safeProjectUrl = sanitizeExternalUrl(item.projectUrl);
                return (
                  <article
                    key={item.id}
                    className="group flex flex-col rounded-2xl bg-white border border-[#E2E8F0] overflow-hidden hover:border-[#2563EB]/40 transition-all duration-200"
                  >
                    <button
                      type="button"
                      onClick={() => setLightboxItem(item)}
                      aria-label={`Open ${item.title} in lightbox`}
                      className="relative aspect-[4/3] w-full overflow-hidden bg-slate-100 text-left focus-visible:outline-2 focus-visible:outline-inset focus-visible:outline-[#2563EB]"
                    >
                      <ResilientImage
                        src={item.imageUrl}
                        alt={item.title}
                        fallbackTitle={item.title}
                        autoFitPortrait
                        className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                      />
                      <span className="absolute bottom-3 right-3 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-slate-900/75 text-white text-xs font-medium opacity-0 group-hover:opacity-100 transition-opacity">
                        <Maximize2 className="w-3.5 h-3.5" aria-hidden="true" />
                        <span>Inspect</span>
                      </span>
                    </button>

                    <div className="p-5 sm:p-6 flex-1 flex flex-col justify-between space-y-4">
                      <div className="space-y-1.5">
                        <p className="text-xs font-medium text-[#2563EB]">
                          {item.category}
                        </p>
                        <h2 className="font-display text-lg font-bold text-[#111827]">
                          {item.title}
                        </h2>
                        <p className="text-sm text-[#64748B] leading-relaxed">
                          {item.description}
                        </p>
                      </div>

                      <div className="pt-3 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold">
                        <button
                          type="button"
                          onClick={() => setLightboxItem(item)}
                          className="text-[#111827] hover:text-[#2563EB] transition-colors"
                        >
                          View Full Size
                        </button>
                        {safeProjectUrl && (
                          <a
                            href={safeProjectUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="inline-flex items-center gap-1 text-[#2563EB] hover:underline"
                          >
                            <span>Live Link</span>
                            <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                          </a>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>
      </section>

      <PortfolioLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </>
  );
}
