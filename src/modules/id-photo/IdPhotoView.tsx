"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import {
  ArrowLeftRight,
  Check,
  Download,
  KeyRound,
  Loader2,
  Lock,
  Shirt,
  Sparkles,
  Trash2,
  Unlock,
  Upload,
  UserRound,
  X,
} from "lucide-react";
import {
  buildIdPhotoXmlPrompt,
  ID_BACKGROUNDS,
  ID_OUTFITS,
  ID_RATIOS,
  ID_TOGGLES,
} from "./presets";

const API_KEY_STORAGE = "modern_one_id_photo_api_key";
const API_KEY_EVENT = "modern_one_id_photo_api_key_change";
const TIMEOUT_MS = 300_000;

function subscribeApiKey(callback: () => void) {
  window.addEventListener("storage", callback);
  window.addEventListener(API_KEY_EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(API_KEY_EVENT, callback);
  };
}

function getApiKeySnapshot(): string {
  try {
    return (localStorage.getItem(API_KEY_STORAGE) || "").trim();
  } catch {
    return "";
  }
}

function getServerApiKeySnapshot(): string {
  return "";
}

async function optimizeImage(file: File): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 1536;
      let { width, height } = img;
      if (
        width <= maxDim &&
        height <= maxDim &&
        file.size <= 3 * 1024 * 1024
      ) {
        resolve(file);
        return;
      }
      const scale = Math.min(maxDim / width, maxDim / height, 1);
      width = Math.round(width * scale);
      height = Math.round(height * scale);
      const canvas = document.createElement("canvas");
      canvas.width = width;
      canvas.height = height;
      const ctx = canvas.getContext("2d");
      if (!ctx) {
        resolve(file);
        return;
      }
      ctx.drawImage(img, 0, 0, width, height);
      canvas.toBlob(
        (blob) => {
          if (blob) {
            resolve(new File([blob], "portrait.jpg", { type: "image/jpeg" }));
          } else {
            resolve(file);
          }
        },
        "image/jpeg",
        0.92
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export function IdPhotoView() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const controllerRef = useRef<AbortController | null>(null);

  const apiKey = useSyncExternalStore(
    subscribeApiKey,
    getApiKeySnapshot,
    getServerApiKeySnapshot
  );
  const [keyModalOpen, setKeyModalOpen] = useState(false);
  const [keyDraft, setKeyDraft] = useState("");
  const [keyModalError, setKeyModalError] = useState("");

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  const [selectedBgId, setSelectedBgId] = useState("sky-blue");
  const [selectedRatio, setSelectedRatio] = useState<"2:3" | "1:1">("2:3");
  const [selectedSize, setSelectedSize] = useState<"1024x1536" | "1024x1024">(
    "1024x1536"
  );
  const [selectedOutfitId, setSelectedOutfitId] = useState("keep");
  const [toggles, setToggles] = useState<Record<string, boolean>>(() =>
    Object.fromEntries(ID_TOGGLES.map((t) => [t.id, t.defaultOn]))
  );
  const [extra, setExtra] = useState("");

  const [isGenerating, setIsGenerating] = useState(false);
  const [elapsedSec, setElapsedSec] = useState(0);
  const [resultImage, setResultImage] = useState<string | null>(null);
  const [showingOriginal, setShowingOriginal] = useState(false);
  const [status, setStatus] = useState<{
    type: "info" | "success" | "error";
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

  const activeBg =
    ID_BACKGROUNDS.find((b) => b.id === selectedBgId) ?? ID_BACKGROUNDS[2];

  const openKeyModal = (errorHint = "") => {
    setKeyDraft(apiKey);
    setKeyModalError(errorHint);
    setKeyModalOpen(true);
  };

  const saveApiKey = () => {
    const trimmed = keyDraft.trim();
    try {
      if (trimmed) localStorage.setItem(API_KEY_STORAGE, trimmed);
      else localStorage.removeItem(API_KEY_STORAGE);
      window.dispatchEvent(new Event(API_KEY_EVENT));
    } catch {
      // ignore
    }
    setKeyModalOpen(false);
    setKeyModalError("");
  };

  const handleFile = async (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus({
        type: "error",
        text: "Tệp vừa chọn không phải hình ảnh hợp lệ. Vui lòng chọn JPG, PNG hoặc WEBP.",
      });
      return;
    }
    const optimized = await optimizeImage(file);
    setSourceFile(optimized);
    const reader = new FileReader();
    reader.onload = () => {
      setSourcePreview(typeof reader.result === "string" ? reader.result : null);
      setStatus(null);
    };
    reader.readAsDataURL(optimized);
  };

  const handleClearImage = () => {
    setSourceFile(null);
    setSourcePreview(null);
    setShowingOriginal(false);
    if (fileInputRef.current) fileInputRef.current.value = "";
    setStatus(null);
  };

  const handleCancel = () => {
    controllerRef.current?.abort();
  };

  const handleGenerate = async () => {
    if (!sourceFile || !sourcePreview) {
      setStatus({
        type: "error",
        text: "Bạn hãy tải ảnh chân dung lên ở Bước 1 trước nhé.",
      });
      return;
    }

    if (!apiKey) {
      openKeyModal("Vui lòng nhập API Key được cấp để tạo ảnh thẻ.");
      return;
    }

    const prompt = buildIdPhotoXmlPrompt({
      bgId: selectedBgId,
      outfitId: selectedOutfitId,
      ratio: selectedRatio,
      size: selectedSize,
      toggles,
      extra,
    });

    const form = new FormData();
    form.append("prompt", prompt);
    form.append("image", sourceFile, sourceFile.name || "portrait.jpg");
    form.append("size", selectedSize);

    const controller = new AbortController();
    controllerRef.current = controller;
    const timeoutId = setTimeout(() => controller.abort(), TIMEOUT_MS);
    const startTime = Date.now();

    setIsGenerating(true);
    setElapsedSec(0);
    setStatus(null);

    try {
      const res = await fetch("/api/apps/id-photo/generate", {
        method: "POST",
        headers: {
          "X-Modern-Api-Key": apiKey,
        },
        body: form,
        signal: controller.signal,
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        const msg =
          data?.error || `Không thể tạo ảnh lúc này (HTTP ${res.status}).`;
        if (res.status === 401) {
          openKeyModal(msg);
        }
        throw new Error(msg);
      }

      if (!data?.image) {
        throw new Error("Không nhận được dữ liệu ảnh từ máy chủ.");
      }

      const secs = Math.max(1, Math.round((Date.now() - startTime) / 1000));
      setResultImage(data.image);
      setShowingOriginal(false);
      setStatus({
        type: "success",
        text: `Đã tạo xong ảnh thẻ trong ${secs} giây${
          data?.model ? ` · Model: ${data.model}` : ""
        }.`,
      });
    } catch (err) {
      const isAbort = err instanceof Error && err.name === "AbortError";
      setStatus({
        type: "error",
        text: isAbort
          ? "Quá trình tạo ảnh đã được hủy hoặc vượt quá thời gian chờ."
          : err instanceof Error
            ? err.message
            : "Đã xảy ra lỗi khi tạo ảnh thẻ.",
      });
    } finally {
      clearTimeout(timeoutId);
      controllerRef.current = null;
      setIsGenerating(false);
    }
  };

  const handleDownload = async () => {
    if (!resultImage) return;
    try {
      let href = resultImage;
      if (!resultImage.startsWith("data:")) {
        const resp = await fetch(resultImage);
        const blob = await resp.blob();
        href = URL.createObjectURL(blob);
      }
      const a = document.createElement("a");
      a.href = href;
      a.download = `anh-the-${selectedBgId}-${selectedRatio.replace(":", "x")}.png`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      if (!resultImage.startsWith("data:")) {
        setTimeout(() => URL.revokeObjectURL(href), 5000);
      }
    } catch {
      window.open(resultImage, "_blank");
    }
  };

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Studio Header */}
      <div className="flex flex-col justify-between gap-4 border-b border-border pb-6 sm:flex-row sm:items-end">
        <div>
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            <Sparkles className="h-3 w-3 text-foreground" />
            Portrait Studio · AI ID Photo
          </div>
          <h1 className="mt-2 text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
            Tạo ảnh thẻ đẹp tự nhiên chuẩn studio
          </h1>
          <p className="mt-1 text-sm text-muted">
            Tự cân bằng ánh sáng, giữ nguyên đường nét khuôn mặt và căn chuẩn tỷ lệ ảnh thẻ.
          </p>
        </div>

        <button
          type="button"
          onClick={() => openKeyModal()}
          className={`inline-flex h-10 w-fit items-center gap-2 rounded-xl border px-4 text-xs font-medium transition-colors cursor-pointer ${
            apiKey
              ? "border-foreground bg-foreground text-background hover:opacity-90"
              : "border-border bg-surface-elevated text-foreground hover:border-foreground"
          }`}
        >
          {apiKey ? (
            <>
              <Unlock className="h-3.5 w-3.5" />
              <span>Đã nhập API Key</span>
            </>
          ) : (
            <>
              <Lock className="h-3.5 w-3.5" />
              <span>Nhập API Key</span>
            </>
          )}
        </button>
      </div>

      {/* Main 2-Column Studio Grid */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left Column: 4 Steps */}
        <div className="flex flex-col gap-5 lg:col-span-7">
          {/* Step 1: Upload */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-foreground">
                1
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                Tải ảnh chân dung
              </h2>
            </div>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/*"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0])}
            />

            <div
              role="button"
              tabIndex={0}
              onClick={() => fileInputRef.current?.click()}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  fileInputRef.current?.click();
                }
              }}
              onDragEnter={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleFile(e.dataTransfer.files?.[0]);
              }}
              className={`flex min-h-44 cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-5 text-center transition-colors ${
                isDragging
                  ? "border-foreground bg-surface-hover"
                  : "border-border bg-surface hover:border-border-strong"
              }`}
            >
              {sourcePreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={sourcePreview}
                  alt="Ảnh chân dung gốc"
                  className="max-h-60 rounded-lg object-contain"
                />
              ) : (
                <div className="flex flex-col items-center gap-2">
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface-elevated text-foreground">
                    <Upload className="h-5 w-5" />
                  </div>
                  <p className="text-sm font-medium text-foreground">
                    Chọn ảnh từ máy hoặc kéo thả vào đây
                  </p>
                  <p className="text-xs text-muted">
                    JPG, PNG, WEBP · Nên chụp chính diện, rõ khuôn mặt
                  </p>
                </div>
              )}
            </div>

            <div className="mt-3 flex gap-2.5">
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-foreground transition-colors hover:border-foreground cursor-pointer"
              >
                <Upload className="h-3.5 w-3.5" />
                Chọn ảnh khác
              </button>
              <button
                type="button"
                disabled={!sourcePreview}
                onClick={handleClearImage}
                className="inline-flex h-9 flex-1 items-center justify-center gap-1.5 rounded-lg border border-border bg-surface text-xs font-medium text-muted transition-colors hover:border-foreground hover:text-foreground disabled:opacity-40 cursor-pointer"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Xóa ảnh
              </button>
            </div>
          </section>

          {/* Step 2: Background & Ratio */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-foreground">
                2
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                Màu nền &amp; khung hình
              </h2>
            </div>

            <div className="mb-2.5 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-foreground">Màu nền ảnh thẻ</span>
              <span className="truncate text-muted">{activeBg.full}</span>
            </div>

            <div className="grid grid-cols-4 gap-2 sm:grid-cols-8">
              {ID_BACKGROUNDS.map((bg) => {
                const active = bg.id === selectedBgId;
                return (
                  <button
                    key={bg.id}
                    type="button"
                    title={bg.full}
                    onClick={() => setSelectedBgId(bg.id)}
                    className={`flex flex-col items-center rounded-xl border p-1.5 text-center transition-all cursor-pointer ${
                      active
                        ? "border-foreground bg-surface ring-1 ring-foreground"
                        : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <div
                      className="mb-1.5 flex h-8 w-full items-center justify-center rounded-lg border border-black/10"
                      style={{ background: bg.css }}
                    >
                      {active && (
                        <span className="flex h-4 w-4 items-center justify-center rounded-full bg-black/80 text-white">
                          <Check className="h-2.5 w-2.5" />
                        </span>
                      )}
                    </div>
                    <span className="w-full truncate text-[10px] font-medium text-foreground">
                      {bg.name}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="mt-5 mb-2.5 text-xs font-medium text-foreground">
              Khung hình
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              {ID_RATIOS.map((item) => {
                const active = selectedRatio === item.ratio;
                return (
                  <button
                    key={item.ratio}
                    type="button"
                    onClick={() => {
                      setSelectedRatio(item.ratio);
                      setSelectedSize(item.size);
                    }}
                    className={`flex items-center gap-3 rounded-xl border px-3.5 py-3 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-foreground bg-surface"
                        : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <span
                      className={`shrink-0 rounded border-2 ${
                        item.ratio === "2:3" ? "h-7 w-5" : "h-6 w-6"
                      } ${
                        active
                          ? "border-foreground bg-foreground/10"
                          : "border-muted"
                      }`}
                    />
                    <span className="min-w-0">
                      <span className="block text-xs font-semibold text-foreground">
                        {item.title}
                      </span>
                      <span className="block truncate text-[11px] text-muted">
                        {item.subtitle}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 3: Outfits */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-foreground">
                3
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                Trang phục
              </h2>
            </div>

            <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-4">
              {ID_OUTFITS.map((outfit) => {
                const active = outfit.id === selectedOutfitId;
                return (
                  <button
                    key={outfit.id}
                    type="button"
                    onClick={() => setSelectedOutfitId(outfit.id)}
                    className={`flex flex-col items-center gap-2 rounded-xl border px-3 py-3.5 text-center transition-all cursor-pointer ${
                      active
                        ? "border-foreground bg-surface"
                        : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <span
                      className={`flex h-10 w-10 items-center justify-center rounded-lg border transition-colors ${
                        active
                          ? "border-foreground bg-foreground text-background"
                          : "border-border bg-surface text-foreground"
                      }`}
                    >
                      {outfit.id === "keep" ? (
                        <UserRound className="h-4 w-4" />
                      ) : (
                        <Shirt className="h-4 w-4" />
                      )}
                    </span>
                    <div>
                      <span className="block text-xs font-semibold text-foreground">
                        {outfit.name}
                      </span>
                      <span className="block text-[10px] text-muted">
                        {outfit.description}
                      </span>
                    </div>
                  </button>
                );
              })}
            </div>
          </section>

          {/* Step 4: Retouching & Generate */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-4 flex items-center gap-2.5">
              <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-accent font-mono text-xs font-semibold text-accent-foreground">
                4
              </span>
              <h2 className="text-sm font-semibold text-foreground">
                Chỉnh sửa &amp; làm đẹp
              </h2>
            </div>

            <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
              {ID_TOGGLES.map((t) => {
                const checked = Boolean(toggles[t.id]);
                return (
                  <label
                    key={t.id}
                    className={`flex cursor-pointer items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 transition-colors ${
                      checked
                        ? "border-foreground bg-surface"
                        : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <span className="truncate text-xs font-medium text-foreground">
                      {t.title}
                    </span>
                    <input
                      type="checkbox"
                      checked={checked}
                      onChange={(e) =>
                        setToggles((prev) => ({
                          ...prev,
                          [t.id]: e.target.checked,
                        }))
                      }
                      className="sr-only"
                    />
                    <span
                      className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                        checked ? "bg-foreground" : "bg-border-strong"
                      }`}
                    >
                      <span
                        className={`inline-block h-3.5 w-3.5 rounded-full bg-background transition-transform ${
                          checked ? "translate-x-4.5" : "translate-x-1"
                        }`}
                      />
                    </span>
                  </label>
                );
              })}
            </div>

            <div className="mt-4 space-y-1.5">
              <label
                htmlFor="id-photo-extra"
                className="block text-xs font-medium text-foreground"
              >
                Yêu cầu thêm (không bắt buộc)
              </label>
              <input
                id="id-photo-extra"
                type="text"
                value={extra}
                onChange={(e) => setExtra(e.target.value)}
                placeholder="VD: cười mỉm nhẹ, đeo cà vạt đen, giữ nguyên kính cận..."
                className="h-10 w-full rounded-xl border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
              />
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                disabled={isGenerating}
                onClick={handleGenerate}
                className="inline-flex h-11 flex-1 items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                {isGenerating ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    <span>Đang tạo ảnh… ({elapsedSec}s)</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="h-4 w-4" />
                    <span>Tạo ảnh thẻ ngay</span>
                  </>
                )}
              </button>

              {isGenerating && (
                <button
                  type="button"
                  onClick={handleCancel}
                  className="inline-flex h-11 items-center justify-center rounded-xl border border-border bg-surface px-4 text-xs font-medium text-foreground hover:border-foreground cursor-pointer"
                >
                  Hủy
                </button>
              )}
            </div>

            {status && (
              <div
                className={`mt-3 rounded-xl border px-3.5 py-2.5 text-xs ${
                  status.type === "error"
                    ? "border-foreground/40 bg-surface text-foreground"
                    : "border-border bg-surface text-foreground"
                }`}
              >
                {status.type === "error" ? "Lỗi: " : "✓ "}
                {status.text}
              </div>
            )}
          </section>
        </div>

        {/* Right Column: Sticky Result Preview */}
        <div className="lg:sticky lg:top-20 lg:col-span-5">
          <section className="flex flex-col rounded-2xl border border-border bg-surface-elevated p-5">
            <div className="mb-4 flex items-center justify-between gap-2">
              <h2 className="text-sm font-semibold text-foreground">
                Ảnh kết quả
              </h2>
              <span className="rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[11px] text-muted">
                Khung {selectedRatio} · {activeBg.name}
              </span>
            </div>

            <div className="relative flex min-h-96 flex-1 flex-col items-center justify-center overflow-hidden rounded-xl border border-border bg-surface p-5 text-center">
              {isGenerating ? (
                <div className="flex flex-col items-center gap-3">
                  <Loader2 className="h-8 w-8 animate-spin text-foreground" />
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      AI đang tạo ảnh thẻ… ({elapsedSec}s)
                    </p>
                    <p className="mt-1 max-w-xs text-xs text-muted">
                      Thường mất khoảng 25–60 giây. Vui lòng giữ nguyên trang này nhé.
                    </p>
                  </div>
                </div>
              ) : resultImage ? (
                <>
                  <span className="absolute left-3 top-3 rounded-full bg-foreground/85 px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-wider text-background">
                    {showingOriginal ? "Ảnh gốc" : "Ảnh kết quả"}
                  </span>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={
                      showingOriginal && sourcePreview
                        ? sourcePreview
                        : resultImage
                    }
                    alt={showingOriginal ? "Ảnh gốc" : "Ảnh thẻ AI"}
                    className="max-h-[440px] w-auto rounded-lg object-contain shadow-sm"
                  />
                </>
              ) : (
                <div className="flex flex-col items-center gap-3">
                  <div
                    className={`flex items-center justify-center rounded-xl border-2 border-dashed border-border-strong bg-background text-muted ${
                      selectedRatio === "1:1"
                        ? "h-40 w-40"
                        : "h-48 w-32"
                    }`}
                  >
                    <UserRound className="h-10 w-10 opacity-40" />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-foreground">
                      Ảnh thẻ sẽ hiển thị ở đây
                    </p>
                    <p className="mt-1 text-xs text-muted">
                      Tải ảnh chân dung lên và bấm <strong>Tạo ảnh thẻ ngay</strong>.
                    </p>
                  </div>
                </div>
              )}
            </div>

            <div className="mt-4 flex gap-2.5">
              <button
                type="button"
                disabled={!resultImage}
                onClick={handleDownload}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
              >
                <Download className="h-3.5 w-3.5" />
                Tải ảnh về máy
              </button>
              <button
                type="button"
                disabled={!resultImage || !sourcePreview}
                onClick={() => setShowingOriginal((v) => !v)}
                className="inline-flex h-10 flex-1 items-center justify-center gap-1.5 rounded-xl border border-border bg-surface px-4 text-xs font-medium text-foreground transition-colors hover:border-foreground disabled:opacity-40 cursor-pointer"
              >
                <ArrowLeftRight className="h-3.5 w-3.5" />
                {showingOriginal ? "Xem ảnh kết quả" : "So sánh ảnh gốc"}
              </button>
            </div>
          </section>
        </div>
      </div>

      {/* API Key Modal */}
      {keyModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-xs"
          onClick={() => setKeyModalOpen(false)}
        >
          <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="id-photo-key-title"
            className="w-full max-w-md rounded-2xl border border-border bg-surface-elevated p-6 shadow-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <KeyRound className="h-4 w-4 text-foreground" />
                <h3
                  id="id-photo-key-title"
                  className="text-base font-semibold text-foreground"
                >
                  API Key sử dụng ứng dụng
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border text-muted hover:text-foreground cursor-pointer"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <p className="mt-2 text-xs leading-relaxed text-muted">
              Nhập API Key riêng được quản trị viên cấp (dạng{" "}
              <code className="font-mono text-foreground">mo_live_...</code> hoặc{" "}
              <code className="font-mono text-foreground">sk-...</code>). Key được
              lưu cục bộ trên trình duyệt này.
            </p>

            <input
              type="password"
              value={keyDraft}
              onChange={(e) => setKeyDraft(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter") saveApiKey();
                if (e.key === "Escape") setKeyModalOpen(false);
              }}
              placeholder="Nhập API Key của bạn..."
              autoFocus
              className="mt-4 h-10 w-full rounded-xl border border-border bg-background px-3.5 font-mono text-sm text-foreground focus:border-foreground focus:outline-none"
            />

            {keyModalError && (
              <p className="mt-2 text-xs text-foreground">
                <strong>Lưu ý:</strong> {keyModalError}
              </p>
            )}

            <div className="mt-5 flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setKeyModalOpen(false)}
                className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover cursor-pointer"
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={saveApiKey}
                className="inline-flex h-9 items-center rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
              >
                Lưu API Key
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
