//purchase-order-bootstrap-ui/src/middleware.ts
import { getToken } from "next-auth/jwt";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export async function middleware(req: NextRequest) {
  const token = await getToken({ req });
  const { pathname } = req.nextUrl;

  // console.log("🧩 Middleware running for:", pathname, "| Authenticated:", !!token);

  // Protect all pages under /portal (Dashboard, Inventory Performance, etc.)
  if (!token && pathname.startsWith("/")) {
    // Only allow public routes
    if (
      pathname.startsWith("/auth") ||
      pathname.startsWith("/api/auth") ||
      pathname === "/favicon.ico" ||
      pathname === "/"
    ) {
      return NextResponse.next();
    }
    // Redirect unauthenticated users
    return NextResponse.redirect(new URL("/auth/login", req.url));
  }

  // Prevent logged-in users from visiting the login page again
  if (token && pathname.startsWith("/auth/login")) {
    return NextResponse.redirect(new URL("/dashboard", req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    // Run middleware on everything EXCEPT:
    // - Next internals: _next/static, _next/image
    // - Auth endpoints: api/auth
    // - Common public assets from /public (images, fonts, css/js, text/xml)
    // - Favicon/robots/sitemap
    '/((?!api/auth|_next/static|_next/image|favicon.ico|robots.txt|sitemap.xml|.*\\.(?:png|jpg|jpeg|gif|svg|webp|ico|css|js|map|txt|xml|woff2?|woff|ttf|otf|eot)).*)',
  ],
};
