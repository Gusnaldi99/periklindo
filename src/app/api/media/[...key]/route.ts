import { NextResponse } from 'next/server';
import { getR2Object, headR2Object } from '@/lib/r2';

const ALLOWED_PREFIXES = ['gallery/', 'news/', 'members/'] as const;
const IMMUTABLE_CACHE_CONTROL =
  'public, max-age=31536000, s-maxage=31536000, immutable';

function sanitizeObjectKey(segments: string[]): string | null {
  if (!Array.isArray(segments) || segments.length < 2) {
    return null;
  }

  for (const segment of segments) {
    if (
      !segment ||
      segment === '.' ||
      segment === '..' ||
      segment.includes('/') ||
      segment.includes('\\') ||
      segment.includes('\0')
    ) {
      return null;
    }
  }

  const key = segments.join('/');
  if (!ALLOWED_PREFIXES.some((prefix) => key.startsWith(prefix))) {
    return null;
  }

  return key;
}

function buildMediaHeaders(meta: {
  contentType?: string;
  contentLength?: number;
  etag?: string;
}): Headers {
  const headers = new Headers();
  headers.set('Content-Type', meta.contentType || 'application/octet-stream');
  if (typeof meta.contentLength === 'number' && meta.contentLength >= 0) {
    headers.set('Content-Length', String(meta.contentLength));
  }
  if (meta.etag) {
    headers.set('ETag', meta.etag);
  }
  headers.set('Cache-Control', IMMUTABLE_CACHE_CONTROL);
  headers.set('X-Content-Type-Options', 'nosniff');
  return headers;
}

export async function GET(
  request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key: segments } = await context.params;
  const objectKey = sanitizeObjectKey(segments);
  if (!objectKey) {
    return new NextResponse('Bad Request', { status: 400 });
  }

  try {
    const object = await getR2Object(objectKey);
    if (!object || !object.Body) {
      return new NextResponse('Not Found', {
        status: 404,
        headers: { 'Cache-Control': 'public, max-age=60' },
      });
    }

    const ifNoneMatch = request.headers.get('if-none-match');
    if (ifNoneMatch && object.ETag && ifNoneMatch === object.ETag) {
      return new NextResponse(null, {
        status: 304,
        headers: {
          ETag: object.ETag,
          'Cache-Control': IMMUTABLE_CACHE_CONTROL,
        },
      });
    }

    const stream = object.Body.transformToWebStream();
    return new NextResponse(stream, {
      status: 200,
      headers: buildMediaHeaders({
        contentType: object.ContentType,
        contentLength: object.ContentLength,
        etag: object.ETag,
      }),
    });
  } catch (error) {
    const status =
      error instanceof Error && error.message === 'R2_NOT_CONFIGURED' ? 503 : 502;
    return new NextResponse('Media unavailable', { status });
  }
}

export async function HEAD(
  _request: Request,
  context: { params: Promise<{ key: string[] }> }
) {
  const { key: segments } = await context.params;
  const objectKey = sanitizeObjectKey(segments);
  if (!objectKey) {
    return new NextResponse(null, { status: 400 });
  }

  try {
    const meta = await headR2Object(objectKey);
    if (!meta) {
      return new NextResponse(null, {
        status: 404,
        headers: { 'Cache-Control': 'public, max-age=60' },
      });
    }

    return new NextResponse(null, {
      status: 200,
      headers: buildMediaHeaders({
        contentType: meta.ContentType,
        contentLength: meta.ContentLength,
        etag: meta.ETag,
      }),
    });
  } catch (error) {
    const status =
      error instanceof Error && error.message === 'R2_NOT_CONFIGURED' ? 503 : 502;
    return new NextResponse(null, { status });
  }
}
