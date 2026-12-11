import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isAppSubdomainHost } from "@/lib/subdomain";

export async function updateSession(
  request: NextRequest,
  rewriteUrl?: URL
) {
  const createResponse = () =>
    rewriteUrl
      ? NextResponse.rewrite(rewriteUrl, { request })
      : NextResponse.next({ request });

  let supabaseResponse = createResponse();

  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!url || !key) {
    return supabaseResponse;
  }

  const supabase = createServerClient(url, key, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value)
        );
        supabaseResponse = createResponse();
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options)
        );
      },
    },
  });

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const host =
    request.headers.get("x-forwarded-host") ?? request.headers.get("host") ?? "";
  const onAppSubdomain = isAppSubdomainHost(host);

  if (!rewriteUrl && !user && request.nextUrl.pathname.startsWith("/admin")) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = "/login";
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (!rewriteUrl && user && request.nextUrl.pathname === "/login") {
    const nextParam = request.nextUrl.searchParams.get("next");
    const targetUrl = request.nextUrl.clone();
    targetUrl.search = "";
    if (nextParam && nextParam.startsWith("/") && !nextParam.startsWith("//")) {
      targetUrl.pathname = nextParam;
    } else {
      targetUrl.pathname = onAppSubdomain ? "/" : "/admin";
    }
    return NextResponse.redirect(targetUrl);
  }

  return supabaseResponse;
}
