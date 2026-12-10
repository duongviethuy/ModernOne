import { getVisibleApps } from "@/config/apps";
import { AppShell } from "@/components/shell/AppShell";

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const visibleApps = getVisibleApps();

  return <AppShell apps={visibleApps}>{children}</AppShell>;
}
