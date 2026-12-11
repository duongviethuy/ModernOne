"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { ArrowUpRight, Search, X } from "lucide-react";
import type { MiniAppConfig } from "@/config/apps";
import { toSubdomainAppPath } from "@/lib/subdomain";
import { AppIcon } from "@/components/shell/AppIcon";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";

interface PortalViewProps {
  apps: MiniAppConfig[];
  isSubdomain?: boolean;
}

export function PortalView({ apps, isSubdomain = true }: PortalViewProps) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState<string>("ALL");

  const categories = useMemo(() => {
    const unique = Array.from(new Set(apps.map((app) => app.category)));
    return unique;
  }, [apps]);

  const filteredApps = useMemo(() => {
    const q = query.trim().toLowerCase();
    return apps.filter((app) => {
      const matchCategory =
        selectedCategory === "ALL" || app.category === selectedCategory;
      if (!matchCategory) return false;
      if (!q) return true;
      return (
        app.name.toLowerCase().includes(q) ||
        app.shortDescription.toLowerCase().includes(q) ||
        app.category.toLowerCase().includes(q) ||
        app.tags.some((tag) => tag.toLowerCase().includes(q))
      );
    });
  }, [apps, query, selectedCategory]);

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Minimalist Public Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <BrandLogo />
            <span className="hidden rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted sm:inline-flex">
              App Portal
            </span>
          </div>

          <div className="flex items-center gap-3">
            <span className="hidden font-mono text-[11px] text-muted sm:inline">
              {apps.length} ứng dụng
            </span>
            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Main Portal Content */}
      <main className="relative flex-1 bg-architectural-grid">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
          {/* Intro & Search Controls */}
          <section className="flex flex-col gap-6">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
              <div className="space-y-2">
                <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                  Modern One · Public Apps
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
                    className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded p-0.5 text-muted hover:text-foreground"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Category Filter Pills */}
            {categories.length > 1 && (
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() => setSelectedCategory("ALL")}
                  className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    selectedCategory === "ALL"
                      ? "border-foreground bg-accent text-accent-foreground"
                      : "border-border bg-surface-elevated text-muted hover:border-border-strong hover:text-foreground"
                  }`}
                >
                  Tất cả ({apps.length})
                </button>
                {categories.map((category) => (
                  <button
                    key={category}
                    type="button"
                    onClick={() => setSelectedCategory(category)}
                    className={`rounded-full border px-3.5 py-1.5 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                      selectedCategory === category
                        ? "border-foreground bg-accent text-accent-foreground"
                        : "border-border bg-surface-elevated text-muted hover:border-border-strong hover:text-foreground"
                    }`}
                  >
                    {category}
                  </button>
                ))}
              </div>
            )}
          </section>

          {/* Square Tile Grid */}
          {filteredApps.length > 0 ? (
            <section
              aria-label="Danh sách ứng dụng"
              className="grid grid-cols-2 gap-4 sm:grid-cols-3 sm:gap-5 lg:grid-cols-4"
            >
              {filteredApps.map((app) => {
                const targetHref = isSubdomain
                  ? toSubdomainAppPath(app.href)
                  : app.href;

                return (
                  <Link
                    key={app.id}
                    href={targetHref}
                    className="group relative flex aspect-square flex-col justify-between overflow-hidden rounded-2xl border border-border bg-surface-elevated p-4 transition-all duration-200 hover:-translate-y-1 hover:border-foreground sm:p-6"
                  >
                    {/* Top Row: Icon + Status/Arrow */}
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors duration-200 group-hover:border-foreground group-hover:bg-foreground group-hover:text-background sm:h-14 sm:w-14">
                        <AppIcon
                          name={app.icon}
                          className="h-5 w-5 sm:h-6 sm:w-6"
                        />
                      </div>

                      <div className="flex items-center gap-1.5">
                        {app.status === "beta" && (
                          <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
                            Beta
                          </span>
                        )}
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
                Thử từ khóa khác hoặc chuyển về bộ lọc Tất cả.
              </p>
              {(query || selectedCategory !== "ALL") && (
                <button
                  type="button"
                  onClick={() => {
                    setQuery("");
                    setSelectedCategory("ALL");
                  }}
                  className="mt-4 inline-flex h-9 items-center rounded-lg border border-border bg-surface px-4 text-xs font-medium text-foreground transition-colors hover:border-foreground"
                >
                  Đặt lại bộ lọc
                </button>
              )}
            </section>
          )}
        </div>
      </main>

      {/* Subtle Public Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 font-mono text-[11px] text-muted sm:px-6 lg:px-8">
          <span>Modern One</span>
          <span>app.modern.io.vn</span>
        </div>
      </footer>
    </div>
  );
}
