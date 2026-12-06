import React, { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import {
  CheckCircle2,
  Database,
  Lock,
  LogOut,
  Plus,
  Save,
  Trash2,
  Upload,
} from 'lucide-react';
import { PageMeta } from '../components/PageMeta';
import { ResilientImage } from '../components/ResilientImage';
import { useStudio } from '../context/StudioContext';
import type {
  FaqItem,
  PortfolioItem,
  ServiceCategoryKey,
  ServiceOffering,
  SiteContent,
  SiteSettings,
  TestimonialItem,
} from '../shared/studioTypes';

type AdminTab =
  | 'content'
  | 'services'
  | 'portfolio'
  | 'testimonials'
  | 'faqs'
  | 'settings';

const CATEGORY_LABELS: { key: ServiceCategoryKey; label: string }[] = [
  { key: 'ai-ugc-advertising', label: '01. AI UGC Advertising' },
  { key: 'website-development', label: '02. Website Development' },
  { key: 'social-media-growth', label: '03. Social Media Growth' },
  { key: 'all-in-one-packages', label: '04. All-in-One Packages' },
];

export function AdminPage() {
  const {
    data,
    authStatus,
    adminToken,
    bootstrapAdmin,
    loginAdmin,
    logoutAdmin,
    adminFetch,
    refreshPublicData,
  } = useStudio();

  const [searchParams, setSearchParams] = useSearchParams();
  const initialTab = (searchParams.get('tab') as AdminTab) || 'content';
  const [activeTab, setActiveTab] = useState<AdminTab>(initialTab);

  // Auth form state
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authBusy, setAuthBusy] = useState(false);

  // Feedback banner
  const [statusMessage, setStatusMessage] = useState('');
  const [errorMessage, setErrorMessage] = useState('');
  const [saving, setSaving] = useState(false);

  // Local editable drafts synced from data
  const [contentDraft, setContentDraft] = useState<SiteContent>(data.siteContent);
  const [settingsDraft, setSettingsDraft] = useState<SiteSettings>(data.settings);
  const [servicesDraft, setServicesDraft] = useState<ServiceOffering[]>(data.services);
  const [categoriesDraft, setCategoriesDraft] = useState<string[]>(data.portfolioCategories);
  const [testimonialsDraft, setTestimonialsDraft] = useState<TestimonialItem[]>(
    data.testimonials
  );
  const [faqsDraft, setFaqsDraft] = useState<FaqItem[]>(data.faqs);
  const [storageInfo, setStorageInfo] = useState<{
    mode: string;
    note: string;
  } | null>(null);

  // New portfolio item form
  const [newProject, setNewProject] = useState({
    title: '',
    description: '',
    category: data.portfolioCategories[0] ?? 'AI Photography and Creatives',
    imageUrl: '',
    projectUrl: '',
    featuredOnHome: true,
  });
  const [editingPortfolioId, setEditingPortfolioId] = useState<string | null>(null);
  const [editingPortfolioDraft, setEditingPortfolioDraft] = useState<PortfolioItem | null>(
    null
  );
  const [newCategoryInput, setNewCategoryInput] = useState('');

  useEffect(() => {
    setContentDraft(data.siteContent);
    setSettingsDraft(data.settings);
    setServicesDraft(data.services);
    setCategoriesDraft(data.portfolioCategories);
    setTestimonialsDraft(data.testimonials);
    setFaqsDraft(data.faqs);
  }, [data]);

  useEffect(() => {
    const paramTab = searchParams.get('tab') as AdminTab | null;
    if (paramTab) setActiveTab(paramTab);
  }, [searchParams]);

  useEffect(() => {
    if (!authStatus.authenticated || !adminToken) return;
    void (async () => {
      const res = await adminFetch('/api/admin/overview');
      if (res.ok) {
        const json = (await res.json()) as {
          storageInfo: { mode: string; note: string };
        };
        setStorageInfo(json.storageInfo);
      }
    })();
  }, [authStatus.authenticated, adminToken, adminFetch]);

  const notify = (msg: string) => {
    setErrorMessage('');
    setStatusMessage(msg);
  };

  const fail = (msg: string) => {
    setStatusMessage('');
    setErrorMessage(msg);
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError('');
    setAuthBusy(true);
    try {
      if (authStatus.needsBootstrap) {
        if (password.trim().length < 8) {
          throw new Error('Password must be at least 8 characters long.');
        }
        if (password !== confirmPassword) {
          throw new Error('Passwords do not match.');
        }
        await bootstrapAdmin(password);
      } else {
        await loginAdmin(password);
      }
      setPassword('');
      setConfirmPassword('');
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : 'Authentication failed.');
    } finally {
      setAuthBusy(false);
    }
  };

  const uploadImageFile = async (file: File): Promise<string> => {
    const dataUrl = await new Promise<string>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve(String(reader.result));
      reader.onerror = () => reject(new Error('Failed to read selected file.'));
      reader.readAsDataURL(file);
    });

    const res = await adminFetch('/api/admin/uploads', {
      method: 'POST',
      body: JSON.stringify({ dataUrl, filename: file.name }),
    });
    const json = (await res.json()) as { url?: string; error?: string };
    if (!res.ok || !json.url) {
      throw new Error(json.error || 'Image upload failed.');
    }
    return json.url;
  };

  const handleSaveContent = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/content', {
        method: 'PUT',
        body: JSON.stringify(contentDraft),
      });
      if (!res.ok) throw new Error('Failed to save website content.');
      await refreshPublicData();
      notify('Website content updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveSettings = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/settings', {
        method: 'PUT',
        body: JSON.stringify(settingsDraft),
      });
      if (!res.ok) throw new Error('Failed to save settings.');
      await refreshPublicData();
      notify('Website settings updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveServices = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/services', {
        method: 'PUT',
        body: JSON.stringify({ services: servicesDraft }),
      });
      if (!res.ok) throw new Error('Failed to save services.');
      await refreshPublicData();
      notify('Service catalogue updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleCreatePortfolioItem = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/portfolio', {
        method: 'POST',
        body: JSON.stringify(newProject),
      });
      const json = (await res.json()) as { error?: string };
      if (!res.ok) throw new Error(json.error || 'Failed to add portfolio project.');
      await refreshPublicData();
      setNewProject({
        title: '',
        description: '',
        category: categoriesDraft[0] ?? 'AI Photography and Creatives',
        imageUrl: '',
        projectUrl: '',
        featuredOnHome: true,
      });
      notify('Portfolio project added.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Create failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleUpdatePortfolioItem = async () => {
    if (!editingPortfolioDraft) return;
    setSaving(true);
    try {
      const res = await adminFetch(`/api/admin/portfolio/${editingPortfolioDraft.id}`, {
        method: 'PUT',
        body: JSON.stringify(editingPortfolioDraft),
      });
      if (!res.ok) throw new Error('Failed to update portfolio project.');
      await refreshPublicData();
      setEditingPortfolioId(null);
      setEditingPortfolioDraft(null);
      notify('Portfolio project updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleDeletePortfolioItem = async (id: string) => {
    setSaving(true);
    try {
      const res = await adminFetch(`/api/admin/portfolio/${id}`, {
        method: 'DELETE',
      });
      if (!res.ok) throw new Error('Failed to delete portfolio project.');
      await refreshPublicData();
      notify('Portfolio project deleted.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveCategories = async (nextCats: string[]) => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/portfolio-categories', {
        method: 'PUT',
        body: JSON.stringify({ categories: nextCats }),
      });
      if (!res.ok) throw new Error('Failed to update categories.');
      await refreshPublicData();
      notify('Portfolio categories updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveTestimonials = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/testimonials', {
        method: 'PUT',
        body: JSON.stringify({ testimonials: testimonialsDraft }),
      });
      if (!res.ok) throw new Error('Failed to save testimonials.');
      await refreshPublicData();
      notify('Testimonials updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  const handleSaveFaqs = async () => {
    setSaving(true);
    try {
      const res = await adminFetch('/api/admin/faqs', {
        method: 'PUT',
        body: JSON.stringify({ faqs: faqsDraft }),
      });
      if (!res.ok) throw new Error('Failed to save FAQs.');
      await refreshPublicData();
      notify('FAQs updated.');
    } catch (err) {
      fail(err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setSaving(false);
    }
  };

  if (!authStatus.authenticated) {
    return (
      <>
        <PageMeta
          title="Admin Sign In — Bashar AI Studio"
          description="Secure studio admin authentication for Bashar AI Studio."
        />
        <section className="py-20 bg-[#F8FAFC] min-h-[75vh] flex items-center justify-center px-4">
          <div className="w-full max-w-md rounded-2xl bg-white border border-[#E2E8F0] p-7 sm:p-9 space-y-6">
            <div className="space-y-2">
              <div className="w-11 h-11 rounded-xl bg-[#2563EB]/10 text-[#2563EB] flex items-center justify-center">
                <Lock className="w-5 h-5" aria-hidden="true" />
              </div>
              <h1 className="font-display text-2xl font-bold text-[#111827]">
                {authStatus.needsBootstrap
                  ? 'Set Up Studio Admin Password'
                  : 'Admin Dashboard Sign In'}
              </h1>
              <p className="text-sm text-[#64748B] leading-relaxed">
                {authStatus.needsBootstrap
                  ? 'No ADMIN_PASSCODE environment secret is set yet. Create your initial server-verified admin password (minimum 8 characters) to claim the dashboard.'
                  : 'Enter your studio admin password to manage website content, services, portfolio uploads, testimonials, and FAQs.'}
              </p>
            </div>

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-sm font-semibold text-[#111827] mb-1.5"
                >
                  {authStatus.needsBootstrap ? 'Create Admin Password' : 'Admin Password'}
                </label>
                <input
                  id="admin-password"
                  type="password"
                  required
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter password"
                  className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                />
              </div>

              {authStatus.needsBootstrap && (
                <div>
                  <label
                    htmlFor="admin-confirm-password"
                    className="block text-sm font-semibold text-[#111827] mb-1.5"
                  >
                    Confirm Password
                  </label>
                  <input
                    id="admin-confirm-password"
                    type="password"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter password"
                    className="w-full h-11 px-3.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm text-[#111827] focus:outline-none focus:ring-2 focus:ring-[#2563EB]"
                  />
                </div>
              )}

              {authError && (
                <div
                  role="alert"
                  className="p-3 rounded-lg border border-red-200 bg-red-50 text-xs sm:text-sm text-red-700"
                >
                  {authError}
                </div>
              )}

              <button
                type="submit"
                disabled={authBusy}
                className="w-full h-11 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] disabled:opacity-60 text-white text-sm font-semibold transition-colors"
              >
                {authBusy
                  ? 'Verifying...'
                  : authStatus.needsBootstrap
                  ? 'Claim Admin Access'
                  : 'Sign In to Dashboard'}
              </button>
            </form>

            <p className="text-xs text-[#64748B] leading-relaxed">
              Sessions are verified server-side with scrypt password hashing and signed Bearer tokens held strictly in memory.
            </p>
          </div>
        </section>
      </>
    );
  }

  return (
    <>
      <PageMeta
        title="Admin Dashboard — Bashar AI Studio"
        description="Manage Bashar AI Studio content, BDT services, portfolio gallery uploads, testimonials, FAQs, and settings."
      />

      <section className="bg-white border-b border-[#E2E8F0] py-8">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="font-display text-2xl sm:text-3xl font-extrabold text-[#111827]">
              Studio Admin Dashboard
            </h1>
            <p className="text-sm text-[#64748B]">
              Manage website copy, pricing packages, uploaded portfolio images, testimonials, FAQs, and settings.
            </p>
          </div>
          <button
            type="button"
            onClick={logoutAdmin}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:bg-slate-100 text-sm font-semibold text-[#111827] whitespace-nowrap self-start sm:self-auto"
          >
            <LogOut className="w-4 h-4" aria-hidden="true" />
            <span>Sign Out</span>
          </button>
        </div>
      </section>

      <section className="py-10 bg-[#F8FAFC] min-h-[75vh]">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6">
          {storageInfo && (
            <div className="rounded-xl border border-[#E2E8F0] bg-white p-4 flex items-start gap-3 text-xs sm:text-sm text-[#64748B]">
              <Database className="w-4 h-4 text-[#2563EB] shrink-0 mt-0.5" aria-hidden="true" />
              <p>
                <strong className="text-[#111827]">Persistence Mode:</strong> {storageInfo.note}
              </p>
            </div>
          )}

          {/* Tab Navigation */}
          <div
            role="tablist"
            aria-label="Admin management sections"
            className="flex flex-wrap gap-2 border-b border-[#E2E8F0] pb-4"
          >
            {(
              [
                ['content', 'Content'],
                ['services', 'Services'],
                ['portfolio', 'Portfolio'],
                ['testimonials', 'Testimonials'],
                ['faqs', 'FAQs'],
                ['settings', 'Settings'],
              ] as [AdminTab, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={activeTab === key}
                onClick={() => {
                  setActiveTab(key);
                  setSearchParams({ tab: key });
                }}
                className={`px-4 py-2 rounded-lg text-sm font-semibold transition-colors whitespace-nowrap ${
                  activeTab === key
                    ? 'bg-[#2563EB] text-white'
                    : 'bg-white border border-[#E2E8F0] text-[#64748B] hover:text-[#111827]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>

          {statusMessage && (
            <div className="p-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-sm text-emerald-800 flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>{statusMessage}</span>
            </div>
          )}

          {errorMessage && (
            <div
              role="alert"
              className="p-3.5 rounded-xl border border-red-200 bg-red-50 text-sm text-red-700"
            >
              {errorMessage}
            </div>
          )}

          {/* CONTENT MANAGEMENT TAB */}
          {activeTab === 'content' && (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-[#111827]">
                  Website Content Management
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveContent}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" aria-hidden="true" />
                  <span>{saving ? 'Saving...' : 'Save Content'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Hero Headline
                  </label>
                  <input
                    type="text"
                    value={contentDraft.heroHeadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, heroHeadline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Trust Section Headline
                  </label>
                  <input
                    type="text"
                    value={contentDraft.trustHeadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, trustHeadline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Hero Supporting Text
                  </label>
                  <textarea
                    rows={2}
                    value={contentDraft.heroSubheadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, heroSubheadline: e.target.value }))
                    }
                    className="w-full p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Final CTA Headline
                  </label>
                  <input
                    type="text"
                    value={contentDraft.finalCtaHeadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, finalCtaHeadline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Final CTA Button Text
                  </label>
                  <input
                    type="text"
                    value={contentDraft.finalCtaButton}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, finalCtaButton: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    About Page Headline
                  </label>
                  <input
                    type="text"
                    value={contentDraft.aboutHeadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, aboutHeadline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Founder Introduction
                  </label>
                  <textarea
                    rows={2}
                    value={contentDraft.founderIntro}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, founderIntro: e.target.value }))
                    }
                    className="w-full p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div className="md:col-span-2 flex flex-col sm:flex-row sm:items-end gap-4">
                  <div className="flex-1">
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Founder Portrait Image Path / URL
                    </label>
                    <input
                      type="text"
                      value={contentDraft.founderPortraitUrl}
                      onChange={(e) =>
                        setContentDraft((p) => ({
                          ...p,
                          founderPortraitUrl: e.target.value,
                        }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                    />
                  </div>
                  <label className="inline-flex items-center gap-2 px-4 h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] text-xs font-semibold text-[#111827] cursor-pointer whitespace-nowrap">
                    <Upload className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                    <span>Upload New Portrait</span>
                    <input
                      type="file"
                      accept="image/png,image/jpeg,image/webp"
                      className="sr-only"
                      onChange={async (e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        try {
                          const url = await uploadImageFile(file);
                          setContentDraft((p) => ({ ...p, founderPortraitUrl: url }));
                          notify('Founder portrait uploaded. Click Save Content to publish.');
                        } catch (err) {
                          fail(err instanceof Error ? err.message : 'Upload failed.');
                        }
                      }}
                    />
                  </label>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    About Me
                  </label>
                  <textarea
                    rows={3}
                    value={contentDraft.aboutMeText}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, aboutMeText: e.target.value }))
                    }
                    className="w-full p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    My Vision
                  </label>
                  <textarea
                    rows={3}
                    value={contentDraft.aboutVisionText}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, aboutVisionText: e.target.value }))
                    }
                    className="w-full p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Contact Headline
                  </label>
                  <input
                    type="text"
                    value={contentDraft.contactHeadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({ ...p, contactHeadline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Contact Supporting Text
                  </label>
                  <input
                    type="text"
                    value={contentDraft.contactSubheadline}
                    onChange={(e) =>
                      setContentDraft((p) => ({
                        ...p,
                        contactSubheadline: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
              </div>
            </div>
          )}

          {/* SERVICES MANAGEMENT TAB */}
          {activeTab === 'services' && (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="font-display text-xl font-bold text-[#111827]">
                    Service &amp; Package Management
                  </h2>
                  <p className="text-xs text-[#64748B]">
                    Add, edit, toggle visibility, update BDT prices, or adjust package features.
                  </p>
                </div>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setServicesDraft((prev) => [
                        {
                          id: `svc-${Date.now()}`,
                          categoryKey: 'ai-ugc-advertising',
                          subGroup: 'Custom Packages',
                          name: 'NEW CUSTOM PACKAGE',
                          priceDisplay: '৳2,500',
                          priceNumeric: 2500,
                          unit: '',
                          description: 'Describe your new offering here.',
                          features: ['Deliverable 1', 'Deliverable 2'],
                          enabled: true,
                        },
                        ...prev,
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-semibold text-[#111827]"
                  >
                    <Plus className="w-4 h-4" aria-hidden="true" />
                    <span>Add Service</span>
                  </button>
                  <button
                    type="button"
                    disabled={saving}
                    onClick={handleSaveServices}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                  >
                    <Save className="w-4 h-4" aria-hidden="true" />
                    <span>{saving ? 'Saving...' : 'Save Services'}</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {servicesDraft.map((svc, idx) => (
                  <div
                    key={svc.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-4"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-3">
                      <span className="text-xs font-mono-tabular text-[#64748B]">
                        {svc.subGroup}
                      </span>
                      <div className="flex items-center gap-3">
                        <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#111827] cursor-pointer">
                          <input
                            type="checkbox"
                            checked={svc.enabled}
                            onChange={(e) => {
                              const next = [...servicesDraft];
                              next[idx] = { ...svc, enabled: e.target.checked };
                              setServicesDraft(next);
                            }}
                          />
                          <span>Enabled</span>
                        </label>
                        <button
                          type="button"
                          onClick={() =>
                            setServicesDraft((prev) => prev.filter((item) => item.id !== svc.id))
                          }
                          aria-label={`Remove ${svc.name}`}
                          className="p-1.5 rounded-md text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#64748B] mb-1">
                          Category
                        </label>
                        <select
                          value={svc.categoryKey}
                          onChange={(e) => {
                            const next = [...servicesDraft];
                            next[idx] = {
                              ...svc,
                              categoryKey: e.target.value as ServiceCategoryKey,
                            };
                            setServicesDraft(next);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                        >
                          {CATEGORY_LABELS.map((cat) => (
                            <option key={cat.key} value={cat.key}>
                              {cat.label}
                            </option>
                          ))}
                        </select>
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#64748B] mb-1">
                          Service Name
                        </label>
                        <input
                          type="text"
                          value={svc.name}
                          onChange={(e) => {
                            const next = [...servicesDraft];
                            next[idx] = { ...svc, name: e.target.value };
                            setServicesDraft(next);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#64748B] mb-1">
                          Price Display (BDT)
                        </label>
                        <input
                          type="text"
                          value={svc.priceDisplay}
                          onChange={(e) => {
                            const next = [...servicesDraft];
                            next[idx] = { ...svc, priceDisplay: e.target.value };
                            setServicesDraft(next);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-mono-tabular"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#64748B] mb-1">
                          Unit (e.g. /ad, /month)
                        </label>
                        <input
                          type="text"
                          value={svc.unit}
                          onChange={(e) => {
                            const next = [...servicesDraft];
                            next[idx] = { ...svc, unit: e.target.value };
                            setServicesDraft(next);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                        />
                      </div>
                    </div>

                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                      <div>
                        <label className="block text-xs font-semibold text-[#64748B] mb-1">
                          Description
                        </label>
                        <input
                          type="text"
                          value={svc.description}
                          onChange={(e) => {
                            const next = [...servicesDraft];
                            next[idx] = { ...svc, description: e.target.value };
                            setServicesDraft(next);
                          }}
                          className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                        />
                      </div>
                      <div>
                        <label className="block text-xs font-semibold text-[#64748B] mb-1">
                          Features (one per line)
                        </label>
                        <textarea
                          rows={2}
                          value={svc.features.join('\n')}
                          onChange={(e) => {
                            const next = [...servicesDraft];
                            next[idx] = {
                              ...svc,
                              features: e.target.value.split('\n').map((f) => f.trim()),
                            };
                            setServicesDraft(next);
                          }}
                          className="w-full p-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* PORTFOLIO MANAGEMENT TAB */}
          {activeTab === 'portfolio' && (
            <div className="space-y-6">
              {/* Upload / Add Project Card */}
              <form
                onSubmit={handleCreatePortfolioItem}
                className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-5"
              >
                <h2 className="font-display text-xl font-bold text-[#111827]">
                  Add Portfolio Project
                </h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Project Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={newProject.title}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, title: e.target.value }))
                      }
                      placeholder="e.g. Dhaka Roast — Product Campaign"
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Category *
                    </label>
                    <select
                      value={newProject.category}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, category: e.target.value }))
                      }
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                    >
                      {categoriesDraft.map((cat) => (
                        <option key={cat} value={cat}>
                          {cat}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="md:col-span-2">
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Description
                    </label>
                    <textarea
                      rows={2}
                      value={newProject.description}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, description: e.target.value }))
                      }
                      placeholder="Short summary of deliverables and creative direction"
                      className="w-full p-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Upload Image File or Paste URL *
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        required
                        value={newProject.imageUrl}
                        onChange={(e) =>
                          setNewProject((p) => ({ ...p, imageUrl: e.target.value }))
                        }
                        placeholder="/uploads/... or https://..."
                        className="flex-1 h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                      />
                      <label className="inline-flex items-center gap-1.5 px-3.5 h-10 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] hover:border-[#2563EB] text-xs font-semibold text-[#111827] cursor-pointer whitespace-nowrap">
                        <Upload className="w-4 h-4 text-[#2563EB]" aria-hidden="true" />
                        <span>Upload</span>
                        <input
                          type="file"
                          accept="image/png,image/jpeg,image/webp"
                          className="sr-only"
                          onChange={async (e) => {
                            const file = e.target.files?.[0];
                            if (!file) return;
                            try {
                              const url = await uploadImageFile(file);
                              setNewProject((p) => ({ ...p, imageUrl: url }));
                              notify('Image uploaded to server storage.');
                            } catch (err) {
                              fail(err instanceof Error ? err.message : 'Upload failed.');
                            }
                          }}
                        />
                      </label>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-semibold text-[#111827] mb-1">
                      Project Link (Optional)
                    </label>
                    <input
                      type="url"
                      value={newProject.projectUrl}
                      onChange={(e) =>
                        setNewProject((p) => ({ ...p, projectUrl: e.target.value }))
                      }
                      placeholder="https://..."
                      className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                    />
                  </div>
                </div>
                <button
                  type="submit"
                  disabled={saving}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                >
                  <Plus className="w-4 h-4" aria-hidden="true" />
                  <span>Add Project to Portfolio</span>
                </button>
              </form>

              {/* Category Manager */}
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 space-y-4">
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  Portfolio Categories
                </h3>
                <div className="flex flex-wrap gap-2">
                  {categoriesDraft.map((cat) => (
                    <div
                      key={cat}
                      className="inline-flex items-center gap-2 px-3 py-1.5 rounded-lg bg-[#F8FAFC] border border-[#E2E8F0] text-xs font-medium"
                    >
                      <span>{cat}</span>
                      <button
                        type="button"
                        aria-label={`Delete category ${cat}`}
                        onClick={() => {
                          const next = categoriesDraft.filter((c) => c !== cat);
                          setCategoriesDraft(next);
                          void handleSaveCategories(next);
                        }}
                        className="text-red-600 hover:text-red-700"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))}
                </div>
                <div className="flex gap-2 max-w-sm">
                  <input
                    type="text"
                    value={newCategoryInput}
                    onChange={(e) => setNewCategoryInput(e.target.value)}
                    placeholder="New category name"
                    className="flex-1 h-9 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-xs"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      const trimmed = newCategoryInput.trim();
                      if (!trimmed) return;
                      const next = Array.from(new Set([...categoriesDraft, trimmed]));
                      setCategoriesDraft(next);
                      setNewCategoryInput('');
                      void handleSaveCategories(next);
                    }}
                    className="px-3.5 h-9 rounded-lg bg-[#111827] text-white text-xs font-semibold"
                  >
                    Add
                  </button>
                </div>
              </div>

              {/* Existing Portfolio Items */}
              <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-5">
                <h3 className="font-display text-lg font-bold text-[#111827]">
                  Existing Projects ({data.portfolioItems.length})
                </h3>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                  {data.portfolioItems.map((item) => {
                    const isEditing = editingPortfolioId === item.id && editingPortfolioDraft;
                    return (
                      <div
                        key={item.id}
                        className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] overflow-hidden flex flex-col"
                      >
                        <div className="aspect-[4/3] bg-slate-100">
                          <ResilientImage
                            src={isEditing ? editingPortfolioDraft.imageUrl : item.imageUrl}
                            alt={item.title}
                            className="w-full h-full object-cover"
                          />
                        </div>
                        <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                          {isEditing ? (
                            <div className="space-y-2.5">
                              <input
                                type="text"
                                value={editingPortfolioDraft.title}
                                onChange={(e) =>
                                  setEditingPortfolioDraft({
                                    ...editingPortfolioDraft,
                                    title: e.target.value,
                                  })
                                }
                                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold"
                              />
                              <select
                                value={editingPortfolioDraft.category}
                                onChange={(e) =>
                                  setEditingPortfolioDraft({
                                    ...editingPortfolioDraft,
                                    category: e.target.value,
                                  })
                                }
                                className="w-full h-9 px-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                              >
                                {categoriesDraft.map((cat) => (
                                  <option key={cat} value={cat}>
                                    {cat}
                                  </option>
                                ))}
                              </select>
                              <textarea
                                rows={2}
                                value={editingPortfolioDraft.description}
                                onChange={(e) =>
                                  setEditingPortfolioDraft({
                                    ...editingPortfolioDraft,
                                    description: e.target.value,
                                  })
                                }
                                className="w-full p-2 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                              />
                              <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold cursor-pointer">
                                <Upload className="w-3.5 h-3.5 text-[#2563EB]" />
                                <span>Replace Image</span>
                                <input
                                  type="file"
                                  accept="image/png,image/jpeg,image/webp"
                                  className="sr-only"
                                  onChange={async (e) => {
                                    const file = e.target.files?.[0];
                                    if (!file) return;
                                    try {
                                      const url = await uploadImageFile(file);
                                      setEditingPortfolioDraft({
                                        ...editingPortfolioDraft,
                                        imageUrl: url,
                                      });
                                    } catch (err) {
                                      fail(
                                        err instanceof Error ? err.message : 'Upload failed.'
                                      );
                                    }
                                  }}
                                />
                              </label>
                              <div className="flex gap-2 pt-1">
                                <button
                                  type="button"
                                  onClick={handleUpdatePortfolioItem}
                                  className="px-3.5 py-1.5 rounded-lg bg-[#2563EB] text-white text-xs font-semibold"
                                >
                                  Save
                                </button>
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPortfolioId(null);
                                    setEditingPortfolioDraft(null);
                                  }}
                                  className="px-3.5 py-1.5 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <>
                              <div>
                                <p className="text-xs font-medium text-[#2563EB]">
                                  {item.category}
                                </p>
                                <h4 className="font-display text-base font-bold text-[#111827]">
                                  {item.title}
                                </h4>
                                <p className="text-xs text-[#64748B] mt-1">
                                  {item.description}
                                </p>
                              </div>
                              <div className="flex items-center justify-between pt-2 border-t border-[#E2E8F0]">
                                <button
                                  type="button"
                                  onClick={() => {
                                    setEditingPortfolioId(item.id);
                                    setEditingPortfolioDraft({ ...item });
                                  }}
                                  className="text-xs font-semibold text-[#2563EB] hover:underline"
                                >
                                  Edit / Replace Image
                                </button>
                                <button
                                  type="button"
                                  onClick={() => handleDeletePortfolioItem(item.id)}
                                  aria-label={`Delete ${item.title}`}
                                  className="inline-flex items-center gap-1 text-xs font-semibold text-red-600 hover:underline"
                                >
                                  <Trash2 className="w-3.5 h-3.5" aria-hidden="true" />
                                  <span>Delete</span>
                                </button>
                              </div>
                            </>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          )}

          {/* TESTIMONIALS MANAGEMENT TAB */}
          {activeTab === 'testimonials' && (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-[#111827]">
                  Testimonial Placeholders &amp; Verified Reviews
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setTestimonialsDraft((p) => [
                        ...p,
                        {
                          id: `test-${Date.now()}`,
                          clientName: 'Client Name',
                          roleOrCompany: 'Role · Company',
                          quote: 'Verified client review quote...',
                          projectType: 'Website Development',
                          isSamplePlaceholder: true,
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add Testimonial</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveTestimonials}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save Testimonials</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {testimonialsDraft.map((t, idx) => (
                  <div
                    key={t.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-5 space-y-3"
                  >
                    <div className="flex items-center justify-between">
                      <label className="inline-flex items-center gap-2 text-xs font-semibold text-[#7C3AED] cursor-pointer">
                        <input
                          type="checkbox"
                          checked={t.isSamplePlaceholder}
                          onChange={(e) => {
                            const next = [...testimonialsDraft];
                            next[idx] = { ...t, isSamplePlaceholder: e.target.checked };
                            setTestimonialsDraft(next);
                          }}
                        />
                        <span>Mark as Sample Placeholder</span>
                      </label>
                      <button
                        type="button"
                        onClick={() =>
                          setTestimonialsDraft((p) => p.filter((x) => x.id !== t.id))
                        }
                        className="text-xs font-semibold text-red-600"
                      >
                        Remove
                      </button>
                    </div>
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                      <input
                        type="text"
                        value={t.clientName}
                        onChange={(e) => {
                          const next = [...testimonialsDraft];
                          next[idx] = { ...t, clientName: e.target.value };
                          setTestimonialsDraft(next);
                        }}
                        placeholder="Client Name"
                        className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs font-semibold"
                      />
                      <input
                        type="text"
                        value={t.roleOrCompany}
                        onChange={(e) => {
                          const next = [...testimonialsDraft];
                          next[idx] = { ...t, roleOrCompany: e.target.value };
                          setTestimonialsDraft(next);
                        }}
                        placeholder="Role or Company"
                        className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                      />
                      <input
                        type="text"
                        value={t.projectType}
                        onChange={(e) => {
                          const next = [...testimonialsDraft];
                          next[idx] = { ...t, projectType: e.target.value };
                          setTestimonialsDraft(next);
                        }}
                        placeholder="Project Type"
                        className="h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                      />
                    </div>
                    <textarea
                      rows={2}
                      value={t.quote}
                      onChange={(e) => {
                        const next = [...testimonialsDraft];
                        next[idx] = { ...t, quote: e.target.value };
                        setTestimonialsDraft(next);
                      }}
                      className="w-full p-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* FAQ MANAGEMENT TAB */}
          {activeTab === 'faqs' && (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <div className="flex flex-wrap items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-[#111827]">
                  FAQ Management
                </h2>
                <div className="flex items-center gap-3">
                  <button
                    type="button"
                    onClick={() =>
                      setFaqsDraft((p) => [
                        ...p,
                        {
                          id: `faq-${Date.now()}`,
                          question: 'New Question?',
                          answer: 'Clear answer here.',
                        },
                      ])
                    }
                    className="inline-flex items-center gap-1.5 px-4 py-2.5 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm font-semibold"
                  >
                    <Plus className="w-4 h-4" />
                    <span>Add FAQ</span>
                  </button>
                  <button
                    type="button"
                    onClick={handleSaveFaqs}
                    className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] text-white text-sm font-semibold"
                  >
                    <Save className="w-4 h-4" />
                    <span>Save FAQs</span>
                  </button>
                </div>
              </div>

              <div className="space-y-4">
                {faqsDraft.map((faq, idx) => (
                  <div
                    key={faq.id}
                    className="rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] p-4 space-y-2.5"
                  >
                    <div className="flex items-center justify-between gap-3">
                      <input
                        type="text"
                        value={faq.question}
                        onChange={(e) => {
                          const next = [...faqsDraft];
                          next[idx] = { ...faq, question: e.target.value };
                          setFaqsDraft(next);
                        }}
                        className="flex-1 h-9 px-3 rounded-lg border border-[#E2E8F0] bg-white text-sm font-semibold"
                      />
                      <button
                        type="button"
                        onClick={() =>
                          setFaqsDraft((p) => p.filter((x) => x.id !== faq.id))
                        }
                        className="text-xs font-semibold text-red-600"
                      >
                        Delete
                      </button>
                    </div>
                    <textarea
                      rows={2}
                      value={faq.answer}
                      onChange={(e) => {
                        const next = [...faqsDraft];
                        next[idx] = { ...faq, answer: e.target.value };
                        setFaqsDraft(next);
                      }}
                      className="w-full p-2.5 rounded-lg border border-[#E2E8F0] bg-white text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* WEBSITE SETTINGS TAB */}
          {activeTab === 'settings' && (
            <div className="rounded-2xl bg-white border border-[#E2E8F0] p-6 sm:p-8 space-y-6">
              <div className="flex items-center justify-between gap-4">
                <h2 className="font-display text-xl font-bold text-[#111827]">
                  Website Branding &amp; Contact Settings
                </h2>
                <button
                  type="button"
                  disabled={saving}
                  onClick={handleSaveSettings}
                  className="inline-flex items-center gap-2 px-5 py-2.5 rounded-lg bg-[#2563EB] hover:bg-[#1D4ED8] text-white text-sm font-semibold"
                >
                  <Save className="w-4 h-4" />
                  <span>{saving ? 'Saving...' : 'Save Settings'}</span>
                </button>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Brand Name
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.brandName}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, brandName: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Tagline
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.tagline}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, tagline: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Contact Email
                  </label>
                  <input
                    type="email"
                    value={settingsDraft.email}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, email: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    WhatsApp Display Number
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.whatsappDisplay}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, whatsappDisplay: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    WhatsApp International Number
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.whatsappInternational}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({
                        ...p,
                        whatsappInternational: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Facebook URL
                  </label>
                  <input
                    type="url"
                    value={settingsDraft.facebookUrl}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({ ...p, facebookUrl: e.target.value }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
                <div className="md:col-span-2">
                  <label className="block text-xs font-semibold text-[#111827] mb-1">
                    Footer Copyright
                  </label>
                  <input
                    type="text"
                    value={settingsDraft.footerCopyright}
                    onChange={(e) =>
                      setSettingsDraft((p) => ({
                        ...p,
                        footerCopyright: e.target.value,
                      }))
                    }
                    className="w-full h-10 px-3 rounded-lg border border-[#E2E8F0] bg-[#F8FAFC] text-sm"
                  />
                </div>
              </div>
            </div>
          )}
        </div>
      </section>
    </>
  );
}
