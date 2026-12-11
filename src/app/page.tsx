import Link from "next/link";
import { headers } from "next/headers";
import {
  ArrowUpRight,
  KeyRound,
  Layers,
  Server,
  Shield,
} from "lucide-react";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { buildAppSubdomainHost } from "@/lib/subdomain";
import { getSessionContext } from "@/modules/auth/session";

export default async function LandingPage() {
  const [headerList, session] = await Promise.all([
    headers(),
    getSessionContext(),
  ]);

  const host =
    headerList.get("x-forwarded-host") ??
    headerList.get("host") ??
    "modern.io.vn";
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");
  const appPortalUrl = `${proto}://${buildAppSubdomainHost(host)}`;

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Landing Header */}
      <header className="sticky top-0 z-30 border-b border-border bg-background/85 backdrop-blur-md">
        <div className="mx-auto flex h-16 w-full max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <BrandLogo />

          <div className="flex items-center gap-2.5">
            <a
              href={appPortalUrl}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90"
            >
              <span>Mở App Portal</span>
              <ArrowUpRight className="h-3.5 w-3.5" />
            </a>

            <Link
              href={session ? "/admin" : "/login"}
              className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface-hover"
            >
              <Shield className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">
                {session ? "Quản trị" : "Đăng nhập"}
              </span>
            </Link>

            <ThemeToggle />
          </div>
        </div>
      </header>

      {/* Hero Section */}
      <main className="flex flex-1 flex-col">
        <section className="relative overflow-hidden border-b border-border bg-architectural-grid">
          <div className="mx-auto flex w-full max-w-6xl flex-col items-start gap-7 px-4 py-20 sm:px-6 sm:py-28 lg:px-8">
            <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface-elevated px-3.5 py-1">
              <span className="h-1.5 w-1.5 rounded-full bg-foreground" />
              <span className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
                Modern One · Modular AI Suite
              </span>
            </div>

            <div className="max-w-3xl space-y-5">
              <h1 className="text-4xl font-semibold tracking-tight text-foreground sm:text-6xl sm:leading-[1.06]">
                Một nền tảng duy nhất cho mọi ứng dụng AI &amp; tiện ích.
              </h1>
              <p className="max-w-2xl text-base leading-relaxed text-muted sm:text-lg">
                Hệ sinh thái mini-app tách biệt hoàn toàn trên{" "}
                <span className="font-mono text-foreground">app.modern.io.vn</span>{" "}
                — hỗ trợ ứng dụng miễn phí lẫn ứng dụng AI cấp API Key riêng theo
                từng tài khoản, đổi nhà cung cấp endpoint linh hoạt không cần sửa code.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <a
                href={appPortalUrl}
                className="inline-flex h-11 items-center gap-2 rounded-xl bg-accent px-6 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
              >
                Khám phá ứng dụng ngay
                <ArrowUpRight className="h-4 w-4" />
              </a>
              <Link
                href={session ? "/admin" : "/login"}
                className="inline-flex h-11 items-center gap-2 rounded-xl border border-border bg-surface-elevated px-5 text-sm font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface-hover"
              >
                {session ? "Vào trang Quản trị" : "Đăng nhập Quản trị"}
              </Link>
            </div>
          </div>
        </section>

        {/* Architecture Pillars */}
        <section className="mx-auto w-full max-w-6xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 gap-5 md:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface-elevated p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                <Layers className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-base font-semibold text-foreground">
                Cổng App tách biệt
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Toàn bộ ứng dụng được truy cập gọn gàng qua subdomain{" "}
                <code className="font-mono text-foreground">app.modern.io.vn</code>{" "}
                với giao diện ô vuông trực quan, phân loại rõ Miễn phí và Cần đăng nhập.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                <Server className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-base font-semibold text-foreground">
                Đa nhà cung cấp Endpoint
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Quản lý tập trung các endpoint Tạo ảnh và Chat trong Admin. Gắn
                riêng endpoint cho từng mini-app và thay đổi nhà cung cấp bất cứ lúc nào.
              </p>
            </div>

            <div className="rounded-2xl border border-border bg-surface-elevated p-6">
              <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                <KeyRound className="h-5 w-5" />
              </div>
              <h2 className="mt-5 text-base font-semibold text-foreground">
                API Key theo tài khoản
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-muted">
                Mỗi tài khoản người dùng được cấp riêng API Key Tạo ảnh và API Key
                Chat trực tiếp trên Supabase — đăng nhập một lần, sử dụng ngay lập tức.
              </p>
            </div>
          </div>
        </section>
      </main>

      {/* Footer */}
      <footer className="border-t border-border bg-background">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-5 font-mono text-[11px] text-muted sm:px-6 lg:px-8">
          <span>Modern One</span>
          <span>modern.io.vn · app.modern.io.vn</span>
        </div>
      </footer>
    </div>
  );
}
