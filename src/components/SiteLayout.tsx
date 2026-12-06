import React, { useEffect, useState } from 'react';
import { Link, NavLink, useLocation } from 'react-router-dom';
import { ArrowUpRight, Menu, X } from 'lucide-react';
import { useStudio } from '../context/StudioContext';
import { sanitizeExternalUrl } from '../shared/studioLogic';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Services', to: '/services' },
  { label: 'Portfolio', to: '/portfolio' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function SiteLayout({ children }: { children: React.ReactNode }) {
  const { data } = useStudio();
  const { settings } = data;
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    setMobileMenuOpen(false);
    window.scrollTo({ top: 0, behavior: 'auto' });
  }, [location.pathname]);

  const whatsappDigits = settings.whatsappInternational.replace(/\D/g, '');
  const safeFacebookUrl = sanitizeExternalUrl(settings.facebookUrl);

  return (
    <div className="min-h-screen flex flex-col bg-[#F8FAFC] text-[#111827]">
      {/* Strict 3-zone Top Bar Contract */}
      <header className="sticky top-0 z-40 border-b border-[#E2E8F0] bg-white/95 backdrop-blur-md">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
          {/* Zone 1: Single text wordmark */}
          <Link
            to="/"
            className="font-display text-lg font-bold tracking-tight text-[#111827] whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] rounded-sm"
          >
            {settings.brandName}
          </Link>

          {/* Zone 2: 5 concise single-line text links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-7"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `relative py-1 text-sm font-medium whitespace-nowrap shrink-0 transition-colors duration-150 focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#2563EB] ${
                    isActive
                      ? 'text-[#2563EB]'
                      : 'text-[#64748B] hover:text-[#111827]'
                  }`
                }
              >
                {({ isActive }) => (
                  <>
                    <span>{item.label}</span>
                    {isActive && (
                      <span
                        aria-hidden="true"
                        className="absolute inset-x-0 -bottom-[2px] h-[2px] bg-[#2563EB] rounded-full"
                      />
                    )}
                  </>
                )}
              </NavLink>
            ))}
          </nav>

          {/* Zone 3: 1 primary CTA + mobile menu toggle */}
          <div className="flex items-center gap-3 shrink-0">
            <Link
              to="/contact"
              className="hidden sm:inline-flex items-center justify-center px-4 py-2 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors duration-150 whitespace-nowrap shrink-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2563EB]"
            >
              Let&apos;s Talk
            </Link>

            <button
              type="button"
              onClick={() => setMobileMenuOpen((prev) => !prev)}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-nav-drawer"
              aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
              className="md:hidden inline-flex items-center justify-center w-11 h-11 rounded-lg border border-[#E2E8F0] text-[#111827] hover:bg-slate-50 transition-colors"
            >
              {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Navigation */}
        {mobileMenuOpen && (
          <nav
            id="mobile-nav-drawer"
            aria-label="Mobile navigation"
            className="md:hidden border-t border-[#E2E8F0] bg-white px-4 py-4 space-y-1"
          >
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                className={({ isActive }) =>
                  `flex items-center min-h-[44px] px-3 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-[#2563EB]/8 text-[#2563EB]'
                      : 'text-[#111827] hover:bg-slate-50'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="pt-2">
              <Link
                to="/contact"
                className="flex items-center justify-center w-full min-h-[44px] px-4 py-2.5 text-sm font-semibold text-white bg-[#2563EB] hover:bg-[#1D4ED8] rounded-lg transition-colors"
              >
                Let&apos;s Talk
              </Link>
            </div>
          </nav>
        )}
      </header>

      <main className="flex-1">{children}</main>

      {/* Clean Agency Footer */}
      <footer className="border-t border-[#E2E8F0] bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-14">
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-12 gap-10">
            <div className="lg:col-span-4 space-y-3">
              <Link
                to="/"
                className="font-display text-base font-extrabold tracking-tight text-[#111827] uppercase"
              >
                {settings.brandName}
              </Link>
              <p className="text-sm text-[#64748B] max-w-xs leading-relaxed">
                &ldquo;{settings.tagline}&rdquo;
              </p>
              <div className="pt-2">
                <Link
                  to="/admin"
                  className="text-xs font-medium text-[#64748B] hover:text-[#2563EB] transition-colors"
                >
                  Admin Dashboard
                </Link>
              </div>
            </div>

            <div className="lg:col-span-2 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827]">Quick Links</h3>
              <ul className="space-y-2 text-sm text-[#64748B]">
                {NAV_LINKS.map((item) => (
                  <li key={item.to}>
                    <Link
                      to={item.to}
                      className="hover:text-[#111827] transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827]">Services</h3>
              <ul className="space-y-2 text-sm text-[#64748B]">
                <li>
                  <Link
                    to="/services#ai-ugc-advertising"
                    className="hover:text-[#111827] transition-colors"
                  >
                    AI Advertising
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services#website-development"
                    className="hover:text-[#111827] transition-colors"
                  >
                    Website Development
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services#social-media-growth"
                    className="hover:text-[#111827] transition-colors"
                  >
                    Social Media Growth
                  </Link>
                </li>
                <li>
                  <Link
                    to="/services#all-in-one-packages"
                    className="hover:text-[#111827] transition-colors"
                  >
                    Business Solutions
                  </Link>
                </li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h3 className="text-sm font-semibold text-[#111827]">Contact &amp; Social</h3>
              <ul className="space-y-2 text-sm text-[#64748B]">
                <li>
                  <a
                    href={`mailto:${settings.email}`}
                    className="hover:text-[#2563EB] transition-colors break-all"
                  >
                    {settings.email}
                  </a>
                </li>
                <li>
                  <a
                    href={`https://wa.me/${whatsappDigits}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:text-[#2563EB] transition-colors font-mono-tabular"
                  >
                    WhatsApp: {settings.whatsappDisplay}
                  </a>
                </li>
                {safeFacebookUrl && (
                  <li className="pt-1">
                    <a
                      href={safeFacebookUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1 font-medium text-[#111827] hover:text-[#2563EB] transition-colors"
                    >
                      <span>Facebook</span>
                      <ArrowUpRight className="w-3.5 h-3.5" aria-hidden="true" />
                    </a>
                  </li>
                )}
              </ul>
            </div>
          </div>

          <div className="mt-12 pt-6 border-t border-[#E2E8F0] flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-[#64748B]">
            <p>{settings.footerCopyright}</p>
            <p>Currency: Bangladeshi Taka (৳ / BDT)</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
