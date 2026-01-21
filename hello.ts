// ⚠️ You must rename this file to `middleware.ts` for it to execute.
import { withAuth } from "next-auth/middleware";
import { NextRequest, NextResponse } from "next/server";

// Your custom caching middleware logic, wrapped in a function
const customCachingMiddleware = (request: NextRequest) => {
  const nextResponse = NextResponse.next();
  const pathname = request.nextUrl.pathname;
  
  if (pathname.startsWith('/api/') || pathname.includes('metrics') || pathname.includes('dashboard')) {
    // Set cache headers based on endpoint type
    if (pathname.includes('outstanding-amount') || pathname.includes('pending-approvals')) {
      nextResponse.headers.set('Cache-Control', 'public, s-maxage=60, stale-while-revalidate=300');
    } else if (pathname.includes('sku-performance') || pathname.includes('top-by-value')) {
      nextResponse.headers.set('Cache-Control', 'public, s-maxage=900, stale-while-revalidate=1800');
    } else {
      nextResponse.headers.set('Cache-Control', 'public, s-maxage=300, stale-while-revalidate=600');
    }
    
    // Add ETag support for better caching
    nextResponse.headers.set('ETag', `"${Date.now()}"`);
    // Add Vary header for proper cache key generation
    nextResponse.headers.set('Vary', 'Authorization, Accept-Encoding');
  }

  return nextResponse;
};

export default withAuth(
  // The core middleware logic where authentication and caching are combined
  async function middleware(req) {
    // 1. Run your custom middleware for caching
    // The `withAuth` middleware has already handled authentication,
    // so we can now apply our custom logic.
    return customCachingMiddleware(req);
  },
  {
    callbacks: {
      // This callback defines who is "authorized" to access a route.
      // If a token exists, the user is authenticated.
      authorized: ({ token }) => !!token,
    },
    // Specify the custom login page. `withAuth` will automatically redirect
    // unauthenticated users to this page.
    pages: {
      signIn: '/auth/login',
    },
  }
);

// The matcher configuration tells the middleware which routes to protect.
export const config = {
  // Protect all routes except Next.js internal paths, static files, and the login page itself.
  matcher: ["/((?!api/auth|_next/static|_next/image|ilm-logo.png|favicon.ico|auth/login).*)"],
};