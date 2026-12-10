import type { Metadata } from "next";
import { requireAppEnabled } from "@/lib/app-guard";

export const metadata: Metadata = {
  title: "Analytics",
};

export default function AnalyticsPage() {
  // Đang đặt enabled: false / status: "hidden" trong src/config/apps.ts
  // nên truy cập trực tiếp sẽ tự động trả về 404.
  requireAppEnabled("analytics");

  return (
    <div className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <h1 className="text-2xl font-semibold">Analytics</h1>
    </div>
  );
}
