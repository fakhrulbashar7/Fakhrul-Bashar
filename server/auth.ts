import crypto from 'node:crypto';
import type { NextFunction, Request, Response } from 'express';
import { readDatabase, updateDatabase } from './store';

const TOKEN_SECRET =
  process.env.SESSION_SECRET || crypto.randomBytes(32).toString('hex');
const TOKEN_TTL_MS = 12 * 60 * 60 * 1000;

interface TokenPayload {
  sub: 'admin';
  iat: number;
  exp: number;
}

function sha256Digest(value: string): Buffer {
  return crypto.createHash('sha256').update(value, 'utf8').digest();
}

function signToken(payload: TokenPayload): string {
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const sig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded, 'utf8')
    .digest('base64url');
  return `${encoded}.${sig}`;
}

export function verifySessionToken(token: string): TokenPayload | null {
  const parts = token.split('.');
  if (parts.length !== 2) return null;
  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const expectedSig = crypto
    .createHmac('sha256', TOKEN_SECRET)
    .update(encoded, 'utf8')
    .digest('base64url');

  const sigBuf = Buffer.from(sig, 'utf8');
  const expectedBuf = Buffer.from(expectedSig, 'utf8');
  if (sigBuf.length !== expectedBuf.length) return null;
  if (!crypto.timingSafeEqual(sigBuf, expectedBuf)) return null;

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (payload.sub !== 'admin' || typeof payload.exp !== 'number') {
      return null;
    }
    if (Date.now() > payload.exp) {
      return null;
    }
    return payload;
  } catch {
    return null;
  }
}

export function issueAdminToken(): string {
  const now = Date.now();
  return signToken({
    sub: 'admin',
    iat: now,
    exp: now + TOKEN_TTL_MS,
  });
}

async function hashPassword(password: string, saltHex: string): Promise<string> {
  return new Promise((resolve, reject) => {
    crypto.scrypt(password, saltHex, 64, (err, derivedKey) => {
      if (err) return reject(err);
      resolve(derivedKey.toString('hex'));
    });
  });
}

export async function getAuthStatus() {
  const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
  const db = await readDatabase();
  const hasStoredHash = Boolean(db.adminAuth?.passwordHash && db.adminAuth?.passwordSalt);
  return {
    envPasscodeConfigured: envPasscode.length > 0,
    needsBootstrap: envPasscode.length === 0 && !hasStoredHash,
  };
}

export async function bootstrapAdminPassword(password: string): Promise<string> {
  const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPasscode.length > 0) {
    throw new Error('Admin passcode is already configured via server environment.');
  }
  const db = await readDatabase();
  if (db.adminAuth?.passwordHash && db.adminAuth?.passwordSalt) {
    throw new Error('Admin account has already been claimed.');
  }

  const trimmed = password.trim();
  if (trimmed.length < 8) {
    throw new Error('Admin password must be at least 8 characters long.');
  }

  const salt = crypto.randomBytes(16).toString('hex');
  const hash = await hashPassword(trimmed, salt);
  await updateDatabase((current) => ({
    ...current,
    adminAuth: {
      passwordHash: hash,
      passwordSalt: salt,
    },
  }));

  return issueAdminToken();
}

export async function verifyAdminCredentials(password: string): Promise<boolean> {
  const trimmed = password.trim();
  if (!trimmed) return false;

  const envPasscode = (process.env.ADMIN_PASSCODE ?? '').trim();
  if (envPasscode.length > 0) {
    return crypto.timingSafeEqual(sha256Digest(trimmed), sha256Digest(envPasscode));
  }

  const db = await readDatabase();
  const storedHash = db.adminAuth?.passwordHash;
  const storedSalt = db.adminAuth?.passwordSalt;
  if (!storedHash || !storedSalt) {
    return false;
  }

  const derived = await hashPassword(trimmed, storedSalt);
  const derivedBuf = Buffer.from(derived, 'hex');
  const storedBuf = Buffer.from(storedHash, 'hex');
  if (derivedBuf.length !== storedBuf.length) return false;
  return crypto.timingSafeEqual(derivedBuf, storedBuf);
}

export function requireAdmin(req: Request, res: Response, next: NextFunction): void {
  const authHeader = req.headers.authorization;
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({ error: 'Authentication required.' });
    return;
  }
  const token = authHeader.slice('Bearer '.length).trim();
  const payload = verifySessionToken(token);
  if (!payload) {
    res.status(401).json({ error: 'Session expired or invalid. Please sign in again.' });
    return;
  }
  next();
}
