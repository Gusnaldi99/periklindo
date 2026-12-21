/**
 * Validasi longgar URL video eksternal (admin form / server actions).
 * Parse ID penuh + embed publik = C05 — di sini hanya bentuk host yang dikenali.
 */

const YOUTUBE_HOSTS = new Set([
  'youtube.com',
  'www.youtube.com',
  'm.youtube.com',
  'youtu.be',
  'www.youtu.be',
  'youtube-nocookie.com',
  'www.youtube-nocookie.com',
]);

const VIMEO_HOSTS = new Set(['vimeo.com', 'www.vimeo.com', 'player.vimeo.com']);

function tryParseUrl(raw: string): URL | null {
  try {
    return new URL(raw.trim());
  } catch {
    return null;
  }
}

function isHttpUrl(url: URL): boolean {
  return url.protocol === 'http:' || url.protocol === 'https:';
}

/** YouTube watch / youtu.be / embed / shorts. */
export function isRecognizedYouTubeUrl(raw: string): boolean {
  const url = tryParseUrl(raw);
  if (!url || !isHttpUrl(url) || !YOUTUBE_HOSTS.has(url.hostname)) {
    return false;
  }

  const host = url.hostname.replace(/^www\./, '');
  const path = url.pathname;

  if (host === 'youtu.be') {
    return /^\/[\w-]{6,}/.test(path);
  }

  if (path.startsWith('/watch')) {
    return Boolean(url.searchParams.get('v'));
  }

  if (path.startsWith('/embed/') || path.startsWith('/shorts/') || path.startsWith('/live/')) {
    return path.split('/').filter(Boolean).length >= 2;
  }

  // /v/ID gaya lama
  if (path.startsWith('/v/')) {
    return path.split('/').filter(Boolean).length >= 2;
  }

  return false;
}

/** Vimeo page atau player.vimeo.com/video/ID. */
export function isRecognizedVimeoUrl(raw: string): boolean {
  const url = tryParseUrl(raw);
  if (!url || !isHttpUrl(url) || !VIMEO_HOSTS.has(url.hostname)) {
    return false;
  }

  const host = url.hostname.replace(/^www\./, '');
  const segments = url.pathname.split('/').filter(Boolean);

  if (host === 'player.vimeo.com') {
    return segments[0] === 'video' && Boolean(segments[1]);
  }

  // vimeo.com/123456 atau vimeo.com/channels/.../123456 — longgar: ada segmen numerik
  return segments.some((segment) => /^\d{6,}$/.test(segment));
}

export function isRecognizedVideoUrl(raw: string): boolean {
  return isRecognizedYouTubeUrl(raw) || isRecognizedVimeoUrl(raw);
}

export const VIDEO_URL_ERROR_MESSAGE =
  'Untuk tipe Video, tempel tautan YouTube (watch / youtu.be / embed) atau Vimeo yang valid.';
