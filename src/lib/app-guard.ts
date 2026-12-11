import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import { getAppBySlugFromDB, type MiniAppConfig } from "@/config/apps";
import { isAppSubdomainHost, toSubdomainAppPath } from "@/lib/subdomain";
import { getSessionContext } from "@/modules/auth/session";

/**
 * Call at the top of every mini-app page (Server Component).
 * - Returns 404 if the mini-app is hidden/disabled in Supabase.
 * - Redirects to /login if accessMode is `auth_required` and user is not signed in.
 */
export async function requireAppEnabled(slug: string): Promise<MiniAppConfig> {
  const app = await getAppBySlugFromDB(slug);
  if (!app || !app.enabled || app.status === "hidden") {
    notFound();
  }

  if (app.accessMode === "auth_required") {
    const session = await getSessionContext();
    if (!session) {
      const headerList = await headers();
      const host =
        headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";
      const nextTarget = isAppSubdomainHost(host)
        ? toSubdomainAppPath(app.href)
        : app.href;
      redirect(`/login?next=${encodeURIComponent(nextTarget)}`);
    }
  }

  return app;
}
