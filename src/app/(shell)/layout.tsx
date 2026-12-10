import { Suspense } from "react";
import { getVisibleAppsFromDB } from "@/config/apps";
import { AppShell } from "@/components/shell/AppShell";
import { getSessionContext } from "@/modules/auth/session";

async function ShellContainer({ children }: { children: React.ReactNode }) {
  const [visibleApps, session] = await Promise.all([
    getVisibleAppsFromDB(),
    getSessionContext(),
  ]);

  return (
    <AppShell
      apps={visibleApps}
      userEmail={session?.email ?? null}
      isAdmin={session?.isAdmin ?? false}
    >
      {children}
    </AppShell>
  );
}

function ShellFallback() {
  return (
    <div className="flex min-h-screen w-full items-center justify-center bg-background text-foreground">
      <div className="flex items-center gap-2.5 font-mono text-xs uppercase tracking-[0.2em] text-muted">
        <span className="h-2 w-2 animate-pulse rounded-full bg-foreground" />
        Loading Modern One...
      </div>
    </div>
  );
}

export default function ShellLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <Suspense fallback={<ShellFallback />}>
      <ShellContainer>{children}</ShellContainer>
    </Suspense>
  );
}
