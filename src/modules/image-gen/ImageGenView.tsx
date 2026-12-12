"use client";

import { useEffect, useRef, useState } from "react";
import {
  AlertCircle,
  Check,
  Copy,
  Download,
  Image as ImageIcon,
  Loader2,
  Sparkles,
} from "lucide-react";
import {
  buildImageGenXmlPrompt,
  IMAGE_SIZE_PRESETS,
  IMAGE_STYLE_PRESETS,
  SAMPLE_PROMPTS,
  type ImageGenRatio,
  type ImageGenSize,
  type ImageGenStyleId,
} from "./presets";

const TIMEOUT_MS = 300_000;

interface GeneratedHistoryItem {
  id: string;
  image: string;
  prompt: string;
  ratio: ImageGenRatio;
  createdAt: number;
}

interface ImageGenViewProps {
  isReady: boolean;
  setupError: string | null;
  isAdmin: boolean;
  adminUsersUrl: string;
}

export function ImageGenView({
  isReady,
  setupError,
  isAdmin,
  adminUsersUrl,
}: ImageGenViewProps) {
  const controllerRef = useRef<AbortController | null>(null);

  const [prompt, setPrompt] = useState("");
  const [negativePrompt, setNegativePrompt] = useState("");
  const [selectedRatio, setSelectedRatio] = useState<ImageGenRatio>("1:1");
  const [selectedSize, setSelectedSize] = useState<ImageGenSize>("1024x1024");
  const [selectedStyle, setSelectedStyle] = useState<ImageGenStyleId>("none");

  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [history, setHistory] = useState<GeneratedHistoryItem[]>([]);
  const [activeId, setActiveId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  useEffect(() => {
    if (!isGenerating) return;
    const start = Date.now();
    const timer = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - start) / 1000));
    }, 1000);
    return () => clearInterval(timer);
  }, [isGenerating]);

  const activeItem =
    history.find((item) => item.id === activeId) ?? history[0] ?? null;

  const handleCancel = () => {
    controllerRef.current?.abort();
  };

  const handleGenerate = async () => {
    const cleanPrompt = prompt.trim();
    if (!cleanPrompt) {
      setStatus({
        type: "error",
        text: "Hãy nhập mô tả hình ảnh bạn muốn tạo trước nhé.",
      });
      return;
    }

    const xmlPrompt = buildImageGenXmlPrompt({
      prompt: cleanPrompt,
      styleId: selectedStyle,
      ratio: selectedRatio,
      size: selectedSize,
      negativePrompt,
    });

    const controller = new AbortController();
    controllerRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const startTime = Date.now();

    setIsGenerating(true);
    setElapsedSec(0);
    setStatus(null);

    try {
      const res = await fetch("/api/apps/image-gen/generate", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          prompt: xmlPrompt,
          size: selectedSize,
        }),
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        throw new Error(
          data?.error || `Không thể tạo hình ảnh lúc này (HTTP ${res.status}).`
        );
      }

      if (!data?.image) {
        throw new Error("Không nhận được dữ liệu hình ảnh từ máy chủ.");
      }

      const secs = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      const newItem: GeneratedHistoryItem = {
        id: `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        image: data.image,
        prompt: cleanPrompt,
        ratio: selectedRatio,
        createdAt: Date.now(),
      };

      setHistory((prev) => [newItem, ...prev].slice(0, 12));
      setActiveId(newItem.id);
      setStatus({
        type: "success",
        text: `Đã tạo xong hình ảnh trong ${secs} giây.`,
      });
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      setStatus({
        type: "error",
        text: isAbort
          ? "Quá trình tạo hình ảnh đã bị hủy hoặc vượt quá thời gian chờ."
          : err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tạo hình ảnh.",
      });
    } finally {
      clearTimeout(timeoutId);
      controllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!activeItem) return;
    try {
      let href = activeItem.image;
      if (!activeItem.image.startsWith("data:")) {
        const resp = await fetch(activeItem.image);
        const blob = await resp.blob();
        href = URL.createObjectURL(blob);
      }
      const a = document.createElement("a");
      a.href = href;
      a.download = `modernone-image-${activeItem.ratio.replace(":", "x")}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (!activeItem.image.startsWith("data:")) {
        setTimeout(() => URL.revokeObjectURL(href), 5000);
      }
    } catch {
      window.open(activeItem.image, "_blank");
    }
  };

  const handleCopy = async () => {
    if (!activeItem) return;
    try {
      const resp = await fetch(activeItem.image);
      const blob = await resp.blob();
      await navigator.clipboard.write([
        new ClipboardItem({ [blob.type || "image/png"]: blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus({
        type: "error",
        text: "Trình duyệt không hỗ trợ sao chép ảnh trực tiếp. Hãy dùng nút Tải về.",
      });
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Clean Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Tạo hình ảnh bằng AI
          </h1>
          <p className="mt-1 text-sm text-muted">
            Mô tả ý tưởng bằng tiếng Việt hoặc tiếng Anh, chọn tỷ lệ khung hình và phong cách mong muốn.
          </p>
        </div>

        {!isReady && (
          <div className="inline-flex w-fit items-center gap-2 rounded-xl border border-foreground/40 bg-surface px-3.5 py-2 text-xs text-foreground">
            <AlertCircle className="h-4 w-4 shrink-0" />
            <span>Chưa cấu hình API Key</span>
          </div>
        )}
      </div>

      {/* Setup Warning */}
      {!isReady && setupError && (
        <div className="flex flex-col justify-between gap-3 rounded-2xl border border-foreground/30 bg-surface-elevated p-4 sm:flex-row sm:items-center">
          <p className="text-xs leading-relaxed text-foreground">
            <strong>Chưa thể tạo ảnh:</strong> {setupError}
          </p>
          {isAdmin && (
            <a
              href={adminUsersUrl}
              className="inline-flex h-8 shrink-0 items-center rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90"
            >
              Mở Admin → Cấp API Key
            </a>
          )}
        </div>
      )}

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Prompt & Options */}
        <div className="flex flex-col gap-5 lg:col-span-6">
          {/* Prompt Input */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-2.5 flex items-center justify-between">
              <label
                htmlFor="image-gen-prompt"
                className="text-sm font-semibold text-foreground"
              >
                Mô tả hình ảnh
              </label>
              <span className="font-mono text-[10px] text-muted">
                Ctrl + Enter để tạo
              </span>
            </div>

            <textarea
              id="image-gen-prompt"
              rows={5}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              onKeyDown={(e) => {
                if ((e.ctrlKey || e.metaKey) && e.key === "Enter") {
                  e.preventDefault();
                  if (!isGenerating && isReady) {
                    void handleGenerate();
                  }
                }
              }}
              placeholder="Mô tả chi tiết chủ thể, bối cảnh, ánh sáng, góc máy..."
              className="w-full resize-none rounded-xl border border-border bg-background p-3.5 text-sm leading-relaxed text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
            />

            {/* Quick Sample Prompts */}
            <div className="mt-3 flex flex-wrap gap-1.5">
              {SAMPLE_PROMPTS.map((sample, idx) => (
                <button
                  key={idx}
                  type="button"
                  onClick={() => setPrompt(sample)}
                  className="max-w-full truncate rounded-full border border-border bg-surface px-3 py-1 text-[11px] text-muted transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
                >
                  Gợi ý {idx + 1}
                </button>
              ))}
            </div>
          </section>

          {/* Aspect Ratio & Style */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <h2 className="text-sm font-semibold text-foreground">
              Khung hình &amp; Phong cách
            </h2>

            {/* Aspect Ratio */}
            <div className="mt-3.5 grid grid-cols-3 gap-2.5">
              {IMAGE_SIZE_PRESETS.map((item) => {
                const active = selectedRatio === item.ratio;
                return (
                  <button
                    key={item.ratio}
                    type="button"
                    onClick={() => {
                      setSelectedRatio(item.ratio);
                      setSelectedSize(item.size);
                    }}
                    className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3 text-center transition-colors cursor-pointer ${
                      active
                        ? "border-foreground bg-surface"
                        : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <span
                      className={`rounded border-2 ${
                        item.ratio === "2:3"
                          ? "h-6 w-4"
                          : item.ratio === "3:2"
                            ? "h-4 w-6"
                            : "h-5 w-5"
                      } ${
                        active
                          ? "border-foreground bg-foreground/10"
                          : "border-muted"
                      }`}
                    />
                    <div>
                      <span className="block text-xs font-semibold text-foreground">
                        {item.label}
                      </span>
                      <span className="block text-[10px] text-muted">
                        {item.hint}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>

            {/* Style Pills */}
            <div className="mt-5">
              <span className="mb-2 block text-xs font-medium text-foreground">
                Phong cách
              </span>
              <div className="grid grid-cols-3 gap-2">
                {IMAGE_STYLE_PRESETS.map((style) => {
                  const active = selectedStyle === style.id;
                  return (
                    <button
                      key={style.id}
                      type="button"
                      onClick={() => setSelectedStyle(style.id)}
                      className={`h-9 rounded-xl border text-xs font-medium transition-colors cursor-pointer ${
                        active
                          ? "border-foreground bg-accent text-accent-foreground"
                          : "border-border bg-surface text-foreground hover:border-border-strong"
                      }`}
                    >
                      {style.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Negative Prompt */}
            <div className="mt-4 space-y-1.5">
              <label
                htmlFor="image-gen-negative"
                className="block text-xs font-medium text-foreground"
              >
                Chi tiết muốn tránh (không bắt buộc)
              </label>
              <input
                id="image-gen-negative"
                type="text"
                value={negativePrompt}
                onChange={(e) => setNegativePrompt(e.target.value)}
                placeholder="VD: mờ nhòe, chữ thừa, bố cục rối..."
                className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
              />
            </div>

            {/* Generate Button */}
            <div className="mt-5 flex gap-2.5">
              <button
                type="button"
                disabled={isGenerating || !isReady}
                onClick={handleGenerate}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang tạo ảnh… ({elapsedSec}s)</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Tạo hình ảnh</span>
                  </>
                )}
              </button>

              {isGenerating && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex h-11 items-center rounded-xl border border-border bg-surface px-4 text-xs font-medium text-foreground hover:border-foreground cursor-pointer"
                >
                  Hủy
                </button>
              )}
            </div>

            {status && (
              <div className="mt-3 rounded-xl border border-border bg-surface px-3.5 py-2.5 text-xs text-foreground">
                {status.type === "error" ? "Lỗi: " : "✓ "}
                {status.text}
              </div>
            )}
          </section>
        </div>

        {/* Right: Sticky Output Preview & Session History */}
        <div className="lg:sticky lg:top-20 lg:col-span-6">
          <section className="flex flex-col rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Hình ảnh kết quả
              </h2>
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
                {activeItem ? activeItem.ratio : selectedRatio}
              </span>
            </div>

            <div className="relative flex min-h-[400px] flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-surface p-4 text-center">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-foreground" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      AI đang vẽ hình ảnh… ({elapsedSec}s)
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-muted">
                      Thường mất khoảng 15–45 giây tùy độ chi tiết của mô tả.
                    </p>
                  </div>
                </div>
              ) : activeItem ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={activeItem.image}
                  alt={activeItem.prompt}
                  className="max-h-[480px] w-auto max-w-full rounded-lg object-contain shadow-xs"
                />
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div className="flex h-16 w-16 items-center justify-center rounded-2xl border border-dashed border-border-strong bg-background text-muted">
                    <ImageIcon className="h-7 w-7 opacity-45" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Hình ảnh sẽ hiển thị ở đây
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-muted">
                      Nhập mô tả bên trái và bấm <strong>Tạo hình ảnh</strong> để bắt đầu.
                    </p>
                  </div>
                </div>
              )}
            </div>

            {/* Actions */}
            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                disabled={!activeItem}
                onClick={handleDownload}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Tải ảnh về máy
              </button>
              <button
                type="button"
                disabled={!activeItem}
                onClick={handleCopy}
                className="inline-flex h-10 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-medium text-foreground transition-colors hover:border-foreground disabled:opacity-40 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="h-3.5 w-3.5" />
                    Đã chép
                  </>
                ) : (
                  <>
                    <Copy className="h-3.5 w-3.5" />
                    Copy
                  </>
                )}
              </button>
            </div>

            {/* Session History Thumbnails */}
            {history.length > 1 && (
              <div className="mt-4 border-t border-border pt-4">
                <p className="mb-2 font-mono text-[10px] uppercase tracking-wider text-muted">
                  Ảnh vừa tạo trong phiên ({history.length})
                </p>
                <div className="flex gap-2 overflow-x-auto pb-1">
                  {history.map((item) => {
                    const isSelected = activeItem?.id === item.id;
                    return (
                      <button
                        key={item.id}
                        type="button"
                        onClick={() => setActiveId(item.id)}
                        className={`relative h-14 w-14 shrink-0 overflow-hidden rounded-lg border transition-all cursor-pointer ${
                          isSelected
                            ? "border-foreground ring-1 ring-foreground"
                            : "border-border opacity-70 hover:opacity-100"
                        }`}
                      >
                        {/* eslint-disable-next-line @next/next/no-img-element */}
                        <img
                          src={item.image}
                          alt={item.prompt}
                          className="h-full w-full object-cover"
                        />
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </section>
        </div>
      </div>
    </div>
  );
}
