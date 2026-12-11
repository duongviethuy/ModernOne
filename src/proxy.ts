import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@/lib/supabase/proxy";
import {
  isAppSubdomainHost,
  stripAppSubdomainFromHost,
  toSubdomainAppPath,
} from "@/lib/subdomain";

export async function proxy(request: NextRequest) {
  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";

  if (isAppSubdomainHost(host)) {
    const { pathname } = request.nextUrl;

    // Redirect admin/login paths on `app.*` back to the root domain
    if (pathname.startsWith("/admin") || pathname.startsWith("/login")) {
      const rootUrl = request.nextUrl.clone();
      rootUrl.host = stripAppSubdomainFromHost(host);
      return NextResponse.redirect(rootUrl);
    }

    // Keep clean URLs on `app.*`: redirect `/apps/notes` -> `/notes`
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

    // Skip API routes from app rewriting
    if (pathname.startsWith("/api/")) {
      return updateSession(request);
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

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp)$).*)",
  ],
};
