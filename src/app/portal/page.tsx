import type { Metadata } from "next";
import { headers } from "next/headers";
import { getVisibleAppsFromDB } from "@/config/apps";
import { isAppSubdomainHost } from "@/lib/subdomain";
import { getSessionContext } from "@/modules/auth/session";
import { PortalView } from "@/modules/portal/PortalView";

export const metadata: Metadata = {
  title: "Ứng dụng | Modern One",
  description: "Cổng ứng dụng của Modern One.",
};

export default async function PortalPage() {
  const [visibleApps, headerList, session] = await Promise.all([
    getVisibleAppsFromDB(),
    headers(),
    getSessionContext(),
  ]);
  const host =
    headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";
  const isSubdomain = isAppSubdomainHost(host);

  return (
    <PortalView
      apps={visibleApps}
      isSubdomain={isSubdomain}
      userEmail={session?.email ?? null}
    />
  );
}
