import { NextResponse, type NextRequest } from 'next/server';
import { parseSetCookie } from 'cookie';

import { checkSession } from '@/lib/api/serverApi';

const privateRoutes = ['/profile', '/notes'];
const publicRoutes = ['/sign-in', '/sign-up'];

function isRouteInGroup(pathname: string, routes: string[]) {
  return routes.some(route => pathname.startsWith(route));
}

function getRouteResponse(
  request: NextRequest,
  isPublicRoute: boolean,
  isPrivateRoute: boolean,
  isAuthenticated: boolean
) {
  if (isAuthenticated && isPublicRoute) {
    return NextResponse.redirect(new URL('/profile', request.url));
  }

  if (!isAuthenticated && isPrivateRoute) {
    return NextResponse.redirect(new URL('/sign-in', request.url));
  }

  return NextResponse.next();
}

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const isPublicRoute = isRouteInGroup(pathname, publicRoutes);
  const isPrivateRoute = isRouteInGroup(pathname, privateRoutes);
  const hasAccessToken = Boolean(request.cookies.get('accessToken')?.value);
  const hasRefreshToken = Boolean(request.cookies.get('refreshToken')?.value);

  let isAuthenticated = hasAccessToken;
  let setCookieHeaders: string[] = [];

  if (!hasAccessToken && hasRefreshToken) {
    const cookieHeader = request.headers.get('cookie') ?? '';
    const sessionResponse = await checkSession(cookieHeader);
    isAuthenticated = sessionResponse.data.success;

    const responseCookies = sessionResponse.headers['set-cookie'];
    setCookieHeaders = Array.isArray(responseCookies)
      ? responseCookies
      : responseCookies
        ? [responseCookies]
        : [];
  }

  const response = getRouteResponse(request, isPublicRoute, isPrivateRoute, isAuthenticated);

  for (const setCookieHeader of setCookieHeaders) {
    const parsedCookie = parseSetCookie(setCookieHeader);

    if (parsedCookie.value !== undefined) {
      response.cookies.set(parsedCookie.name, parsedCookie.value, parsedCookie);
    }
  }

  return response;
}

export const config = {
  matcher: ['/sign-in', '/sign-up', '/profile/:path*', '/notes/:path*'],
};
