"use client";

import { useActionState, useState, useTransition } from "react";
import Link from "next/link";
import {
  ArrowUpRight,
  Eye,
  EyeOff,
  Globe,
  Layers,
  Lock,
  LogOut,
  Menu,
  Pencil,
  Plus,
  Server,
  Shield,
  Trash2,
  Unlock,
  Users,
  X,
} from "lucide-react";
import type { MiniAppConfig } from "@/config/apps";
import {
  formatEndpointDisplayUrl,
  type ApiEndpointConfig,
} from "@/lib/ai-types";
import { AppIcon } from "@/components/shell/AppIcon";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import { signOutAction } from "@/modules/auth/actions";
import type { UserProfile } from "@/modules/auth/session";
import { EndpointsPanel } from "./EndpointsPanel";
import { UsersPanel } from "./UsersPanel";
import {
  createMiniAppAction,
  deleteMiniAppAction,
  toggleMiniAppAction,
  updateMiniAppAction,
  type AdminActionResult,
} from "./actions";

export type AdminSection = "apps" | "endpoints" | "users";

interface AdminViewProps {
  currentUserId: string;
  currentUserEmail: string;
  appPortalUrl: string;
  initialSection?: AdminSection;
  apps: MiniAppConfig[];
  profiles: UserProfile[];
  endpoints: ApiEndpointConfig[];
}

const initialResult: AdminActionResult = {};

export function AdminView({
  currentUserId,
  currentUserEmail,
  appPortalUrl,
  initialSection = "apps",
  apps,
  profiles,
  endpoints,
}: AdminViewProps) {
  const [section, setSection] = useState<AdminSection>(initialSection);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [editingApp, setEditingApp] = useState<MiniAppConfig | null>(null);
  const [feedback, setFeedback] = useState<AdminActionResult | null>(null);
  const [isMutating, startTransition] = useTransition();

  const [createState, createFormAction, createPending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await createMiniAppAction(prev, formData);
      if (res.success) {
        setShowCreateForm(false);
      }
      return res;
    },
    initialResult
  );

  const [updateState, updateFormAction, updatePending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await updateMiniAppAction(prev, formData);
      if (res.success) {
        setEditingApp(null);
      }
      return res;
    },
    initialResult
  );

  const activeAppsCount = apps.filter(
    (app) => app.enabled && app.status !== "hidden"
  ).length;
  const activeEndpointsCount = endpoints.filter((e) => e.isActive).length;
  const accountsWithKeysCount = profiles.filter(
    (p) => Boolean(p.image_api_key || p.chat_api_key)
  ).length;
  const endpointMap = new Map(endpoints.map((ep) => [ep.id, ep]));

  const handleToggle = (app: MiniAppConfig) => {
    const nextEnabled = !(app.enabled && app.status !== "hidden");
    startTransition(async () => {
      const res = await toggleMiniAppAction(app.id, nextEnabled);
      setFeedback(res);
    });
  };

  const handleDelete = (app: MiniAppConfig) => {
    if (!window.confirm(`Xóa mini-app "${app.name}" khỏi Supabase?`)) {
      return;
    }
    startTransition(async () => {
      const res = await deleteMiniAppAction(app.id);
      setFeedback(res);
    });
  };

  const banner =
    feedback ??
    (createState.error || createState.success ? createState : null) ??
    (updateState.error || updateState.success ? updateState : null);

  const navItems: Array<{
    id: AdminSection;
    label: string;
    count: number;
    icon: React.ReactNode;
  }> = [
    {
      id: "apps",
      label: "Cài đặt Mini-Apps",
      count: apps.length,
      icon: <Layers className="h-4 w-4" />,
    },
    {
      id: "endpoints",
      label: "API Endpoints",
      count: endpoints.length,
      icon: <Server className="h-4 w-4" />,
    },
    {
      id: "users",
      label: "Tài khoản & API Key",
      count: profiles.length,
      icon: <Users className="h-4 w-4" />,
    },
  ];

  const sectionMeta: Record<AdminSection, { title: string; subtitle: string }> =
    {
      apps: {
        title: "Cài đặt Mini-Apps",
        subtitle:
          "Bật/ẩn mini-app, phân loại Miễn phí / Yêu cầu đăng nhập và gắn API Endpoint riêng.",
      },
      endpoints: {
        title: "Quản lý API Endpoints",
        subtitle:
          "Chia rõ endpoint Tạo ảnh và Chat. Đổi nhà cung cấp bất cứ lúc nào mà không cần sửa code.",
      },
      users: {
        title: "Tài khoản & Cấp API Key",
        subtitle:
          "Mỗi tài khoản được cấp 1 hoặc 2 API Key (Tạo ảnh / Chat) để sử dụng các ứng dụng yêu cầu đăng nhập.",
      },
    };

  const renderSidebarNav = (onSelect?: () => void) => (
    <div className="flex flex-col gap-6">
      <div>
        <p className="mb-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
          Quản trị hệ thống
        </p>
        <nav className="flex flex-col gap-1">
          {navItems.map((item) => {
            const active = section === item.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => {
                  setSection(item.id);
                  setShowCreateForm(false);
                  setEditingApp(null);
                  onSelect?.();
                }}
                className={`flex items-center justify-between rounded-lg px-3 py-2.5 text-left text-sm font-medium transition-colors cursor-pointer ${
                  active
                    ? "bg-accent text-accent-foreground"
                    : "text-foreground/80 hover:bg-surface-hover hover:text-foreground"
                }`}
              >
                <span className="flex items-center gap-2.5">
                  {item.icon}
                  <span>{item.label}</span>
                </span>
                <span
                  className={`rounded px-1.5 py-0.5 font-mono text-[10px] ${
                    active
                      ? "bg-background/20 text-accent-foreground"
                      : "border border-border text-muted"
                  }`}
                >
                  {item.count}
                </span>
              </button>
            );
          })}
        </nav>
      </div>

      <div>
        <p className="mb-2 px-3 font-mono text-[10px] font-medium uppercase tracking-[0.18em] text-muted">
          Liên kết nhanh
        </p>
        <div className="flex flex-col gap-1">
          <a
            href={appPortalUrl}
            target="_blank"
            rel="noreferrer"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <span className="flex items-center gap-2.5">
              <ArrowUpRight className="h-4 w-4" />
              Mở App Portal
            </span>
          </a>
          <Link
            href="/"
            className="flex items-center justify-between rounded-lg px-3 py-2 text-sm font-medium text-foreground/80 transition-colors hover:bg-surface-hover hover:text-foreground"
          >
            <span className="flex items-center gap-2.5">
              <Globe className="h-4 w-4" />
              Landing Page
            </span>
          </Link>
        </div>
      </div>
    </div>
  );

  const renderEndpointOptions = () => (
    <>
      <option value="">-- Không dùng API Endpoint --</option>
      {endpoints.map((ep) => (
        <option key={ep.id} value={ep.id}>
          [{ep.endpointType === "chat" ? "Chat" : "Tạo ảnh"}] {ep.name} —{" "}
          {formatEndpointDisplayUrl(ep)} ({ep.defaultModel})
        </option>
      ))}
    </>
  );

  return (
    <div className="flex min-h-screen w-full bg-background text-foreground">
      {/* Desktop Admin Sidebar */}
      <aside className="hidden w-68 shrink-0 flex-col justify-between border-r border-border bg-surface md:flex">
        <div className="flex flex-col gap-8 p-5">
          <BrandLogo />
          {renderSidebarNav()}
        </div>

        <div className="border-t border-border p-4 space-y-2.5">
          <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-surface-elevated px-3 py-2">
            <div className="min-w-0">
              <p className="truncate text-xs font-medium text-foreground">
                {currentUserEmail}
              </p>
              <p className="font-mono text-[10px] text-muted">
                Admin · Supabase Live
              </p>
            </div>
            <Shield className="h-4 w-4 shrink-0 text-foreground" />
          </div>

          <form action={signOutAction}>
            <button
              type="submit"
              className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface-elevated text-xs font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface-hover cursor-pointer"
            >
              <LogOut className="h-3.5 w-3.5" />
              Đăng xuất
            </button>
          </form>
        </div>
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-72 max-w-[85vw] flex-col justify-between border-r border-border bg-surface p-5">
            <div className="flex flex-col gap-8">
              <div className="flex items-center justify-between">
                <BrandLogo />
                <button
                  type="button"
                  onClick={() => setMobileOpen(false)}
                  aria-label="Đóng menu"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-foreground"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              {renderSidebarNav(() => setMobileOpen(false))}
            </div>

            <form action={signOutAction}>
              <button
                type="submit"
                className="flex h-9 w-full items-center justify-center gap-2 rounded-lg border border-border bg-surface-elevated text-xs font-medium text-foreground"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </form>
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border bg-background/85 px-4 backdrop-blur-md sm:px-6 lg:px-8">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Mở menu quản trị"
              className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-border bg-surface-elevated text-foreground md:hidden"
            >
              <Menu className="h-4 w-4" />
            </button>

            <div className="flex items-center gap-2 text-sm">
              <span className="font-mono text-xs uppercase tracking-wider text-muted">
                Admin
              </span>
              <span className="text-muted">/</span>
              <span className="font-medium text-foreground">
                {sectionMeta[section].title}
              </span>
            </div>
          </div>

          <div className="flex items-center gap-2.5">
            {section === "apps" && (
              <button
                type="button"
                onClick={() => {
                  setEditingApp(null);
                  setShowCreateForm((v) => !v);
                }}
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
              >
                <Plus className="h-3.5 w-3.5" />
                Thêm Mini-App
              </button>
            )}
            <ThemeToggle />
          </div>
        </header>

        <main className="mx-auto flex w-full max-w-5xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
          {/* Section Title */}
          <div>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {sectionMeta[section].title}
            </h1>
            <p className="mt-1 text-sm text-muted">
              {sectionMeta[section].subtitle}
            </p>
          </div>

          {/* Metrics Strip */}
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Mini-Apps (Hiện / Tổng)
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-foreground">
                {activeAppsCount}{" "}
                <span className="font-mono text-xs font-normal text-muted">
                  / {apps.length}
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                API Endpoints Đang Bật
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-foreground">
                {activeEndpointsCount}{" "}
                <span className="font-mono text-xs font-normal text-muted">
                  / {endpoints.length}
                </span>
              </p>
            </div>
            <div className="rounded-2xl border border-border bg-surface p-4">
              <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
                Tài khoản đã cấp Key
              </p>
              <p className="mt-1.5 text-2xl font-semibold text-foreground">
                {accountsWithKeysCount}{" "}
                <span className="font-mono text-xs font-normal text-muted">
                  / {profiles.length}
                </span>
              </p>
            </div>
          </div>

          {/* Feedback Banner */}
          {banner && (banner.error || banner.success) && (
            <div className="flex items-center justify-between rounded-xl border border-border-strong bg-surface px-4 py-3 text-xs text-foreground">
              <span>
                {banner.error ? (
                  <>
                    <strong className="font-semibold">Lỗi: </strong>
                    {banner.error}
                  </>
                ) : (
                  banner.success
                )}
              </span>
              <button
                type="button"
                onClick={() => setFeedback(null)}
                className="text-muted hover:text-foreground cursor-pointer"
                aria-label="Đóng thông báo"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          )}

          {/* Section Content */}
          {section === "apps" && (
            <div className="flex flex-col gap-5">
              {/* Create Mini-App Form */}
              {showCreateForm && (
                <form
                  action={createFormAction}
                  className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
                >
                  <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <h2 className="text-base font-semibold text-foreground">
                        Tạo Mini-App mới
                      </h2>
                      <p className="text-xs text-muted">
                        Lưu trực tiếp vào bảng{" "}
                        <code className="font-mono text-foreground">
                          public.mini_apps
                        </code>
                        .
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Tên Mini-App *
                      </label>
                      <input
                        name="name"
                        required
                        placeholder="VD: Ảnh Thẻ AI"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Slug *
                      </label>
                      <input
                        name="slug"
                        required
                        placeholder="vd: id-photo"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Chế độ truy cập *
                      </label>
                      <select
                        name="accessMode"
                        defaultValue="free"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="free">Miễn phí hoàn toàn</option>
                        <option value="auth_required">Yêu cầu đăng nhập</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Danh mục
                      </label>
                      <select
                        name="category"
                        defaultValue="Tools"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="Tools">Tools</option>
                        <option value="Workspace">Workspace</option>
                        <option value="System">System</option>
                        <option value="Analytics">Analytics</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Icon
                      </label>
                      <select
                        name="icon"
                        defaultValue="box"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="box">Box</option>
                        <option value="camera">Camera (Ảnh thẻ)</option>
                        <option value="scissors">Scissors (Xóa nền)</option>
                        <option value="image">Image</option>
                        <option value="sparkles">Sparkles (AI)</option>
                        <option value="file-text">File Text</option>
                        <option value="layers">Layers</option>
                        <option value="bar-chart">Bar Chart</option>
                        <option value="terminal">Terminal</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Trạng thái
                      </label>
                      <select
                        name="status"
                        defaultValue="active"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="active">Active (Hiển thị)</option>
                        <option value="beta">Beta</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="hidden">Hidden (Ẩn)</option>
                      </select>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Gắn API Endpoint (hiển thị loại + địa chỉ endpoint)
                      </label>
                      <select
                        name="endpointId"
                        defaultValue=""
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
                      >
                        {renderEndpointOptions()}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Model Override
                      </label>
                      <input
                        name="modelOverride"
                        placeholder="Để trống = theo Endpoint"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Phiên bản
                      </label>
                      <input
                        name="version"
                        defaultValue="1.0.0"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Thứ tự hiển thị
                      </label>
                      <input
                        name="sortOrder"
                        type="number"
                        defaultValue={apps.length + 1}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Mô tả ngắn
                      </label>
                      <input
                        name="shortDescription"
                        placeholder="Mô tả chức năng chính của mini-app..."
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setShowCreateForm(false)}
                      className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={createPending}
                      className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      {createPending ? "Đang lưu..." : "Lưu Mini-App"}
                    </button>
                  </div>
                </form>
              )}

              {/* Edit Mini-App Form */}
              {editingApp && (
                <form
                  key={editingApp.id}
                  action={updateFormAction}
                  className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
                >
                  <input type="hidden" name="id" value={editingApp.id} />
                  <input type="hidden" name="href" value={editingApp.href} />
                  <input
                    type="hidden"
                    name="tags"
                    value={editingApp.tags.join(", ")}
                  />

                  <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
                    <div>
                      <h2 className="text-base font-semibold text-foreground">
                        Chỉnh sửa: {editingApp.name}
                      </h2>
                      <p className="font-mono text-xs text-muted">
                        app.modern.io.vn/{editingApp.slug}
                      </p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setEditingApp(null)}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
                    >
                      <X className="h-4 w-4" />
                    </button>
                  </div>

                  <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Tên Mini-App *
                      </label>
                      <input
                        name="name"
                        required
                        defaultValue={editingApp.name}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Chế độ truy cập *
                      </label>
                      <select
                        name="accessMode"
                        defaultValue={editingApp.accessMode}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="free">Miễn phí hoàn toàn</option>
                        <option value="auth_required">Yêu cầu đăng nhập</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Trạng thái
                      </label>
                      <select
                        name="status"
                        defaultValue={editingApp.status}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="active">Active</option>
                        <option value="beta">Beta</option>
                        <option value="maintenance">Maintenance</option>
                        <option value="hidden">Hidden</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Danh mục
                      </label>
                      <select
                        name="category"
                        defaultValue={editingApp.category}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="Tools">Tools</option>
                        <option value="Workspace">Workspace</option>
                        <option value="System">System</option>
                        <option value="Analytics">Analytics</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Icon
                      </label>
                      <select
                        name="icon"
                        defaultValue={editingApp.icon}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      >
                        <option value="box">Box</option>
                        <option value="camera">Camera (Ảnh thẻ)</option>
                        <option value="scissors">Scissors (Xóa nền)</option>
                        <option value="image">Image</option>
                        <option value="sparkles">Sparkles (AI)</option>
                        <option value="file-text">File Text</option>
                        <option value="layers">Layers</option>
                        <option value="bar-chart">Bar Chart</option>
                        <option value="terminal">Terminal</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Phiên bản / Thứ tự
                      </label>
                      <div className="flex gap-2">
                        <input
                          name="version"
                          defaultValue={editingApp.version}
                          className="h-10 w-1/2 rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                        />
                        <input
                          name="sortOrder"
                          type="number"
                          defaultValue={editingApp.sortOrder ?? 0}
                          className="h-10 w-1/2 rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                        />
                      </div>
                    </div>

                    <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Gắn API Endpoint (hiển thị loại + địa chỉ endpoint)
                      </label>
                      <select
                        name="endpointId"
                        defaultValue={editingApp.endpointId ?? ""}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
                      >
                        {renderEndpointOptions()}
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Model Override
                      </label>
                      <input
                        name="modelOverride"
                        defaultValue={editingApp.modelOverride ?? ""}
                        placeholder="Để trống = theo Endpoint"
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>

                    <div className="space-y-1.5 sm:col-span-2">
                      <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                        Mô tả ngắn
                      </label>
                      <input
                        name="shortDescription"
                        defaultValue={editingApp.shortDescription}
                        className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
                      />
                    </div>
                  </div>

                  <div className="mt-5 flex justify-end gap-2.5">
                    <button
                      type="button"
                      onClick={() => setEditingApp(null)}
                      className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
                    >
                      Hủy
                    </button>
                    <button
                      type="submit"
                      disabled={updatePending}
                      className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
                    >
                      {updatePending ? "Đang cập nhật..." : "Cập nhật"}
                    </button>
                  </div>
                </form>
              )}

              {/* Mini-Apps List */}
              <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
                <div className="divide-y divide-border">
                  {apps.length === 0 ? (
                    <div className="p-8 text-center text-sm text-muted">
                      Chưa có mini-app nào trong cơ sở dữ liệu.
                    </div>
                  ) : (
                    apps.map((app) => {
                      const isVisible = app.enabled && app.status !== "hidden";
                      const ep = app.endpointId
                        ? endpointMap.get(app.endpointId)
                        : null;
                      return (
                        <div
                          key={app.id}
                          className="flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center"
                        >
                          <div className="flex min-w-0 items-start gap-3.5">
                            <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                              <AppIcon name={app.icon} className="h-4 w-4" />
                            </div>
                            <div className="min-w-0 space-y-1">
                              <div className="flex flex-wrap items-center gap-2">
                                <span className="text-sm font-semibold text-foreground">
                                  {app.name}
                                </span>
                                <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
                                  /{app.slug}
                                </code>
                                <span className="inline-flex items-center gap-1 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                                  {app.accessMode === "auth_required" ? (
                                    <>
                                      <Lock className="h-2.5 w-2.5" />
                                      Cần đăng nhập
                                    </>
                                  ) : (
                                    <>
                                      <Unlock className="h-2.5 w-2.5" />
                                      Miễn phí
                                    </>
                                  )}
                                </span>
                              </div>

                              <p className="text-xs text-muted">
                                {app.shortDescription || "Chưa có mô tả."}
                              </p>

                              {ep && (
                                <div className="flex flex-wrap items-center gap-1.5 pt-0.5 font-mono text-[11px]">
                                  <span className="rounded border border-foreground/30 bg-surface px-1.5 py-0.5 text-[10px] uppercase text-foreground">
                                    {ep.endpointType === "chat"
                                      ? "Chat"
                                      : "Tạo ảnh"}
                                  </span>
                                  <span className="font-medium text-foreground">
                                    {ep.name}
                                  </span>
                                  <span className="text-muted">·</span>
                                  <span className="truncate text-muted">
                                    {formatEndpointDisplayUrl(ep)}
                                  </span>
                                  <span className="rounded border border-border bg-surface px-1.5 py-0.5 text-[10px] text-muted">
                                    {app.modelOverride || ep.defaultModel}
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>

                          <div className="flex shrink-0 flex-wrap items-center gap-2">
                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => handleToggle(app)}
                              className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                                isVisible
                                  ? "border-foreground bg-foreground text-background hover:opacity-90"
                                  : "border-border bg-surface text-muted hover:border-foreground hover:text-foreground"
                              }`}
                            >
                              {isVisible ? (
                                <>
                                  <Eye className="h-3.5 w-3.5" />
                                  Đang hiện
                                </>
                              ) : (
                                <>
                                  <EyeOff className="h-3.5 w-3.5" />
                                  Đang ẩn
                                </>
                              )}
                            </button>

                            <button
                              type="button"
                              onClick={() => {
                                setShowCreateForm(false);
                                setEditingApp(app);
                              }}
                              aria-label={`Sửa ${app.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
                            >
                              <Pencil className="h-3.5 w-3.5" />
                            </button>

                            <button
                              type="button"
                              disabled={isMutating}
                              onClick={() => handleDelete(app)}
                              aria-label={`Xóa ${app.name}`}
                              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted transition-colors hover:border-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
                            >
                              <Trash2 className="h-3.5 w-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>
            </div>
          )}

          {section === "endpoints" && (
            <EndpointsPanel endpoints={endpoints} onFeedback={setFeedback} />
          )}

          {section === "users" && (
            <UsersPanel
              profiles={profiles}
              currentUserId={currentUserId}
              onFeedback={setFeedback}
            />
          )}
        </main>
      </div>
    </div>
  );
}
