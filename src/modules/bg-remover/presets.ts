export type BgModelQuality = "isnet_quint8" | "isnet_fp16";
export type BgAspectRatio = "original" | "1:1" | "4:5" | "16:9";
export type BgExportFormat = "png" | "webp" | "jpeg";

export interface BgSwatchPreset {
  id: string;
  name: string;
  value: string; // "transparent" or hex color
  css: string;
}

export const BG_QUALITY_MODES: Array<{
  id: BgModelQuality;
  label: string;
  hint: string;
}> = [
  {
    id: "isnet_quint8",
    label: "Nhanh",
    hint: "Tải model nhẹ (~40MB), xử lý nhanh",
  },
  {
    id: "isnet_fp16",
    label: "Sắc nét",
    hint: "Độ chính xác cao cho tóc & chi tiết mảnh (~80MB)",
  },
];

export const BG_SWATCHES: BgSwatchPreset[] = [
  {
    id: "transparent",
    name: "Trong suốt",
    value: "transparent",
    css: "conic-gradient(#e4e4e7 0 25%, #fafafa 0 50%, #e4e4e7 0 75%, #fafafa 0) 50% / 8px 8px",
  },
  {
    id: "white",
    name: "Trắng",
    value: "#FFFFFF",
    css: "#FFFFFF",
  },
  {
    id: "black",
    name: "Đen",
    value: "#09090B",
    css: "#09090B",
  },
  {
    id: "light-gray",
    name: "Xám nhạt",
    value: "#F4F4F5",
    css: "#F4F4F5",
  },
  {
    id: "warm-cream",
    name: "Kem",
    value: "#FAF5EE",
    css: "#FAF5EE",
  },
  {
    id: "sky",
    name: "Xanh nhạt",
    value: "#E0F2FE",
    css: "#E0F2FE",
  },
];

export const BG_ASPECT_PRESETS: Array<{
  id: BgAspectRatio;
  label: string;
  ratio: number | null;
}> = [
  { id: "original", label: "Gốc", ratio: null },
  { id: "1:1", label: "1:1", ratio: 1 },
  { id: "4:5", label: "4:5", ratio: 4 / 5 },
  { id: "16:9", label: "16:9", ratio: 16 / 9 },
];
