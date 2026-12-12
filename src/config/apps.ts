import { createClient } from "@/lib/supabase/server";

export type MiniAppStatus = "active" | "beta" | "maintenance" | "hidden";
export type MiniAppCategory = "Workspace" | "System" | "Analytics" | "Tools";
export type MiniAppAccessMode = "free" | "auth_required";

export type MiniAppIconName =
  | "file-text"
  | "layers"
  | "bar-chart"
  | "terminal"
  | "box"
  | "camera"
  | "sparkles"
  | "image"
  | "scissors";

export interface MiniAppConfig {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: MiniAppCategory;
  icon: MiniAppIconName;
  href: string;
  status: MiniAppStatus;
  enabled: boolean;
  version: string;
  tags: string[];
  sortOrder?: number;
  endpointId?: string | null;
  modelOverride?: string | null;
  accessMode: MiniAppAccessMode;
}

interface MiniAppRow {
  id: string;
  slug: string;
  name: string;
  short_description: string;
  category: MiniAppCategory;
  icon: MiniAppIconName;
  href: string;
  status: MiniAppStatus;
  enabled: boolean;
  version: string;
  tags: string[] | null;
  sort_order: number;
  endpoint_id: string | null;
  model_override: string | null;
  access_mode: MiniAppAccessMode | null;
}

export const FALLBACK_MINI_APPS: MiniAppConfig[] = [
  {
    id: "id-photo",
    slug: "id-photo",
    name: "Ảnh Thẻ AI",
    shortDescription:
      "Tạo ảnh thẻ đẹp tự nhiên chuẩn studio: đổi nền, trang phục, làm đẹp và căn tỷ lệ chuẩn.",
    category: "Tools",
    icon: "camera",
    href: "/apps/id-photo",
    status: "active",
    enabled: true,
    version: "1.0.0",
    tags: ["AI", "Studio", "Image"],
    sortOrder: 0,
    endpointId: null,
    modelOverride: null,
    accessMode: "auth_required",
  },
  {
    id: "bg-remover",
    slug: "bg-remover",
    name: "Xóa Nền AI",
    shortDescription:
      "Tách nền ảnh khớp từng pixel ngay trên trình duyệt, không biến dạng ảnh gốc, đổi màu nền và xuất PNG trong suốt.",
    category: "Tools",
    icon: "scissors",
    href: "/apps/bg-remover",
    status: "active",
    enabled: true,
    version: "1.0.0",
    tags: ["AI", "Image", "PNG"],
    sortOrder: 1,
    endpointId: null,
    modelOverride: null,
    accessMode: "free",
  },
  {
    id: "image-gen",
    slug: "image-gen",
    name: "Tạo Hình Ảnh",
    shortDescription:
      "Tạo hình ảnh từ mô tả văn bản bằng AI — chọn tỷ lệ khung hình, phong cách và tải về sắc nét.",
    category: "Tools",
    icon: "sparkles",
    href: "/apps/image-gen",
    status: "active",
    enabled: true,
    version: "1.0.0",
    tags: ["AI", "Image", "Generate"],
    sortOrder: 2,
    endpointId: null,
    modelOverride: null,
    accessMode: "auth_required",
  },
  {
    id: "notes",
    slug: "notes",
    name: "Quick Notes",
    shortDescription:
      "Ghi chú nhanh theo phong cách tối giản, lưu cục bộ ngay trên trình duyệt.",
    category: "Workspace",
    icon: "file-text",
    href: "/apps/notes",
    status: "active",
    enabled: true,
    version: "0.1.0",
    tags: ["Productivity", "Local"],
    sortOrder: 1,
    accessMode: "free",
  },
  {
    id: "registry",
    slug: "registry",
    name: "Module Registry",
    shortDescription:
      "Theo dõi danh sách toàn bộ mini-apps, trạng thái bật/tắt và cấu trúc định tuyến.",
    category: "System",
    icon: "layers",
    href: "/apps/registry",
    status: "active",
    enabled: true,
    version: "0.1.0",
    tags: ["Core", "Architecture"],
    sortOrder: 2,
    accessMode: "free",
  },
  {
    id: "analytics",
    slug: "analytics",
    name: "Analytics",
    shortDescription:
      "Ví dụ một mini-app đang ở trạng thái ẩn (hidden) — bị ẩn khỏi menu và chặn truy cập URL.",
    category: "Analytics",
    icon: "bar-chart",
    href: "/apps/analytics",
    status: "hidden",
    enabled: false,
    version: "0.0.1",
    tags: ["Hidden", "Planned"],
    sortOrder: 3,
    accessMode: "free",
  },
];

function mapRow(row: MiniAppRow): MiniAppConfig {
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    shortDescription: row.short_description,
    category: row.category,
    icon: row.icon,
    href: row.href,
    status: row.status,
    enabled: row.enabled,
    version: row.version,
    tags: row.tags ?? [],
    sortOrder: row.sort_order,
    endpointId: row.endpoint_id ?? null,
    modelOverride: row.model_override ?? null,
    accessMode: row.access_mode === "auth_required" ? "auth_required" : "free",
  };
}

export async function getAllAppsFromDB(): Promise<MiniAppConfig[]> {
  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("mini_apps")
      .select(
        "id, slug, name, short_description, category, icon, href, status, enabled, version, tags, sort_order, endpoint_id, model_override, access_mode"
      )
      .order("sort_order", { ascending: true })
      .order("created_at", { ascending: true });

    if (error || !data) {
      return FALLBACK_MINI_APPS;
    }

    return (data as MiniAppRow[]).map(mapRow);
  } catch {
    return FALLBACK_MINI_APPS;
  }
}

export async function getVisibleAppsFromDB(): Promise<MiniAppConfig[]> {
  const apps = await getAllAppsFromDB();
  return apps.filter((app) => app.enabled && app.status !== "hidden");
}

export async function getAppBySlugFromDB(
  slug: string
): Promise<MiniAppConfig | undefined> {
  const apps = await getAllAppsFromDB();
  return apps.find((app) => app.slug === slug);
}

export async function isAppAccessibleFromDB(slug: string): Promise<boolean> {
  const app = await getAppBySlugFromDB(slug);
  if (!app) return false;
  return app.enabled && app.status !== "hidden";
}
