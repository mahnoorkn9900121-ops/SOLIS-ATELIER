import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import type { NextFunction, Request, Response } from 'express';

interface StoredAdminRecord {
  email: string;
  salt: string;
  hash: string;
  createdAt: string;
}

const DATA_DIR = path.resolve(process.cwd(), '.data');
const AUTH_FILE = path.resolve(DATA_DIR, 'admin-auth.json');
const COOKIE_NAME = 'solis_admin_session';

// Runtime-generated fallback signing secret if SESSION_SECRET is unset
const RUNTIME_SESSION_SECRET = crypto.randomBytes(32).toString('hex');

function getSessionSecret(): string {
  const envSecret = process.env.SESSION_SECRET?.trim();
  return envSecret && envSecret.length >= 16 ? envSecret : RUNTIME_SESSION_SECRET;
}

export function isEnvAdminConfigured(): boolean {
  const email = process.env.ADMIN_EMAIL?.trim();
  const password = process.env.ADMIN_PASSWORD?.trim();
  return Boolean(email && password);
}

function readStoredAdmin(): StoredAdminRecord | null {
  try {
    if (!AUTH_FILE.startsWith(DATA_DIR + path.sep)) {
      return null;
    }
    if (!fs.existsSync(AUTH_FILE)) {
      return null;
    }
    const raw = fs.readFileSync(AUTH_FILE, 'utf8');
    const parsed = JSON.parse(raw) as Partial<StoredAdminRecord>;
    if (
      typeof parsed.email === 'string' &&
      typeof parsed.salt === 'string' &&
      typeof parsed.hash === 'string'
    ) {
      return parsed as StoredAdminRecord;
    }
    return null;
  } catch {
    return null;
  }
}

function writeStoredAdmin(record: StoredAdminRecord): void {
  if (!fs.existsSync(DATA_DIR)) {
    fs.mkdirSync(DATA_DIR, { recursive: true });
  }
  if (!AUTH_FILE.startsWith(DATA_DIR + path.sep)) {
    throw new Error('Invalid auth storage path');
  }
  fs.writeFileSync(AUTH_FILE, JSON.stringify(record, null, 2), { mode: 0o600 });
}

export function hashPassword(password: string, existingSalt?: string): { salt: string; hash: string } {
  const salt = existingSalt || crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return { salt, hash: derived };
}

export function verifyPasswordHash(password: string, salt: string, expectedHash: string): boolean {
  try {
    const derived = crypto.scryptSync(password, salt, 64);
    const expected = Buffer.from(expectedHash, 'hex');
    if (derived.length !== expected.length) return false;
    return crypto.timingSafeEqual(derived, expected);
  } catch {
    return false;
  }
}

function safeEqualStrings(a: string, b: string): boolean {
  const bufA = Buffer.from(a);
  const bufB = Buffer.from(b);
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export function needsAdminSetup(): boolean {
  if (isEnvAdminConfigured()) return false;
  return readStoredAdmin() === null;
}

export function claimInitialAdmin(email: string, password: string): { ok: boolean; error?: string } {
  if (isEnvAdminConfigured() || readStoredAdmin() !== null) {
    return { ok: false, error: 'Admin account is already configured.' };
  }
  const normalizedEmail = email.trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (password.length < 6) {
    return { ok: false, error: 'Password must be at least 6 characters.' };
  }
  const { salt, hash } = hashPassword(password);
  writeStoredAdmin({
    email: normalizedEmail,
    salt,
    hash,
    createdAt: new Date().toISOString(),
  });
  return { ok: true };
}

export function verifyAdminCredentials(email: string, password: string): { ok: boolean; email?: string } {
  const normalizedEmail = email.trim().toLowerCase();

  // Environment configuration takes precedence over claimed local credentials
  if (isEnvAdminConfigured()) {
    const envEmail = process.env.ADMIN_EMAIL!.trim().toLowerCase();
    const envPassword = process.env.ADMIN_PASSWORD!;
    if (safeEqualStrings(normalizedEmail, envEmail) && safeEqualStrings(password, envPassword)) {
      return { ok: true, email: envEmail };
    }
    return { ok: false };
  }

  const stored = readStoredAdmin();
  if (!stored) {
    return { ok: false };
  }

  if (
    safeEqualStrings(normalizedEmail, stored.email.toLowerCase()) &&
    verifyPasswordHash(password, stored.salt, stored.hash)
  ) {
    return { ok: true, email: stored.email };
  }
  return { ok: false };
}

interface SessionPayload {
  email: string;
  exp: number;
}

export function createSessionToken(email: string): string {
  const payload: SessionPayload = {
    email,
    exp: Date.now() + 24 * 60 * 60 * 1000, // 24 hours
  };
  const encoded = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');
  return `${encoded}.${signature}`;
}

export function verifySessionToken(token: string | undefined): SessionPayload | null {
  if (!token || !token.includes('.')) return null;
  const [encoded, signature] = token.split('.', 2);
  if (!encoded || !signature) return null;

  const expectedSig = crypto
    .createHmac('sha256', getSessionSecret())
    .update(encoded)
    .digest('base64url');

  if (!safeEqualStrings(signature, expectedSig)) {
    return null;
  }

  try {
    const parsed = JSON.parse(Buffer.from(encoded, 'base64url').toString('utf8')) as SessionPayload;
    if (!parsed.email || typeof parsed.exp !== 'number' || parsed.exp < Date.now()) {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

function parseCookies(cookieHeader: string | undefined): Record<string, string> {
  if (!cookieHeader) return {};
  const result: Record<string, string> = {};
  for (const part of cookieHeader.split(';')) {
    const idx = part.indexOf('=');
    if (idx === -1) continue;
    const key = part.slice(0, idx).trim();
    const value = part.slice(idx + 1).trim();
    if (key) {
      result[key] = decodeURIComponent(value);
    }
  }
  return result;
}

export function getAuthenticatedAdmin(req: Request): SessionPayload | null {
  const cookies = parseCookies(req.headers.cookie);
  return verifySessionToken(cookies[COOKIE_NAME]);
}

export function setSessionCookie(res: Response, token: string): void {
  const cookieValue = `${COOKIE_NAME}=${encodeURIComponent(
    token
  )}; Path=/; Max-Age=86400; HttpOnly; Secure; SameSite=None; Partitioned`;
  res.setHeader('Set-Cookie', cookieValue);
}

export function clearSessionCookie(res: Response): void {
  const cookieValue = `${COOKIE_NAME}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=None; Partitioned`;
  res.setHeader('Set-Cookie', cookieValue);
}

export function verifyCsrfRequest(req: Request): boolean {
  const requestedWith = req.headers['x-requested-with'];
  if (requestedWith === 'XMLHttpRequest') return true;

  const origin = req.headers.origin;
  const host = (req.headers['x-forwarded-host'] || req.headers.host) as string | undefined;
  if (origin && host) {
    try {
      const originHost = new URL(origin).host;
      return originHost === host;
    } catch {
      return false;
    }
  }
  return false;
}

export function requireAdminAuth(req: Request, res: Response, next: NextFunction): void {
  const admin = getAuthenticatedAdmin(req);
  if (!admin) {
    res.status(401).json({ error: 'Unauthorized' });
    return;
  }
  next();
}
