import crypto from 'node:crypto';
import fs from 'node:fs/promises';
import path from 'node:path';
import { INITIAL_STUDIO_DATA } from '../src/shared/studioSeed';
import {
  FaqItem,
  PortfolioItem,
  ServiceOffering,
  SiteContent,
  SiteSettings,
  StudioDatabaseState,
  StudioPublicState,
  TestimonialItem,
} from '../src/shared/studioTypes';

const DATA_DIR = path.resolve(process.cwd(), 'data');
const DB_FILE = path.join(DATA_DIR, 'studio.db.json');
export const UPLOADS_DIR = path.join(DATA_DIR, 'uploads');

let writeQueue: Promise<void> = Promise.resolve();

async function ensureDirectories(): Promise<void> {
  await fs.mkdir(DATA_DIR, { recursive: true });
  await fs.mkdir(UPLOADS_DIR, { recursive: true });
}

function cloneSeed(): StudioDatabaseState {
  return JSON.parse(JSON.stringify(INITIAL_STUDIO_DATA)) as StudioDatabaseState;
}

export async function readDatabase(): Promise<StudioDatabaseState> {
  await ensureDirectories();
  try {
    const raw = await fs.readFile(DB_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StudioDatabaseState>;
    const seed = cloneSeed();
    return {
      settings: { ...seed.settings, ...(parsed.settings ?? {}) },
      siteContent: { ...seed.siteContent, ...(parsed.siteContent ?? {}) },
      services: Array.isArray(parsed.services) ? parsed.services : seed.services,
      portfolioCategories: Array.isArray(parsed.portfolioCategories)
        ? parsed.portfolioCategories
        : seed.portfolioCategories,
      portfolioItems: Array.isArray(parsed.portfolioItems)
        ? parsed.portfolioItems
        : seed.portfolioItems,
      testimonials: Array.isArray(parsed.testimonials)
        ? parsed.testimonials
        : seed.testimonials,
      faqs: Array.isArray(parsed.faqs) ? parsed.faqs : seed.faqs,
      adminAuth: parsed.adminAuth ?? {},
    };
  } catch {
    const initial = cloneSeed();
    await writeDatabase(initial);
    return initial;
  }
}

export async function writeDatabase(nextState: StudioDatabaseState): Promise<void> {
  writeQueue = writeQueue.then(async () => {
    await ensureDirectories();
    const tmpFile = `${DB_FILE}.${crypto.randomBytes(6).toString('hex')}.tmp`;
    await fs.writeFile(tmpFile, JSON.stringify(nextState, null, 2), 'utf8');
    await fs.rename(tmpFile, DB_FILE);
  });
  return writeQueue;
}

export async function updateDatabase(
  mutator: (current: StudioDatabaseState) => StudioDatabaseState
): Promise<StudioDatabaseState> {
  const current = await readDatabase();
  const updated = mutator(current);
  await writeDatabase(updated);
  return updated;
}

export function toPublicState(db: StudioDatabaseState): StudioPublicState {
  return {
    siteContent: db.siteContent,
    settings: db.settings,
    services: db.services,
    portfolioCategories: db.portfolioCategories,
    portfolioItems: db.portfolioItems,
    testimonials: db.testimonials,
    faqs: db.faqs,
  };
}

const MIME_TO_EXT: Record<string, string> = {
  'image/png': '.png',
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/webp': '.webp',
};

export async function saveUploadedImage(
  dataUrl: string,
  originalName?: string
): Promise<{ url: string; filename: string; bytes: number }> {
  await ensureDirectories();
  const match = /^data:(image\/(?:png|jpeg|jpg|webp));base64,([A-Za-z0-9+/=]+)$/.exec(
    dataUrl.trim()
  );
  if (!match) {
    throw new Error('Only PNG, JPEG, or WebP images are supported.');
  }

  const mimeType = match[1];
  const base64Payload = match[2];
  const ext = MIME_TO_EXT[mimeType];
  if (!ext) {
    throw new Error('Unsupported image MIME type.');
  }

  const buffer = Buffer.from(base64Payload, 'base64');
  if (buffer.length === 0 || buffer.length > 5 * 1024 * 1024) {
    throw new Error('Image size must be between 1 byte and 5 MB.');
  }

  const safeSlug = (originalName ?? 'asset')
    .replace(/\.[^.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 32) || 'asset';

  const filename = `${safeSlug}-${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
  const targetPath = path.resolve(UPLOADS_DIR, filename);

  if (!targetPath.startsWith(UPLOADS_DIR + path.sep)) {
    throw new Error('Invalid upload target path.');
  }

  await fs.writeFile(targetPath, buffer);
  return {
    url: `/uploads/${filename}`,
    filename,
    bytes: buffer.length,
  };
}

export function resolveSafeUploadPath(requestedFilename: string): string | null {
  const base = path.basename(requestedFilename);
  if (!/^[a-zA-Z0-9._-]+$/.test(base)) {
    return null;
  }
  const resolved = path.resolve(UPLOADS_DIR, base);
  if (!resolved.startsWith(UPLOADS_DIR + path.sep)) {
    return null;
  }
  return resolved;
}

export type {
  FaqItem,
  PortfolioItem,
  ServiceOffering,
  SiteContent,
  SiteSettings,
};
