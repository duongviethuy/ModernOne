"use client";

import { useActionState, useState, useTransition } from "react";
import {
  Image as ImageIcon,
  MessageSquare,
  Pencil,
  Plus,
  Power,
  Server,
  Trash2,
  X,
} from "lucide-react";
import {
  formatEndpointDisplayUrl,
  type AiCapability,
  type AiModelConfig,
  type AiProviderConfig,
  type ApiEndpointProtocol,
} from "@/lib/ai-types";
import {
  createAiModelAction,
  createProviderAction,
  deleteAiModelAction,
  deleteProviderAction,
  toggleAiModelAction,
  toggleProviderAction,
  updateAiModelAction,
  updateProviderAction,
  type AdminActionResult,
} from "./actions";

interface ProvidersModelsPanelProps {
  providers: AiProviderConfig[];
  models: AiModelConfig[];
  onFeedback: (res: AdminActionResult) => void;
}

const initialResult: AdminActionResult = {};

const PROVIDER_PRESETS = [
  {
    label: "Woku Shop",
    slug: "woku",
    name: "Woku Shop API",
    baseUrl: "https://llm.wokushop.com/v1",
    authHeader: "Authorization",
    authPrefix: "Bearer",
  },
  {
    label: "CKEY.VN",
    slug: "ckey",
    name: "CKEY.VN (XAH API)",
    baseUrl: "https://api.xah.io/v1",
    authHeader: "Authorization",
    authPrefix: "Bearer",
  },
  {
    label: "OpenRouter",
    slug: "openrouter",
    name: "OpenRouter",
    baseUrl: "https://openrouter.ai/api/v1",
    authHeader: "Authorization",
    authPrefix: "Bearer",
  },
  {
    label: "Gemini Native",
    slug: "gemini",
    name: "Google Gemini Native",
    baseUrl: "https://generativelanguage.googleapis.com",
    authHeader: "x-goog-api-key",
    authPrefix: "",
  },
];

export function ProvidersModelsPanel({
  providers,
  models,
  onFeedback,
}: ProvidersModelsPanelProps) {
  const [showAddProvider, setShowAddProvider] = useState(false);
  const [editingProvider, setEditingProvider] =
    useState<AiProviderConfig | null>(null);
  const [addingModelForProvider, setAddingModelForProvider] = useState<
    string | null
  >(null);
  const [editingModel, setEditingModel] = useState<AiModelConfig | null>(null);
  const [isMutating, startTransition] = useTransition();

  const [provDraft, setProvDraft] = useState({
    name: "",
    slug: "",
    baseUrl: "",
    authHeader: "Authorization",
    authPrefix: "Bearer",
    notes: "",
  });

  const [, createProvAct, createProvPending] = useActionState(
    async (prev: AdminActionResult, fd: FormData) => {
      const res = await createProviderAction(prev, fd);
      onFeedback(res);
      if (res.success) setShowAddProvider(false);
      return res;
    },
    initialResult
  );

  const [, updateProvAct, updateProvPending] = useActionState(
    async (prev: AdminActionResult, fd: FormData) => {
      const res = await updateProviderAction(prev, fd);
      onFeedback(res);
      if (res.success) setEditingProvider(null);
      return res;
    },
    initialResult
  );

  const [, createModelAct, createModelPending] = useActionState(
    async (prev: AdminActionResult, fd: FormData) => {
      const res = await createAiModelAction(prev, fd);
      onFeedback(res);
      if (res.success) setAddingModelForProvider(null);
      return res;
    },
    initialResult
  );

  const [, updateModelAct, updateModelPending] = useActionState(
    async (prev: AdminActionResult, fd: FormData) => {
      const res = await updateAiModelAction(prev, fd);
      onFeedback(res);
      if (res.success) setEditingModel(null);
      return res;
    },
    initialResult
  );

  return (
    <div className="flex flex-col gap-6">
      {/* Header Bar */}
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <p className="text-xs text-muted">
          Mỗi Nhà cung cấp khai báo Base URL <strong>1 lần duy nhất</strong>, bên trong chứa không giới hạn các Model Tạo ảnh hoặc Chat. (API Key lưu riêng tại mục <strong>Kho API Keys</strong>).
        </p>
        <button
          type="button"
          onClick={() => {
            setEditingProvider(null);
            setShowAddProvider((v) => !v);
          }}
          className="inline-flex h-9 shrink-0 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
        >
          <Plus className="h-3.5 w-3.5" />
          Thêm Nhà cung cấp
        </button>
      </div>

      {/* Create Provider Form */}
      {showAddProvider && (
        <form
          action={createProvAct}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <div className="mb-4 flex flex-wrap items-center justify-between gap-2 border-b border-border pb-4">
            <div>
              <h3 className="text-sm font-semibold text-foreground">
                Thêm Nhà cung cấp AI mới
              </h3>
              <p className="text-xs text-muted">
                Chọn preset nhanh hoặc điền thông tin kết nối của nhà cung cấp.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {PROVIDER_PRESETS.map((p) => (
                <button
                  key={p.slug}
                  type="button"
                  onClick={() =>
                    setProvDraft({
                      name: p.name,
                      slug: p.slug,
                      baseUrl: p.baseUrl,
                      authHeader: p.authHeader,
                      authPrefix: p.authPrefix,
                      notes: "",
                    })
                  }
                  className="rounded-md border border-border bg-surface px-2.5 py-1 font-mono text-[11px] text-foreground hover:border-foreground cursor-pointer"
                >
                  {p.label}
                </button>
              ))}
              <button
                type="button"
                onClick={() => setShowAddProvider(false)}
                className="ml-1 inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-3.5 w-3.5" />
              </button>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên Nhà cung cấp *
              </label>
              <input
                name="name"
                required
                value={provDraft.name}
                onChange={(e) =>
                  setProvDraft({ ...provDraft, name: e.target.value })
                }
                placeholder="VD: Woku Shop API"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Slug định danh *
              </label>
              <input
                name="slug"
                required
                value={provDraft.slug}
                onChange={(e) =>
                  setProvDraft({ ...provDraft, slug: e.target.value })
                }
                placeholder="vd: woku, ckey, openrouter"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Base URL *
              </label>
              <input
                name="baseUrl"
                required
                value={provDraft.baseUrl}
                onChange={(e) =>
                  setProvDraft({ ...provDraft, baseUrl: e.target.value })
                }
                placeholder="https://llm.wokushop.com/v1"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Header
              </label>
              <input
                name="authHeader"
                value={provDraft.authHeader}
                onChange={(e) =>
                  setProvDraft({ ...provDraft, authHeader: e.target.value })
                }
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Prefix (VD: Bearer)
              </label>
              <input
                name="authPrefix"
                value={provDraft.authPrefix}
                onChange={(e) =>
                  setProvDraft({ ...provDraft, authPrefix: e.target.value })
                }
                placeholder="Bearer (để trống nếu dùng x-goog-api-key)"
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Ghi chú
              </label>
              <input
                name="notes"
                value={provDraft.notes}
                onChange={(e) =>
                  setProvDraft({ ...provDraft, notes: e.target.value })
                }
                placeholder="Ghi chú tỉ giá / giới hạn..."
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowAddProvider(false)}
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={createProvPending}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {createProvPending ? "Đang lưu..." : "Lưu Nhà cung cấp"}
            </button>
          </div>
        </form>
      )}

      {/* Edit Provider Modal/Card */}
      {editingProvider && (
        <form
          key={editingProvider.id}
          action={updateProvAct}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <input type="hidden" name="id" value={editingProvider.id} />
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Sửa Nhà cung cấp: {editingProvider.name}
            </h3>
            <button
              type="button"
              onClick={() => setEditingProvider(null)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên Nhà cung cấp *
              </label>
              <input
                name="name"
                required
                defaultValue={editingProvider.name}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5 sm:col-span-2">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Base URL *
              </label>
              <input
                name="baseUrl"
                required
                defaultValue={editingProvider.baseUrl}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Header
              </label>
              <input
                name="authHeader"
                defaultValue={editingProvider.authHeader}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Auth Prefix
              </label>
              <input
                name="authPrefix"
                defaultValue={editingProvider.authPrefix.trim()}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Ghi chú
              </label>
              <input
                name="notes"
                defaultValue={editingProvider.notes}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingProvider(null)}
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={updateProvPending}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {updateProvPending ? "Đang cập nhật..." : "Cập nhật"}
            </button>
          </div>
        </form>
      )}

      {/* Edit Model Form */}
      {editingModel && (
        <form
          key={editingModel.id}
          action={updateModelAct}
          className="rounded-2xl border border-foreground/30 bg-surface-elevated p-6"
        >
          <input type="hidden" name="id" value={editingModel.id} />
          <div className="mb-4 flex items-center justify-between border-b border-border pb-4">
            <h3 className="text-sm font-semibold text-foreground">
              Sửa Model: {editingModel.name}
            </h3>
            <button
              type="button"
              onClick={() => setEditingModel(null)}
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Thuộc Nhà cung cấp
              </label>
              <select
                name="providerId"
                defaultValue={editingModel.providerId}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                {providers.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name}
                  </option>
                ))}
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Tên hiển thị *
              </label>
              <input
                name="name"
                required
                defaultValue={editingModel.name}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Mã Model (model_id) *
              </label>
              <input
                name="modelId"
                required
                defaultValue={editingModel.modelId}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Nhóm năng lực
              </label>
              <select
                name="capability"
                defaultValue={editingModel.capability as AiCapability}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 text-sm text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="image">Tạo / Sửa ảnh (Image)</option>
                <option value="chat">Chat / Văn bản (Chat)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Giao thức
              </label>
              <select
                name="protocol"
                defaultValue={editingModel.protocol as ApiEndpointProtocol}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
              >
                <option value="openai-images-gen">openai-images-gen (JSON)</option>
                <option value="openai-images-edit">openai-images-edit (Multipart)</option>
                <option value="openai-chat">openai-chat (Chat Completions)</option>
                <option value="gemini-native">gemini-native (generateContent)</option>
              </select>
            </div>

            <div className="space-y-1.5">
              <label className="block font-mono text-[11px] uppercase tracking-wider text-muted">
                Endpoint Path
              </label>
              <input
                name="endpointPath"
                defaultValue={editingModel.endpointPath}
                className="h-10 w-full rounded-lg border border-border bg-background px-3 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
              />
            </div>
          </div>

          <div className="mt-5 flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setEditingModel(null)}
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
            >
              Hủy
            </button>
            <button
              type="submit"
              disabled={updateModelPending}
              className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
            >
              {updateModelPending ? "Đang lưu..." : "Cập nhật Model"}
            </button>
          </div>
        </form>
      )}

      {/* Providers Cards + Nested Models */}
      {providers.map((prov) => {
        const provModels = models.filter((m) => m.providerId === prov.id);
        const isAddingHere = addingModelForProvider === prov.id;

        return (
          <div
            key={prov.id}
            className="overflow-hidden rounded-2xl border border-border bg-surface-elevated"
          >
            {/* Provider Header */}
            <div className="flex flex-col justify-between gap-3 border-b border-border bg-surface px-5 py-4 sm:flex-row sm:items-center">
              <div className="flex min-w-0 items-center gap-3">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-border bg-surface-elevated text-foreground">
                  <Server className="h-4 w-4" />
                </div>
                <div className="min-w-0">
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="text-sm font-semibold text-foreground">
                      {prov.name}
                    </span>
                    <code className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-muted">
                      {prov.slug}
                    </code>
                    <span className="font-mono text-[11px] text-muted">
                      · {provModels.length} model
                    </span>
                  </div>
                  <p className="truncate font-mono text-xs text-muted">
                    {prov.baseUrl}
                  </p>
                </div>
              </div>

              <div className="flex shrink-0 flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={() =>
                    setAddingModelForProvider(isAddingHere ? null : prov.id)
                  }
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-background px-3 text-xs font-medium text-foreground hover:border-foreground cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Thêm Model
                </button>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() =>
                    startTransition(async () => {
                      const res = await toggleProviderAction(
                        prov.id,
                        !prov.isActive
                      );
                      onFeedback(res);
                    })
                  }
                  className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-medium cursor-pointer disabled:opacity-50 ${
                    prov.isActive
                      ? "border-foreground bg-foreground text-background"
                      : "border-border bg-background text-muted hover:text-foreground"
                  }`}
                >
                  <Power className="h-3.5 w-3.5" />
                  {prov.isActive ? "Bật" : "Tắt"}
                </button>

                <button
                  type="button"
                  onClick={() => setEditingProvider(prov)}
                  aria-label={`Sửa ${prov.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted hover:border-foreground hover:text-foreground cursor-pointer"
                >
                  <Pencil className="h-3.5 w-3.5" />
                </button>

                <button
                  type="button"
                  disabled={isMutating}
                  onClick={() => {
                    if (
                      !window.confirm(
                        `Xóa nhà cung cấp "${prov.name}" cùng toàn bộ model và key thuộc nhà cung cấp này?`
                      )
                    )
                      return;
                    startTransition(async () => {
                      const res = await deleteProviderAction(prov.id);
                      onFeedback(res);
                    });
                  }}
                  aria-label={`Xóa ${prov.name}`}
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-background text-muted hover:border-foreground hover:text-foreground cursor-pointer disabled:opacity-50"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Inline Add Model Form */}
            {isAddingHere && (
              <form
                action={createModelAct}
                className="border-b border-border bg-background/60 p-5"
              >
                <input type="hidden" name="providerId" value={prov.id} />
                <div className="mb-3 flex items-center justify-between">
                  <span className="text-xs font-semibold text-foreground">
                    Thêm Model mới cho {prov.name}
                  </span>
                  <button
                    type="button"
                    onClick={() => setAddingModelForProvider(null)}
                    className="text-muted hover:text-foreground cursor-pointer"
                  >
                    <X className="h-4 w-4" />
                  </button>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-5">
                  <input
                    name="name"
                    required
                    placeholder="Tên hiển thị (VD: GPT Image 2)"
                    className="h-9 rounded-lg border border-border bg-background px-3 text-xs text-foreground focus:border-foreground focus:outline-none"
                  />
                  <input
                    name="modelId"
                    required
                    placeholder="Mã model (vd: gpt-image-2)"
                    className="h-9 rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
                  />
                  <select
                    name="capability"
                    defaultValue="image"
                    className="h-9 rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus:border-foreground focus:outline-none"
                  >
                    <option value="image">Tạo ảnh (Image)</option>
                    <option value="chat">Chat / LLM</option>
                  </select>
                  <select
                    name="protocol"
                    defaultValue="openai-images-gen"
                    className="h-9 rounded-lg border border-border bg-background px-2.5 font-mono text-[11px] text-foreground focus:border-foreground focus:outline-none"
                  >
                    <option value="openai-images-gen">openai-images-gen</option>
                    <option value="openai-images-edit">openai-images-edit</option>
                    <option value="openai-chat">openai-chat</option>
                    <option value="gemini-native">gemini-native</option>
                  </select>
                  <input
                    name="endpointPath"
                    defaultValue="/images/generations"
                    placeholder="/images/generations"
                    className="h-9 rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
                  />
                </div>

                <div className="mt-3 flex justify-end gap-2">
                  <button
                    type="submit"
                    disabled={createModelPending}
                    className="inline-flex h-8 items-center rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
                  >
                    {createModelPending ? "Đang thêm..." : "Lưu Model"}
                  </button>
                </div>
              </form>
            )}

            {/* Models Table inside Provider */}
            <div className="divide-y divide-border">
              {provModels.length === 0 ? (
                <div className="px-5 py-6 text-center text-xs text-muted">
                  Chưa có model nào. Bấm &quot;+ Thêm Model&quot; để khai báo model cho {prov.name}.
                </div>
              ) : (
                provModels.map((m) => (
                  <div
                    key={m.id}
                    className="flex flex-col justify-between gap-3 px-5 py-3.5 sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 items-start gap-3">
                      <div className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border border-border bg-surface text-foreground">
                        {m.capability === "chat" ? (
                          <MessageSquare className="h-3.5 w-3.5" />
                        ) : (
                          <ImageIcon className="h-3.5 w-3.5" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="text-xs font-semibold text-foreground">
                            {m.name}
                          </span>
                          <code className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                            {m.modelId}
                          </code>
                          <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
                            {m.protocol}
                          </span>
                        </div>
                        <p className="truncate font-mono text-[11px] text-muted">
                          {formatEndpointDisplayUrl({
                            baseUrl: prov.baseUrl,
                            endpointPath: m.endpointPath,
                          })}
                        </p>
                      </div>
                    </div>

                    <div className="flex shrink-0 items-center gap-1.5">
                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() =>
                          startTransition(async () => {
                            const res = await toggleAiModelAction(
                              m.id,
                              !m.isActive
                            );
                            onFeedback(res);
                          })
                        }
                        className={`inline-flex h-7 items-center rounded-md border px-2.5 text-[11px] font-medium cursor-pointer ${
                          m.isActive
                            ? "border-border bg-surface text-foreground hover:border-foreground"
                            : "border-border bg-background text-muted"
                        }`}
                      >
                        {m.isActive ? "Đang bật" : "Đã tắt"}
                      </button>

                      <button
                        type="button"
                        onClick={() => setEditingModel(m)}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted hover:border-foreground hover:text-foreground cursor-pointer"
                      >
                        <Pencil className="h-3 w-3" />
                      </button>

                      <button
                        type="button"
                        disabled={isMutating}
                        onClick={() => {
                          if (!window.confirm(`Xóa model "${m.name}"?`)) return;
                          startTransition(async () => {
                            const res = await deleteAiModelAction(m.id);
                            onFeedback(res);
                          });
                        }}
                        className="inline-flex h-7 w-7 items-center justify-center rounded-md border border-border text-muted hover:border-foreground hover:text-foreground cursor-pointer"
                      >
                        <Trash2 className="h-3 w-3" />
                      </button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        );
      })}
    </div>
  );
}
