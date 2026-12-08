import { NextRequest, NextResponse } from 'next/server';
import { cookies } from 'next/headers';

import { parseCookie } from 'cookie';

import { api } from '@/app/api/api';

const PRIVATE_ROUTES = ['/profile'];
const AUTH_ROUTES = ['/sign-in', '/sign-up'];

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  const isAuthRoute = AUTH_ROUTES.some(route => pathname.startsWith(route));
  const isPrivateRoute = PRIVATE_ROUTES.some(route => pathname.startsWith(route));

  const cookieStore = await cookies();

  const accessToken = cookieStore.get('accessToken');
  const refreshToken = cookieStore.get('refreshToken');

  if (accessToken === undefined) {
    if (refreshToken !== undefined) {
      const { headers } = await api.get('/auth/session', {
        headers: {
          Cookie: cookieStore.toString(),
        },
      });

      const setCookie = headers['set-cookie'];

      if (setCookie !== undefined) {
        for (const cookieString of setCookie) {
          const parsed = parseCookie(cookieString);

          const options = {
            expires: parsed.Expires ? new Date(parsed.Expires) : undefined,
            maxAge: parsed['Max-Age'] ? Number.parseInt(parsed['Max-Age']) : undefined,
            path: parsed['Path'],
          };

          if (parsed.accessToken !== undefined) {
            cookieStore.set('accessToken', parsed.accessToken, options);
          }

          if (parsed.refreshToken !== undefined) {
            cookieStore.set('refreshToken', parsed.refreshToken, options);
          }
        }
      }

      if (isAuthRoute) {
        return NextResponse.redirect(new URL('/profile', request.url));
      }

      if (isPrivateRoute) {
        return NextResponse.next();
      }
    } else {
      if (isAuthRoute) {
        return NextResponse.next();
      }

      if (isPrivateRoute) {
        return NextResponse.redirect(new URL('/sign-in', request.url));
      }
    }
  } else {
    if (isAuthRoute) {
      return NextResponse.redirect(new URL('/profile', request.url));
    }

    if (isPrivateRoute) {
      return NextResponse.next();
    }
  }
}

export const config = {
  matcher: ['/sign-in', '/sign-up', '/profile/:path*'],
};
