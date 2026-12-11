import type { Metadata } from "next";
import { headers } from "next/headers";
import { requireAppEnabled } from "@/lib/app-guard";
import { resolveUserAppExecution } from "@/lib/ai-provider";
import { stripAppSubdomainFromHost } from "@/lib/subdomain";
import { getSessionContext } from "@/modules/auth/session";
import { IdPhotoView } from "@/modules/id-photo/IdPhotoView";

export const metadata: Metadata = {
  title: "Ảnh Thẻ AI",
  description:
    "Tạo ảnh thẻ đẹp tự nhiên chuẩn studio: đổi nền, trang phục, làm đẹp và căn tỷ lệ chuẩn.",
};

export default async function IdPhotoPage() {
  await requireAppEnabled("id-photo");

  const [session, exec, headerList] = await Promise.all([
    getSessionContext(),
    resolveUserAppExecution("id-photo"),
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
    <IdPhotoView
      isReady={exec.allowed}
      setupError={exec.allowed ? null : exec.errorMessage}
      endpointLabel={
        exec.endpointName
          ? `${exec.endpointName}${exec.model ? ` · ${exec.model}` : ""}`
          : null
      }
      isAdmin={session?.isAdmin ?? false}
      adminUsersUrl={adminUsersUrl}
    />
  );
}
