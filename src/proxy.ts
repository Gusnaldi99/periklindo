import { NextResponse } from 'next/server';
import type { NextRequest } from 'next/server';
import {
  ADMIN_SESSION_COOKIE,
  hasAdminSessionCookieValue,
} from '@/lib/admin-session-cookie';

/**
 * Optimistic gate untuk /admin.
 * Verifikasi sesi yang sebenarnya tetap di layout/action server.
 */
export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith('/admin')) {
    return NextResponse.next();
  }

  const isLogin = pathname === '/admin/login';
  const hasCookie = hasAdminSessionCookieValue(
    request.cookies.get(ADMIN_SESSION_COOKIE)?.value
  );

  if (!isLogin && !hasCookie) {
    const loginUrl = new URL('/admin/login', request.url);
    loginUrl.searchParams.set('next', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (isLogin && hasCookie) {
    return NextResponse.redirect(new URL('/admin/berita', request.url));
  }

  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-pathname', pathname);
  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/admin', '/admin/:path*'],
};
