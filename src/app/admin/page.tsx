import type { Metadata } from "next";
import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { Lock, LogOut } from "lucide-react";
import { getAllAppsFromDB } from "@/config/apps";
import { createClient } from "@/lib/supabase/server";
import { buildAppSubdomainHost } from "@/lib/subdomain";
import { signOutAction } from "@/modules/auth/actions";
import { getSessionContext, type UserProfile } from "@/modules/auth/session";
import { AdminView, type AdminSection } from "@/modules/admin/AdminView";
import type {
  AiCapability,
  AiKeyVaultItem,
  AiModelConfig,
  AiProviderConfig,
  ApiEndpointProtocol,
  UserProviderKeyAssignment,
} from "@/lib/ai-types";

export const metadata: Metadata = {
  title: "Quản trị | Modern One",
};

export default async function AdminPage({
  searchParams,
}: {
  searchParams: Promise<{ section?: string }>;
}) {
  const session = await getSessionContext();

  if (!session) {
    redirect("/login?next=/admin");
  }

  if (!session.isAdmin) {
    return (
      <div className="mx-auto flex min-h-screen max-w-lg flex-col items-center justify-center px-4 text-center">
        <div className="flex flex-col items-center rounded-2xl border border-border bg-surface-elevated p-8">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-border bg-surface text-foreground">
            <Lock className="h-5 w-5" />
          </div>
          <h1 className="mt-4 text-xl font-semibold tracking-tight text-foreground">
            Tài khoản chưa có quyền Admin
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Bạn đang đăng nhập bằng{" "}
            <span className="font-mono text-foreground">{session.email}</span>{" "}
            (vai trò{" "}
            <code className="font-mono text-foreground">
              {session.profile?.role ?? "member"}
            </code>
            ). Vui lòng liên hệ quản trị viên để được cấp quyền.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover"
            >
              Về trang chủ
            </Link>
            <form action={signOutAction}>
              <button
                type="submit"
                className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-4 text-xs font-medium text-accent-foreground hover:opacity-90 cursor-pointer"
              >
                <LogOut className="h-3.5 w-3.5" />
                Đăng xuất
              </button>
            </form>
          </div>
        </div>
      </div>
    );
  }

  const supabase = await createClient();
  const [
    params,
    headerList,
    apps,
    { data: profiles },
    { data: rawProviders },
    { data: rawModels },
    { data: rawKeys },
    { data: rawAssignments },
  ] = await Promise.all([
    searchParams,
    headers(),
    getAllAppsFromDB(),
    supabase
      .from("profiles")
      .select(
        "id, email, full_name, role, ai_enabled, ai_quota_limit, ai_quota_used, created_at, updated_at"
      )
      .order("created_at", { ascending: true }),
    supabase
      .from("ai_providers")
      .select(
        "id, slug, name, base_url, auth_header, auth_prefix, is_active, notes, created_at"
      )
      .order("created_at", { ascending: true }),
    supabase
      .from("ai_models")
      .select(
        "id, provider_id, name, capability, endpoint_path, protocol, model_id, is_active, notes, created_at"
      )
      .order("created_at", { ascending: true }),
    supabase
      .from("ai_keys")
      .select(
        "id, provider_id, label, api_key, is_default, is_active, usage_count, last_used_at, notes, created_at"
      )
      .order("is_default", { ascending: false })
      .order("created_at", { ascending: true }),
    supabase
      .from("user_provider_keys")
      .select("id, user_id, provider_id, ai_key_id"),
  ]);

  const host =
    headerList.get("x-forwarded-host") ??
    headerList.get("host") ??
    "modern.io.vn";
  const proto =
    headerList.get("x-forwarded-proto") ??
    (host.includes("localhost") ? "http" : "https");
  const appPortalUrl = `${proto}://${buildAppSubdomainHost(host)}`;

  const providers: AiProviderConfig[] = (rawProviders ?? []).map((row) => ({
    id: row.id,
    slug: row.slug,
    name: row.name,
    baseUrl: row.base_url,
    authHeader: row.auth_header,
    authPrefix: row.auth_prefix,
    isActive: row.is_active,
    notes: row.notes ?? "",
    createdAt: row.created_at,
  }));

  const models: AiModelConfig[] = (rawModels ?? []).map((row) => ({
    id: row.id,
    providerId: row.provider_id,
    name: row.name,
    capability: (row.capability === "chat" ? "chat" : "image") as AiCapability,
    endpointPath: row.endpoint_path,
    protocol: row.protocol as ApiEndpointProtocol,
    modelId: row.model_id,
    isActive: row.is_active,
    notes: row.notes ?? "",
    createdAt: row.created_at,
  }));

  const keys: AiKeyVaultItem[] = (rawKeys ?? []).map((row) => ({
    id: row.id,
    providerId: row.provider_id,
    label: row.label,
    apiKey: row.api_key,
    isDefault: row.is_default,
    isActive: row.is_active,
    usageCount: row.usage_count ?? 0,
    lastUsedAt: row.last_used_at ?? null,
    notes: row.notes ?? "",
    createdAt: row.created_at,
  }));

  const assignments: UserProviderKeyAssignment[] = (rawAssignments ?? []).map(
    (row) => ({
      id: row.id,
      userId: row.user_id,
      providerId: row.provider_id,
      aiKeyId: row.ai_key_id,
    })
  );

  const validSections = new Set<AdminSection>([
    "apps",
    "providers",
    "keys",
    "users",
  ]);
  const initialSection: AdminSection = validSections.has(
    params.section as AdminSection
  )
    ? (params.section as AdminSection)
    : "apps";

  return (
    <AdminView
      currentUserId={session.userId}
      currentUserEmail={session.email}
      appPortalUrl={appPortalUrl}
      initialSection={initialSection}
      apps={apps}
      profiles={(profiles ?? []) as UserProfile[]}
      providers={providers}
      models={models}
      keys={keys}
      assignments={assignments}
    />
  );
}
