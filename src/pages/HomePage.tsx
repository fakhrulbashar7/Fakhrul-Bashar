import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  ArrowRight,
  CheckCircle2,
  Globe,
  Layers,
  Megaphone,
  TrendingUp,
} from 'lucide-react';
import { motion } from 'motion/react';
import { FaqAccordion } from '../components/FaqAccordion';
import { PageMeta } from '../components/PageMeta';
import { PortfolioLightbox } from '../components/PortfolioLightbox';
import { ResilientImage } from '../components/ResilientImage';
import { useStudio } from '../context/StudioContext';
import { filterPortfolioItems } from '../shared/studioLogic';
import type { PortfolioItem } from '../shared/studioTypes';

const WHY_CHOOSE_US = [
  {
    number: '01.',
    title: 'AI-Powered Creativity',
    description:
      'Production-ready creator-style video ads, cinematic commercials, and studio-grade product visuals crafted with modern AI workflows.',
  },
  {
    number: '02.',
    title: 'Modern Digital Solutions',
    description:
      'Clean architecture spanning responsive single-page sites, multi-page business platforms, and interactive 3D web experiences.',
  },
  {
    number: '03.',
    title: 'Affordable Service Packages',
    description:
      'Transparent BDT pricing tailored for Bangladeshi startups, local businesses, personal brands, and growing e-commerce stores.',
  },
  {
    number: '04.',
    title: 'Creative & Strategic Thinking',
    description:
      'Every ad creative, page section, and content plan is built to communicate value clearly and attract real customers.',
  },
  {
    number: '05.',
    title: 'Responsive Website Experiences',
    description:
      'Tested across mobile, tablet, and desktop viewports so visitors experience fast, legible, and intuitive navigation everywhere.',
  },
  {
    number: '06.',
    title: 'Business-Focused Approach',
    description:
      'Focused on practical business growth—from initial page audits and brand consistency to conversion-oriented lead capture.',
  },
];

export function HomePage() {
  const { data } = useStudio();
  const { siteContent, portfolioCategories, portfolioItems, testimonials, faqs } = data;
  const [selectedCategory, setSelectedCategory] = useState('All');
  const [lightboxItem, setLightboxItem] = useState<PortfolioItem | null>(null);

  const featuredPortfolio = useMemo(() => {
    const filtered = filterPortfolioItems(portfolioItems, selectedCategory);
    return filtered.slice(0, 4);
  }, [portfolioItems, selectedCategory]);

  const servicePillars = [
    {
      index: '01.',
      title: 'AI UGC Advertising',
      description:
        'Creator-style video ads, cinematic brand commercials, and AI product photography starting from ৳200/image.',
      icon: Megaphone,
      to: '/services#ai-ugc-advertising',
      startingAt: 'From ৳200',
    },
    {
      index: '02.',
      title: 'Website Development',
      description:
        'Responsive single-page, multi-page, and 3D animated websites with optional domain, hosting, and backend.',
      icon: Globe,
      to: '/services#website-development',
      startingAt: 'From ৳1,999',
    },
    {
      index: '03.',
      title: 'Social Media Growth',
      description:
        'Structured monthly content management plans, SMM panel services, and a free initial page audit for our first client.',
      icon: TrendingUp,
      to: '/services#social-media-growth',
      startingAt: 'From ৳3,000/mo',
    },
    {
      index: '04.',
      title: 'All-in-One Business Solutions',
      description:
        'Bundled launch, growth, and premium digital presence packages combining web development and AI ads.',
      icon: Layers,
      to: '/services#all-in-one-packages',
      startingAt: 'From ৳3,299',
    },
  ];

  return (
    <>
      <PageMeta
        title="Bashar AI Studio — Building Digital Experiences That Matters"
        description="We combine artificial intelligence, creativity and technology to help businesses build their digital presence, attract customers and grow smarter."
      />

      {/* HERO SECTION */}
      <section className="relative overflow-hidden bg-white border-b border-[#E2E8F0]">
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_top_right,rgba(37,99,235,0.06),transparent_48%),radial-gradient(circle_at_bottom_left,rgba(124,58,237,0.04),transparent_45%)] pointer-events-none"
        />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 lg:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-10 items-center">
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6 space-y-6"
            >
              <p className="text-xs sm:text-sm font-semibold tracking-wide text-[#2563EB]">
                Digital Solutions Studio · Dhaka, Bangladesh
              </p>

              <h1
                className="font-display font-extrabold tracking-tight text-[#111827] leading-[1.08]"
                style={{
                  fontSize: 'clamp(2.25rem, 4vw, 3.6rem)',
                  textWrap: 'balance',
                }}
              >
                {siteContent.heroHeadline}
              </h1>

              <p className="text-base sm:text-lg text-[#64748B] leading-relaxed max-w-xl">
                {siteContent.heroSubheadline}
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <Link
                  to="/services"
                  className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap shadow-sm"
                >
                  <span>{siteContent.heroPrimaryCta}</span>
                  <ArrowRight className="w-4 h-4" aria-hidden="true" />
                </Link>
                <Link
                  to="/contact"
                  className="inline-flex items-center justify-center px-6 py-3.5 rounded-lg border border-[#E2E8F0] bg-white hover:bg-[#F8FAFC] text-[#111827] text-sm font-semibold transition-colors whitespace-nowrap"
                >
                  {siteContent.heroSecondaryCta}
                </Link>
              </div>
            </motion.div>

            {/* Architectural Digital Showcase Visual (No human portraits) */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.45, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
              className="lg:col-span-6"
            >
              <div className="relative rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-6 shadow-sm">
                {/* Browser preview frame */}
                <div className="rounded-xl border border-[#E2E8F0] bg-white overflow-hidden">
                  <div className="px-4 py-2.5 border-b border-[#E2E8F0] flex items-center justify-between bg-[#F8FAFC]">
                    <div className="flex items-center gap-1.5" aria-hidden="true">
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                      <span className="w-2.5 h-2.5 rounded-full bg-slate-300" />
                    </div>
                    <span className="text-xs font-mono-tabular text-[#64748B]">
                      basharaistudio.com
                    </span>
                    <span className="text-xs font-medium text-[#2563EB]">Studio Preview</span>
                  </div>

                  <div className="aspect-[16/10] w-full overflow-hidden bg-slate-100">
                    <ResilientImage
                      src="/src/assets/images/portfolio_web_saas_1796448755113.jpg"
                      alt="Responsive website and digital product interface showcase"
                      fallbackTitle="Website Development Preview"
                      priority
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>

                {/* Coordinated lower service preview strip (clean grid, zero overlap/clip) */}
                <div className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <Link
                    to="/services#ai-ugc-advertising"
                    className="group flex items-center gap-3.5 p-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                      <ResilientImage
                        src="/src/assets/images/portfolio_ai_ad_skincare_1796448753309.jpg"
                        alt="AI UGC product ad visual"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#64748B] truncate">
                        AI UGC Advertising
                      </p>
                      <p className="text-sm font-bold text-[#111827] font-mono-tabular">
                        ৳500/ad · ৳200/image
                      </p>
                    </div>
                  </Link>

                  <Link
                    to="/services#all-in-one-packages"
                    className="group flex items-center gap-3.5 p-3.5 rounded-xl bg-white border border-[#E2E8F0] hover:border-[#7C3AED]/40 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-lg overflow-hidden shrink-0 bg-slate-100">
                      <ResilientImage
                        src="/src/assets/images/portfolio_product_watch_1796448753259.jpg"
                        alt="Commercial product photography preview"
                        className="w-full h-full object-cover"
                      />
                    </div>
                    <div className="min-w-0">
                      <p className="text-xs font-medium text-[#64748B] truncate">
                        Business Launch Bundle
                      </p>
                      <p className="text-sm font-bold text-[#111827] font-mono-tabular">
                        ৳3,299 · Save ৳300
                      </p>
                    </div>
                  </Link>
                </div>
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      {/* TRUST / POSITIONING & FEATURED SERVICES */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold text-[#2563EB]">Core Capabilities</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
              {siteContent.trustHeadline}
            </h2>
            <p className="text-base text-[#64748B] leading-relaxed">
              Four focused service disciplines built to help startups, local businesses, and personal brands establish a credible digital presence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
            {servicePillars.map((pillar) => {
              const Icon = pillar.icon;
              return (
                <Link
                  key={pillar.index}
                  to={pillar.to}
                  className="group flex flex-col justify-between p-6 rounded-2xl bg-white border border-[#E2E8F0] hover:border-[#2563EB]/40 hover:shadow-md transition-all duration-200"
                >
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <div className="w-10 h-10 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                        <Icon className="w-5 h-5" aria-hidden="true" />
                      </div>
                      <span className="text-xs font-mono-tabular font-medium text-[#64748B]">
                        {pillar.index}
                      </span>
                    </div>
                    <h3 className="font-display text-lg font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                      {pillar.title}
                    </h3>
                    <p className="text-sm text-[#64748B] leading-relaxed">
                      {pillar.description}
                    </p>
                  </div>

                  <div className="mt-6 pt-4 border-t border-[#E2E8F0] flex items-center justify-between text-xs font-semibold">
                    <span className="font-mono-tabular text-[#111827]">
                      {pillar.startingAt}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[#2563EB]">
                      <span>View Plans</span>
                      <ArrowRight
                        className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5"
                        aria-hidden="true"
                      />
                    </span>
                  </div>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* FEATURED PORTFOLIO WITH CATEGORY FILTERS */}
      <section className="py-20 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
            <div className="space-y-2 max-w-xl">
              <p className="text-xs font-semibold text-[#2563EB]">Selected Showcase</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
                Featured Portfolio
              </h2>
              <p className="text-sm sm:text-base text-[#64748B]">
                Explore sample creative deliverables across AI advertising, photography, web design, and brand identity.
              </p>
            </div>

            <Link
              to="/portfolio"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#2563EB] hover:text-[#1D4ED8] whitespace-nowrap self-start lg:self-auto"
            >
              <span>Open Full Gallery</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          {/* Interactive Category Filter Buttons */}
          <div
            role="group"
            aria-label="Filter featured portfolio by category"
            className="flex flex-wrap items-center gap-2 mb-8"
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
                      ? 'bg-[#111827] text-white'
                      : 'bg-[#F8FAFC] text-[#64748B] border border-[#E2E8F0] hover:text-[#111827]'
                  }`}
                >
                  {category}
                </button>
              );
            })}
          </div>

          {featuredPortfolio.length === 0 ? (
            <div className="p-10 rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] text-center text-sm text-[#64748B]">
              No portfolio items found in this category yet.
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredPortfolio.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxItem(item)}
                  className="group text-left rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden hover:border-[#2563EB]/40 transition-all duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
                >
                  <div className="aspect-[4/3] w-full overflow-hidden bg-slate-100">
                    <ResilientImage
                      src={item.imageUrl}
                      alt={item.title}
                      fallbackTitle={item.title}
                      autoFitPortrait
                      className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-[1.02]"
                    />
                  </div>
                  <div className="p-5 sm:p-6 bg-white border-t border-[#E2E8F0] space-y-1.5">
                    <p className="text-xs font-medium text-[#2563EB]">{item.category}</p>
                    <h3 className="font-display text-lg font-bold text-[#111827] group-hover:text-[#2563EB] transition-colors">
                      {item.title}
                    </h3>
                    <p className="text-sm text-[#64748B] line-clamp-2">{item.description}</p>
                  </div>
                </button>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* WHY CHOOSE US */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl space-y-3 mb-12">
            <p className="text-xs font-semibold text-[#7C3AED]">Studio Standards</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
              Why Businesses Choose Bashar AI Studio
            </h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-8 gap-y-10">
            {WHY_CHOOSE_US.map((item) => (
              <div
                key={item.number}
                className="pt-5 border-t border-[#E2E8F0] space-y-2.5"
              >
                <div className="flex items-center justify-between">
                  <span className="text-xs font-mono-tabular font-semibold text-[#2563EB]">
                    {item.number}
                  </span>
                  <CheckCircle2 className="w-4 h-4 text-[#64748B]" aria-hidden="true" />
                </div>
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  {item.title}
                </h3>
                <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* CLIENT TESTIMONIALS */}
      <section className="py-20 bg-white border-y border-[#E2E8F0]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-12">
            <div className="space-y-2 max-w-2xl">
              <p className="text-xs font-semibold text-[#2563EB]">Client Feedback</p>
              <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
                Client Testimonials
              </h2>
              <p className="text-sm sm:text-base text-[#64748B]">
                {testimonials.some((t) => t.isSamplePlaceholder)
                  ? 'Verified client reviews are added here as projects are delivered. Sample placeholders below are clearly labeled and editable from the Admin Dashboard.'
                  : 'Feedback from clients who partnered with Bashar AI Studio on social media ads, websites, and content growth.'}
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {testimonials.map((t) => (
              <article
                key={t.id}
                className="flex flex-col justify-between p-6 rounded-2xl bg-[#F8FAFC] border border-[#E2E8F0] space-y-5"
              >
                <div className="space-y-3">
                  <div className="text-xs text-[#64748B] flex flex-wrap items-center gap-2">
                    <span>{t.projectType}</span>
                    {t.isSamplePlaceholder && (
                      <>
                        <span aria-hidden="true">·</span>
                        <span className="font-medium text-[#7C3AED]">
                          Sample Placeholder
                        </span>
                      </>
                    )}
                  </div>
                  <p className="text-sm sm:text-base text-[#111827] leading-relaxed">
                    &ldquo;{t.quote}&rdquo;
                  </p>
                </div>

                <div className="pt-4 border-t border-[#E2E8F0]">
                  <p className="text-sm font-bold text-[#111827]">{t.clientName}</p>
                  <p className="text-xs text-[#64748B]">{t.roleOrCompany}</p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* FAQ SECTION */}
      <section className="py-20 bg-[#F8FAFC]">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="space-y-3 mb-10">
            <p className="text-xs font-semibold text-[#2563EB]">Common Questions</p>
            <h2 className="font-display text-3xl sm:text-4xl font-bold tracking-tight text-[#111827]">
              Frequently Asked Questions
            </h2>
          </div>

          <FaqAccordion faqs={faqs} />
        </div>
      </section>

      {/* FINAL CTA */}
      <section className="py-20 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-2xl bg-[#111827] text-white p-8 sm:p-14 flex flex-col md:flex-row md:items-center justify-between gap-8">
            <div className="space-y-3 max-w-xl">
              <h2 className="font-display text-2xl sm:text-4xl font-bold tracking-tight text-white">
                {siteContent.finalCtaHeadline}
              </h2>
              <p className="text-sm sm:text-base text-slate-300 leading-relaxed">
                {siteContent.finalCtaText}
              </p>
            </div>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>{siteContent.finalCtaButton}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>

      <PortfolioLightbox item={lightboxItem} onClose={() => setLightboxItem(null)} />
    </>
  );
}
