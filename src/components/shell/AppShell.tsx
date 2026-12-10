"use client";

import { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  ArrowUpRight,
  LayoutGrid,
  Menu,
  X,
} from "lucide-react";
import type { MiniAppConfig } from "@/config/apps";
import { BrandLogo } from "./BrandLogo";
import { ThemeToggle } from "./ThemeToggle";
import { AppIcon } from "./AppIcon";

interface AppShellProps {
  apps: MiniAppConfig[];
  children: React.ReactNode;
}

export function AppShell({ apps, children }: AppShellProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  const activeApp = apps.find((app) => pathname.startsWith(app.href));

  const renderNavItems = (onSelect?: () => void) => (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
          Core
        </p>
        <Link
          href="/"
          onClick={onSelect}
          className={`flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
            pathname === "/"
              ? "bg-accent text-accent-foreground"
              : "text-foreground/80 hover:bg-surface-hover hover:text-foreground"
          }`}
        >
          <span className="flex items-center gap-2.5">
            <LayoutGrid className="h-4 w-4" />
            Hub Overview
          </span>
        </Link>
      </div>

      <div>
        <div className="mb-2 flex items-center justify-between px-3">
          <p className="font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
            Mini-Apps
          </p>
          <span className="font-mono text-[10px] text-muted">{apps.length}</span>
        </div>

        <nav className="flex flex-col gap-1">
          {apps.map((app) => {
            const isActive = pathname.startsWith(app.href);
            return (
              <Link
                key={app.id}
                href={app.href}
                onClick={onSelect}
                className={`group flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  isActive
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground/80 hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5 truncate">
                  <AppIcon name={app.icon} className="h-4 w-4 shrink-0" />
                  <span className="truncate">{app.name}</span>
                </span>
                {app.status === "beta" && (
                  <span
                    className={`rounded px-1.5 py-0.5 font-mono text-[10px] uppercase ${
                      isActive
                        ? "bg-background/20 text-accent-foreground"
                        : "border border-border text-muted"
                    }`}
                  >
                    Beta
                  </span>
                )}
              </Link>
            );
          })}
        </nav>
      </div>
    </div>
  );

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Desktop Sidebar */}
      <aside className="hidden w-64 shrink-0 flex-col justify-between border-r border-border bg-surface md:flex">
        <div className="flex flex-col gap-8 p-5">
          <BrandLogo />
          {renderNavItems()}
        </div>

        <div className="border-t border-border p-4">
          <div className="flex items-center justify-between rounded-lg border border-border bg-surface-elevated px-3 py-2.5">
            <div className="flex flex-col">
              <span className="text-xs font-medium text-foreground">
                Modern One
              </span>
              <span className="font-mono text-[10px] text-muted">
                Next.js · Vercel Ready
              </span>
            </div>
            <span className="h-2 w-2 rounded-full bg-foreground" title="System online" />
          </div>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[82vw] flex-col justify-between border-r border-border bg-surface p-5">
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Đóng menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-foreground hover:bg-surface-hover"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderNavItems(() => setMobileOpen(false))}
            </div>
          </aside>
        </div>
      )}

      {/* Main Content Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-foreground hover:bg-surface-hover md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-sm">
              <Link
                href="/"
                className="font-mono text-xs uppercase tracking-wider text-muted transition-colors hover:text-foreground"
              >
                Modern One
              </Link>
              <span className="text-muted">/</span>
              <span className="font-medium text-foreground">
                {activeApp ? activeApp.name : "Hub"}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            <Link
              href="/apps/registry"
              className="hidden h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground sm:inline-flex"
            >
              <span>Modules</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </Link>
            <ThemeToggle />
          </div>
        </header>

        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}
