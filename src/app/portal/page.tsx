import { Suspense } from "react";
import type { Metadata } from "next";
import { headers } from "next/headers";
import { getVisibleAppsFromDB } from "@/config/apps";
import { isAppSubdomainHost } from "@/lib/subdomain";
import { PortalView } from "@/modules/portal/PortalView";

export const metadata: Metadata = {
  title: "Ứng dụng | Modern One",
  description: "Cổng ứng dụng công khai của Modern One.",
};

async function PortalContent() {
  const [visibleApps, headerList] = await Promise.all([
    getVisibleAppsFromDB(),
    headers(),
  ]);
  const host =
    headerList.get("x-forwarded-host") ?? headerList.get("host") ?? "";
  const isSubdomain = isAppSubdomainHost(host);

  return <PortalView apps={visibleApps} isSubdomain={isSubdomain} />;
}

function PortalFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background text-foreground">
      <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-foreground" />
        Đang tải danh sách ứng dụng...
      </div>
    </div>
  );
}

export default function PortalPage() {
  return (
    <Suspense fallback={<PortalFallback />}>
      <PortalContent />
    </Suspense>
  );
}
