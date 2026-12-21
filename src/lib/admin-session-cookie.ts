/** Nama cookie sesi admin — aman diimpor dari proxy (Edge). */
export const ADMIN_SESSION_COOKIE = 'periklindo_admin_session';

/** Cek bentuk kasar cookie (bukan verifikasi tanda tangan). */
export function hasAdminSessionCookieValue(value: string | undefined): boolean {
  return Boolean(value && value.includes('.'));
}
