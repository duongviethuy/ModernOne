"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ArrowLeft, LayoutGrid } from "lucide-react";
import type { MiniAppConfig } from "@/config/apps";
import { toSubdomainAppPath } from "@/lib/subdomain";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { AppIcon } from "@/components/shell/AppIcon";

interface PortalAppChromeProps {
  apps: MiniAppConfig[];
  children: React.ReactNode;
}

export function PortalAppChrome({ apps, children }: PortalAppChromeProps) {
  const pathname = usePathname();

  const activeApp = apps.find((app) => {
    const cleanPath = toSubdomainAppPath(app.href);
    return (
      pathname === cleanPath ||
      pathname.startsWith(`${cleanPath}/`) ||
      pathname === app.href ||
      pathname.startsWith(`${app.href}/`)
    );
  });

  return (
    <div className="flex min-h-screen w-full flex-col bg-background text-foreground">
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface-hover"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Tất cả ứng dụng</span>
              <LayoutGrid className="h-3.5 w-3.5 sm:hidden" />
            </Link>

            {activeApp && (
              <div className="flex min-w-0 items-center gap-2 text-sm">
                <span className="text-muted">/</span>
                <AppIcon
                  name={activeApp.icon}
                  className="h-4 w-4 shrink-0 text-muted"
                />
                <span className="truncate font-medium text-foreground">
                  {activeApp.name}
                </span>
              </div>
            )}
          </div>

          <div className="flex shrink-0 items-center gap-3">
            <div className="hidden sm:block">
              <BrandLogo compact />
            </div>
            <ThemeToggle />
          </div>
        </div>
      </header>

      <main className="flex-1">{children}</main>
    </div>
  );
}
