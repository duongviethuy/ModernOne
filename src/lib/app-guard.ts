import { notFound } from "next/navigation";
import {
  getAppBySlugFromDB,
  isAppAccessibleFromDB,
  type MiniAppConfig,
} from "@/config/apps";

/**
 * Gọi ở đầu Server Component của mỗi mini-app.
 * Đọc trạng thái trực tiếp từ Supabase (`public.mini_apps`).
 * Nếu mini-app bị ẩn hoặc tắt trong trang Admin, truy cập URL sẽ trả về 404 ngay lập tức.
 */
export async function requireAppEnabled(slug: string): Promise<MiniAppConfig> {
  const accessible = await isAppAccessibleFromDB(slug);
  if (!accessible) {
    notFound();
  }
  const app = await getAppBySlugFromDB(slug);
  if (!app) {
    notFound();
  }
  return app;
}
