import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { ArrowUpRight, Check, CheckCircle2, Copy, Mail, MessageCircle, Send } from 'lucide-react';
import { LiveTranslatorWidget } from '../components/LiveTranslatorWidget';
import { PageMeta } from '../components/PageMeta';
import { useStudio } from '../context/StudioContext';
import {
  buildWhatsAppInquiryUrl,
  formatContactMessageSummary,
  sanitizeExternalUrl,
  validateContactInquiry,
  type ContactFormInput,
} from '../shared/studioLogic';
import {
  BUDGET_RANGE_OPTIONS,
  CONTACT_SERVICE_OPTIONS,
} from '../shared/studioSeed';

export function ContactPage() {
  const { data } = useStudio();
  const { siteContent, settings } = data;
  const [searchParams] = useSearchParams();

  const [form, setForm] = useState<ContactFormInput>({
    fullName: '',
    email: '',
    brandName: '',
    whatsappNumber: '',
    servicesInterested: [],
    budgetRange: 'Not Decided Yet',
    projectDescription: '',
  });
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<keyof ContactFormInput, string>>
  >({});
  const [copiedSummary, setCopiedSummary] = useState(false);
  const [preparedMessage, setPreparedMessage] = useState<{
    summaryText: string;
    whatsappUrl: string;
  } | null>(null);

  useEffect(() => {
    const preselected = searchParams.get('service');
    if (preselected) {
      setForm((prev) => {
        if (prev.servicesInterested.length > 0) return prev;
        const matched = CONTACT_SERVICE_OPTIONS.find((opt) =>
          opt.toLowerCase().includes(preselected.toLowerCase()) ||
          preselected.toLowerCase().includes(opt.toLowerCase())
        );
        return {
          ...prev,
          servicesInterested: [matched || 'Other'],
          projectDescription: matched
            ? prev.projectDescription
            : `Interested in: ${preselected}. `,
        };
      });
    }
  }, [searchParams]);

  const toggleService = (serviceLabel: string) => {
    setForm((prev) => {
      const exists = prev.servicesInterested.includes(serviceLabel);
      return {
        ...prev,
        servicesInterested: exists
          ? prev.servicesInterested.filter((s) => s !== serviceLabel)
          : [...prev.servicesInterested, serviceLabel],
      };
    });
    setFieldErrors((prev) => ({ ...prev, servicesInterested: undefined }));
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const validation = validateContactInquiry(form);
    if (!validation.valid) {
      setFieldErrors(validation.errors);
      return;
    }

    setFieldErrors({});
    setCopiedSummary(false);
    const summaryText = formatContactMessageSummary(form);
    const whatsappUrl = buildWhatsAppInquiryUrl(
      settings.whatsappInternational,
      form
    );
    setPreparedMessage({ summaryText, whatsappUrl });
  };

  const handleCopySummary = async () => {
    if (!preparedMessage) return;
    try {
      await navigator.clipboard.writeText(preparedMessage.summaryText);
      setCopiedSummary(true);
    } catch {
      setCopiedSummary(false);
    }
  };

  const whatsappDigits = settings.whatsappInternational.replace(/\D/g, '');
  const safeFacebookUrl = sanitizeExternalUrl(settings.facebookUrl);

  return (
    <>
      <PageMeta
        title="Contact — Bashar AI Studio"
        description="Let's discuss your next project. Fill out the project form and send your details directly via WhatsApp or Facebook."
      />

      <section className="bg-white border-b border-[#E2E8F0] py-14 sm:py-18">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 max-w-3xl space-y-3">
          <p className="text-xs font-semibold text-[#2563EB]">Start a Project</p>
          <h1 className="font-display text-3xl sm:text-5xl font-extrabold tracking-tight text-[#111827]">
            {siteContent.contactHeadline}
          </h1>
          <p className="text-base sm:text-lg text-[#64748B] leading-relaxed">
            {siteContent.contactSubheadline}
          </p>
        </div>
      </section>

      <section className="py-14 sm:py-20 bg-[#F8FAFC]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 items-start">
            {/* Direct Contact Channels */}
            <aside className="lg:col-span-4 space-y-5">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-5">
                <h2 className="font-display text-lg font-bold text-[#111827]">
                  Direct Channels
                </h2>

                <a
                  href={`mailto:${settings.email}`}
                  className="flex items-start gap-3.5 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] transition-colors"
                >
                  <Mail className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
                  <div className="min-w-0">
                    <p className="text-xs font-semibold text-[#64748B]">Email</p>
                    <p className="text-sm font-semibold text-[#111827] break-all">
                      {settings.email}
                    </p>
                  </div>
                </a>

                <a
                  href={`https://wa.me/${whatsappDigits}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3.5 p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] transition-colors"
                >
                  <MessageCircle
                    className="w-5 h-5 text-[#2563EB] shrink-0 mt-0.5"
                    aria-hidden="true"
                  />
                  <div>
                    <p className="text-xs font-semibold text-[#64748B]">WhatsApp</p>
                    <p className="text-sm font-semibold font-mono-tabular text-[#111827]">
                      {settings.whatsappInternational}
                    </p>
                    <p className="text-xs text-[#64748B] mt-0.5">
                      Local: {settings.whatsappDisplay}
                    </p>
                  </div>
                </a>

                {safeFacebookUrl && (
                  <a
                    href={safeFacebookUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between p-4 rounded-xl bg-[#F8FAFC] border border-[#E2E8F0] hover:border-[#2563EB] transition-colors"
                  >
                    <div>
                      <p className="text-xs font-semibold text-[#64748B]">Social Profile</p>
                      <p className="text-sm font-semibold text-[#111827]">
                        Facebook Page / Profile
                      </p>
                    </div>
                    <ArrowUpRight className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                  </a>
                )}
              </div>
            </aside>

            {/* Project Form */}
            <div className="lg:col-span-8">
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8">
                {preparedMessage ? (
                  <div className="py-4 space-y-6">
                    <div className="flex items-start gap-4">
                      <div className="w-12 h-12 rounded-xl bg-emerald-50 text-emerald-700 flex items-center justify-center shrink-0">
                        <CheckCircle2 className="w-6 h-6" aria-hidden="true" />
                      </div>
                      <div className="space-y-1.5">
                        <h2 className="font-display text-2xl font-bold text-[#111827]">
                          Choose How to Send Your Project Details
                        </h2>
                        <p className="text-sm sm:text-base text-[#64748B] leading-relaxed">
                          Your project summary is ready. Send it directly using WhatsApp or Facebook below.
                        </p>
                      </div>
                    </div>

                    <div className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 sm:p-5 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <p className="text-xs font-semibold text-[#64748B]">
                          Prepared Project Message
                        </p>
                        <button
                          type="button"
                          onClick={() => void handleCopySummary()}
                          className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white hover:border-[#2563EB] text-xs font-semibold text-[#111827] transition-colors"
                        >
                          {copiedSummary ? (
                            <>
                              <Check className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                              <span>Copied</span>
                            </>
                          ) : (
                            <>
                              <Copy className="w-3.5 h-3.5 text-[#2563EB]" aria-hidden="true" />
                              <span>Copy Message</span>
                            </>
                          )}
                        </button>
                      </div>
                      <pre className="whitespace-pre-wrap font-sans text-sm text-[#111827] leading-relaxed">
                        {preparedMessage.summaryText}
                      </pre>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 pt-1">
                      <a
                        href={preparedMessage.whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                      >
                        <MessageCircle className="w-4 h-4" aria-hidden="true" />
                        <span>Send via WhatsApp</span>
                      </a>

                      {safeFacebookUrl && (
                        <a
                          href={safeFacebookUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          onClick={() => {
                            void handleCopySummary();
                          }}
                          className="inline-flex items-center justify-center gap-2 px-5 py-3.5 rounded-lg bg-[#111827] hover:bg-slate-800 text-white text-sm font-semibold transition-colors whitespace-nowrap"
                        >
                          <span>Send via Facebook</span>
                          <ArrowUpRight className="w-4 h-4" aria-hidden="true" />
                        </a>
                      )}
                    </div>

                    {copiedSummary && (
                      <p className="text-xs text-emerald-700 font-medium">
                        Message copied to your clipboard—paste it directly in Facebook or WhatsApp chat.
                      </p>
                    )}

                    <div className="pt-2 border-t border-[#E2E8F0] flex flex-wrap items-center gap-3">
                      <button
                        type="button"
                        onClick={() => {
                          setPreparedMessage(null);
                          setCopiedSummary(false);
                        }}
                        className="px-4 py-2.5 rounded-lg border border-[#E2E8F0] text-sm font-semibold text-[#111827] hover:bg-[#F8FAFC] transition-colors"
                      >
                        Edit Form Details
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          setPreparedMessage(null);
                          setCopiedSummary(false);
                          setForm({
                            fullName: '',
                            email: '',
                            brandName: '',
                            whatsappNumber: '',
                            servicesInterested: [],
                            budgetRange: 'Not Decided Yet',
                            projectDescription: '',
                          });
                        }}
                        className="px-4 py-2.5 rounded-lg text-sm font-medium text-[#64748B] hover:text-[#111827] transition-colors"
                      >
                        Clear &amp; Start Over
                      </button>
                    </div>
                  </div>
                ) : (
                  <form onSubmit={handleSubmit} noValidate className="space-y-6">
                    <div>
                      <h2 className="font-display text-xl font-bold text-[#111827]">
                        Project Details Form
                      </h2>
                      <p className="text-sm text-[#64748B] mt-1">
                        Fill in your project details below to send directly via WhatsApp or Facebook.
                      </p>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <div>
                        <label
                          htmlFor="contact-fullName"
                          className="block text-sm font-semibold text-[#111827] mb-1.5"
                        >
                          Full Name *
                        </label>
                        <input
                          id="contact-fullName"
                          type="text"
                          required
                          value={form.fullName}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, fullName: e.target.value }));
                            setFieldErrors((p) => ({ ...p, fullName: undefined }));
                          }}
                          placeholder="Your full name"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                        {fieldErrors.fullName && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.fullName}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-email"
                          className="block text-sm font-semibold text-[#111827] mb-1.5"
                        >
                          Email Address *
                        </label>
                        <input
                          id="contact-email"
                          type="email"
                          required
                          value={form.email}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, email: e.target.value }));
                            setFieldErrors((p) => ({ ...p, email: undefined }));
                          }}
                          placeholder="you@company.com"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                        {fieldErrors.email && (
                          <p className="mt-1 text-xs text-red-600">{fieldErrors.email}</p>
                        )}
                      </div>

                      <div>
                        <label
                          htmlFor="contact-brandName"
                          className="block text-sm font-semibold text-[#111827] mb-1.5"
                        >
                          Business / Brand Name
                        </label>
                        <input
                          id="contact-brandName"
                          type="text"
                          value={form.brandName}
                          onChange={(e) =>
                            setForm((p) => ({ ...p, brandName: e.target.value }))
                          }
                          placeholder="Optional"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                      </div>

                      <div>
                        <label
                          htmlFor="contact-whatsapp"
                          className="block text-sm font-semibold text-[#111827] mb-1.5"
                        >
                          WhatsApp Number *
                        </label>
                        <input
                          id="contact-whatsapp"
                          type="tel"
                          required
                          value={form.whatsappNumber}
                          onChange={(e) => {
                            setForm((p) => ({ ...p, whatsappNumber: e.target.value }));
                            setFieldErrors((p) => ({ ...p, whatsappNumber: undefined }));
                          }}
                          placeholder="01XXXXXXXXX"
                          className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                        />
                        {fieldErrors.whatsappNumber && (
                          <p className="mt-1 text-xs text-red-600">
                            {fieldErrors.whatsappNumber}
                          </p>
                        )}
                      </div>
                    </div>

                    {/* Services Interested In (multi-select) */}
                    <div>
                      <span className="block text-sm font-semibold text-[#111827] mb-2">
                        Services Interested In * (Select all that apply)
                      </span>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                        {CONTACT_SERVICE_OPTIONS.map((option) => {
                          const checked = form.servicesInterested.includes(option);
                          return (
                            <label
                              key={option}
                              className={`flex items-center gap-2.5 p-3 rounded-lg border text-sm cursor-pointer transition-colors ${
                                checked
                                  ? 'border-[#2563EB] bg-[#2563EB]/5 text-[#111827] font-medium'
                                  : 'border-[#E2E8F0] bg-[#F8FAFC] text-[#64748B] hover:text-[#111827]'
                              }`}
                            >
                              <input
                                type="checkbox"
                                checked={checked}
                                onChange={() => toggleService(option)}
                                className="w-4 h-4 rounded border-slate-300 text-[#2563EB] focus:ring-[#2563EB]"
                              />
                              <span>{option}</span>
                            </label>
                          );
                        })}
                      </div>
                      {fieldErrors.servicesInterested && (
                        <p className="mt-1.5 text-xs text-red-600">
                          {fieldErrors.servicesInterested}
                        </p>
                      )}
                    </div>

                    {/* Budget Range */}
                    <div>
                      <label
                        htmlFor="contact-budget"
                        className="block text-sm font-semibold text-[#111827] mb-1.5"
                      >
                        Budget Range *
                      </label>
                      <select
                        id="contact-budget"
                        value={form.budgetRange}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, budgetRange: e.target.value }));
                          setFieldErrors((p) => ({ ...p, budgetRange: undefined }));
                        }}
                        className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      >
                        {BUDGET_RANGE_OPTIONS.map((range) => (
                          <option key={range} value={range}>
                            {range}
                          </option>
                        ))}
                      </select>
                      {fieldErrors.budgetRange && (
                        <p className="mt-1 text-xs text-red-600">
                          {fieldErrors.budgetRange}
                        </p>
                      )}
                    </div>

                    {/* Project Description */}
                    <div>
                      <label
                        htmlFor="contact-description"
                        className="block text-sm font-semibold text-[#111827] mb-1.5"
                      >
                        Project Description *
                      </label>
                      <textarea
                        id="contact-description"
                        rows={4}
                        required
                        value={form.projectDescription}
                        onChange={(e) => {
                          setForm((p) => ({ ...p, projectDescription: e.target.value }));
                          setFieldErrors((p) => ({ ...p, projectDescription: undefined }));
                        }}
                        placeholder="Describe your product, website goals, or campaign timeline..."
                        className="w-full p-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                      />
                      {fieldErrors.projectDescription && (
                        <p className="mt-1 text-xs text-red-600">
                          {fieldErrors.projectDescription}
                        </p>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold transition-colors whitespace-nowrap"
                    >
                      <Send className="w-4 h-4" aria-hidden="true" />
                      <span>Continue to Send Options</span>
                    </button>
                  </form>
                )}
              </div>
            </div>
          </div>

          {/* Live Speech-to-Speech Translation Tool for Client Discovery */}
          <LiveTranslatorWidget />
        </div>
      </section>
    </>
  );
}
