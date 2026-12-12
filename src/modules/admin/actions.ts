"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionContext, type UserRole } from "@/modules/auth/session";
import type { AiCapability, ApiEndpointProtocol } from "@/lib/ai-types";
import type {
  MiniAppAccessMode,
  MiniAppCategory,
  MiniAppIconName,
  MiniAppStatus,
} from "@/config/apps";

export interface AdminActionResult {
  error?: string;
  success?: string;
}

async function assertAdmin() {
  const session = await getSessionContext();
  if (!session || !session.isAdmin) {
    throw new Error("Bạn không có quyền quản trị (Admin).");
  }
  return session;
}

const VALID_CATEGORIES = new Set<MiniAppCategory>([
  "Workspace",
  "System",
  "Analytics",
  "Tools",
]);
const VALID_ICONS = new Set<MiniAppIconName>([
  "file-text",
  "layers",
  "bar-chart",
  "terminal",
  "box",
  "camera",
  "sparkles",
  "image",
  "scissors",
]);
const VALID_STATUSES = new Set<MiniAppStatus>([
  "active",
  "beta",
  "maintenance",
  "hidden",
]);
const VALID_ACCESS_MODES = new Set<MiniAppAccessMode>([
  "free",
  "auth_required",
]);
const VALID_PROTOCOLS = new Set<ApiEndpointProtocol>([
  "openai-images-edit",
  "openai-images-gen",
  "openai-chat",
  "gemini-native",
]);
const VALID_CAPABILITIES = new Set<AiCapability>(["image", "chat"]);

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

/* ==================== 1. MINI-APPS ACTIONS ==================== */

export async function createMiniAppAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  const name = String(formData.get("name") ?? "").trim();
  const shortDescription = String(formData.get("shortDescription") ?? "").trim();
  const rawCategory = String(formData.get("category") ?? "Workspace") as MiniAppCategory;
  const rawIcon = String(formData.get("icon") ?? "box") as MiniAppIconName;
  const rawStatus = String(formData.get("status") ?? "active") as MiniAppStatus;
  const rawAccessMode = String(formData.get("accessMode") ?? "free") as MiniAppAccessMode;
  const hrefInput = String(formData.get("href") ?? "").trim();
  const version = String(formData.get("version") ?? "0.1.0").trim() || "0.1.0";
  const sortOrder = Number(formData.get("sortOrder") ?? 10) || 0;
  const tags = parseTags(String(formData.get("tags") ?? ""));
  const aiModelIdRaw = String(formData.get("aiModelId") ?? "").trim();
  const modelOverrideRaw = String(formData.get("modelOverride") ?? "").trim();

  if (!slug || !name) {
    return { error: "Slug và tên mini-app là bắt buộc." };
  }

  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "Workspace";
  const icon = VALID_ICONS.has(rawIcon) ? rawIcon : "box";
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : "active";
  const accessMode = VALID_ACCESS_MODES.has(rawAccessMode)
    ? rawAccessMode
    : "free";
  const href = hrefInput || `/apps/${slug}`;
  const enabled = status !== "hidden";

  const supabase = await createClient();
  const { error } = await supabase.from("mini_apps").insert({
    slug,
    name,
    short_description: shortDescription,
    category,
    icon,
    href,
    status,
    enabled,
    version,
    tags,
    sort_order: sortOrder,
    ai_model_id: aiModelIdRaw || null,
    model_override: modelOverrideRaw || null,
    access_mode: accessMode,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: `Đã tạo mini-app "${name}".` };
}

export async function toggleMiniAppAction(
  id: string,
  nextEnabled: boolean
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("mini_apps")
    .update({
      enabled: nextEnabled,
      status: nextEnabled ? "active" : "hidden",
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: nextEnabled ? "Đã hiển thị mini-app." : "Đã ẩn mini-app." };
}

export async function updateMiniAppAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const shortDescription = String(formData.get("shortDescription") ?? "").trim();
  const rawCategory = String(formData.get("category") ?? "Workspace") as MiniAppCategory;
  const rawIcon = String(formData.get("icon") ?? "box") as MiniAppIconName;
  const rawStatus = String(formData.get("status") ?? "active") as MiniAppStatus;
  const rawAccessMode = String(formData.get("accessMode") ?? "free") as MiniAppAccessMode;
  const href = String(formData.get("href") ?? "").trim();
  const version = String(formData.get("version") ?? "0.1.0").trim() || "0.1.0";
  const sortOrder = Number(formData.get("sortOrder") ?? 0) || 0;
  const tags = parseTags(String(formData.get("tags") ?? ""));
  const aiModelIdRaw = String(formData.get("aiModelId") ?? "").trim();
  const modelOverrideRaw = String(formData.get("modelOverride") ?? "").trim();

  if (!id || !name || !href) {
    return { error: "Thiếu thông tin bắt buộc để cập nhật." };
  }

  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "Workspace";
  const icon = VALID_ICONS.has(rawIcon) ? rawIcon : "box";
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : "active";
  const accessMode = VALID_ACCESS_MODES.has(rawAccessMode)
    ? rawAccessMode
    : "free";
  const enabled = status !== "hidden";

  const supabase = await createClient();
  const { error } = await supabase
    .from("mini_apps")
    .update({
      name,
      short_description: shortDescription,
      category,
      icon,
      href,
      status,
      enabled,
      version,
      tags,
      sort_order: sortOrder,
      ai_model_id: aiModelIdRaw || null,
      model_override: modelOverrideRaw || null,
      access_mode: accessMode,
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: `Đã cập nhật "${name}".` };
}

export async function deleteMiniAppAction(id: string): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("mini_apps").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/", "layout");
  return { success: "Đã xóa mini-app." };
}

/* ==================== 2. AI PROVIDERS & MODELS ACTIONS ==================== */

export async function createProviderAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const name = String(formData.get("name") ?? "").trim();
  const slug = String(formData.get("slug") ?? "")
    .trim()
    .toLowerCase()
    .replace(/[^a-z0-9-]/g, "-");
  const baseUrl = String(formData.get("baseUrl") ?? "").trim();
  const authHeader =
    String(formData.get("authHeader") ?? "Authorization").trim() || "Authorization";
  const rawPrefix = String(formData.get("authPrefix") ?? "Bearer");
  const authPrefix = rawPrefix.trim() ? `${rawPrefix.trim()} ` : "";
  const notes = String(formData.get("notes") ?? "").trim();

  if (!name || !slug || !baseUrl) {
    return { error: "Tên, mã định danh (slug) và Base URL là bắt buộc." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("ai_providers").insert({
    slug,
    name,
    base_url: baseUrl,
    auth_header: authHeader,
    auth_prefix: authPrefix,
    notes,
    is_active: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã thêm nhà cung cấp "${name}".` };
}

export async function updateProviderAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const id = String(formData.get("id") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const baseUrl = String(formData.get("baseUrl") ?? "").trim();
  const authHeader =
    String(formData.get("authHeader") ?? "Authorization").trim() || "Authorization";
  const rawPrefix = String(formData.get("authPrefix") ?? "Bearer");
  const authPrefix = rawPrefix.trim() ? `${rawPrefix.trim()} ` : "";
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id || !name || !baseUrl) {
    return { error: "Thiếu thông tin bắt buộc của nhà cung cấp." };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_providers")
    .update({
      name,
      base_url: baseUrl,
      auth_header: authHeader,
      auth_prefix: authPrefix,
      notes,
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã cập nhật nhà cung cấp "${name}".` };
}

export async function toggleProviderAction(
  id: string,
  nextActive: boolean
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_providers")
    .update({ is_active: nextActive })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return {
    success: nextActive ? "Đã bật nhà cung cấp." : "Đã tạm tắt nhà cung cấp.",
  };
}

export async function deleteProviderAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("ai_providers").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã xóa nhà cung cấp cùng các model liên quan." };
}

export async function createAiModelAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const providerId = String(formData.get("providerId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const rawCapability = String(formData.get("capability") ?? "image") as AiCapability;
  const endpointPath = String(formData.get("endpointPath") ?? "/images/generations").trim();
  const rawProtocol = String(
    formData.get("protocol") ?? "openai-images-gen"
  ) as ApiEndpointProtocol;
  const modelId = String(formData.get("modelId") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!providerId || !name || !modelId) {
    return { error: "Vui lòng chọn Nhà cung cấp, điền Tên hiển thị và Mã Model." };
  }

  const capability = VALID_CAPABILITIES.has(rawCapability)
    ? rawCapability
    : "image";
  const protocol = VALID_PROTOCOLS.has(rawProtocol)
    ? rawProtocol
    : "openai-images-gen";

  const supabase = await createClient();
  const { error } = await supabase.from("ai_models").insert({
    provider_id: providerId,
    name,
    capability,
    endpoint_path: endpointPath,
    protocol,
    model_id: modelId,
    notes,
    is_active: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã thêm model "${name}".` };
}

export async function updateAiModelAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const id = String(formData.get("id") ?? "").trim();
  const providerId = String(formData.get("providerId") ?? "").trim();
  const name = String(formData.get("name") ?? "").trim();
  const rawCapability = String(formData.get("capability") ?? "image") as AiCapability;
  const endpointPath = String(formData.get("endpointPath") ?? "").trim();
  const rawProtocol = String(
    formData.get("protocol") ?? "openai-images-gen"
  ) as ApiEndpointProtocol;
  const modelId = String(formData.get("modelId") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id || !providerId || !name || !modelId) {
    return { error: "Thiếu thông tin bắt buộc để cập nhật model." };
  }

  const capability = VALID_CAPABILITIES.has(rawCapability)
    ? rawCapability
    : "image";
  const protocol = VALID_PROTOCOLS.has(rawProtocol)
    ? rawProtocol
    : "openai-images-gen";

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_models")
    .update({
      provider_id: providerId,
      name,
      capability,
      endpoint_path: endpointPath,
      protocol,
      model_id: modelId,
      notes,
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã cập nhật model "${name}".` };
}

export async function toggleAiModelAction(
  id: string,
  nextActive: boolean
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_models")
    .update({ is_active: nextActive })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: nextActive ? "Đã bật model." : "Đã tạm tắt model." };
}

export async function deleteAiModelAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("ai_models").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã xóa model." };
}

/* ==================== 3. DEDICATED API KEY VAULT ACTIONS ==================== */

export async function createVaultKeyAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const providerId = String(formData.get("providerId") ?? "").trim();
  const label = String(formData.get("label") ?? "").trim();
  const apiKey = String(formData.get("apiKey") ?? "").trim();
  const isDefault = formData.get("isDefault") === "on";
  const notes = String(formData.get("notes") ?? "").trim();

  if (!providerId || !label || !apiKey) {
    return { error: "Vui lòng chọn Nhà cung cấp, đặt Tên gợi nhớ và nhập API Key." };
  }

  const supabase = await createClient();

  if (isDefault) {
    await supabase
      .from("ai_keys")
      .update({ is_default: false })
      .eq("provider_id", providerId);
  }

  const { error } = await supabase.from("ai_keys").insert({
    provider_id: providerId,
    label,
    api_key: apiKey,
    is_default: isDefault,
    is_active: true,
    notes,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã lưu "${label}" vào Kho API Keys.` };
}

export async function setVaultKeyDefaultAction(
  keyId: string,
  providerId: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  await supabase
    .from("ai_keys")
    .update({ is_default: false })
    .eq("provider_id", providerId);

  const { error } = await supabase
    .from("ai_keys")
    .update({ is_default: true, is_active: true })
    .eq("id", keyId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã đặt làm API Key mặc định cho nhà cung cấp." };
}

export async function toggleVaultKeyAction(
  keyId: string,
  nextActive: boolean
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("ai_keys")
    .update({ is_active: nextActive })
    .eq("id", keyId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: nextActive ? "Đã kích hoạt API Key." : "Đã tạm khóa API Key." };
}

export async function deleteVaultKeyAction(
  keyId: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("ai_keys").delete().eq("id", keyId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã xóa API Key khỏi kho lưu trữ." };
}

export async function testVaultKeyAction(
  keyId: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { data: keyRow, error } = await supabase
    .from("ai_keys")
    .select("id, label, api_key, provider_id")
    .eq("id", keyId)
    .maybeSingle();

  if (error || !keyRow) {
    return { error: "Không tìm thấy API Key cần kiểm tra." };
  }

  const { data: prov } = await supabase
    .from("ai_providers")
    .select("name, base_url, auth_header, auth_prefix")
    .eq("id", keyRow.provider_id)
    .maybeSingle();

  if (!prov) {
    return { error: "Không tìm thấy cấu hình Nhà cung cấp." };
  }

  const cleanBase = prov.base_url.trim().replace(/\/+$/, "");
  const probeUrl = `${cleanBase}/models`;
  const cleanPrefix = (prov.auth_prefix ?? "").trim();
  const authVal = cleanPrefix
    ? `${cleanPrefix} ${keyRow.api_key.trim()}`
    : keyRow.api_key.trim();

  try {
    const res = await fetch(probeUrl, {
      method: "GET",
      headers: {
        [prov.auth_header || "Authorization"]: authVal,
      },
      signal: AbortSignal.timeout(12_000),
    });

    if (res.ok) {
      return {
        success: `Kết nối "${keyRow.label}" tới ${prov.name} thành công (HTTP ${res.status}).`,
      };
    }

    const txt = (await res.text()).slice(0, 160);
    return {
      error: `Key "${keyRow.label}" phản hồi HTTP ${res.status} tại ${probeUrl}: ${txt}`,
    };
  } catch (err) {
    return {
      error:
        err instanceof Error
          ? `Không thể kết nối ${probeUrl}: ${err.message}`
          : "Lỗi kết nối khi kiểm tra API Key.",
    };
  }
}

/* ==================== 4. USER ACCESS, QUOTA & PER-USER KEY ASSIGNMENT ==================== */

export async function updateUserAccessAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  let session;
  try {
    session = await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const profileId = String(formData.get("profileId") ?? "").trim();
  const nextRole = String(formData.get("role") ?? "member") as UserRole;
  const aiEnabled = formData.get("aiEnabled") === "on";
  const quotaRaw = String(formData.get("aiQuotaLimit") ?? "").trim();
  const aiQuotaLimit = quotaRaw === "" ? null : Number(quotaRaw);

  if (!profileId || (nextRole !== "admin" && nextRole !== "member")) {
    return { error: "Thông tin tài khoản không hợp lệ." };
  }

  if (
    aiQuotaLimit !== null &&
    (!Number.isFinite(aiQuotaLimit) || aiQuotaLimit < 0)
  ) {
    return { error: "Hạn mức lượt dùng phải là số không âm hoặc để trống." };
  }

  const supabase = await createClient();

  if (profileId === session.userId && nextRole !== "admin") {
    const { count } = await supabase
      .from("profiles")
      .select("id", { count: "exact", head: true })
      .eq("role", "admin");

    if ((count ?? 0) <= 1) {
      return {
        error: "Không thể hạ quyền của chính bạn khi hệ thống chỉ còn 1 Admin.",
      };
    }
  }

  const { error: profErr } = await supabase
    .from("profiles")
    .update({
      role: nextRole,
      ai_enabled: nextRole === "admin" ? true : aiEnabled,
      ai_quota_limit: aiQuotaLimit,
    })
    .eq("id", profileId);

  if (profErr) {
    return { error: profErr.message };
  }

  // Sync per-provider key assignments (`providerKey_<providerId>`)
  for (const [field, val] of formData.entries()) {
    if (!field.startsWith("providerKey_")) continue;
    const providerId = field.slice("providerKey_".length);
    const chosenKeyId = String(val ?? "").trim();

    if (!chosenKeyId) {
      await supabase
        .from("user_provider_keys")
        .delete()
        .eq("user_id", profileId)
        .eq("provider_id", providerId);
    } else {
      const { error: upErr } = await supabase
        .from("user_provider_keys")
        .upsert(
          {
            user_id: profileId,
            provider_id: providerId,
            ai_key_id: chosenKeyId,
          },
          { onConflict: "user_id,provider_id" }
        );
      if (upErr) {
        return { error: upErr.message };
      }
    }
  }

  revalidatePath("/admin");
  return { success: "Đã cập nhật quyền AI, hạn mức và cấu hình cấp Key cho tài khoản." };
}

export async function resetUserQuotaAction(
  profileId: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("profiles")
    .update({ ai_quota_used: 0 })
    .eq("id", profileId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã đặt lại số lượt sử dụng của tài khoản về 0." };
}
