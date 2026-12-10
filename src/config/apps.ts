export type MiniAppStatus = "active" | "beta" | "maintenance" | "hidden";

export type MiniAppIconName =
  | "file-text"
  | "layers"
  | "bar-chart"
  | "terminal"
  | "box";

export interface MiniAppConfig {
  id: string;
  slug: string;
  name: string;
  shortDescription: string;
  category: "Workspace" | "System" | "Analytics" | "Tools";
  icon: MiniAppIconName;
  href: string;
  status: MiniAppStatus;
  /**
   * Bật/tắt nhanh ứng dụng nhỏ.
   * Sau này có thể thay thế/kết hợp nguồn này với Vercel Flags hoặc Database
   * mà không cần sửa UI của từng mini-app.
   */
  enabled: boolean;
  version: string;
  tags: string[];
}

export const MINI_APPS: MiniAppConfig[] = [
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
  },
];

export function getAllApps(): MiniAppConfig[] {
  return MINI_APPS;
}

export function getVisibleApps(): MiniAppConfig[] {
  return MINI_APPS.filter((app) => app.enabled && app.status !== "hidden");
}

export function getAppBySlug(slug: string): MiniAppConfig | undefined {
  return MINI_APPS.find((app) => app.slug === slug);
}

export function isAppAccessible(slug: string): boolean {
  const app = getAppBySlug(slug);
  if (!app) return false;
  return app.enabled && app.status !== "hidden";
}
