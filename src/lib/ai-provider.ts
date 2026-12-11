import { createClient } from "@/lib/supabase/server";

export type ApiEndpointProtocol =
  | "openai-images-edit"
  | "openai-images-gen"
  | "openai-chat"
  | "gemini-native";

export interface ApiEndpointConfig {
  id: string;
  name: string;
  provider: string;
  baseUrl: string;
  endpointPath: string;
  protocol: ApiEndpointProtocol;
  defaultModel: string;
  authHeader: string;
  authPrefix: string;
  providerApiKey: string;
  isActive: boolean;
  notes: string;
  createdAt?: string;
}

export interface ApiKeyRecord {
  id: string;
  label: string;
  accessKey: string;
  providerApiKey: string;
  miniAppId: string | null;
  isActive: boolean;
  usageCount: number;
  usageLimit: number | null;
  lastUsedAt: string | null;
  expiresAt: string | null;
  createdAt?: string;
}

export interface ResolvedAppExecution {
  allowed: boolean;
  errorCode: string | null;
  errorMessage: string | null;
  keyId: string | null;
  keyLabel: string | null;
  endpointId: string | null;
  endpointName: string | null;
  provider: string | null;
  baseUrl: string | null;
  endpointPath: string | null;
  protocol: ApiEndpointProtocol | null;
  model: string | null;
  authHeader: string | null;
  authPrefix: string | null;
  resolvedProviderKey: string | null;
  usageCount: number | null;
  usageLimit: number | null;
}

interface ResolveRpcRow {
  allowed: boolean;
  error_code: string | null;
  error_message: string | null;
  key_id: string | null;
  key_label: string | null;
  endpoint_id: string | null;
  endpoint_name: string | null;
  provider: string | null;
  base_url: string | null;
  endpoint_path: string | null;
  protocol: ApiEndpointProtocol | null;
  model: string | null;
  auth_header: string | null;
  auth_prefix: string | null;
  resolved_provider_key: string | null;
  usage_count: number | null;
  usage_limit: number | null;
}

export async function resolveAppExecution(
  appSlug: string,
  accessKey: string,
  consume = true
): Promise<ResolvedAppExecution> {
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("resolve_app_execution", {
    p_app_slug: appSlug,
    p_access_key: accessKey,
    p_consume: consume,
  });

  if (error || !Array.isArray(data) || data.length === 0) {
    return {
      allowed: false,
      errorCode: "RPC_ERROR",
      errorMessage:
        error?.message || "Không thể xác thực API Key với hệ thống.",
      keyId: null,
      keyLabel: null,
      endpointId: null,
      endpointName: null,
      provider: null,
      baseUrl: null,
      endpointPath: null,
      protocol: null,
      model: null,
      authHeader: null,
      authPrefix: null,
      resolvedProviderKey: null,
      usageCount: null,
      usageLimit: null,
    };
  }

  const row = data[0] as ResolveRpcRow;
  return {
    allowed: row.allowed,
    errorCode: row.error_code,
    errorMessage: row.error_message,
    keyId: row.key_id,
    keyLabel: row.key_label,
    endpointId: row.endpoint_id,
    endpointName: row.endpoint_name,
    provider: row.provider,
    baseUrl: row.base_url,
    endpointPath: row.endpoint_path,
    protocol: row.protocol,
    model: row.model,
    authHeader: row.auth_header,
    authPrefix: row.auth_prefix,
    resolvedProviderKey: row.resolved_provider_key,
    usageCount: row.usage_count,
    usageLimit: row.usage_limit,
  };
}

export function buildEndpointUrl(
  baseUrl: string,
  endpointPath: string,
  model: string
): string {
  const cleanBase = baseUrl.trim().replace(/\/+$/, "");
  const cleanPath = endpointPath
    .trim()
    .replace(/\{model\}/g, encodeURIComponent(model));
  if (!cleanPath) return cleanBase;
  return `${cleanBase}${cleanPath.startsWith("/") ? cleanPath : `/${cleanPath}`}`;
}

function extractImageFromChatContent(content: unknown): string | null {
  if (typeof content === "string") {
    const dataUriMatch = content.match(
      /data:image\/[a-zA-Z0-9.+-]+;base64,[A-Za-z0-9+/=]+/
    );
    if (dataUriMatch) return dataUriMatch[0];

    const mdUrlMatch = content.match(/!\[[^\]]*\]\((https?:\/\/[^\s)]+)\)/);
    if (mdUrlMatch) return mdUrlMatch[1];

    const rawUrlMatch = content.match(
      /(https?:\/\/[^\s"'<>]+\.(?:png|jpg|jpeg|webp)(?:\?[^\s"'<>]*)?)/i
    );
    if (rawUrlMatch) return rawUrlMatch[1];
    return null;
  }

  if (Array.isArray(content)) {
    for (const part of content) {
      if (part && typeof part === "object") {
        const obj = part as Record<string, unknown>;
        if (
          obj.type === "image_url" &&
          obj.image_url &&
          typeof obj.image_url === "object"
        ) {
          const url = (obj.image_url as Record<string, unknown>).url;
          if (typeof url === "string" && url) return url;
        }
        if (typeof obj.text === "string") {
          const nested = extractImageFromChatContent(obj.text);
          if (nested) return nested;
        }
      }
    }
  }
  return null;
}

export async function executeImageGeneration(
  exec: ResolvedAppExecution,
  params: {
    prompt: string;
    imageFile?: File | null;
    size?: string;
    signal?: AbortSignal;
  }
): Promise<{ image: string; rawText?: string }> {
  const baseUrl = exec.baseUrl;
  const endpointPath = exec.endpointPath ?? "";
  const protocol = exec.protocol ?? "openai-images-edit";
  const model = exec.model ?? "gpt-image-2";
  const authHeader = exec.authHeader || "Authorization";
  const authPrefix = exec.authPrefix ?? "Bearer ";
  const apiKey = exec.resolvedProviderKey;

  if (!baseUrl || !apiKey) {
    throw new Error(
      "Thiếu cấu hình Endpoint URL hoặc Provider API Key trong Admin."
    );
  }

  const targetUrl = buildEndpointUrl(baseUrl, endpointPath, model);
  const authValue = `${authPrefix}${apiKey}`;

  // 1. OpenAI-compatible Image Edits (multipart/form-data) — e.g. Woku Shop gpt-image-2
  if (protocol === "openai-images-edit") {
    const form = new FormData();
    form.append("model", model);
    form.append("prompt", params.prompt);
    form.append("n", "1");
    if (params.size) form.append("size", params.size);
    if (params.imageFile) {
      form.append(
        "image",
        params.imageFile,
        params.imageFile.name || "portrait.jpg"
      );
    }

    const res = await fetch(targetUrl, {
      method: "POST",
      headers: { [authHeader]: authValue },
      body: form,
      signal: params.signal,
    });

    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(extractUpstreamError(data, res.status));
    }

    const first = data?.data?.[0];
    if (first?.b64_json) {
      return { image: `data:image/png;base64,${first.b64_json}` };
    }
    if (first?.url) {
      return { image: String(first.url) };
    }
    throw new Error("Nhà cung cấp không trả về dữ liệu ảnh hợp lệ.");
  }

  // 2. OpenAI-compatible Image Generations (JSON)
  if (protocol === "openai-images-gen") {
    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        [authHeader]: authValue,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        prompt: params.prompt,
        n: 1,
        ...(params.size ? { size: params.size } : {}),
      }),
      signal: params.signal,
    });

    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(extractUpstreamError(data, res.status));
    }

    const first = data?.data?.[0];
    if (first?.b64_json) {
      return { image: `data:image/png;base64,${first.b64_json}` };
    }
    if (first?.url) {
      return { image: String(first.url) };
    }
    throw new Error("Nhà cung cấp không trả về dữ liệu ảnh hợp lệ.");
  }

  // 3. OpenAI-compatible Chat Completions (e.g. Woku Shop gemini-nano-banana-2.1)
  if (protocol === "openai-chat") {
    const contentParts: Array<Record<string, unknown>> = [
      { type: "text", text: params.prompt },
    ];
    if (params.imageFile) {
      const buf = Buffer.from(await params.imageFile.arrayBuffer());
      const mime = params.imageFile.type || "image/jpeg";
      contentParts.push({
        type: "image_url",
        image_url: { url: `data:${mime};base64,${buf.toString("base64")}` },
      });
    }

    const res = await fetch(targetUrl, {
      method: "POST",
      headers: {
        [authHeader]: authValue,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        model,
        messages: [{ role: "user", content: contentParts }],
      }),
      signal: params.signal,
    });

    const data = await parseJsonSafe(res);
    if (!res.ok) {
      throw new Error(extractUpstreamError(data, res.status));
    }

    const message = data?.choices?.[0]?.message;
    const fromImages = message?.images?.[0]?.image_url?.url;
    if (typeof fromImages === "string" && fromImages) {
      return { image: fromImages };
    }

    const extracted = extractImageFromChatContent(message?.content);
    if (extracted) {
      return { image: extracted };
    }

    const fallbackText =
      typeof message?.content === "string" ? message.content.slice(0, 300) : "";
    throw new Error(
      fallbackText
        ? `Model không trả về ảnh: ${fallbackText}`
        : "Model không trả về ảnh trong phản hồi."
    );
  }

  // 4. Gemini Native generateContent
  const parts: Array<Record<string, unknown>> = [{ text: params.prompt }];
  if (params.imageFile) {
    const buf = Buffer.from(await params.imageFile.arrayBuffer());
    const mime = params.imageFile.type || "image/jpeg";
    parts.push({
      inlineData: {
        mimeType: mime,
        data: buf.toString("base64"),
      },
    });
  }

  const res = await fetch(targetUrl, {
    method: "POST",
    headers: {
      [authHeader]: authValue,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      contents: [{ parts }],
      generationConfig: {
        responseModalities: ["IMAGE", "TEXT"],
      },
    }),
    signal: params.signal,
  });

  const data = await parseJsonSafe(res);
  if (!res.ok) {
    throw new Error(extractUpstreamError(data, res.status));
  }

  const candidateParts = data?.candidates?.[0]?.content?.parts;
  if (Array.isArray(candidateParts)) {
    for (const part of candidateParts) {
      const inline = part?.inlineData ?? part?.inline_data;
      if (inline?.data) {
        const mime = inline.mimeType || inline.mime_type || "image/png";
        return { image: `data:${mime};base64,${inline.data}` };
      }
    }
  }

  throw new Error("Gemini endpoint không trả về dữ liệu ảnh.");
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
async function parseJsonSafe(res: Response): Promise<any> {
  const text = await res.text();
  try {
    return JSON.parse(text);
  } catch {
    return { rawText: text };
  }
}

// eslint-disable-next-line @typescript-eslint/no-explicit-any
function extractUpstreamError(data: any, status: number): string {
  const msg =
    data?.error?.message ||
    (typeof data?.error === "string" ? data.error : null) ||
    data?.message ||
    (typeof data?.rawText === "string" ? data.rawText.slice(0, 220) : null);
  return msg || `Nhà cung cấp API trả về lỗi HTTP ${status}.`;
}
