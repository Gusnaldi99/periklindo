/**
 * Parse ID YouTube + URL embed nocookie untuk detail berita (C05).
 * Validasi host longgar tetap di `video-url.ts` (admin form).
 */

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'music.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

/** 11 karakter ID YouTube standar. */
const YOUTUBE_ID_RE = /^[\w-]{11}$/;

function tryParseUrl(raw: string): URL | null {
  try {
    return new URL(raw.trim());
  } catch {
    return null;
  }
}

/**
 * Ambil video ID dari URL umum: watch?v=, youtu.be/, /embed/, /shorts/, /live/, /v/.
 * Mengembalikan null jika bukan YouTube yang didukung atau ID tidak valid.
 */
export function extractYouTubeId(raw: string | undefined | null): string | null {
  if (!raw?.trim()) return null;

  const url = tryParseUrl(raw);
  if (!url) return null;
  if (url.protocol !== 'http:' && url.protocol !== 'https:') return null;
  if (!YOUTUBE_HOSTS.has(url.hostname)) return null;

  const host = url.hostname.replace(/^www\./, '');
  const segments = url.pathname.split('/').filter(Boolean);

  let candidate: string | null = null;

  if (host === 'youtu.be') {
    candidate = segments[0] ?? null;
  } else if (url.pathname.startsWith('/watch')) {
    candidate = url.searchParams.get('v');
  } else if (
    segments[0] === 'embed' ||
    segments[0] === 'shorts' ||
    segments[0] === 'live' ||
    segments[0] === 'v'
  ) {
    candidate = segments[1] ?? null;
  }

  if (!candidate) return null;
  // Buang query di path segment (jarang), ambil 11 karakter pertama jika lebih panjang
  const id = candidate.split('?')[0]?.split('&')[0] ?? '';
  return YOUTUBE_ID_RE.test(id) ? id : null;
}

export function youtubeNocookieEmbedUrl(videoId: string): string {
  return `https://www.youtube-nocookie.com/embed/${videoId}`;
}

export function isSafeHttpUrl(raw: string | undefined | null): boolean {
  if (!raw?.trim()) return false;
  const url = tryParseUrl(raw);
  return Boolean(url && (url.protocol === 'http:' || url.protocol === 'https:'));
}
