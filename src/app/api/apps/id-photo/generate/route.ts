import { NextResponse, type NextRequest } from "next/server";
import {
  executeImageGeneration,
  resolveAppExecution,
} from "@/lib/ai-provider";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  const accessKey =
    request.headers.get("x-modern-api-key")?.trim() ||
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "").trim() ||
    "";

  if (!accessKey) {
    return NextResponse.json(
      { error: "Vui lòng nhập API Key được cấp để sử dụng." },
      { status: 401 }
    );
  }

  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu gửi lên không hợp lệ (cần multipart/form-data)." },
      { status: 400 }
    );
  }

  const prompt = String(formData.get("prompt") ?? "").trim();
  const size = String(formData.get("size") ?? "1024x1536").trim();
  const imageEntry = formData.get("image");
  const imageFile = imageEntry instanceof File ? imageEntry : null;

  if (!prompt || !imageFile) {
    return NextResponse.json(
      { error: "Thiếu ảnh chân dung hoặc prompt xử lý." },
      { status: 400 }
    );
  }

  const exec = await resolveAppExecution("id-photo", accessKey, true);
  if (!exec.allowed) {
    const status =
      exec.errorCode === "MISSING_KEY" ||
      exec.errorCode === "INVALID_KEY" ||
      exec.errorCode === "KEY_REVOKED" ||
      exec.errorCode === "KEY_EXPIRED"
        ? 401
        : exec.errorCode === "QUOTA_EXCEEDED"
          ? 429
          : exec.errorCode === "KEY_SCOPE_MISMATCH"
            ? 403
            : 503;

    return NextResponse.json(
      {
        error: exec.errorMessage || "Không thể xác thực yêu cầu.",
        code: exec.errorCode,
      },
      { status }
    );
  }

  try {
    const result = await executeImageGeneration(exec, {
      prompt,
      imageFile,
      size,
      signal: request.signal,
    });

    return NextResponse.json({
      image: result.image,
      model: exec.model,
      endpoint: exec.endpointName,
      usage: {
        count: exec.usageCount,
        limit: exec.usageLimit,
      },
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Không thể xử lý ảnh từ nhà cung cấp API.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
