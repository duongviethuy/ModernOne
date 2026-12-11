"use server";

import { randomBytes } from "crypto";
import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionContext, type UserRole } from "@/modules/auth/session";
import type { ApiEndpointProtocol } from "@/lib/ai-provider";
import type {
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
]);
const VALID_STATUSES = new Set<MiniAppStatus>([
  "active",
  "beta",
  "maintenance",
  "hidden",
]);
const VALID_PROTOCOLS = new Set<ApiEndpointProtocol>([
  "openai-images-edit",
  "openai-images-gen",
  "openai-chat",
  "gemini-native",
]);

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
}

function generateModernApiKey(): string {
  return `mo_live_${randomBytes(18).toString("hex")}`;
}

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
  const hrefInput = String(formData.get("href") ?? "").trim();
  const version = String(formData.get("version") ?? "0.1.0").trim() || "0.1.0";
  const sortOrder = Number(formData.get("sortOrder") ?? 10) || 0;
  const tags = parseTags(String(formData.get("tags") ?? ""));
  const endpointIdRaw = String(formData.get("endpointId") ?? "").trim();
  const modelOverrideRaw = String(formData.get("modelOverride") ?? "").trim();

  if (!slug || !name) {
    return { error: "Slug và tên mini-app là bắt buộc." };
  }

  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "Workspace";
  const icon = VALID_ICONS.has(rawIcon) ? rawIcon : "box";
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : "active";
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
    endpoint_id: endpointIdRaw || null,
    model_override: modelOverrideRaw || null,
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
  const href = String(formData.get("href") ?? "").trim();
  const version = String(formData.get("version") ?? "0.1.0").trim() || "0.1.0";
  const sortOrder = Number(formData.get("sortOrder") ?? 0) || 0;
  const tags = parseTags(String(formData.get("tags") ?? ""));
  const endpointIdRaw = String(formData.get("endpointId") ?? "").trim();
  const modelOverrideRaw = String(formData.get("modelOverride") ?? "").trim();

  if (!id || !name || !href) {
    return { error: "Thiếu thông tin bắt buộc để cập nhật." };
  }

  const category = VALID_CATEGORIES.has(rawCategory) ? rawCategory : "Workspace";
  const icon = VALID_ICONS.has(rawIcon) ? rawIcon : "box";
  const status = VALID_STATUSES.has(rawStatus) ? rawStatus : "active";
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
      endpoint_id: endpointIdRaw || null,
      model_override: modelOverrideRaw || null,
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

export async function updateUserRoleAction(
  profileId: string,
  nextRole: UserRole
): Promise<AdminActionResult> {
  let session;
  try {
    session = await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  if (nextRole !== "admin" && nextRole !== "member") {
    return { error: "Vai trò không hợp lệ." };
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

  const { error } = await supabase
    .from("profiles")
    .update({ role: nextRole })
    .eq("id", profileId);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã cập nhật quyền người dùng." };
}

/* ==================== API ENDPOINTS ACTIONS ==================== */

export async function createEndpointAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const name = String(formData.get("name") ?? "").trim();
  const provider = String(formData.get("provider") ?? "woku").trim() || "woku";
  const baseUrl = String(formData.get("baseUrl") ?? "").trim();
  const endpointPath = String(formData.get("endpointPath") ?? "/images/edits").trim();
  const rawProtocol = String(
    formData.get("protocol") ?? "openai-images-edit"
  ) as ApiEndpointProtocol;
  const defaultModel = String(formData.get("defaultModel") ?? "gpt-image-2").trim();
  const authHeader = String(formData.get("authHeader") ?? "Authorization").trim() || "Authorization";
  const authPrefix = String(formData.get("authPrefix") ?? "Bearer ");
  const providerApiKey = String(formData.get("providerApiKey") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!name || !baseUrl || !defaultModel) {
    return { error: "Tên endpoint, Base URL và Model mặc định là bắt buộc." };
  }

  const protocol = VALID_PROTOCOLS.has(rawProtocol)
    ? rawProtocol
    : "openai-images-edit";

  const supabase = await createClient();
  const { error } = await supabase.from("api_endpoints").insert({
    name,
    provider,
    base_url: baseUrl,
    endpoint_path: endpointPath,
    protocol,
    default_model: defaultModel,
    auth_header: authHeader,
    auth_prefix: authPrefix,
    provider_api_key: providerApiKey,
    notes,
    is_active: true,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã thêm endpoint "${name}".` };
}

export async function updateEndpointAction(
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
  const provider = String(formData.get("provider") ?? "woku").trim() || "woku";
  const baseUrl = String(formData.get("baseUrl") ?? "").trim();
  const endpointPath = String(formData.get("endpointPath") ?? "").trim();
  const rawProtocol = String(
    formData.get("protocol") ?? "openai-images-edit"
  ) as ApiEndpointProtocol;
  const defaultModel = String(formData.get("defaultModel") ?? "").trim();
  const authHeader = String(formData.get("authHeader") ?? "Authorization").trim() || "Authorization";
  const authPrefix = String(formData.get("authPrefix") ?? "Bearer ");
  const providerApiKey = String(formData.get("providerApiKey") ?? "").trim();
  const notes = String(formData.get("notes") ?? "").trim();

  if (!id || !name || !baseUrl || !defaultModel) {
    return { error: "Thiếu thông tin bắt buộc để cập nhật endpoint." };
  }

  const protocol = VALID_PROTOCOLS.has(rawProtocol)
    ? rawProtocol
    : "openai-images-edit";

  const supabase = await createClient();
  const { error } = await supabase
    .from("api_endpoints")
    .update({
      name,
      provider,
      base_url: baseUrl,
      endpoint_path: endpointPath,
      protocol,
      default_model: defaultModel,
      auth_header: authHeader,
      auth_prefix: authPrefix,
      provider_api_key: providerApiKey,
      notes,
    })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã cập nhật endpoint "${name}".` };
}

export async function toggleEndpointAction(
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
    .from("api_endpoints")
    .update({ is_active: nextActive })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: nextActive ? "Đã bật endpoint." : "Đã tắt endpoint." };
}

export async function deleteEndpointAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("api_endpoints").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã xóa endpoint." };
}

/* ==================== API KEYS ACTIONS ==================== */

export async function createApiKeyAction(
  _prev: AdminActionResult,
  formData: FormData
): Promise<AdminActionResult> {
  let session;
  try {
    session = await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const label = String(formData.get("label") ?? "").trim();
  const accessKeyInput = String(formData.get("accessKey") ?? "").trim();
  const providerApiKey = String(formData.get("providerApiKey") ?? "").trim();
  const miniAppIdRaw = String(formData.get("miniAppId") ?? "").trim();
  const usageLimitRaw = String(formData.get("usageLimit") ?? "").trim();

  if (!label) {
    return { error: "Tên người dùng / nhãn API key là bắt buộc." };
  }

  const accessKey = accessKeyInput || generateModernApiKey();
  const usageLimit = usageLimitRaw ? Number(usageLimitRaw) : null;
  if (usageLimit !== null && (!Number.isFinite(usageLimit) || usageLimit <= 0)) {
    return { error: "Giới hạn lượt dùng phải là số nguyên dương hoặc để trống." };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("api_keys").insert({
    label,
    access_key: accessKey,
    provider_api_key: providerApiKey,
    mini_app_id: miniAppIdRaw || null,
    usage_limit: usageLimit,
    is_active: true,
    created_by: session.userId,
  });

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: `Đã cấp API key cho "${label}": ${accessKey}` };
}

export async function toggleApiKeyAction(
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
    .from("api_keys")
    .update({ is_active: nextActive })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: nextActive ? "Đã mở khóa API key." : "Đã khóa API key." };
}

export async function resetApiKeyUsageAction(
  id: string
): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("api_keys")
    .update({ usage_count: 0 })
    .eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã đặt lại số lượt sử dụng về 0." };
}

export async function deleteApiKeyAction(id: string): Promise<AdminActionResult> {
  try {
    await assertAdmin();
  } catch (err) {
    return { error: err instanceof Error ? err.message : "Unauthorized" };
  }

  const supabase = await createClient();
  const { error } = await supabase.from("api_keys").delete().eq("id", id);

  if (error) {
    return { error: error.message };
  }

  revalidatePath("/admin");
  return { success: "Đã xóa API key." };
}
