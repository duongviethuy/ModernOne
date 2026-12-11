import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import {
  buildAppSubdomainHost,
  isAppSubdomainHost,
  stripAppSubdomainFromHost,
  toSubdomainAppPath,
} from "@/lib/subdomain";

export async function proxy(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const { pathname } = request.nextUrl;

  if (isAppSubdomainHost(host)) {
    // Admin stays on the root domain
    if (pathname.startsWith("/admin")) {
      const rootUrl = request.nextUrl.clone();
      rootUrl.host = stripAppSubdomainFromHost(host);
      return NextResponse.redirect(rootUrl);
    }

    // Allow /login and /api/* directly on `app.*`
    if (pathname.startsWith("/login") || pathname.startsWith("/api/")) {
      return updateSession(request);
    }

    // Keep clean URLs on `app.*`: redirect `/apps/id-photo` -> `/id-photo`
    if (pathname === "/apps" || pathname.startsWith("/apps/")) {
      const cleanUrl = request.nextUrl.clone();
      cleanUrl.pathname = toSubdomainAppPath(pathname);
      return NextResponse.redirect(cleanUrl);
    }

    // Redirect `/portal` -> `/` on `app.*`
    if (pathname === "/portal") {
      const cleanUrl = request.nextUrl.clone();
      cleanUrl.pathname = "/";
      return NextResponse.redirect(cleanUrl);
    }

    // Root of `app.*` serves the public square-tile app portal
    if (pathname === "/") {
      const rewriteUrl = request.nextUrl.clone();
      rewriteUrl.pathname = "/portal";
      return updateSession(request, rewriteUrl);
    }

    // Any other path `/<slug>` rewrites to `/apps/<slug>`
    const rewriteUrl = request.nextUrl.clone();
    rewriteUrl.pathname = `/apps${pathname}`;
    return updateSession(request, rewriteUrl);
  }

  // On root domain (modern.io.vn / localhost:3000):
  // All mini-apps are ONLY accessible via the `app.*` subdomain
  if (pathname === "/apps" || pathname.startsWith("/apps/")) {
    const appUrl = request.nextUrl.clone();
    appUrl.host = buildAppSubdomainHost(host);
    appUrl.pathname = toSubdomainAppPath(pathname);
    return NextResponse.redirect(appUrl);
  }

  if (pathname === "/portal") {
    const appUrl = request.nextUrl.clone();
    appUrl.host = buildAppSubdomainHost(host);
    appUrl.pathname = "/";
    return NextResponse.redirect(appUrl);
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
