import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Check, ChevronDown, Info } from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { useStudio } from '../context/StudioContext';
import { getServicesByCategory } from '../shared/studioLogic';
import type { ServiceOffering } from '../shared/studioTypes';

function ServicePackageCard({
  item,
  highlighted = false,
}: {
  item: ServiceOffering;
  highlighted?: boolean;
}) {
  const [expanded, setExpanded] = useState(true);

  return (
    <article
      className={`flex flex-col justify-between rounded-2xl p-6 sm:p-7 border transition-colors ${
        highlighted
          ? 'bg-white border-[#2563EB]/50 shadow-sm'
          : 'bg-white border-[#E2E8F0]'
      }`}
    >
      <div className="space-y-4">
        <div className="space-y-1.5">
          {item.badgeText && (
            <p className="text-xs font-semibold text-[#7C3AED]">{item.badgeText}</p>
          )}
          <h3 className="font-display text-lg font-bold text-[#111827]">{item.name}</h3>
          <p className="text-sm text-[#64748B] leading-relaxed">{item.description}</p>
        </div>

        <div className="pt-2 pb-4 border-b border-[#E2E8F0]">
          <div className="flex items-baseline gap-1.5">
            <span className="font-display font-mono-tabular text-3xl font-extrabold text-[#111827]">
              {item.priceDisplay}
            </span>
            {item.unit && (
              <span className="text-sm font-medium text-[#64748B]">{item.unit}</span>
            )}
          </div>
          {(item.regularValueDisplay || item.savingsDisplay || item.renewalNote) && (
            <div className="mt-2 space-y-0.5 text-xs text-[#64748B]">
              {item.regularValueDisplay && (
                <p>
                  Regular Value:{' '}
                  <span className="font-mono-tabular line-through">
                    {item.regularValueDisplay}
                  </span>
                </p>
              )}
              {item.savingsDisplay && (
                <p className="font-semibold text-[#2563EB]">
                  Package Savings: <span className="font-mono-tabular">{item.savingsDisplay}</span>
                </p>
              )}
              {item.renewalNote && <p className="font-medium">{item.renewalNote}</p>}
            </div>
          )}
        </div>

        {item.features.length > 0 && (
          <div>
            <button
              type="button"
              onClick={() => setExpanded((prev) => !prev)}
              aria-expanded={expanded}
              className="flex items-center justify-between w-full text-xs font-semibold text-[#64748B] hover:text-[#111827] py-1"
            >
              <span>Included Deliverables ({item.features.length})</span>
              <ChevronDown
                className={`w-4 h-4 transition-transform ${expanded ? 'rotate-180' : ''}`}
                aria-hidden="true"
              />
            </button>
            {expanded && (
              <ul className="mt-3 space-y-2.5">
                {item.features.map((feat, idx) => (
                  <li
                    key={`${item.id}-feat-${idx}`}
                    className="flex items-start gap-2.5 text-sm text-[#111827]"
                  >
                    <Check
                      className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5"
                      aria-hidden="true"
                    />
                    <span>{feat}</span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        )}
      </div>

      <div className="mt-6 pt-4">
        <Link
          to={`/contact?service=${encodeURIComponent(item.name)}`}
          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-[#2563EB] hover:text-white hover:border-[#2563EB] text-sm font-semibold text-[#111827] transition-colors whitespace-nowrap"
        >
          <span>Request This Service</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}

export function ServicesPage() {
  const { data } = useStudio();
  const { services, siteContent } = data;
  const [termsOpen, setTermsOpen] = useState(false);

  const aiAdsAll = getServicesByCategory(services, 'ai-ugc-advertising');
  const aiIndividual = aiAdsAll.filter((s) => s.subGroup === 'Individual Services');
  const aiPackages = aiAdsAll.filter((s) => s.subGroup !== 'Individual Services');

  const webAll = getServicesByCategory(services, 'website-development');
  const webSingle = webAll.filter((s) => s.subGroup.includes('SINGLE-PAGE'));
  const webMulti = webAll.filter((s) => s.subGroup.includes('MULTI-PAGE'));
  const web3d = webAll.filter((s) => s.subGroup.includes('3D / ANIMATED'));

  const socialAll = getServicesByCategory(services, 'social-media-growth');
  const smmFollowers = socialAll.filter((s) =>
    s.subGroup.includes('Facebook Followers')
  );
  const smmReactions = socialAll.filter((s) =>
    s.subGroup.includes('Facebook Reactions')
  );
  const smmManagement = socialAll.filter((s) =>
    s.subGroup.includes('SOCIAL MEDIA MANAGEMENT')
  );
  const smmAudit = socialAll.filter((s) => s.subGroup.includes('PAGE AUDIT'));

  const allInOne = getServicesByCategory(services, 'all-in-one-packages');

  return (
    <>
      <PageMeta
        title="Services & BDT Pricing — Bashar AI Studio"
        description="Complete service catalogue in BDT: AI UGC advertising, website development, social media growth, and all-in-one digital business packages."
      />

      {/* Page Hero */}
      <section className="bg-white border-b border-[#E2E8F0] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl space-y-4">
            <p className="text-xs font-semibold text-[#2563EB]">
              Complete Service Catalogue · Bangladeshi Taka (৳ / BDT)
            </p>
            <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827]">
              Transparent Packages Built for Business Growth.
            </h1>
            <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
              Choose individual creative deliverables, standalone websites, monthly social media management, or bundled all-in-one packages.
            </p>
          </div>

          <nav
            aria-label="Service sections"
            className="mt-8 flex flex-wrap gap-2"
          >
            {[
              { href: '#ai-ugc-advertising', label: '01. AI UGC Advertising' },
              { href: '#website-development', label: '02. Website Development' },
              { href: '#social-media-growth', label: '03. Social Media Growth' },
              { href: '#all-in-one-packages', label: '04. All-in-One Packages' },
            ].map((anchor) => (
              <a
                key={anchor.href}
                href={anchor.href}
                className="px-3.5 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] text-xs sm:text-sm font-medium text-[#111827] transition-colors whitespace-nowrap"
              >
                {anchor.label}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {/* SERVICE 01 — AI UGC ADVERTISING */}
      <section id="ai-ugc-advertising" className="py-16 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono-tabular font-semibold text-[#2563EB]">
              SERVICE 01
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827]">
              AI UGC Advertising
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              AI-powered advertising content that helps brands attract customers and promote products.
            </p>
          </div>

          {aiIndividual.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Individual Services
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {aiIndividual.map((svc) => (
                  <ServicePackageCard key={svc.id} item={svc} />
                ))}
              </div>
            </div>
          )}

          {aiPackages.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-lg font-bold text-[#111827]">
                Advertising Packages
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {aiPackages.map((pkg, idx) => (
                  <ServicePackageCard
                    key={pkg.id}
                    item={pkg}
                    highlighted={idx === 1}
                  />
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SERVICE 02 — WEBSITE DEVELOPMENT */}
      <section
        id="website-development"
        className="py-16 sm:py-20 bg-white border-y border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono-tabular font-semibold text-[#2563EB]">
              SERVICE 02
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827]">
              Website Development
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              Professional, responsive and visually engaging websites to establish your digital presence.
            </p>
          </div>

          {[
            {
              heading: 'A. Single-Page Website',
              items: webSingle,
              highlights: [
                'Single-page website',
                'Responsive design',
                'Professional layout',
                'Basic business information',
              ],
            },
            {
              heading: 'B. Multi-Page Website',
              items: webMulti,
              highlights: [
                'Multiple website pages',
                'Responsive design',
                'Professional navigation',
                'Multiple business sections',
              ],
            },
            {
              heading: 'C. 3D / Animated Website',
              items: web3d,
              highlights: [
                '3D visual elements',
                'Animated interactions',
                'Premium UI/UX',
                'Advanced visual presentation',
                'Responsive design',
              ],
            },
          ].map((tier) =>
            tier.items.length > 0 ? (
              <div
                key={tier.heading}
                className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-6 sm:p-8 space-y-6"
              >
                <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-[#E2E8F0] pb-5">
                  <div>
                    <h3 className="font-display text-xl font-bold text-[#111827]">
                      {tier.heading}
                    </h3>
                    <p className="text-xs font-medium text-[#64748B] mt-1">
                      Domain &amp; Hosting Renewal: <span className="font-mono-tabular">৳500/month</span>
                    </p>
                  </div>
                  <div className="flex flex-wrap gap-x-4 gap-y-1 text-xs text-[#64748B]">
                    {tier.highlights.map((h) => (
                      <span key={h} className="inline-flex items-center gap-1.5">
                        <Check className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                        <span>{h}</span>
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
                  {tier.items.map((option) => (
                    <ServicePackageCard key={option.id} item={option} />
                  ))}
                </div>
              </div>
            ) : null
          )}
        </div>
      </section>

      {/* SERVICE 03 — SOCIAL MEDIA GROWTH */}
      <section id="social-media-growth" className="py-16 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono-tabular font-semibold text-[#2563EB]">
              SERVICE 03
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827]">
              Social Media Growth
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              Build your online presence, improve engagement and manage your social media professionally.
            </p>
          </div>

          {/* A. SMM PANEL SERVICES */}
          {(smmFollowers.length > 0 || smmReactions.length > 0) && (
            <div className="space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <h3 className="font-display text-xl font-bold text-[#111827]">
                  A. SMM Panel Services
                </h3>
                <p className="inline-flex items-center gap-1.5 text-xs text-[#64748B]">
                  <Info className="w-4 h-4 text-[#2563EB] shrink-0" aria-hidden="true" />
                  <span>Delivery and refill availability depend on the service provider.</span>
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                {smmFollowers.length > 0 && (
                  <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
                    <h4 className="font-display text-base font-bold text-[#111827]">
                      Facebook Followers
                    </h4>
                    <div className="divide-y divide-[#E2E8F0]">
                      {smmFollowers.map((item) => (
                        <div
                          key={item.id}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#111827]">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              {item.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-mono-tabular text-base font-bold text-[#111827]">
                              {item.priceDisplay}
                              <span className="text-xs font-normal text-[#64748B]">
                                {item.unit}
                              </span>
                            </span>
                            <Link
                              to={`/contact?service=${encodeURIComponent('SMM Panel Services')}`}
                              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-semibold text-[#111827]"
                            >
                              Order
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}

                {smmReactions.length > 0 && (
                  <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
                    <h4 className="font-display text-base font-bold text-[#111827]">
                      Facebook Reactions
                    </h4>
                    <div className="divide-y divide-[#E2E8F0]">
                      {smmReactions.map((item) => (
                        <div
                          key={item.id}
                          className="py-4 first:pt-0 last:pb-0 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                        >
                          <div>
                            <p className="text-sm font-semibold text-[#111827]">
                              {item.name}
                            </p>
                            <p className="text-xs text-[#64748B] mt-0.5">
                              {item.description}
                            </p>
                          </div>
                          <div className="flex items-center gap-3 shrink-0">
                            <span className="font-mono-tabular text-base font-bold text-[#111827]">
                              {item.priceDisplay}
                              <span className="text-xs font-normal text-[#64748B]">
                                {item.unit}
                              </span>
                            </span>
                            <Link
                              to={`/contact?service=${encodeURIComponent('SMM Panel Services')}`}
                              className="px-3 py-1.5 rounded-lg border border-[#E2E8F0] hover:border-[#2563EB] text-xs font-semibold text-[#111827]"
                            >
                              Order
                            </Link>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* B. SOCIAL MEDIA MANAGEMENT */}
          {smmManagement.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-[#111827]">
                B. Social Media Management
              </h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                {smmManagement.map((plan, idx) => (
                  <ServicePackageCard
                    key={plan.id}
                    item={plan}
                    highlighted={idx === 1}
                  />
                ))}
              </div>
            </div>
          )}

          {/* C. PAGE AUDIT */}
          {smmAudit.length > 0 && (
            <div className="space-y-4">
              <h3 className="font-display text-xl font-bold text-[#111827]">
                C. Page Audit
              </h3>
              <div className="grid grid-cols-1 gap-6">
                {smmAudit.map((audit) => (
                  <div
                    key={audit.id}
                    className="rounded-2xl bg-white border border-[#7C3AED]/35 p-6 sm:p-8 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                  >
                    <div className="space-y-3 max-w-2xl">
                      <p className="text-xs font-semibold text-[#7C3AED]">
                        Limited Promotional Offer — First Client Only
                      </p>
                      <h4 className="font-display text-2xl font-bold text-[#111827]">
                        {audit.name}
                      </h4>
                      <p className="text-sm text-[#64748B]">{audit.description}</p>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 pt-1">
                        {audit.features.map((f) => (
                          <div
                            key={f}
                            className="flex items-center gap-2 text-sm text-[#111827]"
                          >
                            <Check
                              className="w-4 h-4 text-[#7C3AED] shrink-0"
                              aria-hidden="true"
                            />
                            <span>{f}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <Link
                      to="/contact?service=Other"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3 rounded-lg bg-[#7C3AED] hover:bg-[#6D28D9] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
                    >
                      <span>Claim First-Client Audit</span>
                      <ArrowRight className="w-4 h-4" aria-hidden="true" />
                    </Link>
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>
      </section>

      {/* SERVICE 04 — ALL-IN-ONE BUSINESS PACKAGES */}
      <section
        id="all-in-one-packages"
        className="py-16 sm:py-20 bg-white border-y border-[#E2E8F0]"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="max-w-2xl space-y-2">
            <p className="text-xs font-mono-tabular font-semibold text-[#2563EB]">
              SERVICE 04
            </p>
            <h2 className="font-display text-2xl sm:text-3xl font-bold text-[#111827]">
              All-in-One Business Packages
            </h2>
            <p className="text-sm sm:text-base text-[#64748B]">
              Complete digital solutions for businesses looking to establish, grow and strengthen their online presence.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {allInOne.map((pkg, idx) => (
              <ServicePackageCard
                key={pkg.id}
                item={pkg}
                highlighted={idx === 1}
              />
            ))}
          </div>
        </div>
      </section>

      {/* EXPANDABLE TERMS & CONDITIONS + CLOSING CTA */}
      <section className="py-16 bg-white border-t border-[#E2E8F0]">
        <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden">
            <button
              type="button"
              onClick={() => setTermsOpen((prev) => !prev)}
              aria-expanded={termsOpen}
              className="w-full px-6 py-5 flex items-center justify-between gap-4 text-left hover:bg-slate-100/60 transition-colors"
            >
              <div>
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Important Service Notes &amp; Terms &amp; Conditions
                </h2>
                <p className="text-xs text-[#64748B] mt-0.5">
                  Click to view billing, renewal, revision, and project scope terms
                </p>
              </div>
              <ChevronDown
                className={`w-5 h-5 text-[#64748B] shrink-0 transition-transform ${
                  termsOpen ? 'rotate-180 text-[#2563EB]' : ''
                }`}
                aria-hidden="true"
              />
            </button>

            {termsOpen && (
              <div className="px-6 pb-6 pt-2 border-t border-[#E2E8F0]">
                <ol className="space-y-2.5 text-sm text-[#111827] list-decimal list-inside">
                  {siteContent.termsAndConditions.map((note, idx) => (
                    <li key={idx} className="leading-relaxed">
                      {note}
                    </li>
                  ))}
                </ol>
              </div>
            )}
          </div>

          <div className="rounded-2xl bg-[#111827] text-white p-8 sm:p-12 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <h2 className="font-display text-2xl sm:text-3xl font-bold tracking-tight">
              {siteContent.servicesClosingText}
            </h2>
            <Link
              to="/contact"
              className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap shrink-0"
            >
              <span>Start Your Project</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>
        </div>
      </section>
    </>
  );
}
