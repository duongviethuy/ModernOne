import type { Metadata } from "next";
import { requireAppEnabled } from "@/lib/app-guard";

export const metadata: Metadata = {
  title: "Analytics",
};

export default async function AnalyticsPage() {
  // Kiểm tra trạng thái trực tiếp từ Supabase (`public.mini_apps`).
  // Bật trong /admin là truy cập được ngay, ẩn đi là trả về 404.
  await requireAppEnabled("analytics");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted">
        Module · Analytics
      </p>
      <h1 className="mt-1 text-2xl font-semibold tracking-tight text-foreground">
        Analytics
      </h1>
      <p className="mt-2 text-sm text-muted">
        Module này vừa được bật từ trang Admin Console.
      </p>
    </div>
  );
}
