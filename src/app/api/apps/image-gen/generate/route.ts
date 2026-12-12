import { NextResponse, type NextRequest } from "next/server";
import {
  executeImageGeneration,
  resolveUserAppExecution,
} from "@/lib/ai-provider";

export const maxDuration = 300;

export async function POST(request: NextRequest) {
  let body: { prompt?: string; size?: string };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Dữ liệu JSON không hợp lệ." },
      { status: 400 }
    );
  }

  const prompt = String(body?.prompt ?? "").trim();
  const size = String(body?.size ?? "1024x1024").trim();

  if (!prompt) {
    return NextResponse.json(
      { error: "Vui lòng nhập mô tả hình ảnh cần tạo." },
      { status: 400 }
    );
  }

  const exec = await resolveUserAppExecution("image-gen", true);
  if (!exec.allowed) {
    const status =
      exec.errorCode === "AUTH_REQUIRED"
        ? 401
        : exec.errorCode === "QUOTA_EXCEEDED"
          ? 429
          : exec.errorCode === "MISSING_API_KEY" ||
              exec.errorCode === "USER_AI_DISABLED"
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
      size,
      signal: request.signal,
    });

    return NextResponse.json({
      image: result.image,
      model: exec.model,
      endpoint: exec.providerName,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Không thể tạo hình ảnh từ nhà cung cấp API.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
