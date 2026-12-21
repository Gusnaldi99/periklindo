import { createHmac, timingSafeEqual } from 'crypto';
import { ADMIN_SESSION_COOKIE } from '@/lib/admin-session-cookie';

export { ADMIN_SESSION_COOKIE };
export const SESSION_MAX_AGE_SECONDS = 60 * 60 * 8; // 8 jam

export type AdminSession = {
  uid: string;
  email: string;
  exp: number;
};

export type AdminSetupStatus = {
  firebaseConfigured: boolean;
  sessionSecretConfigured: boolean;
  ready: boolean;
  missing: string[];
};

function readSessionSecret(): string | null {
  const secret = process.env.SESSION_SECRET?.trim();
  if (!secret || secret.length < 32) return null;
  return secret;
}

export function getAdminSetupStatus(): AdminSetupStatus {
  const firebaseConfigured = Boolean(
    process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID?.trim() &&
      process.env.NEXT_PUBLIC_FIREBASE_APP_ID?.trim()
  );
  const sessionSecretConfigured = readSessionSecret() !== null;

  const missing: string[] = [];
  if (!firebaseConfigured) {
    missing.push('Konfigurasi Firebase (NEXT_PUBLIC_FIREBASE_*)');
  }
  if (!sessionSecretConfigured) {
    missing.push('SESSION_SECRET (minimal 32 karakter)');
  }

  return {
    firebaseConfigured,
    sessionSecretConfigured,
    ready: firebaseConfigured && sessionSecretConfigured,
    missing,
  };
}

function signPayload(body: string, secret: string): string {
  return createHmac('sha256', secret).update(body).digest('base64url');
}

export function sealAdminSession(session: Omit<AdminSession, 'exp'>): string | null {
  const secret = readSessionSecret();
  if (!secret) return null;

  const payload: AdminSession = {
    ...session,
    exp: Date.now() + SESSION_MAX_AGE_SECONDS * 1000,
  };
  const body = Buffer.from(JSON.stringify(payload), 'utf8').toString('base64url');
  const signature = signPayload(body, secret);
  return `${body}.${signature}`;
}

/**
 * @param now - waktu request (ms). Caller request-time harus meneruskan
 *   `Date.now()` agar cek expiry tidak masuk shell prerender Cache Components.
 */
export function unsealAdminSession(
  token: string | undefined,
  now: number
): AdminSession | null {
  if (!token) return null;
  const secret = readSessionSecret();
  if (!secret) return null;

  const [body, signature] = token.split('.');
  if (!body || !signature) return null;

  const expected = signPayload(body, secret);
  const left = Buffer.from(signature);
  const right = Buffer.from(expected);
  if (left.length !== right.length || !timingSafeEqual(left, right)) {
    return null;
  }

  try {
    const payload = JSON.parse(
      Buffer.from(body, 'base64url').toString('utf8')
    ) as AdminSession;

    if (
      typeof payload.uid !== 'string' ||
      typeof payload.email !== 'string' ||
      typeof payload.exp !== 'number'
    ) {
      return null;
    }

    if (payload.exp < now) return null;
    return payload;
  } catch {
    return null;
  }
}
