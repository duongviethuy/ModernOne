"use client";

import { useActionState, useState, useTransition } from "react";
import {
  Activity,
  Check,
  Copy,
  Eye,
  EyeOff,
  KeyRound,
  Plus,
  Power,
  Star,
  Trash2,
  X,
} from "lucide-react";
import type { AiKeyVaultItem, AiProviderConfig } from "@/lib/ai-types";
import {
  createVaultKeyAction,
  deleteVaultKeyAction,
  setVaultKeyDefaultAction,
  testVaultKeyAction,
  toggleVaultKeyAction,
  type AdminActionResult,
} from "./actions";

interface KeyVaultPanelProps {
  keys: AiKeyVaultItem[];
  providers: AiProviderConfig[];
  onFeedback: (res: AdminActionResult) => void;
}

const initialResult: AdminActionResult = {};

function maskKey(val: string): string {
  if (!val) return "••••••••";
  if (val.length <= 12) return "••••••••••••";
  return `${val.slice(0, 7)}••••••••${val.slice(-4)}`;
}

export function KeyVaultPanel({
  keys,
  providers,
  onFeedback,
}: KeyVaultPanelProps) {
  const [filterProvider, setFilterProvider] = useState<string>("all");
  const [showAdd, setShowAdd] = useState(false);
  const [revealed, setRevealed] = useState<Record<string, boolean>>({});
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [testingId, setTestingId] = useState<string | null>(null);
  const [isMutating, startTransition] = useTransition();

  const providerMap = new Map(providers.map((p) => [p.id, p]));

  const [, createAct, createPending] = useActionState(
    async (prev: AdminActionResult, fd: FormData) => {
      const res = await createVaultKeyAction(prev, fd);
      onFeedback(res);
      if (res.success) setShowAdd(false);
      return res;
    },
    initialResult
  );

  const visibleKeys = keys.filter(
    (k) => filterProvider === "all" || k.providerId === filterProvider
  );

  const handleCopy = async (id: string, raw: string) => {
    try {
      await navigator.clipboard.writeText(raw);
      setCopiedId(id);
      setTimeout(() => setCopiedId((c) => (c === id ? null : c)), 1600);
    } catch {
      onFeedback({ error: "Không thể sao chép API Key." });
    }
  };

  const handleTestKey = (id: string) => {
    setTestingId(id);
    startTransition(async () => {
      const res = await testVaultKeyAction(id);
      setTestingId(null);
      onFeedback(res);
    });
  };

  return (
    <div className="flex flex-col gap-5">
      {/* Top Filter & Add Button */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            type="button"
            onClick={() => setFilterProvider("all")}
            className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider cursor-pointer ${
              filterProvider === "all"
                ? "border-foreground bg-accent text-accent-foreground"
                : "border-border bg-surface-elevated text-muted hover:text-foreground"
            }`}
          >
            Tất cả ({keys.length})
          </button>
          {providers.map((p) => {
            const count = keys.filter((k) => k.providerId === p.id).length;
            return (
              <button
                key={p.id}
                type="button"
                onClick={() => setFilterProvider(p.id)}
                className={`rounded-full border px-3 py-1 font-mono text-[11px] cursor-pointer ${
                  filterProvider === p.id
                    ? "border-foreground bg-accent text-accent-foreground"
                    : "border-border bg-surface-elevated text-muted hover:text-foreground"
                }`}
              >
                {p.name} ({count})
              </button>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => setShowAdd((v) => !v)}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Lưu API Key mới
        </button>
      </div>

      {/* Add Key Form */}
      {showAdd && (
        <form
          action={createAct}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Thêm API Key vào Kho lưu trữ
              </h3>
              <p className="text-xs text-muted">
                Key được bảo vệ bởi RLS trên Supabase — người dùng bình thường không bao giờ đọc được chuỗi key này.
              </p>
            </div>
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Thuộc Nhà cung cấp *
              </label>
              <select
                name="providerId"
                required
                defaultValue={providers[0]?.id ?? ""}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({p.baseUrl})
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên gợi nhớ trong Kho *
              </label>
              <input
                name="label"
                required
                placeholder="VD: Woku Key Tổng, CKEY Dự phòng, Key Khách VIP..."
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Chuỗi API Key *
              </label>
              <input
                name="apiKey"
                type="password"
                required
                placeholder="sk-..."
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Ghi chú (Số dư / Nguồn / Nhóm)
              </label>
              <input
                name="notes"
                placeholder="VD: Ví $10 nhóm default..."
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <label className="flex items-center gap-2.5 sm:col-span-2 cursor-pointer">
              <input
                type="checkbox"
                name="isDefault"
                defaultChecked
                className="h-4 w-4 accent-foreground"
              />
              <span className="text-xs text-foreground">
                Đặt làm <strong>Key Mặc định</strong> của nhà cung cấp này (tự động dùng cho các tài khoản không gán key riêng)
              </span>
            </label>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAdd(false)}
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={createPending}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {createPending ? "Đang lưu..." : "Lưu vào Kho Key"}
            </button>
          </div>
        </form>
      )}

      {/* Vault Keys List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
        <div className="divide-y divide-border">
          {visibleKeys.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              Kho chưa có API Key nào cho bộ lọc này. Bấm &quot;Lưu API Key mới&quot; để thêm.
            </div>
          ) : (
            visibleKeys.map((k) => {
              const prov = providerMap.get(k.providerId);
              const isRevealed = Boolean(revealed[k.id]);
              return (
                <div
                  key={k.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center"
                >
                  <div className="flex min-w-0 items-start gap-3.5">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                      <KeyRound className="h-4 w-4" />
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {k.label}
                        </span>
                        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                          {prov?.name ?? "Unknown"}
                        </span>
                        {k.isDefault && (
                          <span className="inline-flex items-center gap-1 rounded bg-accent px-2 py-0.5 font-mono text-[10px] font-medium text-accent-foreground">
                            <Star className="h-2.5 w-2.5" />
                            Mặc định
                          </span>
                        )}
                        <span className="font-mono text-[11px] text-muted">
                          · Đã gọi {k.usageCount} lượt
                        </span>
                      </div>

                      <div className="flex flex-wrap items-center gap-2">
                        <code className="rounded bg-surface px-2 py-0.5 font-mono text-xs text-foreground">
                          {isRevealed ? k.apiKey : maskKey(k.apiKey)}
                        </code>
                        <button
                          type="button"
                          onClick={() =>
                            setRevealed((r) => ({ ...r, [k.id]: !r[k.id] }))
                          }
                          aria-label="Hiện/ẩn key"
                          className="text-muted hover:text-foreground cursor-pointer"
                        >
                          {isRevealed ? (
                            <EyeOff className="h-3.5 w-3.5" />
                          ) : (
                            <Eye className="h-3.5 w-3.5" />
                          )}
                        </button>
                        <button
                          type="button"
                          onClick={() => handleCopy(k.id, k.apiKey)}
                          aria-label="Sao chép key"
                          className="inline-flex items-center gap-1 text-muted hover:text-foreground cursor-pointer"
                        >
                          {copiedId === k.id ? (
                            <Check className="h-3.5 w-3.5 text-foreground" />
                          ) : (
                            <Copy className="h-3.5 w-3.5" />
                          )}
                        </button>
                      </div>

                      {k.notes && (
                        <p className="text-[11px] text-muted">{k.notes}</p>
                      )}
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleTestKey(k.id)}
                      className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground hover:border-foreground cursor-pointer disabled:opacity-50"
                    >
                      <Activity className="h-3.5 w-3.5" />
                      {testingId === k.id ? "Đang test..." : "Test"}
                    </button>

                    {!k.isDefault && (
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await setVaultKeyDefaultAction(
                              k.id,
                              k.providerId
                            );
                            onFeedback(res);
                          })
                        }
                        className="inline-flex h-8 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs text-muted hover:border-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
                      >
                        <Star className="h-3 w-3" />
                        Đặt mặc định
                      </button>
                    )}

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() =>
                        startTransition(async () => {
                          const res = await toggleVaultKeyAction(
                            k.id,
                            !k.isActive
                          );
                          onFeedback(res);
                        })
                      }
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer disabled:opacity-50 ${
                        k.isActive
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-surface text-muted"
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                      {k.isActive ? "Mở" : "Khóa"}
                    </button>

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => {
                        if (
                          !window.confirm(
                            `Xóa key "${k.label}" khỏi Kho API Keys?`
                          )
                        )
                          return;
                        startTransition(async () => {
                          const res = await deleteVaultKeyAction(k.id);
                          onFeedback(res);
                        });
                      }}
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
