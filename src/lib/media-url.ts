/**
 * Host gambar yang boleh dioptimasi `next/image` (selaras next.config remotePatterns).
 * Host lain tidak ditolak di runtime publik — fallback ke <img> agar halaman tidak crash.
 */

function readPublicR2Hostname(): string | null {
  const publicUrl =
    process.env.VITE_R2_PUBLIC_URL?.trim() ||
    process.env.R2_PUBLIC_URL?.trim();
  if (!publicUrl) return null;
  try {
    return new URL(publicUrl).hostname.toLowerCase();
  } catch {
    return null;
  }
}

const ALLOWED_R2_PROXY_PREFIXES = ['gallery/', 'news/', 'members/'] as const;

/** Path lokal `/assets/...` atau relatif tanpa protokol. */
export function isLocalMediaPath(src: string): boolean {
  const value = src.trim();
  return value.startsWith('/') && !value.startsWith('//');
}

/** Path media R2 yang disalurkan lewat route same-origin `/api/media/...`. */
export function isProxiedMediaPath(src: string): boolean {
  return src.trim().startsWith('/api/media/');
}

/**
 * Mengalihkan URL publik sementara `*.r2.dev` ke proxy same-origin `/api/media/...`
 * agar bebas blokir DNS/TLS ISP Indonesia (mis. Internet Baik) dan bebas isu CORS.
 * Path lokal maupun custom domain R2 (mis. `media.periklindo.org`) diteruskan apa adanya.
 */
export function resolvePublicMediaUrl(src: string): string {
  const value = src.trim();
  if (!value || isLocalMediaPath(value)) return value;

  try {
    const url = new URL(value);
    const host = url.hostname.toLowerCase();
    if (host !== 'r2.dev' && !host.endsWith('.r2.dev')) {
      return value;
    }

    const key = url.pathname.replace(/^\/+/, '');
    if (ALLOWED_R2_PROXY_PREFIXES.some((prefix) => key.startsWith(prefix))) {
      return `/api/media/${key}`;
    }

    return value;
  } catch {
    return value;
  }
}

export function isAllowedRemoteMediaHost(hostname: string): boolean {
  const host = hostname.toLowerCase();
  if (host === 'r2.dev' || host.endsWith('.r2.dev')) return true;

  const configured = readPublicR2Hostname();
  if (configured && host === configured) return true;

  return false;
}

/**
 * Apakah `src` aman untuk `next/image` tanpa error unconfigured host.
 */
export function canOptimizeWithNextImage(src: string | undefined | null): boolean {
  if (!src?.trim()) return false;
  const value = src.trim();

  if (isLocalMediaPath(value)) return true;

  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    return isAllowedRemoteMediaHost(url.hostname);
  } catch {
    return false;
  }
}

/** Untuk validasi form admin: hanya R2 / path lokal. */
export function isAcceptableNewsThumbnailUrl(src: string): boolean {
  const value = src.trim();
  if (!value) return false;
  if (isLocalMediaPath(value)) return true;

  try {
    const url = new URL(value);
    if (url.protocol !== 'http:' && url.protocol !== 'https:') return false;
    return isAllowedRemoteMediaHost(url.hostname);
  } catch {
    return false;
  }
}

/** Logo anggota: aturan host sama dengan foto berita (R2 / path lokal). */
export function isAcceptableMemberLogoUrl(src: string): boolean {
  return isAcceptableNewsThumbnailUrl(src);
}

export const THUMBNAIL_HOST_ERROR_MESSAGE =
  'URL sampul harus dari storage R2 PERIKLINDO (atau unggah file). Jangan tempel URL Google Images / host lain.';

export const MEMBER_LOGO_HOST_ERROR_MESSAGE =
  'URL logo harus dari storage R2 PERIKLINDO (atau unggah file). Jangan tempel URL Google Images / host lain.';
