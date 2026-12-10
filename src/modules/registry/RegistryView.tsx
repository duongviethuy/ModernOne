import Link from "next/link";
import { ArrowUpRight, Eye, EyeOff } from "lucide-react";
import type { MiniAppConfig } from "@/config/apps";
import { AppIcon } from "@/components/shell/AppIcon";

interface RegistryViewProps {
  apps: MiniAppConfig[];
}

export function RegistryView({ apps }: RegistryViewProps) {
  const activeCount = apps.filter(
    (app) => app.enabled && app.status !== "hidden"
  ).length;
  const hiddenCount = apps.length - activeCount;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
            System · Architecture
          </p>
          <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Module Registry
          </h1>
          <p className="mt-1 max-w-2xl text-sm text-muted">
            Toàn bộ ứng dụng nhỏ được khai báo tập trung tại{" "}
            <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-xs text-foreground">
              src/config/apps.ts
            </code>
            . Khi tắt hoặc ẩn một module, cả menu lẫn đường dẫn URL đều tự động bị khóa.
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Đang bật
            </p>
            <p className="text-lg font-semibold text-foreground">{activeCount}</p>
          </div>
          <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-right">
            <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
              Đang ẩn
            </p>
            <p className="text-lg font-semibold text-muted">{hiddenCount}</p>
          </div>
        </div>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
        <div className="grid grid-cols-12 border-b border-border bg-surface px-5 py-3 font-mono text-[11px] uppercase tracking-wider text-muted">
          <div className="col-span-5 sm:col-span-4">Mini-App</div>
          <div className="col-span-3 hidden sm:block">Route</div>
          <div className="col-span-4 sm:col-span-3">Trạng thái</div>
          <div className="col-span-3 sm:col-span-2 text-right">Thao tác</div>
        </div>

        <div className="divide-y divide-border">
          {apps.map((app) => {
            const visible = app.enabled && app.status !== "hidden";
            return (
              <div
                key={app.id}
                className="grid grid-cols-12 items-center gap-3 px-5 py-4 transition-colors hover:bg-surface-hover/60"
              >
                <div className="col-span-5 flex items-center gap-3 sm:col-span-4">
                  <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground">
                    <AppIcon name={app.icon} className="h-4 w-4" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium text-foreground">
                      {app.name}
                    </p>
                    <p className="truncate font-mono text-[11px] text-muted">
                      v{app.version} · {app.category}
                    </p>
                  </div>
                </div>

                <div className="col-span-3 hidden sm:block">
                  <code className="rounded border border-border bg-surface px-2 py-1 font-mono text-xs text-foreground">
                    {app.href}
                  </code>
                </div>

                <div className="col-span-4 sm:col-span-3">
                  {visible ? (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-foreground/20 bg-foreground px-2.5 py-1 text-xs font-medium text-background">
                      <Eye className="h-3 w-3" />
                      Active
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-1 text-xs font-medium text-muted">
                      <EyeOff className="h-3 w-3" />
                      Hidden
                    </span>
                  )}
                </div>

                <div className="col-span-3 flex justify-end sm:col-span-2">
                  {visible ? (
                    <Link
                      href={app.href}
                      className="inline-flex items-center gap-1 rounded-lg border border-border px-3 py-1.5 text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface"
                    >
                      Mở
                      <ArrowUpRight className="h-3.5 w-3.5" />
                    </Link>
                  ) : (
                    <span className="font-mono text-xs text-muted">
                      Blocked (404)
                    </span>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-foreground">
            01 · Thêm mini-app
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Tạo thư mục mới trong <code className="font-mono text-foreground">src/modules/&lt;slug&gt;</code>, thêm route ở{" "}
            <code className="font-mono text-foreground">src/app/(shell)/apps/&lt;slug&gt;/page.tsx</code> và đăng ký tại{" "}
            <code className="font-mono text-foreground">src/config/apps.ts</code>.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-foreground">
            02 · Ẩn / Hiện tức thì
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Đổi <code className="font-mono text-foreground">enabled</code> hoặc{" "}
            <code className="font-mono text-foreground">status</code>. Sau này chỉ cần nối{" "}
            <code className="font-mono text-foreground">isAppAccessible()</code> sang Vercel Flags hoặc Database là bật/tắt không cần deploy lại.
          </p>
        </div>

        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-xs font-medium uppercase tracking-wider text-foreground">
            03 · Xóa sạch sẽ
          </p>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Gỡ khỏi <code className="font-mono text-foreground">MINI_APPS</code> rồi xóa đúng folder module và route tương ứng mà không ảnh hưởng các ứng dụng khác.
          </p>
        </div>
      </div>
    </div>
  );
}
