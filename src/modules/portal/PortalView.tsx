"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Lock,
  LogIn,
  LogOut,
  Search,
  Unlock,
  X,
} from "lucide-react";
import type { MiniAppAccessMode, MiniAppConfig } from "@/config/apps";
import { toSubdomainAppPath } from "@/lib/subdomain";
import { AppIcon } from "@/components/shell/AppIcon";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { signOutAction } from "@/modules/auth/actions";

interface PortalViewProps {
  apps: MiniAppConfig[];
  isSubdomain?: boolean;
  userEmail?: string | null;
}

export function PortalView({
  apps,
  isSubdomain = true,
  userEmail = null,
}: PortalViewProps) {
  const [query, setQuery] = useState("");
  const [accessFilter, setAccessFilter] = useState<"all" | MiniAppAccessMode>(
    "all"
  );

  const freeCount = apps.filter((a) => a.accessMode === "free").length;
  const authCount = apps.filter((a) => a.accessMode === "auth_required").length;

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      if (accessFilter !== "all" && app.accessMode !== accessFilter) {
        return false;
      }
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.shortDescription.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [apps, query, accessFilter]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Public Portal Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between gap-3 px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline-flex">
              App Portal
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            {userEmail ? (
              <div className="flex items-center gap-2">
                <span className="hidden max-w-44 truncate rounded-lg border border-border bg-surface px-2.5 py-1.5 font-mono text-[11px] text-foreground sm:inline-block">
                  {userEmail}
                </span>
                <form action={signOutAction}>
                  <button
                    type="submit"
                    className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface-hover cursor-pointer"
                  >
                    <LogOut className="h-3.5 w-3.5" />
                    <span className="hidden sm:inline">Đăng xuất</span>
                  </button>
                </form>
              </div>
            ) : (
              <Link
                href="/login"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                <LogIn className="h-3.5 w-3.5" />
                <span>Đăng nhập</span>
              </Link>
            )}
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Portal Content */}
      <main className="relative flex-1 bg-architectural-grid">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          {/* Intro & Filters */}
          <section className="flex flex-col gap-5">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Modern One · App Suite
                </p>
                <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-4xl">
                  Chọn ứng dụng để sử dụng
                </h1>
              </div>

              {/* Search Input */}
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Tìm kiếm ứng dụng..."
                  aria-label="Tìm kiếm ứng dụng"
                  className="h-10 w-full rounded-xl border border-border bg-surface-elevated pl-9 pr-9 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                />
                {query && (
                  <button
                    type="button"
                    onClick={() => setQuery("")}
                    aria-label="Xóa từ khóa"
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted hover:text-foreground cursor-pointer"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Access Mode Filter Pills */}
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setAccessFilter("all")}
                className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  accessFilter === "all"
                    ? "border-foreground bg-accent text-accent-foreground"
                    : "border-border bg-surface-elevated text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                Tất cả ({apps.length})
              </button>
              <button
                type="button"
                onClick={() => setAccessFilter("free")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  accessFilter === "free"
                    ? "border-foreground bg-accent text-accent-foreground"
                    : "border-border bg-surface-elevated text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                <Unlock className="h-3 w-3" />
                Miễn phí ({freeCount})
              </button>
              <button
                type="button"
                onClick={() => setAccessFilter("auth_required")}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                  accessFilter === "auth_required"
                    ? "border-foreground bg-accent text-accent-foreground"
                    : "border-border bg-surface-elevated text-muted hover:border-border-strong hover:text-foreground"
                }`}
              >
                <Lock className="h-3 w-3" />
                Cần đăng nhập ({authCount})
              </button>
            </div>
          </section>

          {/* Square Tile Grid */}
          {filteredApps.length > 0 ? (
            <section
              aria-label="Danh sách ứng dụng"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
            >
              {filteredApps.map((app) => {
                const isExternal =
                  app.href.startsWith("http://") ||
                  app.href.startsWith("https://");
                const targetHref = isExternal
                  ? app.href
                  : isSubdomain
                    ? toSubdomainAppPath(app.href)
                    : app.href;
                const needsLogin = app.accessMode === "auth_required";
                const cardClassName =
                  "group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface-elevated p-4 transition-all duration-200 hover:-translate-y-1 hover:border-foreground sm:p-6";

                const cardInner = (
                  <>
                    {/* Top Row: Icon + Access Badge */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors duration-200 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background sm:h-14 sm:w-14">
                        <AppIcon
                          name={app.icon}
                          className="h-5 w-5 sm:h-6 sm:w-6"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 font-mono text-[10px] ${
                            needsLogin
                              ? "border-foreground/30 bg-surface text-foreground"
                              : "border-border bg-surface text-muted"
                          }`}
                        >
                          {needsLogin ? (
                            <>
                              <Lock className="h-2.5 w-2.5" />
                              <span className="hidden sm:inline">Đăng nhập</span>
                            </>
                          ) : (
                            <span>Miễn phí</span>
                          )}
                        </span>
                        <ArrowUpRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                      </div>
                    </div>

                    {/* Bottom Row: Info */}
                    <div className="flex flex-col gap-1.5">
                      <span className="font-mono text-[10px] uppercase tracking-[0.16em] text-muted">
                        {app.category}
                      </span>
                      <h2 className="truncate text-base font-semibold tracking-tight text-foreground sm:text-lg">
                        {app.name}
                      </h2>
                      <p className="line-clamp-2 text-xs leading-relaxed text-muted sm:text-sm">
                        {app.shortDescription}
                      </p>
                    </div>
                  </>
                );

                return isExternal ? (
                  <a key={app.id} href={targetHref} className={cardClassName}>
                    {cardInner}
                  </a>
                ) : (
                  <Link key={app.id} href={targetHref} className={cardClassName}>
                    {cardInner}
                  </Link>
                );
              })}
            </section>
          ) : (
            <section className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-surface-elevated px-6 py-16 text-center">
              <p className="text-base font-medium text-foreground">
                Không tìm thấy ứng dụng phù hợp
              </p>
              <p className="mt-1 text-sm text-muted">
                Thử từ khóa khác hoặc chọn bộ lọc Tất cả.
              </p>
              {(query || accessFilter !== "all") && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setAccessFilter("all");
                  }}
                  className="mt-4 inline-flex h-9 items-center rounded-lg border border-border bg-surface px-4 text-xs font-medium text-foreground hover:border-foreground cursor-pointer"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 font-mono text-[11px] text-muted sm:px-6 lg:px-8">
          <span>Modern One</span>
          <span>app.modern.io.vn</span>
        </div>
      </footer>
    </div>
  );
}
