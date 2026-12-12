import {
  BG_ASPECT_PRESETS,
  type BgAspectRatio,
  type BgExportFormat,
} from "./presets";

export interface CompositeOptions {
  background: string; // "transparent" or hex color
  autoTrim: boolean;
  paddingPercent: number; // 0 - 25
  aspect: BgAspectRatio;
  softShadow: boolean;
}

export async function optimizeUploadImage(file: File): Promise<File> {
  return new Promise((resolve) => {
    const img = new Image();
    const url = URL.createObjectURL(file);
    img.onload = () => {
      URL.revokeObjectURL(url);
      const maxDim = 2048;
      let { width, height } = img;
      if (width <= maxDim && height <= maxDim) {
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
            resolve(new File([blob], "upload.png", { type: "image/png" }));
          } else {
            resolve(file);
          }
        },
        "image/png"
      );
    };
    img.onerror = () => {
      URL.revokeObjectURL(url);
      resolve(file);
    };
    img.src = url;
  });
}

export function loadImageElement(src: string): Promise<HTMLImageElement> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.crossOrigin = "anonymous";
    img.onload = () => resolve(img);
    img.onerror = () => reject(new Error("Không thể tải dữ liệu ảnh kết quả."));
    img.src = src;
  });
}

function getAlphaBoundingBox(img: HTMLImageElement): {
  x: number;
  y: number;
  width: number;
  height: number;
} {
  const w = img.naturalWidth || img.width;
  const h = img.naturalHeight || img.height;
  const probe = document.createElement("canvas");
  probe.width = w;
  probe.height = h;
  const ctx = probe.getContext("2d", { willReadFrequently: true });
  if (!ctx) return { x: 0, y: 0, width: w, height: h };

  ctx.drawImage(img, 0, 0, w, h);
  const { data } = ctx.getImageData(0, 0, w, h);

  let minX = w;
  let minY = h;
  let maxX = -1;
  let maxY = -1;

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const alpha = data[(y * w + x) * 4 + 3];
      if (alpha > 14) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }

  if (maxX < minX || maxY < minY) {
    return { x: 0, y: 0, width: w, height: h };
  }

  return {
    x: minX,
    y: minY,
    width: maxX - minX + 1,
    height: maxY - minY + 1,
  };
}

export function renderCompositeCanvas(
  img: HTMLImageElement,
  options: CompositeOptions,
  forceOpaqueForJpeg = false
): HTMLCanvasElement {
  const natW = img.naturalWidth || img.width;
  const natH = img.naturalHeight || img.height;

  const crop = options.autoTrim
    ? getAlphaBoundingBox(img)
    : { x: 0, y: 0, width: natW, height: natH };

  const padFactor = Math.max(0, Math.min(25, options.paddingPercent)) / 100;
  const padPx = Math.round(Math.max(crop.width, crop.height) * padFactor);

  const innerW = crop.width + padPx * 2;
  const innerH = crop.height + padPx * 2;

  const targetRatio =
    BG_ASPECT_PRESETS.find((a) => a.id === options.aspect)?.ratio ?? null;

  let outW = innerW;
  let outH = innerH;

  if (targetRatio) {
    const currentRatio = innerW / innerH;
    if (currentRatio > targetRatio) {
      outW = innerW;
      outH = Math.round(innerW / targetRatio);
    } else {
      outH = innerH;
      outW = Math.round(innerH * targetRatio);
    }
  }

  const canvas = document.createElement("canvas");
  canvas.width = Math.max(1, outW);
  canvas.height = Math.max(1, outH);
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;

  if (options.background !== "transparent") {
    ctx.fillStyle = options.background;
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  } else if (forceOpaqueForJpeg) {
    ctx.fillStyle = "#FFFFFF";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
  }

  const drawX = Math.round((canvas.width - crop.width) / 2);
  const drawY = Math.round((canvas.height - crop.height) / 2);

  if (options.softShadow) {
    ctx.save();
    ctx.shadowColor = "rgba(9, 9, 11, 0.24)";
    ctx.shadowBlur = Math.max(16, Math.round(Math.max(outW, outH) * 0.032));
    ctx.shadowOffsetX = 0;
    ctx.shadowOffsetY = Math.max(8, Math.round(Math.max(outW, outH) * 0.016));
    ctx.drawImage(
      img,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      drawX,
      drawY,
      crop.width,
      crop.height
    );
    ctx.restore();
  } else {
    ctx.drawImage(
      img,
      crop.x,
      crop.y,
      crop.width,
      crop.height,
      drawX,
      drawY,
      crop.width,
      crop.height
    );
  }

  return canvas;
}

export function exportCompositeBlob(
  img: HTMLImageElement,
  options: CompositeOptions,
  format: BgExportFormat
): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const canvas = renderCompositeCanvas(img, options, format === "jpeg");
    const mime =
      format === "jpeg"
        ? "image/jpeg"
        : format === "webp"
          ? "image/webp"
          : "image/png";
    const quality = format === "png" ? undefined : 0.94;
    canvas.toBlob(
      (blob) => {
        if (blob) resolve(blob);
        else reject(new Error("Không thể xuất tệp ảnh."));
      },
      mime,
      quality
    );
  });
}
