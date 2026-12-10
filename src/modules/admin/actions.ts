"use server";

import { revalidatePath } from "next/cache";
import { createClient } from "@/lib/supabase/server";
import { getSessionContext, type UserRole } from "@/modules/auth/session";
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
]);
const VALID_STATUSES = new Set<MiniAppStatus>([
  "active",
  "beta",
  "maintenance",
  "hidden",
]);

function parseTags(raw: string): string[] {
  return raw
    .split(",")
    .map((t) => t.trim())
    .filter(Boolean);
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
