import type { Metadata } from "next";
import { requireAppEnabled } from "@/lib/app-guard";
import { BgRemoverView } from "@/modules/bg-remover/BgRemoverView";

export const metadata: Metadata = {
  title: "Xóa Nền AI",
  description:
    "Tách nền ảnh khớp từng pixel ngay trên trình duyệt, không biến dạng ảnh gốc, đổi màu nền và xuất PNG trong suốt.",
};

export default async function BgRemoverPage() {
  await requireAppEnabled("bg-remover");
  return <BgRemoverView />;
}
