import { createClient } from "@/lib/supabase/server";

export type UserRole = "admin" | "member";

export interface UserProfile {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  ai_enabled: boolean;
  ai_quota_limit: number | null;
  ai_quota_used: number;
  created_at: string;
  updated_at: string;
}

export interface SessionContext {
  userId: string;
  email: string;
  profile: UserProfile | null;
  isAdmin: boolean;
}

export async function getSessionContext(): Promise<SessionContext | null> {
  try {
    const supabase = await createClient();
    const {
      data: { user },
      error,
    } = await supabase.auth.getUser();

    if (error || !user) {
      return null;
    }

    const { data: profile } = await supabase
      .from("profiles")
      .select(
        "id, email, full_name, role, ai_enabled, ai_quota_limit, ai_quota_used, created_at, updated_at"
      )
      .eq("id", user.id)
      .maybeSingle<UserProfile>();

    return {
      userId: user.id,
      email: user.email ?? "",
      profile: profile ?? null,
      isAdmin: profile?.role === "admin",
    };
  } catch {
    return null;
  }
}
