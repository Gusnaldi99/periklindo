import { cookies } from 'next/headers';
import { ADMIN_SESSION_COOKIE } from '@/lib/admin-session-cookie';
import {
  SESSION_MAX_AGE_SECONDS,
  sealAdminSession,
  unsealAdminSession,
  type AdminSession,
} from '@/lib/admin-session-crypto';

export { ADMIN_SESSION_COOKIE, hasAdminSessionCookieValue } from '@/lib/admin-session-cookie';
export {
  getAdminSetupStatus,
  sealAdminSession,
  unsealAdminSession,
  type AdminSession,
  type AdminSetupStatus,
} from '@/lib/admin-session-crypto';

export async function readAdminSession(): Promise<AdminSession | null> {
  const jar = await cookies();
  const token = jar.get(ADMIN_SESSION_COOKIE)?.value;
  if (!token) return null;
  // Date.now() hanya setelah cookies() / di dalam 'use cache: private' (lihat getAdminSession).
  return unsealAdminSession(token, Date.now());
}

export async function writeAdminSessionCookie(
  session: Omit<AdminSession, 'exp'>
): Promise<boolean> {
  const sealed = sealAdminSession(session);
  if (!sealed) return false;

  const jar = await cookies();
  jar.set(ADMIN_SESSION_COOKIE, sealed, {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: SESSION_MAX_AGE_SECONDS,
  });
  return true;
}

export async function clearAdminSessionCookie(): Promise<void> {
  const jar = await cookies();
  jar.set(ADMIN_SESSION_COOKIE, '', {
    httpOnly: true,
    secure: process.env.NODE_ENV === 'production',
    sameSite: 'lax',
    path: '/',
    maxAge: 0,
  });
}
