import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import http from 'node:http';
import path from 'node:path';
import dotenv from 'dotenv';
import express from 'express';
import { createServer as createViteServer } from 'vite';
import { sanitizeExternalUrl } from './src/shared/studioLogic';
import type {
  FaqItem,
  PortfolioItem,
  ServiceOffering,
  SiteContent,
  SiteSettings,
  TestimonialItem,
} from './src/shared/studioTypes';
import {
  bootstrapAdminPassword,
  getAuthStatus,
  issueAdminToken,
  requireAdmin,
  verifyAdminCredentials,
  verifySessionToken,
} from './server/auth';
import { attachLiveTranslateServer } from './server/liveTranslate';
import {
  readDatabase,
  resolveSafeUploadPath,
  saveUploadedImage,
  toPublicState,
  updateDatabase,
} from './server/store';

dotenv.config();

const PORT = Number(process.env.PORT) || 3000;
const IS_PROD = process.env.NODE_ENV === 'production';

async function startServer(): Promise<void> {
  const app = express();
  app.use(express.json({ limit: '8mb' }));

  // Serve uploaded portfolio/brand images safely
  app.get('/uploads/:filename', async (req, res) => {
    const safePath = resolveSafeUploadPath(req.params.filename);
    if (!safePath) {
      res.status(400).json({ error: 'Invalid filename.' });
      return;
    }
    try {
      await fs.access(safePath);
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.setHeader('Cache-Control', 'public, max-age=31536000, immutable');
      res.sendFile(safePath);
    } catch {
      res.status(404).json({ error: 'Image not found.' });
    }
  });

  // Public health check
  app.get('/api/health', (_req, res) => {
    res.json({ ok: true });
  });

  // Public site state bootstrap
  app.get('/api/public/bootstrap', async (_req, res) => {
    try {
      const db = await readDatabase();
      res.json(toPublicState(db));
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to load site data.',
      });
    }
  });

  // Auth status & endpoints
  app.get('/api/auth/status', async (req, res) => {
    try {
      const status = await getAuthStatus();
      const authHeader = req.headers.authorization;
      let authenticated = false;
      if (authHeader && authHeader.startsWith('Bearer ')) {
        authenticated = Boolean(
          verifySessionToken(authHeader.slice('Bearer '.length).trim())
        );
      }
      res.json({
        authenticated,
        ...status,
      });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Failed to inspect auth status.',
      });
    }
  });

  app.post('/api/auth/bootstrap', async (req, res) => {
    try {
      const password = String(req.body?.password ?? '');
      const token = await bootstrapAdminPassword(password);
      res.status(201).json({ token });
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Bootstrap failed.';
      const status = message.includes('already') ? 409 : 400;
      res.status(status).json({ error: message });
    }
  });

  app.post('/api/auth/login', async (req, res) => {
    try {
      const password = String(req.body?.password ?? '');
      const status = await getAuthStatus();
      if (status.needsBootstrap) {
        res.status(409).json({
          error: 'Admin password has not been claimed yet. Complete first-time setup first.',
        });
        return;
      }
      const valid = await verifyAdminCredentials(password);
      if (!valid) {
        res.status(401).json({ error: 'Invalid admin password.' });
        return;
      }
      const token = issueAdminToken();
      res.json({ token });
    } catch (err) {
      res.status(500).json({
        error: err instanceof Error ? err.message : 'Login failed.',
      });
    }
  });

  // Protected Admin routes
  app.get('/api/admin/overview', requireAdmin, async (_req, res) => {
    res.json({
      storageInfo: {
        mode: 'local-server-storage',
        databasePath: 'data/studio.db.json',
        uploadsPath: 'data/uploads/',
        note: 'Changes are persisted on the running Node.js server. For serverless or static external hosting, connect a hosted database (e.g. Firebase Firestore or Supabase) and cloud object storage.',
      },
    });
  });

  app.put('/api/admin/content', requireAdmin, async (req, res) => {
    const incoming = req.body as Partial<SiteContent>;
    const updated = await updateDatabase((current) => ({
      ...current,
      siteContent: {
        ...current.siteContent,
        ...incoming,
        founderPortraitUrl:
          sanitizeExternalUrl(incoming.founderPortraitUrl) ||
          current.siteContent.founderPortraitUrl,
        termsAndConditions: Array.isArray(incoming.termsAndConditions)
          ? incoming.termsAndConditions.map((t) => String(t).trim()).filter(Boolean)
          : current.siteContent.termsAndConditions,
      },
    }));
    res.json({ siteContent: updated.siteContent });
  });

  app.put('/api/admin/settings', requireAdmin, async (req, res) => {
    const incoming = req.body as Partial<SiteSettings>;
    const updated = await updateDatabase((current) => ({
      ...current,
      settings: {
        ...current.settings,
        ...incoming,
        facebookUrl:
          sanitizeExternalUrl(incoming.facebookUrl) || current.settings.facebookUrl,
      },
    }));
    res.json({ settings: updated.settings });
  });

  app.put('/api/admin/services', requireAdmin, async (req, res) => {
    const services = req.body?.services;
    if (!Array.isArray(services)) {
      res.status(400).json({ error: 'services array is required.' });
      return;
    }
    const sanitized: ServiceOffering[] = services.map((svc: ServiceOffering) => ({
      id: String(svc.id || `svc-${crypto.randomBytes(4).toString('hex')}`),
      categoryKey: svc.categoryKey,
      subGroup: String(svc.subGroup ?? '').trim(),
      name: String(svc.name ?? '').trim(),
      priceDisplay: String(svc.priceDisplay ?? '').trim(),
      priceNumeric: Number(svc.priceNumeric) || 0,
      unit: String(svc.unit ?? '').trim(),
      description: String(svc.description ?? '').trim(),
      regularValueDisplay: svc.regularValueDisplay
        ? String(svc.regularValueDisplay).trim()
        : undefined,
      savingsDisplay: svc.savingsDisplay ? String(svc.savingsDisplay).trim() : undefined,
      renewalNote: svc.renewalNote ? String(svc.renewalNote).trim() : undefined,
      badgeText: svc.badgeText ? String(svc.badgeText).trim() : undefined,
      features: Array.isArray(svc.features)
        ? svc.features.map((f) => String(f).trim()).filter(Boolean)
        : [],
      enabled: Boolean(svc.enabled),
    }));

    const updated = await updateDatabase((current) => ({
      ...current,
      services: sanitized,
    }));
    res.json({ services: updated.services });
  });

  app.post('/api/admin/uploads', requireAdmin, async (req, res) => {
    try {
      const dataUrl = String(req.body?.dataUrl ?? '');
      const filename = req.body?.filename ? String(req.body.filename) : undefined;
      const result = await saveUploadedImage(dataUrl, filename);
      res.status(201).json(result);
    } catch (err) {
      res.status(400).json({
        error: err instanceof Error ? err.message : 'Failed to upload image.',
      });
    }
  });

  app.post('/api/admin/portfolio', requireAdmin, async (req, res) => {
    const body = req.body ?? {};
    const title = String(body.title ?? '').trim();
    const category = String(body.category ?? '').trim();
    const imageUrl = sanitizeExternalUrl(String(body.imageUrl ?? ''));
    if (!title || !category || !imageUrl) {
      res.status(400).json({ error: 'Title, category, and valid image are required.' });
      return;
    }

    const newItem: PortfolioItem = {
      id: `port-${Date.now()}-${crypto.randomBytes(3).toString('hex')}`,
      title,
      description: String(body.description ?? '').trim(),
      category,
      imageUrl,
      projectUrl: sanitizeExternalUrl(String(body.projectUrl ?? '')),
      featuredOnHome: Boolean(body.featuredOnHome),
      createdAt: new Date().toISOString(),
    };

    const updated = await updateDatabase((current) => ({
      ...current,
      portfolioItems: [newItem, ...current.portfolioItems],
    }));
    res.status(201).json({ item: newItem, portfolioItems: updated.portfolioItems });
  });

  app.put('/api/admin/portfolio/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const body = req.body ?? {};
    let found = false;
    const updated = await updateDatabase((current) => ({
      ...current,
      portfolioItems: current.portfolioItems.map((item) => {
        if (item.id !== id) return item;
        found = true;
        const nextImage = body.imageUrl
          ? sanitizeExternalUrl(String(body.imageUrl)) || item.imageUrl
          : item.imageUrl;
        return {
          ...item,
          title: body.title !== undefined ? String(body.title).trim() : item.title,
          description:
            body.description !== undefined
              ? String(body.description).trim()
              : item.description,
          category:
            body.category !== undefined ? String(body.category).trim() : item.category,
          imageUrl: nextImage,
          projectUrl:
            body.projectUrl !== undefined
              ? sanitizeExternalUrl(String(body.projectUrl))
              : item.projectUrl,
          featuredOnHome:
            body.featuredOnHome !== undefined
              ? Boolean(body.featuredOnHome)
              : item.featuredOnHome,
        };
      }),
    }));

    if (!found) {
      res.status(404).json({ error: 'Portfolio project not found.' });
      return;
    }
    res.json({ portfolioItems: updated.portfolioItems });
  });

  app.delete('/api/admin/portfolio/:id', requireAdmin, async (req, res) => {
    const { id } = req.params;
    const updated = await updateDatabase((current) => ({
      ...current,
      portfolioItems: current.portfolioItems.filter((item) => item.id !== id),
    }));
    res.json({ portfolioItems: updated.portfolioItems });
  });

  app.put('/api/admin/portfolio-categories', requireAdmin, async (req, res) => {
    const categories = req.body?.categories;
    if (!Array.isArray(categories) || categories.length === 0) {
      res.status(400).json({ error: 'At least one category is required.' });
      return;
    }
    const clean = Array.from(
      new Set(categories.map((c: unknown) => String(c).trim()).filter(Boolean))
    );
    const updated = await updateDatabase((current) => ({
      ...current,
      portfolioCategories: clean,
    }));
    res.json({ portfolioCategories: updated.portfolioCategories });
  });

  app.put('/api/admin/testimonials', requireAdmin, async (req, res) => {
    const testimonials = req.body?.testimonials;
    if (!Array.isArray(testimonials)) {
      res.status(400).json({ error: 'testimonials array is required.' });
      return;
    }
    const clean: TestimonialItem[] = testimonials.map((item: TestimonialItem) => ({
      id: String(item.id || `test-${crypto.randomBytes(4).toString('hex')}`),
      clientName: String(item.clientName ?? '').trim(),
      roleOrCompany: String(item.roleOrCompany ?? '').trim(),
      quote: String(item.quote ?? '').trim(),
      projectType: String(item.projectType ?? '').trim(),
      isSamplePlaceholder: Boolean(item.isSamplePlaceholder),
    }));
    const updated = await updateDatabase((current) => ({
      ...current,
      testimonials: clean,
    }));
    res.json({ testimonials: updated.testimonials });
  });

  app.put('/api/admin/faqs', requireAdmin, async (req, res) => {
    const faqs = req.body?.faqs;
    if (!Array.isArray(faqs)) {
      res.status(400).json({ error: 'faqs array is required.' });
      return;
    }
    const clean: FaqItem[] = faqs.map((item: FaqItem) => ({
      id: String(item.id || `faq-${crypto.randomBytes(4).toString('hex')}`),
      question: String(item.question ?? '').trim(),
      answer: String(item.answer ?? '').trim(),
    }));
    const updated = await updateDatabase((current) => ({
      ...current,
      faqs: clean,
    }));
    res.json({ faqs: updated.faqs });
  });

  const httpServer = http.createServer(app);
  attachLiveTranslateServer(httpServer);

  if (!IS_PROD) {
    const vite = await createViteServer({
      server: { middlewareMode: true, hmr: false },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distDir = path.resolve(process.cwd(), 'dist');
    app.use(express.static(distDir));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  }

  httpServer.listen(PORT, '0.0.0.0', () => {
    console.log(`Bashar AI Studio server running on http://localhost:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start server:', err);
  process.exit(1);
});
