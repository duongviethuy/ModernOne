import Link from "next/link";
import { ArrowUpRight, Layers, ShieldCheck, Zap } from "lucide-react";
import { getAllAppsFromDB, getVisibleAppsFromDB } from "@/config/apps";
import { AppIcon } from "@/components/shell/AppIcon";

export default async function HomePage() {
  const [visibleApps, allApps] = await Promise.all([
    getVisibleAppsFromDB(),
    getAllAppsFromDB(),
  ]);
  const hiddenCount = Math.max(0, allApps.length - visibleApps.length);

  return (
    <div className="relative flex flex-col">
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-border bg-architectural-grid">
        <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-14 sm:px-6 sm:py-20 lg:px-8">
          <div className="inline-flex w-fit items-center gap-2 rounded-full border border-border bg-surface-elevated px-3 py-1">
            <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
            <span className="font-mono text-[11px] uppercase tracking-[0.18em] text-muted">
              Modern One · Monochrome Suite
            </span>
          </div>

          <div className="max-w-3xl space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight text-foreground sm:text-5xl sm:leading-[1.08]">
              Một nền tảng duy nhất cho mọi ứng dụng của team.
            </h1>
            <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
              Kiến trúc mô-đun trên Next.js App Router + Supabase — tối giản theo
              phong cách đen trắng hiện đại, bật/tắt và quản lý từng mini-app
              trực tiếp từ trang Admin.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3 pt-2">
            <Link
              href="/admin"
              className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              Mở Admin Console
              <ArrowUpRight className="h-4 w-4" />
            </Link>
            <Link
              href="/apps/notes"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface-elevated px-4 text-sm font-medium text-foreground transition-colors hover:border-border-strong hover:bg-surface-hover"
            >
              Mở Quick Notes
            </Link>
          </div>
        </div>
      </section>

      {/* Main Content */}
      <div className="mx-auto flex w-full max-w-6xl flex-col gap-10 px-4 py-10 sm:px-6 lg:px-8">
        {/* Metrics strip */}
        <section className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="font-mono text-[11px] uppercase tracking-wider">
                Mini-Apps Đang Bật
              </span>
              <Layers className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              {visibleApps.length}
            </p>
            <p className="mt-1 text-xs text-muted">
              {hiddenCount > 0
                ? `+${hiddenCount} module đang ở trạng thái ẩn`
                : "Đồng bộ trực tiếp từ Supabase"}
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="font-mono text-[11px] uppercase tracking-wider">
                Thiết Kế Hệ Thống
              </span>
              <Zap className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              B&amp;W
            </p>
            <p className="mt-1 text-xs text-muted">
              Hỗ trợ cả Light &amp; Dark monochrome
            </p>
          </div>

          <div className="rounded-2xl border border-border bg-surface p-5">
            <div className="flex items-center justify-between text-muted">
              <span className="font-mono text-[11px] uppercase tracking-wider">
                Route Guard &amp; Auth
              </span>
              <ShieldCheck className="h-4 w-4" />
            </div>
            <p className="mt-3 text-3xl font-semibold tracking-tight text-foreground">
              Supabase
            </p>
            <p className="mt-1 text-xs text-muted">
              RLS + bật/tắt module không cần deploy lại
            </p>
          </div>
        </section>

        {/* App Launcher Grid */}
        <section className="flex flex-col gap-4">
          <div className="flex items-end justify-between border-b border-border pb-4">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Launcher
              </p>
              <h2 className="mt-1 text-xl font-semibold tracking-tight text-foreground">
                Ứng dụng đang hoạt động
              </h2>
            </div>
            <Link
              href="/admin"
              className="font-mono text-xs text-muted transition-colors hover:text-foreground"
            >
              Quản trị trong Admin →
            </Link>
          </div>

          <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
            {visibleApps.map((app) => (
              <Link
                key={app.id}
                href={app.href}
                className="group flex flex-col justify-between rounded-2xl border border-border bg-surface-elevated p-6 transition-all duration-200 hover:-translate-y-0.5 hover:border-foreground"
              >
                <div className="flex items-start justify-between gap-4">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground transition-colors group-hover:border-foreground group-hover:bg-foreground group-hover:text-background">
                    <AppIcon name={app.icon} className="h-5 w-5" />
                  </div>
                  <ArrowUpRight className="h-4 w-4 text-muted transition-transform duration-200 group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:text-foreground" />
                </div>

                <div className="mt-6 space-y-2">
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-semibold tracking-tight text-foreground">
                      {app.name}
                    </h3>
                    <span className="rounded border border-border px-1.5 py-0.5 font-mono text-[10px] text-muted">
                      v{app.version}
                    </span>
                  </div>
                  <p className="text-sm leading-relaxed text-muted">
                    {app.shortDescription}
                  </p>
                </div>

                <div className="mt-6 flex items-center justify-between border-t border-border pt-4">
                  <div className="flex flex-wrap gap-1.5">
                    {app.tags.map((tag) => (
                      <span
                        key={tag}
                        className="rounded-md bg-surface px-2 py-0.5 font-mono text-[11px] text-muted"
                      >
                        {tag}
                      </span>
                    ))}
                  </div>
                  <span className="font-mono text-[11px] text-muted">
                    {app.href}
                  </span>
                </div>
              </Link>
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
