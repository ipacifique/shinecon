import { NextResponse } from 'next/server';
import { verifyToken } from '@/lib/auth';

// Define paths that don't require authentication
const publicPaths = [
  '/login',
  '/register',
  '/forgot-password',
  '/reset-password',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/me',
  '/api/auth/logout'
];

export async function middleware(request) {
  const { pathname } = request.nextUrl;

  // Ignore static assets and Next.js internals
  if (
    pathname.startsWith('/_next') ||
    pathname.startsWith('/static') ||
    pathname.match(/\.(png|jpg|jpeg|gif|svg|ico)$/)
  ) {
    return NextResponse.next();
  }

  // Check if it's a public path
  const isPublicPath =
    publicPaths.some(path => pathname.startsWith(path)) ||
    (pathname === '/api/settings' && request.method === 'GET');

  // Determine if it's a protected API or Page
  const isApiRoute = pathname.startsWith('/api/');
  const isAdminRoute = pathname.startsWith('/admin');
  const isMemberRoute = pathname.startsWith('/member');

  // If it's a public path, let it pass
  if (isPublicPath) {
    return NextResponse.next();
  }

  // If it's not an API, Admin, or Member route, let it pass (e.g. root page)
  if (!isApiRoute && !isAdminRoute && !isMemberRoute) {
    return NextResponse.next();
  }

  // We are on a protected route, so check for auth token
  const token = request.cookies.get('auth_token')?.value;

  if (!token) {
    if (isApiRoute) {
      return NextResponse.json({ success: false, error: 'Unauthorized' }, { status: 401 });
    } else {
      return NextResponse.redirect(new URL('/login', request.url));
    }
  }

  // Verify the token
  const payload = await verifyToken(token);

  if (!payload) {
    if (isApiRoute) {
      return NextResponse.json({ success: false, error: 'Invalid or expired token' }, { status: 401 });
    } else {
      const response = NextResponse.redirect(new URL('/login', request.url));
      response.cookies.delete('auth_token');
      return response;
    }
  }

  // Authorization checks based on role
  if (isAdminRoute && payload.role !== 'SUPER_ADMIN' && payload.role !== 'admin') {
    return NextResponse.redirect(new URL('/member/dashboard', request.url));
  }

  if (isMemberRoute && payload.role !== 'MEMBER' && payload.role !== 'member') {
    if (payload.role === 'SUPER_ADMIN' || payload.role === 'admin') {
      return NextResponse.redirect(new URL('/admin/dashboard', request.url));
    }
    return NextResponse.redirect(new URL('/login', request.url));
  }

  // Allow access
  // Pass the user info into headers so backend API routes can access it if needed
  const requestHeaders = new Headers(request.headers);
  requestHeaders.set('x-user-id', payload.id);
  requestHeaders.set('x-user-role', payload.role);

  return NextResponse.next({
    request: {
      headers: requestHeaders,
    },
  });
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};
