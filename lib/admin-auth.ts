import crypto from 'node:crypto';
import { AdminSessionUser } from '@/types/admin';
import { hasDatabase, loadAuthDoc, saveAuthDoc } from '@/lib/db';

interface ClaimedAdminRecord {
  email: string;
  passwordHash: string; // saltHex:derivedKeyHex
  claimedAt: string;
}

interface AuthGlobalState {
  sessionSecret: string;
  claimedAdmin: ClaimedAdminRecord | null;
}

const globalForAdminAuth = globalThis as unknown as {
  __mt5AdminAuthState?: AuthGlobalState;
};

function createAuthState(): AuthGlobalState {
  return {
    sessionSecret:
      process.env.ADMIN_SESSION_SECRET?.trim() || crypto.randomBytes(32).toString('hex'),
    claimedAdmin: null,
  };
}

function getAuthState(): AuthGlobalState {
  if (!globalForAdminAuth.__mt5AdminAuthState) {
    globalForAdminAuth.__mt5AdminAuthState = createAuthState();
  }
  return globalForAdminAuth.__mt5AdminAuthState;
}

/**
 * Production loader. When DATABASE_URL is configured the admin session secret
 * and the claimed admin credentials live in Postgres, so they survive
 * serverless cold starts (a fresh lambda instance would otherwise let anyone
 * re-claim the admin account and would invalidate issued tokens).
 */
async function loadAuthState(): Promise<AuthGlobalState> {
  if (!hasDatabase()) return getAuthState();
  const cached = globalForAdminAuth.__mt5AdminAuthState;
  if (cached) return cached;
  const doc = (await loadAuthDoc()) as AuthGlobalState | null;
  if (doc && typeof doc.sessionSecret === 'string') {
    globalForAdminAuth.__mt5AdminAuthState = doc;
    return doc;
  }
  const fresh = createAuthState();
  await saveAuthDoc(fresh);
  globalForAdminAuth.__mt5AdminAuthState = fresh;
  return fresh;
}

async function persistAuthState(state: AuthGlobalState): Promise<void> {
  if (!hasDatabase()) return;
  await saveAuthDoc(state);
}

function constantTimeEquals(a: string, b: string): boolean {
  const hashA = crypto.createHash('sha256').update(a).digest();
  const hashB = crypto.createHash('sha256').update(b).digest();
  return crypto.timingSafeEqual(hashA, hashB);
}

function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString('hex');
  const derived = crypto.scryptSync(password, salt, 64).toString('hex');
  return `${salt}:${derived}`;
}

function verifyPasswordHash(password: string, stored: string): boolean {
  const parts = stored.split(':');
  if (parts.length !== 2) return false;
  const [salt, keyHex] = parts;
  if (!salt || !keyHex) return false;
  const expected = Buffer.from(keyHex, 'hex');
  const actual = crypto.scryptSync(password, salt, 64);
  if (expected.length !== actual.length) return false;
  return crypto.timingSafeEqual(expected, actual);
}

export function isEnvPasscodeConfigured(): boolean {
  return Boolean(process.env.ADMIN_PASSCODE && process.env.ADMIN_PASSCODE.trim().length > 0);
}

export async function getAuthStatus() {
  const state = await loadAuthState();
  const envConfigured = isEnvPasscodeConfigured();
  const initialized = envConfigured || state.claimedAdmin !== null;
  return {
    initialized,
    envConfigured,
    claimedEmail: state.claimedAdmin?.email ?? null,
  };
}

export async function claimFirstAdmin(
  email: string,
  password: string
): Promise<{ ok: true; admin: AdminSessionUser } | { ok: false; error: string }> {
  const state = await loadAuthState();
  if (isEnvPasscodeConfigured()) {
    return {
      ok: false,
      error: 'Admin authentication is managed by server environment configuration.',
    };
  }
  if (state.claimedAdmin !== null) {
    return {
      ok: false,
      error: 'An admin account has already been initialized. Please sign in.',
    };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid admin email address.' };
  }
  if (password.length < 8) {
    return { ok: false, error: 'Password must be at least 8 characters long.' };
  }

  state.claimedAdmin = {
    email: normalizedEmail,
    passwordHash: hashPassword(password),
    claimedAt: new Date().toISOString(),
  };
  await persistAuthState(state);

  return {
    ok: true,
    admin: {
      email: normalizedEmail,
      name: 'Administrator',
      role: 'Super Admin',
    },
  };
}

export async function verifyAdminCredentials(
  email: string,
  password: string
): Promise<{ ok: true; admin: AdminSessionUser } | { ok: false; error: string }> {
  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalizedEmail)) {
    return { ok: false, error: 'Please enter a valid email address.' };
  }
  if (!password) {
    return { ok: false, error: 'Password is required.' };
  }

  const envPasscode = process.env.ADMIN_PASSCODE?.trim();
  if (envPasscode) {
    if (!constantTimeEquals(password, envPasscode)) {
      return { ok: false, error: 'Invalid admin credentials.' };
    }
    return {
      ok: true,
      admin: {
        email: normalizedEmail,
        name: 'Administrator',
        role: 'Super Admin',
      },
    };
  }

  const state = await loadAuthState();
  if (!state.claimedAdmin) {
    return {
      ok: false,
      error: 'Admin account has not been initialized yet.',
    };
  }

  if (
    !constantTimeEquals(normalizedEmail, state.claimedAdmin.email) ||
    !verifyPasswordHash(password, state.claimedAdmin.passwordHash)
  ) {
    return { ok: false, error: 'Invalid email or password.' };
  }

  return {
    ok: true,
    admin: {
      email: state.claimedAdmin.email,
      name: 'Administrator',
      role: 'Super Admin',
    },
  };
}

export async function updateAdminPassword(
  currentPassword: string,
  newPassword: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (isEnvPasscodeConfigured()) {
    return {
      ok: false,
      error: 'Password is controlled by ADMIN_PASSCODE in server environment secrets.',
    };
  }

  const state = await loadAuthState();
  if (!state.claimedAdmin) {
    return { ok: false, error: 'Admin account is not initialized.' };
  }

  if (!verifyPasswordHash(currentPassword, state.claimedAdmin.passwordHash)) {
    return { ok: false, error: 'Current password is incorrect.' };
  }

  if (newPassword.length < 8) {
    return { ok: false, error: 'New password must be at least 8 characters long.' };
  }

  state.claimedAdmin = {
    ...state.claimedAdmin,
    passwordHash: hashPassword(newPassword),
  };
  await persistAuthState(state);

  return { ok: true };
}

interface TokenPayload {
  email: string;
  name: string;
  role: 'Super Admin';
  iat: number;
  exp: number;
}

export async function signAdminToken(admin: AdminSessionUser): Promise<{
  token: string;
  expiresAt: number;
}> {
  const { sessionSecret } = await loadAuthState();
  const now = Date.now();
  const expiresAt = now + 1000 * 60 * 60 * 8; // 8 hours
  const payload: TokenPayload = {
    email: admin.email,
    name: admin.name,
    role: admin.role,
    iat: now,
    exp: expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString('base64url');
  const sig = crypto
    .createHmac('sha256', sessionSecret)
    .update(encoded)
    .digest('base64url');
  return {
    token: `${encoded}.${sig}`,
    expiresAt,
  };
}

export async function verifyAdminToken(
  authHeader: string | null
): Promise<AdminSessionUser | null> {
  if (!authHeader || !authHeader.startsWith('Bearer ')) return null;
  const token = authHeader.slice('Bearer '.length).trim();
  const parts = token.split('.');
  if (parts.length !== 2) return null;

  const [encoded, sig] = parts;
  if (!encoded || !sig) return null;

  const { sessionSecret } = await loadAuthState();
  const expectedSig = crypto
    .createHmac('sha256', sessionSecret)
    .update(encoded)
    .digest('base64url');

  const sigBuf = Buffer.from(sig);
  const expectedBuf = Buffer.from(expectedSig);
  if (sigBuf.length !== expectedBuf.length || !crypto.timingSafeEqual(sigBuf, expectedBuf)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(encoded, 'base64url').toString('utf8')
    ) as TokenPayload;
    if (!payload.email || typeof payload.exp !== 'number' || payload.exp < Date.now()) {
      return null;
    }
    return {
      email: payload.email,
      name: payload.name || 'Administrator',
      role: 'Super Admin',
    };
  } catch {
    return null;
  }
}
