import type { Metadata } from "next";
import { requireAppEnabled } from "@/lib/app-guard";
import { IdPhotoView } from "@/modules/id-photo/IdPhotoView";

export const metadata: Metadata = {
  title: "Ảnh Thẻ AI",
  description:
    "Tạo ảnh thẻ đẹp tự nhiên chuẩn studio: đổi nền, trang phục, làm đẹp và căn tỷ lệ chuẩn.",
};

export default async function IdPhotoPage() {
  await requireAppEnabled("id-photo");
  return <IdPhotoView />;
}
