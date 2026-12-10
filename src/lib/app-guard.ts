import { notFound } from "next/navigation";
import { getAppBySlug, isAppAccessible, type MiniAppConfig } from "@/config/apps";

/**
 * Gọi ở đầu Server Component của mỗi mini-app.
 * Nếu mini-app bị ẩn hoặc tắt trong Registry (hoặc Feature Flags / DB sau này),
 * người dùng truy cập trực tiếp URL cũng sẽ nhận 404.
 */
export function requireAppEnabled(slug: string): MiniAppConfig {
  if (!isAppAccessible(slug)) {
    notFound();
  }
  const app = getAppBySlug(slug);
  if (!app) {
    notFound();
  }
  return app;
}
