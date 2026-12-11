import { getVisibleAppsFromDB } from "@/config/apps";
import { PortalAppChrome } from "@/modules/portal/PortalAppChrome";
import { getSessionContext } from "@/modules/auth/session";

export default async function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const [visibleApps, session] = await Promise.all([
    getVisibleAppsFromDB(),
    getSessionContext(),
  ]);

  return (
    <PortalAppChrome apps={visibleApps} userEmail={session?.email ?? null}>
      {children}
    </PortalAppChrome>
  );
}
