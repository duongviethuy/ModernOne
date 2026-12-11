"use client";

import { useActionState, useState, useTransition } from "react";
import {
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Lock,
  Plus,
  RotateCcw,
  Trash2,
  Unlock,
  X,
} from "lucide-react";
import type { ApiKeyRecord } from "@/lib/ai-provider";
import type { MiniAppConfig } from "@/config/apps";
import {
  createApiKeyAction,
  deleteApiKeyAction,
  resetApiKeyUsageAction,
  toggleApiKeyAction,
  type AdminActionResult,
} from "./actions";

interface ApiKeysPanelProps {
  apiKeys: ApiKeyRecord[];
  apps: MiniAppConfig[];
  onFeedback: (res: AdminActionResult) => void;
}

const initialResult: AdminActionResult = {};

function maskSecret(val: string): string {
  if (!val) return "";
  if (val.length <= 10) return "••••••••";
  return `${val.slice(0, 8)}••••••${val.slice(-4)}`;
}

export function ApiKeysPanel({ apiKeys, apps, onFeedback }: ApiKeysPanelProps) {
  const [showCreate, setShowCreate] = useState(false);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [isMutating, startTransition] = useTransition();

  const appMap = new Map(apps.map((a) => [a.id, a]));

  const [, createAction, createPending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await createApiKeyAction(prev, formData);
      onFeedback(res);
      if (res.success) {
        setShowCreate(false);
      }
      return res;
    },
    initialResult
  );

  const handleCopy = async (id: string, key: string) => {
    try {
      await navigator.clipboard.writeText(key);
      setCopiedId(id);
      setTimeout(() => setCopiedId((curr) => (curr === id ? null : curr)), 1800);
    } catch {
      onFeedback({ error: "Không thể sao chép vào clipboard." });
    }
  };

  const handleToggle = (item: ApiKeyRecord) => {
    startTransition(async () => {
      const res = await toggleApiKeyAction(item.id, !item.isActive);
      onFeedback(res);
    });
  };

  const handleReset = (item: ApiKeyRecord) => {
    startTransition(async () => {
      const res = await resetApiKeyUsageAction(item.id);
      onFeedback(res);
    });
  };

  const handleDelete = (item: ApiKeyRecord) => {
    if (!window.confirm(`Xóa API key của "${item.label}"?`)) return;
    startTransition(async () => {
      const res = await deleteApiKeyAction(item.id);
      onFeedback(res);
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <h2 className="text-sm font-semibold text-foreground">
            Cấp phát API Key riêng cho từng người dùng
          </h2>
          <p className="text-xs text-muted">
            Mỗi người dùng được cấp 1 API key riêng (tự sinh mã <code className="font-mono">mo_live_...</code> hoặc dùng key trực tiếp của nhà cung cấp), có thể giới hạn theo Mini-App và số lượt dùng.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setShowCreate((v) => !v)}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Cấp API Key mới
        </button>
      </div>

      {/* Create Key Form */}
      {showCreate && (
        <form
          action={createAction}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Cấp API Key mới cho người dùng
              </h3>
              <p className="text-xs text-muted">
                Để trống ô &quot;Mã truy cập&quot; để hệ thống tự sinh mã bảo mật <code className="font-mono">mo_live_...</code>.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên người dùng / Nhãn *
              </label>
              <input
                name="label"
                required
                placeholder="VD: Nguyễn Văn A"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Phạm vi Mini-App
              </label>
              <select
                name="miniAppId"
                defaultValue=""
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="">Tất cả Mini-Apps</option>
                {apps.map((app) => (
                  <option key={app.id} value={app.id}>
                    {app.name} ({app.slug})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Giới hạn lượt dùng (tùy chọn)
              </label>
              <input
                name="usageLimit"
                type="number"
                min={1}
                placeholder="Để trống = Không giới hạn"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Mã truy cập cấp cho user (để trống để tự sinh mo_live_...)
              </label>
              <input
                name="accessKey"
                placeholder="Tự động tạo nếu để trống — hoặc dán sk-... trực tiếp"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Provider Key riêng cho user này (tùy chọn — ghi đè key của Endpoint)
              </label>
              <input
                name="providerApiKey"
                type="password"
                placeholder="sk-... từ Woku Shop (để trống để dùng chung Provider Key của Endpoint)"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowCreate(false)}
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={createPending}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {createPending ? "Đang tạo..." : "Cấp API Key"}
            </button>
          </div>
        </form>
      )}

      {/* Keys List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
        <div className="divide-y divide-border">
          {apiKeys.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              Chưa cấp API key nào. Bấm &quot;Cấp API Key mới&quot; để tạo key cho người dùng.
            </div>
          ) : (
            apiKeys.map((item) => {
              const revealed = Boolean(revealedIds[item.id]);
              const scopedApp = item.miniAppId
                ? appMap.get(item.miniAppId)
                : null;
              return (
                <div
                  key={item.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {item.label}
                        </span>
                        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                          {scopedApp ? scopedApp.name : "Tất cả Mini-Apps"}
                        </span>
                        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                          {item.usageCount}
                          {item.usageLimit ? ` / ${item.usageLimit}` : ""} lượt
                        </span>
                        {item.providerApiKey && (
                          <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                            Provider key riêng
                          </span>
                        )}
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <code className="rounded bg-surface px-2 py-0.5 font-mono text-xs text-foreground">
                          {revealed ? item.accessKey : maskSecret(item.accessKey)}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealedIds((prev) => ({
                              ...prev,
                              [item.id]: !prev[item.id],
                            }))
                          }
                          aria-label="Hiện/ẩn key"
                          className="text-muted hover:text-foreground cursor-pointer"
                        >
                          {revealed ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(item.id, item.accessKey)}
                          aria-label="Sao chép key"
                          className="inline-flex items-center gap-1 text-xs text-muted hover:text-foreground cursor-pointer"
                        >
                          {copiedId === item.id ? (
                            <>
                              <Check className="h-3.5 w-3.5 text-foreground" />
                              <span className="font-mono text-[10px]">Đã chép</span>
                            </>
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleToggle(item)}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                        item.isActive
                          ? "border-foreground bg-foreground text-background hover:opacity-90"
                          : "border-border bg-surface text-muted hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      {item.isActive ? (
                        <>
                          <Unlock className="h-3.5 w-3.5" />
                          Hoạt động
                        </>
                      ) : (
                        <>
                          <Lock className="h-3.5 w-3.5" />
                          Đã khóa
                        </>
                      )}
                    </button>

                    {item.usageCount > 0 && (
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => handleReset(item)}
                        title="Đặt lại lượt dùng về 0"
                        className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:border-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
                      >
                        <RotateCcw className="h-3.5 w-3.5" />
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleDelete(item)}
                      aria-label={`Xóa key ${item.label}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:border-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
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
  );
}
