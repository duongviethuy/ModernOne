import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Lock, LogOut } from "lucide-react";
import { getAllAppsFromDB } from "@/config/apps";
import { createClient } from "@/lib/supabase/server";
import { signOutAction } from "@/modules/auth/actions";
import { getSessionContext, type UserProfile } from "@/modules/auth/session";
import { AdminView } from "@/modules/admin/AdminView";
import type {
  ApiEndpointConfig,
  ApiEndpointProtocol,
  ApiKeyRecord,
} from "@/lib/ai-provider";

export const metadata: Metadata = {
  title: "Admin",
};

export default async function AdminPage() {
  const session = await getSessionContext();

  if (!session) {
    redirect("/login?next=/admin");
  }

  if (!session.isAdmin) {
    return (
      <div className="mx-auto flex min-h-[70vh] max-w-lg flex-col items-center justify-center px-4 text-center">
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
            (vai trò <code className="font-mono text-foreground">{session.profile?.role ?? "member"}</code>).
            Vui lòng liên hệ quản trị viên để được cấp quyền.
          </p>
          <div className="mt-6 flex items-center gap-3">
            <Link
              href="/"
              className="inline-flex h-9 items-center rounded-lg border border-border px-4 text-xs font-medium text-foreground hover:bg-surface-hover"
            >
              Về Hub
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
  const [apps, { data: profiles }, { data: rawEndpoints }, { data: rawKeys }] =
    await Promise.all([
      getAllAppsFromDB(),
      supabase
        .from("profiles")
        .select("id, email, full_name, role, created_at, updated_at")
        .order("created_at", { ascending: true }),
      supabase
        .from("api_endpoints")
        .select(
          "id, name, provider, base_url, endpoint_path, protocol, default_model, auth_header, auth_prefix, provider_api_key, is_active, notes, created_at"
        )
        .order("created_at", { ascending: true }),
      supabase
        .from("api_keys")
        .select(
          "id, label, access_key, provider_api_key, mini_app_id, is_active, usage_count, usage_limit, last_used_at, expires_at, created_at"
        )
        .order("created_at", { ascending: false }),
    ]);

  const endpoints: ApiEndpointConfig[] = (rawEndpoints ?? []).map((row) => ({
    id: row.id,
    name: row.name,
    provider: row.provider,
    baseUrl: row.base_url,
    endpointPath: row.endpoint_path,
    protocol: row.protocol as ApiEndpointProtocol,
    defaultModel: row.default_model,
    authHeader: row.auth_header,
    authPrefix: row.auth_prefix,
    providerApiKey: row.provider_api_key ?? "",
    isActive: row.is_active,
    notes: row.notes ?? "",
    createdAt: row.created_at,
  }));

  const apiKeys: ApiKeyRecord[] = (rawKeys ?? []).map((row) => ({
    id: row.id,
    label: row.label,
    accessKey: row.access_key,
    providerApiKey: row.provider_api_key ?? "",
    miniAppId: row.mini_app_id ?? null,
    isActive: row.is_active,
    usageCount: row.usage_count ?? 0,
    usageLimit: row.usage_limit ?? null,
    lastUsedAt: row.last_used_at ?? null,
    expiresAt: row.expires_at ?? null,
    createdAt: row.created_at,
  }));

  return (
    <AdminView
      currentUserId={session.userId}
      currentUserEmail={session.email}
      apps={apps}
      profiles={(profiles ?? []) as UserProfile[]}
      endpoints={endpoints}
      apiKeys={apiKeys}
    />
  );
}
