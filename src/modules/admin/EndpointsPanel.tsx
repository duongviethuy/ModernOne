"use client";

import { useActionState, useState, useTransition } from "react";
import {
  Eye,
  EyeOff,
  Image as ImageIcon,
  MessageSquare,
  Pencil,
  Plus,
  Power,
  Trash2,
  X,
} from "lucide-react";
import {
  formatEndpointDisplayUrl,
  type ApiEndpointConfig,
  type ApiEndpointProtocol,
  type ApiEndpointType,
} from "@/lib/ai-types";
import {
  createEndpointAction,
  deleteEndpointAction,
  toggleEndpointAction,
  updateEndpointAction,
  type AdminActionResult,
} from "./actions";

interface EndpointsPanelProps {
  endpoints: ApiEndpointConfig[];
  onFeedback: (res: AdminActionResult) => void;
}

const initialResult: AdminActionResult = {};

const PRESETS: Array<{
  label: string;
  name: string;
  endpointType: ApiEndpointType;
  provider: string;
  baseUrl: string;
  endpointPath: string;
  protocol: ApiEndpointProtocol;
  defaultModel: string;
  authHeader: string;
  authPrefix: string;
}> = [
  {
    label: "Woku · Ảnh (GPT Image 2)",
    name: "Woku Shop — GPT Image 2",
    endpointType: "image",
    provider: "woku",
    baseUrl: "https://llm.wokushop.com/v1",
    endpointPath: "/images/edits",
    protocol: "openai-images-edit",
    defaultModel: "gpt-image-2",
    authHeader: "Authorization",
    authPrefix: "Bearer ",
  },
  {
    label: "Woku · Ảnh (Nano Banana)",
    name: "Woku Shop — Nano Banana 2.1",
    endpointType: "image",
    provider: "woku",
    baseUrl: "https://llm.wokushop.com/v1",
    endpointPath: "/chat/completions",
    protocol: "openai-chat",
    defaultModel: "gemini-nano-banana-2.1",
    authHeader: "Authorization",
    authPrefix: "Bearer ",
  },
  {
    label: "Woku · Chat (LLM)",
    name: "Woku Shop — Chat Completions",
    endpointType: "chat",
    provider: "woku",
    baseUrl: "https://llm.wokushop.com/v1",
    endpointPath: "/chat/completions",
    protocol: "openai-chat",
    defaultModel: "deepseek-v4.1-flash",
    authHeader: "Authorization",
    authPrefix: "Bearer ",
  },
];

function maskKey(key: string): string {
  if (!key) return "Dùng key riêng của từng tài khoản";
  if (key.length <= 10) return "••••••••";
  return `${key.slice(0, 6)}••••••${key.slice(-4)}`;
}

export function EndpointsPanel({ endpoints, onFeedback }: EndpointsPanelProps) {
  const [filterType, setFilterType] = useState<"all" | ApiEndpointType>("all");
  const [showCreate, setShowCreate] = useState(false);
  const [editing, setEditing] = useState<ApiEndpointConfig | null>(null);
  const [revealedIds, setRevealedIds] = useState<Record<string, boolean>>({});
  const [isMutating, startTransition] = useTransition();

  const [draft, setDraft] = useState({
    name: "",
    endpointType: "image" as ApiEndpointType,
    provider: "woku",
    baseUrl: "https://llm.wokushop.com/v1",
    endpointPath: "/images/edits",
    protocol: "openai-images-edit" as ApiEndpointProtocol,
    defaultModel: "gpt-image-2",
    authHeader: "Authorization",
    authPrefix: "Bearer ",
    providerApiKey: "",
    notes: "",
  });

  const [, createAction, createPending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await createEndpointAction(prev, formData);
      onFeedback(res);
      if (res.success) {
        setShowCreate(false);
      }
      return res;
    },
    initialResult
  );

  const [, updateAction, updatePending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await updateEndpointAction(prev, formData);
      onFeedback(res);
      if (res.success) {
        setEditing(null);
      }
      return res;
    },
    initialResult
  );

  const visibleEndpoints = endpoints.filter(
    (ep) => filterType === "all" || ep.endpointType === filterType
  );

  const handleToggle = (ep: ApiEndpointConfig) => {
    startTransition(async () => {
      const res = await toggleEndpointAction(ep.id, !ep.isActive);
      onFeedback(res);
    });
  };

  const handleDelete = (ep: ApiEndpointConfig) => {
    if (
      !window.confirm(
        `Xóa endpoint "${ep.name}"? Các mini-app đang gắn endpoint này sẽ bị gỡ liên kết.`
      )
    ) {
      return;
    }
    startTransition(async () => {
      const res = await deleteEndpointAction(ep.id);
      onFeedback(res);
    });
  };

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div className="flex flex-wrap items-center gap-2">
          {(["all", "image", "chat"] as const).map((t) => (
            <button
              key={t}
              type="button"
              onClick={() => setFilterType(t)}
              className={`rounded-full border px-3 py-1 font-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                filterType === t
                  ? "border-foreground bg-accent text-accent-foreground"
                  : "border-border bg-surface-elevated text-muted hover:text-foreground"
              }`}
            >
              {t === "all"
                ? `Tất cả (${endpoints.length})`
                : t === "image"
                  ? `Tạo ảnh (${endpoints.filter((e) => e.endpointType === "image").length})`
                  : `Chat (${endpoints.filter((e) => e.endpointType === "chat").length})`}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => {
            setEditing(null);
            setShowCreate((v) => !v);
          }}
          className="inline-flex h-9 w-fit items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm Endpoint
        </button>
      </div>

      {/* Create Endpoint Form */}
      {showCreate && (
        <form
          action={createAction}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Tạo API Endpoint mới
              </h3>
              <p className="text-xs text-muted">
                Phân loại rõ Tạo ảnh hoặc Chat để hệ thống tự khớp đúng API Key của tài khoản.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {PRESETS.map((p) => (
                <button
                  key={p.label}
                  type="button"
                  onClick={() =>
                    setDraft((d) => ({
                      ...d,
                      name: p.name,
                      endpointType: p.endpointType,
                      provider: p.provider,
                      baseUrl: p.baseUrl,
                      endpointPath: p.endpointPath,
                      protocol: p.protocol,
                      defaultModel: p.defaultModel,
                      authHeader: p.authHeader,
                      authPrefix: p.authPrefix,
                    }))
                  }
                  className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-foreground hover:border-foreground cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowCreate(false)}
                className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên Endpoint *
              </label>
              <input
                name="name"
                required
                value={draft.name}
                onChange={(e) => setDraft({ ...draft, name: e.target.value })}
                placeholder="VD: Woku Shop — GPT Image 2"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Loại Endpoint *
              </label>
              <select
                name="endpointType"
                value={draft.endpointType}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    endpointType: e.target.value as ApiEndpointType,
                  })
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="image">Tạo ảnh (Image API)</option>
                <option value="chat">Chat / LLM (Chat API)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Giao thức (Protocol)
              </label>
              <select
                name="protocol"
                value={draft.protocol}
                onChange={(e) =>
                  setDraft({
                    ...draft,
                    protocol: e.target.value as ApiEndpointProtocol,
                  })
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="openai-images-edit">openai-images-edit (Multipart)</option>
                <option value="openai-images-gen">openai-images-gen (JSON)</option>
                <option value="openai-chat">openai-chat (Chat Completions)</option>
                <option value="gemini-native">gemini-native (generateContent)</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Base URL *
              </label>
              <input
                name="baseUrl"
                required
                value={draft.baseUrl}
                onChange={(e) => setDraft({ ...draft, baseUrl: e.target.value })}
                placeholder="https://llm.wokushop.com/v1"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Endpoint Path
              </label>
              <input
                name="endpointPath"
                value={draft.endpointPath}
                onChange={(e) =>
                  setDraft({ ...draft, endpointPath: e.target.value })
                }
                placeholder="/images/edits"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Model mặc định *
              </label>
              <input
                name="defaultModel"
                required
                value={draft.defaultModel}
                onChange={(e) =>
                  setDraft({ ...draft, defaultModel: e.target.value })
                }
                placeholder="gpt-image-2"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Header
              </label>
              <input
                name="authHeader"
                value={draft.authHeader}
                onChange={(e) =>
                  setDraft({ ...draft, authHeader: e.target.value })
                }
                placeholder="Authorization"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Prefix
              </label>
              <input
                name="authPrefix"
                value={draft.authPrefix}
                onChange={(e) =>
                  setDraft({ ...draft, authPrefix: e.target.value })
                }
                placeholder="Bearer "
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <input type="hidden" name="provider" value={draft.provider} />

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                API Key dự phòng của Endpoint (tùy chọn — dùng khi tài khoản không có key riêng hoặc app Miễn phí)
              </label>
              <input
                name="providerApiKey"
                type="password"
                value={draft.providerApiKey}
                onChange={(e) =>
                  setDraft({ ...draft, providerApiKey: e.target.value })
                }
                placeholder="sk-... (để trống nếu dùng key cấp theo từng tài khoản)"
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
              {createPending ? "Đang lưu..." : "Lưu Endpoint"}
            </button>
          </div>
        </form>
      )}

      {/* Edit Endpoint Form */}
      {editing && (
        <form
          key={editing.id}
          action={updateAction}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <input type="hidden" name="id" value={editing.id} />
          <input type="hidden" name="provider" value={editing.provider} />

          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Chỉnh sửa Endpoint: {editing.name}
              </h3>
              <p className="font-mono text-[11px] text-muted">
                {formatEndpointDisplayUrl(editing)}
              </p>
            </div>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên Endpoint *
              </label>
              <input
                name="name"
                required
                defaultValue={editing.name}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Loại Endpoint *
              </label>
              <select
                name="endpointType"
                defaultValue={editing.endpointType}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="image">Tạo ảnh (Image API)</option>
                <option value="chat">Chat / LLM (Chat API)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Giao thức
              </label>
              <select
                name="protocol"
                defaultValue={editing.protocol}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="openai-images-edit">openai-images-edit (Multipart)</option>
                <option value="openai-images-gen">openai-images-gen (JSON)</option>
                <option value="openai-chat">openai-chat (Chat Completions)</option>
                <option value="gemini-native">gemini-native (generateContent)</option>
              </select>
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Base URL *
              </label>
              <input
                name="baseUrl"
                required
                defaultValue={editing.baseUrl}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Endpoint Path
              </label>
              <input
                name="endpointPath"
                defaultValue={editing.endpointPath}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Model mặc định *
              </label>
              <input
                name="defaultModel"
                required
                defaultValue={editing.defaultModel}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Header
              </label>
              <input
                name="authHeader"
                defaultValue={editing.authHeader}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Prefix
              </label>
              <input
                name="authPrefix"
                defaultValue={editing.authPrefix}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2 lg:col-span-3">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                API Key dự phòng của Endpoint (tùy chọn)
              </label>
              <input
                name="providerApiKey"
                defaultValue={editing.providerApiKey}
                placeholder="sk-..."
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={updatePending}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {updatePending ? "Đang cập nhật..." : "Cập nhật Endpoint"}
            </button>
          </div>
        </form>
      )}

      {/* Endpoints List */}
      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
        <div className="divide-y divide-border">
          {visibleEndpoints.length === 0 ? (
            <div className="p-8 text-center text-sm text-muted">
              Chưa có API Endpoint nào thuộc nhóm này.
            </div>
          ) : (
            visibleEndpoints.map((ep) => {
              const revealed = Boolean(revealedIds[ep.id]);
              return (
                <div
                  key={ep.id}
                  className="flex flex-col justify-between gap-4 px-5 py-4 lg:flex-row lg:items-center"
                >
                  <div className="flex items-start gap-3.5 min-w-0">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
                      {ep.endpointType === "chat" ? (
                        <MessageSquare className="h-4 w-4" />
                      ) : (
                        <ImageIcon className="h-4 w-4" />
                      )}
                    </div>
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="text-sm font-semibold text-foreground">
                          {ep.name}
                        </span>
                        <span className="rounded border border-foreground/30 bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase text-foreground">
                          {ep.endpointType === "chat" ? "Chat" : "Tạo ảnh"}
                        </span>
                        <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
                          {ep.defaultModel}
                        </span>
                      </div>
                      <p className="truncate font-mono text-xs text-muted">
                        {formatEndpointDisplayUrl(ep)}
                      </p>
                      <div className="flex items-center gap-2 text-[11px] text-muted">
                        <span className="font-mono">
                          Key dự phòng:{" "}
                          <span className="text-foreground">
                            {revealed
                              ? ep.providerApiKey || "Chưa đặt"
                              : maskKey(ep.providerApiKey)}
                          </span>
                        </span>
                        {ep.providerApiKey && (
                          <button
                            type="button"
                            onClick={() =>
                              setRevealedIds((prev) => ({
                                ...prev,
                                [ep.id]: !prev[ep.id],
                              }))
                            }
                            className="text-muted hover:text-foreground cursor-pointer"
                          >
                            {revealed ? (
                              <EyeOff className="h-3 w-3" />
                            ) : (
                              <Eye className="h-3 w-3" />
                            )}
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  <div className="flex shrink-0 flex-wrap items-center gap-2">
                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleToggle(ep)}
                      className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-3 text-xs font-medium transition-colors cursor-pointer disabled:opacity-50 ${
                        ep.isActive
                          ? "border-foreground bg-foreground text-background hover:opacity-90"
                          : "border-border bg-surface text-muted hover:border-foreground hover:text-foreground"
                      }`}
                    >
                      <Power className="h-3.5 w-3.5" />
                      {ep.isActive ? "Đang bật" : "Đã tắt"}
                    </button>

                    <button
                      type="button"
                      onClick={() => {
                        setShowCreate(false);
                        setEditing(ep);
                      }}
                      aria-label={`Sửa ${ep.name}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:border-foreground hover:text-foreground cursor-pointer"
                    >
                      <Pencil className="h-3.5 w-3.5" />
                    </button>

                    <button
                      type="button"
                      disabled={isMutating}
                      onClick={() => handleDelete(ep)}
                      aria-label={`Xóa ${ep.name}`}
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
