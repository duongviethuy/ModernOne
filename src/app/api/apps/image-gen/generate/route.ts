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

  const exec = await resolveUserAppExecution("image-gen");
  if (!exec.allowed) {
    const status =
      exec.errorCode === "AUTH_REQUIRED"
        ? 401
        : exec.errorCode === "MISSING_API_KEY"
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
      endpoint: exec.endpointName,
    });
  } catch (err) {
    const message =
      err instanceof Error
        ? err.message
        : "Không thể tạo hình ảnh từ nhà cung cấp API.";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}
