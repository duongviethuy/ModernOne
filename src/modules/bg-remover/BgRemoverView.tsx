"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import {
  Check,
  Clipboard,
  Copy,
  Download,
  Loader2,
  Pipette,
  Scissors,
  SlidersHorizontal,
  Trash2,
  Upload,
} from "lucide-react";
import {
  BG_ASPECT_PRESETS,
  BG_QUALITY_MODES,
  BG_SWATCHES,
  type BgAspectRatio,
  type BgExportFormat,
  type BgModelQuality,
} from "./presets";
import {
  exportCompositeBlob,
  loadImageElement,
  optimizeUploadImage,
  renderCompositeCanvas,
} from "./canvas-utils";

const CHECKERBOARD_STYLE = {
  backgroundImage:
    "conic-gradient(var(--border) 0 25%, var(--background) 0 50%, var(--border) 0 75%, var(--background) 0)",
  backgroundSize: "14px 14px",
};

export function BgRemoverView() {
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const colorInputRef = useRef<HTMLInputElement | null>(null);

  const [sourceFile, setSourceFile] = useState<File | null>(null);
  const [sourcePreview, setSourcePreview] = useState<string | null>(null);
  const [isDragging, setIsDragging] = useState(false);

  // Segmentation Controls
  const [quality, setQuality] = useState<BgModelQuality>("isnet_fp16");
  const [isProcessing, setIsProcessing] = useState(false);
  const [progressLabel, setProgressLabel] = useState<string>("");
  const [progressPercent, setProgressPercent] = useState<number | null>(null);

  // Pixel-exact cutout image element
  const [cutoutImageEl, setCutoutImageEl] = useState<HTMLImageElement | null>(
    null
  );

  // Canvas Post-Processing Controls
  const [background, setBackground] = useState<string>("transparent");
  const [customColor, setCustomColor] = useState<string>("#2563EB");
  const [aspect, setAspect] = useState<BgAspectRatio>("original");
  const [autoTrim, setAutoTrim] = useState<boolean>(false);
  const [paddingPercent, setPaddingPercent] = useState<number>(6);
  const [softShadow, setSoftShadow] = useState<boolean>(false);
  const [exportFormat, setExportFormat] = useState<BgExportFormat>("png");

  // Compare Slider
  const [compareMode, setCompareMode] = useState<boolean>(false);
  const [splitPercent, setSplitPercent] = useState<number>(50);

  // Feedback
  const [copied, setCopied] = useState(false);
  const [status, setStatus] = useState<{
    type: "success" | "error";
    text: string;
  } | null>(null);

  const handleFile = useCallback(async (file: File | undefined | null) => {
    if (!file) return;
    if (!file.type.startsWith("image/")) {
      setStatus({
        type: "error",
        text: "Tệp vừa chọn không phải hình ảnh hợp lệ. Vui lòng chọn JPG, PNG hoặc WEBP.",
      });
      return;
    }
    const optimized = await optimizeUploadImage(file);
    setSourceFile(optimized);
    setCutoutImageEl(null);
    setCompareMode(false);
    setStatus(null);

    const reader = new FileReader();
    reader.onload = () => {
      setSourcePreview(typeof reader.result === "string" ? reader.result : null);
    };
    reader.readAsDataURL(optimized);
  }, []);

  // Global Ctrl+V paste support
  useEffect(() => {
    const onPaste = (e: ClipboardEvent) => {
      const items = e.clipboardData?.items;
      if (!items) return;
      for (const item of items) {
        if (item.type.startsWith("image/")) {
          const file = item.getAsFile();
          if (file) {
            e.preventDefault();
            void handleFile(file);
            break;
          }
        }
      }
    };
    window.addEventListener("paste", onPaste);
    return () => window.removeEventListener("paste", onPaste);
  }, [handleFile]);

  // Real-time Canvas composite whenever post-processing options change
  const compositePreview = useMemo(() => {
    if (!cutoutImageEl) return null;
    const canvas = renderCompositeCanvas(cutoutImageEl, {
      background,
      autoTrim,
      paddingPercent: autoTrim ? paddingPercent : 0,
      aspect,
      softShadow,
    });
    return canvas.toDataURL("image/png");
  }, [cutoutImageEl, background, autoTrim, paddingPercent, aspect, softShadow]);

  const handleClear = () => {
    setSourceFile(null);
    setSourcePreview(null);
    setCutoutImageEl(null);
    setCompareMode(false);
    setStatus(null);
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleRemoveBackground = async () => {
    if (!sourceFile || !sourcePreview) {
      setStatus({
        type: "error",
        text: "Hãy tải ảnh lên hoặc dán bằng Ctrl + V trước khi tách nền.",
      });
      return;
    }

    const startTime = Date.now();
    setIsProcessing(true);
    setProgressLabel("Đang khởi tạo model AI...");
    setProgressPercent(null);
    setStatus(null);

    try {
      const { removeBackground } = await import("@imgly/background-removal");

      const resultBlob = await removeBackground(sourceFile, {
        model: quality,
        output: {
          format: "image/png",
          quality: 1,
        },
        progress: (key, current, total) => {
          if (total > 0) {
            const pct = Math.min(100, Math.round((current / total) * 100));
            setProgressPercent(pct);
            if (key.startsWith("fetch:")) {
              setProgressLabel(`Đang tải model AI (chỉ lần đầu)... ${pct}%`);
            } else {
              setProgressLabel(`Đang tách nền... ${pct}%`);
            }
          } else {
            setProgressLabel("Đang tách nền chính xác từng pixel...");
          }
        },
      });

      const cutoutUrl = URL.createObjectURL(resultBlob);
      try {
        const loadedImg = await loadImageElement(cutoutUrl);
        const secs = Math.max(
          0.5,
          Math.round(((Date.now() - startTime) / 1000) * 10) / 10
        );
        setCutoutImageEl(loadedImg);
        setCompareMode(true);
        setSplitPercent(50);
        setStatus({
          type: "success",
          text: `Đã tách nền xong trong ${secs} giây — giữ nguyên 100% chi tiết ảnh gốc.`,
        });
      } finally {
        URL.revokeObjectURL(cutoutUrl);
      }
    } catch (err) {
      setStatus({
        type: "error",
        text:
          err instanceof Error
            ? `Không thể tách nền: ${err.message}`
            : "Đã xảy ra lỗi khi tách nền ảnh.",
      });
    } finally {
      setIsProcessing(false);
      setProgressLabel("");
      setProgressPercent(null);
    }
  };

  const handleDownload = async () => {
    if (!cutoutImageEl) return;
    try {
      const blob = await exportCompositeBlob(
        cutoutImageEl,
        {
          background,
          autoTrim,
          paddingPercent: autoTrim ? paddingPercent : 0,
          aspect,
          softShadow,
        },
        exportFormat
      );
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      const ext = exportFormat === "jpeg" ? "jpg" : exportFormat;
      a.download = `modernone-cutout.${ext}`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
    } catch (err) {
      setStatus({
        type: "error",
        text: err instanceof Error ? err.message : "Không thể tải ảnh về máy.",
      });
    }
  };

  const handleCopyImage = async () => {
    if (!cutoutImageEl) return;
    try {
      const blob = await exportCompositeBlob(
        cutoutImageEl,
        {
          background,
          autoTrim,
          paddingPercent: autoTrim ? paddingPercent : 0,
          aspect,
          softShadow,
        },
        "png"
      );
      await navigator.clipboard.write([
        new ClipboardItem({ "image/png": blob }),
      ]);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setStatus({
        type: "error",
        text: "Trình duyệt chưa cho phép sao chép ảnh vào Clipboard. Hãy dùng nút Tải về.",
      });
    }
  };

  const isCustomColorActive =
    background !== "transparent" &&
    !BG_SWATCHES.some((s) => s.value === background);

  const canCompare =
    Boolean(sourcePreview && compositePreview) &&
    aspect === "original" &&
    !autoTrim;

  return (
    <div className="mx-auto flex w-full max-w-6xl flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
      {/* Clean Header */}
      <div className="border-b border-border pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-foreground sm:text-3xl">
          Xóa nền ảnh chuẩn từng pixel
        </h1>
        <p className="mt-1 text-sm text-muted">
          Tách nền trực tiếp trên trình duyệt — giữ nguyên 100% ảnh gốc không bị biến dạng, hoàn toàn miễn phí.
        </p>
      </div>

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={(e) => void handleFile(e.target.files?.[0])}
      />

      {/* Main 2-Column Studio */}
      <div className="grid grid-cols-1 items-start gap-6 lg:grid-cols-12">
        {/* Left: Canvas Preview / Upload Stage */}
        <div className="flex flex-col gap-3 lg:col-span-7">
          <div className="rounded-2xl border border-border bg-surface-elevated p-4">
            {/* Stage Toolbar */}
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <span className="text-xs font-semibold text-foreground">
                  {compositePreview
                    ? compareMode && canCompare
                      ? "So sánh Trước / Sau"
                      : "Kết quả tách nền"
                    : sourcePreview
                      ? "Ảnh gốc"
                      : "Khung làm việc"}
                </span>
                {compositePreview && canCompare && (
                  <button
                    type="button"
                    onClick={() => setCompareMode((v) => !v)}
                    className={`inline-flex h-7 items-center gap-1.5 rounded-lg border px-2.5 text-[11px] font-medium transition-colors cursor-pointer ${
                      compareMode
                        ? "border-foreground bg-foreground text-background"
                        : "border-border bg-surface text-muted hover:text-foreground"
                    }`}
                  >
                    <SlidersHorizontal className="h-3 w-3" />
                    So sánh
                  </button>
                )}
              </div>

              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-border bg-surface px-2.5 text-xs font-medium text-foreground transition-colors hover:border-foreground cursor-pointer"
                >
                  <Upload className="h-3.5 w-3.5" />
                  <span>{sourcePreview ? "Đổi ảnh" : "Chọn ảnh"}</span>
                </button>
                {sourcePreview && (
                  <button
                    type="button"
                    onClick={handleClear}
                    aria-label="Xóa ảnh"
                    className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-border bg-surface text-muted transition-colors hover:border-foreground hover:text-foreground cursor-pointer"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
            </div>

            {/* Dropzone / Preview Stage */}
            {!sourcePreview ? (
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
                  void handleFile(e.dataTransfer.files?.[0]);
                }}
                className={`flex min-h-[420px] cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed p-8 text-center transition-colors ${
                  isDragging
                    ? "border-foreground bg-surface-hover"
                    : "border-border bg-surface hover:border-border-strong"
                }`}
              >
                <div className="flex h-12 w-12 items-center justify-center rounded-2xl border border-border bg-surface-elevated text-foreground">
                  <Upload className="h-5 w-5" />
                </div>
                <p className="mt-4 text-sm font-semibold text-foreground">
                  Kéo thả ảnh vào đây hoặc bấm để chọn
                </p>
                <p className="mt-1 text-xs text-muted">
                  Hỗ trợ JPG, PNG, WEBP · Hoặc bấm{" "}
                  <kbd className="rounded border border-border bg-background px-1.5 py-0.5 font-mono text-[10px] text-foreground">
                    Ctrl + V
                  </kbd>{" "}
                  để dán trực tiếp từ Clipboard
                </p>
              </div>
            ) : (
              <div
                style={CHECKERBOARD_STYLE}
                className="relative flex min-h-[420px] items-center justify-center overflow-hidden rounded-xl border border-border p-4"
              >
                {isProcessing ? (
                  <div className="flex flex-col items-center gap-3 rounded-2xl border border-border bg-background/95 px-6 py-5 text-center backdrop-blur-sm">
                    <Loader2 className="h-7 w-7 animate-spin text-foreground" />
                    <div className="space-y-1">
                      <p className="text-sm font-semibold text-foreground">
                        {progressLabel || "Đang tách nền..."}
                      </p>
                      {progressPercent !== null && (
                        <div className="mx-auto h-1.5 w-48 overflow-hidden rounded-full bg-border">
                          <div
                            className="h-full bg-foreground transition-all duration-200"
                            style={{ width: `${progressPercent}%` }}
                          />
                        </div>
                      )}
                      <p className="text-[11px] text-muted">
                        Ảnh được xử lý trực tiếp trên máy bạn (lần sau sẽ cực nhanh).
                      </p>
                    </div>
                  </div>
                ) : compositePreview && compareMode && canCompare ? (
                  /* Pixel-Exact 0px Before / After Slider */
                  <div className="relative inline-block max-h-[500px] select-none overflow-hidden rounded-lg">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={compositePreview}
                      alt="Ảnh sau khi xóa nền"
                      className="block max-h-[500px] w-auto max-w-full object-contain"
                    />
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sourcePreview}
                      alt="Ảnh gốc"
                      style={{
                        clipPath: `inset(0 ${100 - splitPercent}% 0 0)`,
                      }}
                      className="pointer-events-none absolute inset-0 h-full w-full object-fill"
                    />
                    <div
                      style={{ left: `${splitPercent}%` }}
                      className="pointer-events-none absolute inset-y-0 w-0.5 -translate-x-1/2 bg-foreground shadow-[0_0_0_1px_rgba(255,255,255,0.6)]"
                    >
                      <span className="absolute left-1/2 top-1/2 flex h-7 w-7 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-border bg-background text-foreground shadow-sm">
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={100}
                      value={splitPercent}
                      onChange={(e) => setSplitPercent(Number(e.target.value))}
                      aria-label="Thanh kéo so sánh trước và sau"
                      className="absolute inset-0 h-full w-full cursor-ew-resize opacity-0"
                    />
                    <span className="pointer-events-none absolute left-2.5 top-2.5 rounded-full bg-background/85 px-2 py-0.5 font-mono text-[10px] text-foreground backdrop-blur-xs">
                      Gốc
                    </span>
                    <span className="pointer-events-none absolute right-2.5 top-2.5 rounded-full bg-foreground/85 px-2 py-0.5 font-mono text-[10px] text-background">
                      Đã tách nền
                    </span>
                  </div>
                ) : (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    src={compositePreview ?? sourcePreview}
                    alt={compositePreview ? "Ảnh đã xóa nền" : "Ảnh gốc"}
                    className="max-h-[500px] w-auto max-w-full rounded-lg object-contain"
                  />
                )}
              </div>
            )}
          </div>

          {status && (
            <div className="rounded-xl border border-border bg-surface px-4 py-2.5 text-xs text-foreground">
              {status.type === "error" ? "Lỗi: " : "✓ "}
              {status.text}
            </div>
          )}
        </div>

        {/* Right: Controls Panel */}
        <div className="flex flex-col gap-5 lg:col-span-5">
          {/* Segmentation Controls */}
          <section className="rounded-2xl border border-border bg-surface-elevated p-5">
            <h2 className="text-sm font-semibold text-foreground">
              1. Tách nền ảnh
            </h2>

            <div className="mt-3 grid grid-cols-2 gap-2">
              {BG_QUALITY_MODES.map((m) => {
                const active = quality === m.id;
                return (
                  <button
                    key={m.id}
                    type="button"
                    onClick={() => setQuality(m.id)}
                    className={`rounded-xl border px-3 py-2.5 text-left transition-colors cursor-pointer ${
                      active
                        ? "border-foreground bg-surface"
                        : "border-border bg-background hover:border-border-strong"
                    }`}
                  >
                    <span className="block text-xs font-semibold text-foreground">
                      {m.label}
                    </span>
                    <span className="mt-0.5 block text-[10px] text-muted">
                      {m.hint}
                    </span>
                  </button>
                );
              })}
            </div>

            <button
              type="button"
              disabled={isProcessing || !sourceFile}
              onClick={handleRemoveBackground}
              className="mt-4 inline-flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-accent px-5 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-45 cursor-pointer"
            >
              {isProcessing ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" />
                  <span>{progressLabel || "Đang tách nền..."}</span>
                </>
              ) : (
                <>
                  <Scissors className="h-4 w-4" />
                  <span>{cutoutImageEl ? "Tách nền lại" : "Xóa nền ngay"}</span>
                </>
              )}
            </button>
          </section>

          {/* Post-Processing & Export Section */}
          <section
            className={`rounded-2xl border border-border bg-surface-elevated p-5 transition-opacity ${
              cutoutImageEl ? "opacity-100" : "opacity-55"
            }`}
          >
            <h2 className="text-sm font-semibold text-foreground">
              2. Hậu kỳ &amp; Xuất ảnh
            </h2>

            {/* Circular Background Swatches */}
            <div className="mt-4">
              <div className="mb-2.5 flex items-center justify-between text-xs">
                <span className="font-medium text-foreground">Màu nền</span>
                <span className="font-mono text-[11px] text-muted">
                  {background === "transparent" ? "PNG Trong suốt" : background}
                </span>
              </div>

              <div className="flex flex-wrap gap-x-3.5 gap-y-3">
                {BG_SWATCHES.map((swatch) => {
                  const active = background === swatch.value;
                  return (
                    <button
                      key={swatch.id}
                      type="button"
                      disabled={!cutoutImageEl}
                      onClick={() => setBackground(swatch.value)}
                      aria-label={swatch.name}
                      aria-pressed={active}
                      className="group flex w-11 flex-col items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                    >
                      <span
                        className={`flex h-8 w-8 items-center justify-center rounded-full ring-offset-2 ring-offset-surface-elevated transition-all ${
                          active
                            ? "ring-2 ring-foreground"
                            : "ring-1 ring-border group-hover:ring-border-strong"
                        }`}
                      >
                        <span
                          className="flex h-full w-full items-center justify-center rounded-full shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                          style={{ background: swatch.css }}
                        >
                          {active && (
                            <Check className="h-3.5 w-3.5 text-white mix-blend-difference" />
                          )}
                        </span>
                      </span>
                      <span
                        className={`w-full truncate text-center text-[10px] ${
                          active ? "font-medium text-foreground" : "text-muted"
                        }`}
                      >
                        {swatch.name}
                      </span>
                    </button>
                  );
                })}

                {/* Custom Color Picker Dot */}
                <button
                  type="button"
                  disabled={!cutoutImageEl}
                  onClick={() => colorInputRef.current?.click()}
                  aria-label="Chọn màu tùy chỉnh"
                  className="group flex w-11 flex-col items-center gap-1.5 cursor-pointer disabled:cursor-not-allowed"
                >
                  <span
                    className={`flex h-8 w-8 items-center justify-center rounded-full ring-offset-2 ring-offset-surface-elevated transition-all ${
                      isCustomColorActive
                        ? "ring-2 ring-foreground"
                        : "ring-1 ring-border group-hover:ring-border-strong"
                    }`}
                  >
                    <span
                      className="flex h-full w-full items-center justify-center rounded-full bg-surface text-foreground shadow-[inset_0_0_0_1px_rgba(0,0,0,0.08)]"
                      style={
                        isCustomColorActive
                          ? { backgroundColor: customColor }
                          : undefined
                      }
                    >
                      <Pipette
                        className={`h-3.5 w-3.5 ${
                          isCustomColorActive
                            ? "text-white mix-blend-difference"
                            : "text-muted"
                        }`}
                      />
                    </span>
                  </span>
                  <span
                    className={`w-full truncate text-center text-[10px] ${
                      isCustomColorActive
                        ? "font-medium text-foreground"
                        : "text-muted"
                    }`}
                  >
                    Tùy chọn
                  </span>
                  <input
                    ref={colorInputRef}
                    type="color"
                    value={customColor}
                    onChange={(e) => {
                      setCustomColor(e.target.value);
                      setBackground(e.target.value);
                    }}
                    className="sr-only"
                  />
                </button>
              </div>
            </div>

            {/* Aspect Ratio */}
            <div className="mt-5">
              <span className="mb-2 block text-xs font-medium text-foreground">
                Tỷ lệ khung hình
              </span>
              <div className="grid grid-cols-4 gap-2">
                {BG_ASPECT_PRESETS.map((item) => {
                  const active = aspect === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      disabled={!cutoutImageEl}
                      onClick={() => setAspect(item.id)}
                      className={`h-8 rounded-lg border font-mono text-xs transition-colors cursor-pointer disabled:cursor-not-allowed ${
                        active
                          ? "border-foreground bg-accent text-accent-foreground"
                          : "border-border bg-surface text-foreground hover:border-border-strong"
                      }`}
                    >
                      {item.label}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Auto-Trim & Soft Shadow Toggles */}
            <div className="mt-4 grid grid-cols-2 gap-2">
              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2">
                <span className="text-xs font-medium text-foreground">
                  Cắt gọn viền
                </span>
                <input
                  type="checkbox"
                  disabled={!cutoutImageEl}
                  checked={autoTrim}
                  onChange={(e) => setAutoTrim(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    autoTrim ? "bg-foreground" : "bg-border-strong"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-background transition-transform ${
                      autoTrim ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </span>
              </label>

              <label className="flex cursor-pointer items-center justify-between rounded-xl border border-border bg-surface px-3 py-2">
                <span className="text-xs font-medium text-foreground">
                  Đổ bóng nhẹ
                </span>
                <input
                  type="checkbox"
                  disabled={!cutoutImageEl}
                  checked={softShadow}
                  onChange={(e) => setSoftShadow(e.target.checked)}
                  className="sr-only"
                />
                <span
                  className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition-colors ${
                    softShadow ? "bg-foreground" : "bg-border-strong"
                  }`}
                >
                  <span
                    className={`inline-block h-3.5 w-3.5 rounded-full bg-background transition-transform ${
                      softShadow ? "translate-x-4.5" : "translate-x-1"
                    }`}
                  />
                </span>
              </label>
            </div>

            {/* Padding Slider when Auto-Trim is ON */}
            {autoTrim && (
              <div className="mt-3 flex items-center justify-between gap-3 rounded-xl border border-border bg-surface px-3 py-2">
                <span className="text-xs text-muted">Khoảng đệm (lề)</span>
                <input
                  type="range"
                  min={0}
                  max={20}
                  value={paddingPercent}
                  onChange={(e) => setPaddingPercent(Number(e.target.value))}
                  className="w-32 accent-foreground"
                />
                <span className="w-8 text-right font-mono text-xs text-foreground">
                  {paddingPercent}%
                </span>
              </div>
            )}

            {/* Format + Download / Copy */}
            <div className="mt-5 flex items-center justify-between gap-2 border-t border-border pt-4">
              <div className="flex items-center gap-1 rounded-lg border border-border bg-surface p-0.5">
                {(["png", "webp", "jpeg"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    disabled={!cutoutImageEl}
                    onClick={() => setExportFormat(fmt)}
                    className={`rounded-md px-2.5 py-1 font-mono text-[11px] uppercase transition-colors cursor-pointer disabled:cursor-not-allowed ${
                      exportFormat === fmt
                        ? "bg-accent text-accent-foreground"
                        : "text-muted hover:text-foreground"
                    }`}
                  >
                    {fmt === "jpeg" ? "JPG" : fmt}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  disabled={!cutoutImageEl}
                  onClick={handleCopyImage}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl border border-border bg-surface px-3 text-xs font-medium text-foreground transition-colors hover:border-foreground disabled:opacity-40 cursor-pointer"
                >
                  {copied ? (
                    <>
                      <Check className="h-3.5 w-3.5" />
                      <span>Đã chép</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3.5 w-3.5" />
                      <span>Copy</span>
                    </>
                  )}
                </button>

                <button
                  type="button"
                  disabled={!cutoutImageEl}
                  onClick={handleDownload}
                  className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-accent px-4 text-xs font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-40 cursor-pointer"
                >
                  <Download className="h-3.5 w-3.5" />
                  <span>Tải về</span>
                </button>
              </div>
            </div>
          </section>

          <p className="flex items-center gap-1.5 px-1 text-[11px] text-muted">
            <Clipboard className="h-3 w-3 shrink-0" />
            Mẹo: Bạn có thể nhấn Ctrl + V bất cứ lúc nào để dán ảnh mới từ Clipboard.
          </p>
        </div>
      </div>
    </div>
  );
}
