import { redirect } from 'next/navigation';
import {
  clearAdminSessionCookie,
  getAdminSetupStatus,
  readAdminSession,
  writeAdminSessionCookie,
  type AdminSession,
  type AdminSetupStatus,
} from '@/lib/admin-session';

export type { AdminSession, AdminSetupStatus };

type FirebaseSignInResponse = {
  localId?: string;
  email?: string;
  idToken?: string;
  error?: { message?: string };
};

/**
 * Baca sesi di request-time (Cache Components).
 * `use cache: private` mengecualikan cookies + cek `Date.now()` expiry dari shell prerender.
 * Lihat: authentication-with-cache-components.md
 */
export async function getAdminSession(): Promise<AdminSession | null> {
  'use cache: private';
  return readAdminSession();
}

export async function requireAdminSession(): Promise<AdminSession> {
  'use cache: private';
  const session = await readAdminSession();
  if (!session) {
    redirect('/admin/login');
  }
  return session;
}

export async function signInAdminWithPassword(
  email: string,
  password: string
): Promise<{ ok: true } | { ok: false; error: string }> {
  const setup = getAdminSetupStatus();
  if (!setup.ready) {
    return {
      ok: false,
      error:
        'Admin belum siap. Lengkapi Firebase dan SESSION_SECRET (lihat status setup), lalu sambungkan di C03.',
    };
  }

  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY?.trim();
  if (!apiKey) {
    return { ok: false, error: 'API key Firebase belum tersedia.' };
  }

  const normalizedEmail = email.trim().toLowerCase();
  if (!normalizedEmail || !password) {
    return { ok: false, error: 'Email dan kata sandi wajib diisi.' };
  }

  try {
    const response = await fetch(
      `https://identitytoolkit.googleapis.com/v1/accounts:signInWithPassword?key=${apiKey}`,
      {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email: normalizedEmail,
          password,
          returnSecureToken: true,
        }),
        cache: 'no-store',
      }
    );

    const data = (await response.json()) as FirebaseSignInResponse;

    if (!response.ok || !data.localId || !data.email) {
      const message = data.error?.message ?? '';
      if (
        message.includes('INVALID_LOGIN_CREDENTIALS') ||
        message.includes('INVALID_PASSWORD') ||
        message.includes('EMAIL_NOT_FOUND') ||
        message.includes('INVALID_EMAIL')
      ) {
        return { ok: false, error: 'Email atau kata sandi tidak valid.' };
      }
      if (message.includes('USER_DISABLED')) {
        return { ok: false, error: 'Akun ini dinonaktifkan.' };
      }
      if (message.includes('TOO_MANY_ATTEMPTS')) {
        return {
          ok: false,
          error: 'Terlalu banyak percobaan. Coba lagi beberapa saat lagi.',
        };
      }
      return {
        ok: false,
        error:
          'Gagal masuk. Pastikan Authentication email/password sudah diaktifkan (C03).',
      };
    }

    const written = await writeAdminSessionCookie({
      uid: data.localId,
      email: data.email,
    });

    if (!written) {
      return {
        ok: false,
        error: 'Gagal menyimpan sesi. Periksa SESSION_SECRET.',
      };
    }

    return { ok: true };
  } catch {
    return {
      ok: false,
      error: 'Tidak dapat menghubungi layanan autentikasi. Coba lagi.',
    };
  }
}

export async function signOutAdmin(): Promise<void> {
  await clearAdminSessionCookie();
}

export { getAdminSetupStatus };
