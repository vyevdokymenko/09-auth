import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import { parseCookie } from 'cookie';

import { api } from '@/app/api/api';

const PRIVATE_ROUTES = ['/profile', '/notes'];
const AUTH_ROUTES = ['/sign-in', '/sign-up'];

function isRouteInGroup(pathname: string, routes: string[]) {
  return routes.some(route => pathname.startsWith(route));
}

function getCookieOptions(parsed: ReturnType<typeof parseCookie>) {
  return {
    expires: parsed.Expires ? new Date(parsed.Expires) : undefined,
    maxAge: parsed['Max-Age'] ? Number.parseInt(parsed['Max-Age']) : undefined,
    path: parsed['Path'],
  };
}

async function refreshAccessToken(cookieStore: Awaited<ReturnType<typeof cookies>>) {
  const { headers } = await api.get('/auth/session', {
    headers: {
      Cookie: cookieStore.toString(),
    },
  });

  const setCookieHeaders = headers['set-cookie'] ?? [];

  for (const cookieString of setCookieHeaders) {
    const parsedCookie = parseCookie(cookieString);
    const options = getCookieOptions(parsedCookie);

    if (parsedCookie.accessToken !== undefined) {
      cookieStore.set('accessToken', parsedCookie.accessToken, options);
    }

    if (parsedCookie.refreshToken !== undefined) {
      cookieStore.set('refreshToken', parsedCookie.refreshToken, options);
    }
  }
}

function getRouteResponse(
  request: NextRequest,
  isAuthRoute: boolean,
  isPrivateRoute: boolean,
  isAuthenticated: boolean,
) {
  // Signed-in users should not revisit sign-in pages; guests cannot open private pages.
  if (isAuthenticated && isAuthRoute) {
    return NextResponse.redirect(new URL('/profile', request.url));
  }

  if (!isAuthenticated && isPrivateRoute) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  return NextResponse.next();
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isAuthRoute = isRouteInGroup(pathname, AUTH_ROUTES);
  const isPrivateRoute = isRouteInGroup(pathname, PRIVATE_ROUTES);
  const cookieStore = await cookies();
  const accessToken = cookieStore.get('accessToken');
  const refreshToken = cookieStore.get('refreshToken');
  const hasAccessToken = accessToken !== undefined;
  const hasRefreshToken = refreshToken !== undefined;

  if (!hasAccessToken && hasRefreshToken) {
    await refreshAccessToken(cookieStore);
  }

  // A refresh token is enough to start a session refresh and grant access to this request,
  // matching the existing behavior while the refreshed cookies are being installed.
  const isAuthenticated = hasAccessToken || hasRefreshToken;
  return getRouteResponse(request, isAuthRoute, isPrivateRoute, isAuthenticated);
}

export const config = {
  matcher: ['/sign-in', '/sign-up', '/profile/:path*', '/notes/:path*'],
};
