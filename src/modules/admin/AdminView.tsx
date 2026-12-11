"use client";

import { useActionState, useState, useTransition } from "react";
import {
  Eye,
  EyeOff,
  KeyRound,
  Layers,
  LogOut,
  Pencil,
  Plus,
  Server,
  Shield,
  Trash2,
  Users,
  X,
} from "lucide-react";
import type { MiniAppConfig } from "@/config/apps";
import type { ApiEndpointConfig, ApiKeyRecord } from "@/lib/ai-provider";
import { AppIcon } from "@/components/shell/AppIcon";
import { signOutAction } from "@/modules/auth/actions";
import type { UserProfile, UserRole } from "@/modules/auth/session";
import { EndpointsPanel } from "./EndpointsPanel";
import { ApiKeysPanel } from "./ApiKeysPanel";
import {
  createMiniAppAction,
  deleteMiniAppAction,
  toggleMiniAppAction,
  updateMiniAppAction,
  updateUserRoleAction,
  type AdminActionResult,
} from "./actions";

interface AdminViewProps {
  currentUserId: string;
  currentUserEmail: string;
  apps: MiniAppConfig[];
  profiles: UserProfile[];
  endpoints: ApiEndpointConfig[];
  apiKeys: ApiKeyRecord[];
}

const initialResult: AdminActionResult = {};

export function AdminView({
  currentUserId,
  currentUserEmail,
  apps,
  profiles,
  endpoints,
  apiKeys,
}: AdminViewProps) {
  const [activeTab, setActiveTab] = useState<
    "apps" | "endpoints" | "keys" | "users"
  >("apps");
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
  const activeKeysCount = apiKeys.filter((k) => k.isActive).length;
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

  const handleRoleChange = (profileId: string, nextRole: UserRole) => {
    startTransition(async () => {
      const res = await updateUserRoleAction(profileId, nextRole);
      setFeedback(res);
    });
  };

  const banner =
    feedback ??
    (createState.error || createState.success ? createState : null) ??
    (updateState.error || updateState.success ? updateState : null);

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-8 px-4 py-8 sm:px-6 lg:px-8">
      {/* Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <Shield className="h-3 w-3 text-foreground" />
            Admin Console · Supabase Live
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Quản trị Modern One
          </h1>
          <p className="mt-1 text-sm text-muted">
            Đăng nhập với{" "}
            <span className="font-mono text-xs text-foreground">
              {currentUserEmail}
            </span>
            . Mọi thay đổi được lưu trực tiếp lên Supabase và áp dụng ngay lập tức.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={() => {
              setEditingApp(null);
              setShowCreateForm((v) => !v);
            }}
            className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 cursor-pointer"
          >
            <Plus className="h-4 w-4" />
            Thêm Mini-App
          </button>

          <form action={signOutAction}>
            <button
              type="submit"
              className="inline-flex h-10 items-center gap-2 rounded-lg border border-border bg-surface-elevated px-3.5 text-sm font-medium text-foreground transition-colors hover:border-foreground hover:bg-surface-hover cursor-pointer"
            >
              <LogOut className="h-4 w-4" />
              <span className="hidden sm:inline">Đăng xuất</span>
            </button>
          </form>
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

      {/* Metrics */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Mini-Apps (Hiện / Tổng)
          </p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {activeAppsCount}{" "}
            <span className="font-mono text-xs font-normal text-muted">
              / {apps.length}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            API Endpoints
          </p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {activeEndpointsCount}{" "}
            <span className="font-mono text-xs font-normal text-muted">
              / {endpoints.length}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            API Keys Đang Mở
          </p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {activeKeysCount}{" "}
            <span className="font-mono text-xs font-normal text-muted">
              / {apiKeys.length}
            </span>
          </p>
        </div>
        <div className="rounded-2xl border border-border bg-surface p-5">
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted">
            Tài khoản
          </p>
          <p className="mt-2 text-2xl font-semibold text-foreground">
            {profiles.length}
          </p>
        </div>
      </div>

      {/* Create Mini-App Form */}
      {showCreateForm && (
        <form
          action={createFormAction}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Tạo dữ liệu Mini-App mới
              </h2>
              <p className="text-xs text-muted">
                Bản ghi sẽ được lưu vào bảng{" "}
                <code className="font-mono text-foreground">public.mini_apps</code>.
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
                placeholder="VD: Task Board"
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
                placeholder="vd: task-board"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Route (mặc định /apps/&lt;slug&gt;)
              </label>
              <input
                name="href"
                placeholder="/apps/task-board"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Danh mục
              </label>
              <select
                name="category"
                defaultValue="Workspace"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="Workspace">Workspace</option>
                <option value="Tools">Tools</option>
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
                <option value="beta">Beta (Hiển thị + nhãn Beta)</option>
                <option value="maintenance">Maintenance</option>
                <option value="hidden">Hidden (Ẩn &amp; chặn URL)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Phiên bản
              </label>
              <input
                name="version"
                defaultValue="0.1.0"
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

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tags (ngăn cách dấu phẩy)
              </label>
              <input
                name="tags"
                placeholder="Core, Team"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Gắn API Endpoint (tùy chọn)
              </label>
              <select
                name="endpointId"
                defaultValue=""
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="">-- Không dùng API Endpoint --</option>
                {endpoints.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.name} ({ep.defaultModel})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Model Override (tùy chọn)
              </label>
              <input
                name="modelOverride"
                placeholder="Để trống = theo Endpoint"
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
          action={updateFormAction}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <input type="hidden" name="id" value={editingApp.id} />

          <div className="mb-5 flex items-center justify-between border-b border-border pb-4">
            <div>
              <h2 className="text-base font-semibold text-foreground">
                Chỉnh sửa: {editingApp.name}
              </h2>
              <p className="font-mono text-xs text-muted">
                slug: {editingApp.slug}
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
                Route *
              </label>
              <input
                name="href"
                required
                defaultValue={editingApp.href}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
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
                <option value="Workspace">Workspace</option>
                <option value="Tools">Tools</option>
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
                Phiên bản
              </label>
              <input
                name="version"
                defaultValue={editingApp.version}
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
                defaultValue={editingApp.sortOrder ?? 0}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tags
              </label>
              <input
                name="tags"
                defaultValue={editingApp.tags.join(", ")}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Gắn API Endpoint
              </label>
              <select
                name="endpointId"
                defaultValue={editingApp.endpointId ?? ""}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="">-- Không dùng API Endpoint --</option>
                {endpoints.map((ep) => (
                  <option key={ep.id} value={ep.id}>
                    {ep.name} ({ep.defaultModel})
                  </option>
                ))}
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

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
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

      {/* Tabs */}
      <div className="flex items-center gap-1 overflow-x-auto border-b border-border">
        <button
          type="button"
          onClick={() => setActiveTab("apps")}
          className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "apps"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          <Layers className="h-4 w-4" />
          Mini-Apps ({apps.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("endpoints")}
          className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "endpoints"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          <Server className="h-4 w-4" />
          Endpoints ({endpoints.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("keys")}
          className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "keys"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          <KeyRound className="h-4 w-4" />
          API Keys ({apiKeys.length})
        </button>
        <button
          type="button"
          onClick={() => setActiveTab("users")}
          className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-4 py-2.5 text-sm font-medium transition-colors cursor-pointer ${
            activeTab === "users"
              ? "border-foreground text-foreground"
              : "border-transparent text-muted hover:text-foreground"
          }`}
        >
          <Users className="h-4 w-4" />
          Tài khoản ({profiles.length})
        </button>
      </div>

      {/* Tab Content */}
      {activeTab === "apps" ? (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
          <div className="divide-y divide-border">
            {apps.length === 0 ? (
              <div className="p-8 text-center text-sm text-muted">
                Chưa có mini-app nào trong cơ sở dữ liệu.
              </div>
            ) : (
              apps.map((app) => {
                const isVisible = app.enabled && app.status !== "hidden";
                return (
                  <div
                    key={app.id}
                    className="flex flex-col justify-between gap-4 px-5 py-4 sm:flex-row sm:items-center"
                  >
                    <div className="flex items-start gap-3.5">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                        <AppIcon name={app.icon} className="h-4 w-4" />
                      </div>
                      <div className="space-y-1">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-sm font-semibold text-foreground">
                            {app.name}
                          </span>
                          <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[11px] text-muted">
                            {app.href}
                          </code>
                          <span className="font-mono text-[11px] text-muted">
                            v{app.version}
                          </span>
                          {app.endpointId && endpointMap.get(app.endpointId) && (
                            <span className="inline-flex items-center gap-1 rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                              <Server className="h-2.5 w-2.5" />
                              {endpointMap.get(app.endpointId)?.name}
                            </span>
                          )}
                        </div>
                        <p className="text-xs text-muted">
                          {app.shortDescription || "Chưa có mô tả."}
                        </p>
                      </div>
                    </div>

                    <div className="flex flex-wrap items-center gap-2">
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
      ) : activeTab === "endpoints" ? (
        <EndpointsPanel endpoints={endpoints} onFeedback={setFeedback} />
      ) : activeTab === "keys" ? (
        <ApiKeysPanel apiKeys={apiKeys} apps={apps} onFeedback={setFeedback} />
      ) : (
        <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
          <div className="divide-y divide-border">
            {profiles.map((profile) => {
              const isSelf = profile.id === currentUserId;
              return (
                <div
                  key={profile.id}
                  className="flex flex-col justify-between gap-3 px-5 py-4 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm font-medium text-foreground">
                        {profile.full_name || profile.email}
                      </p>
                      {isSelf && (
                        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
                          Bạn
                        </span>
                      )}
                    </div>
                    <p className="font-mono text-xs text-muted">
                      {profile.email}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <select
                      aria-label={`Quyền của ${profile.email}`}
                      value={profile.role}
                      disabled={isMutating}
                      onChange={(e) =>
                        handleRoleChange(profile.id, e.target.value as UserRole)
                      }
                      className="h-9 rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none cursor-pointer"
                    >
                      <option value="admin">admin</option>
                      <option value="member">member</option>
                    </select>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}
