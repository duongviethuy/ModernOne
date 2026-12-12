import type { Metadata } from "next";
import { headers } from "next/headers";
import { requireAppEnabled } from "@/lib/app-guard";
import { resolveUserAppExecution } from "@/lib/ai-provider";
import { stripAppSubdomainFromHost } from "@/lib/subdomain";
import { getSessionContext } from "@/modules/auth/session";
import { ImageGenView } from "@/modules/image-gen/ImageGenView";

export const metadata: Metadata = {
  title: "Tạo Hình Ảnh",
  description:
    "Tạo hình ảnh từ mô tả văn bản bằng AI — chọn tỷ lệ khung hình, phong cách và tải về sắc nét.",
};

export default async function ImageGenPage() {
  await requireAppEnabled("image-gen");

  const [session, exec, headerList] = await Promise.all([
    getSessionContext(),
    resolveUserAppExecution("image-gen"),
    headers(),
  ]);

  const host =
    headerList.get("x-forwarded-host") ??
    headerList.get("host") ??
    "app.modern.io.vn";
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");
  const adminUsersUrl = `${proto}://${stripAppSubdomainFromHost(host)}/admin?section=users`;

  return (
    <ImageGenView
      isReady={exec.allowed}
      setupError={exec.allowed ? null : exec.errorMessage}
      isAdmin={session?.isAdmin ?? false}
      adminUsersUrl={adminUsersUrl}
    />
  );
}
