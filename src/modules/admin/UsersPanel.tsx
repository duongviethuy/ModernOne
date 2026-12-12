"use client";

import { useActionState, useTransition } from "react";
import { KeyRound, RotateCcw, Save, Sparkles } from "lucide-react";
import type {
  AiKeyVaultItem,
  AiProviderConfig,
  UserProviderKeyAssignment,
} from "@/lib/ai-types";
import type { UserProfile } from "@/modules/auth/session";
import {
  resetUserQuotaAction,
  updateUserAccessAction,
  type AdminActionResult,
} from "./actions";

interface UsersPanelProps {
  profiles: UserProfile[];
  providers: AiProviderConfig[];
  keys: AiKeyVaultItem[];
  assignments: UserProviderKeyAssignment[];
  currentUserId: string;
  onFeedback: (res: AdminActionResult) => void;
}

const initialResult: AdminActionResult = {};

function UserAccessCard({
  profile,
  isSelf,
  providers,
  keys,
  userAssignments,
  onFeedback,
}: {
  profile: UserProfile;
  isSelf: boolean;
  providers: AiProviderConfig[];
  keys: AiKeyVaultItem[];
  userAssignments: Map<string, string>;
  onFeedback: (res: AdminActionResult) => void;
}) {
  const [isResetting, startTransition] = useTransition();

  const [, formAction, pending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await updateUserAccessAction(prev, formData);
      onFeedback(res);
      return res;
    },
    initialResult
  );

  const customCount = userAssignments.size;

  return (
    <form action={formAction} className="p-5">
      <input type="hidden" name="profileId" value={profile.id} />

      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-center">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="text-sm font-semibold text-foreground">
              {profile.full_name || profile.email}
            </p>
            {isSelf && (
              <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] uppercase text-muted">
                Bạn
              </span>
            )}
            <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-foreground">
              Đã dùng {profile.ai_quota_used}
              {profile.ai_quota_limit !== null
                ? ` / ${profile.ai_quota_limit}`
                : ""}{" "}
              lượt
            </span>
            {customCount > 0 && (
              <span className="rounded bg-accent px-1.5 py-0.5 font-mono text-[10px] text-accent-foreground">
                {customCount} Key riêng
              </span>
            )}
          </div>
          <p className="font-mono text-xs text-muted">{profile.email}</p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {profile.ai_quota_used > 0 && (
            <button
              type="button"
              disabled={isResetting}
              onClick={() =>
                startTransition(async () => {
                  const res = await resetUserQuotaAction(profile.id);
                  onFeedback(res);
                })
              }
              title="Đặt lại số lượt đã dùng về 0"
              className="inline-flex h-9 items-center gap-1 rounded-lg border border-border bg-surface px-2.5 text-xs text-muted hover:border-foreground hover:text-foreground cursor-pointer"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset lượt
            </button>
          )}

          <select
            name="role"
            aria-label={`Quyền của ${profile.email}`}
            defaultValue={profile.role}
            className="h-9 rounded-lg border border-border bg-background px-3 font-mono text-xs text-foreground focus:border-foreground focus:outline-none cursor-pointer"
          >
            <option value="admin">admin</option>
            <option value="member">member</option>
          </select>

          <button
            type="submit"
            disabled={pending}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-accent px-3.5 text-xs font-medium text-accent-foreground hover:opacity-90 disabled:opacity-50 cursor-pointer"
          >
            <Save className="h-3.5 w-3.5" />
            {pending ? "Đang lưu..." : "Lưu cấp quyền"}
          </button>
        </div>
      </div>

      {/* Quota & AI Access Row */}
      <div className="mt-4 grid grid-cols-1 gap-3 rounded-xl border border-border bg-surface p-3.5 sm:grid-cols-2">
        <label className="flex items-center gap-2.5 cursor-pointer">
          <input
            type="checkbox"
            name="aiEnabled"
            defaultChecked={profile.role === "admin" ? true : profile.ai_enabled}
            disabled={profile.role === "admin"}
            className="h-4 w-4 accent-foreground"
          />
          <span className="flex items-center gap-1.5 text-xs font-medium text-foreground">
            <Sparkles className="h-3.5 w-3.5" />
            Cho phép sử dụng các ứng dụng AI
            {profile.role === "admin" && (
              <span className="font-mono text-[10px] text-muted">
                (Admin luôn bật)
              </span>
            )}
          </span>
        </label>

        <div className="flex items-center justify-between gap-2">
          <span className="text-xs text-muted">Giới hạn tổng lượt AI:</span>
          <input
            type="number"
            name="aiQuotaLimit"
            min={0}
            defaultValue={
              profile.ai_quota_limit !== null ? profile.ai_quota_limit : ""
            }
            placeholder="Trống = Không giới hạn"
            className="h-8 w-44 rounded-lg border border-border bg-background px-2.5 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
          />
        </div>
      </div>

      {/* Per-Provider Key Assignment from Key Vault */}
      {providers.length > 0 && (
        <div className="mt-3 grid grid-cols-1 gap-3 sm:grid-cols-2">
          {providers.map((prov) => {
            const provKeys = keys.filter((k) => k.providerId === prov.id);
            const defaultKey = provKeys.find((k) => k.isDefault);
            const assignedKeyId = userAssignments.get(prov.id) ?? "";

            return (
              <div key={prov.id} className="space-y-1">
                <label className="flex items-center gap-1.5 font-mono text-[10px] uppercase tracking-wider text-muted">
                  <KeyRound className="h-3 w-3 text-foreground" />
                  Nguồn Key cho {prov.name}
                </label>
                <select
                  name={`providerKey_${prov.id}`}
                  defaultValue={assignedKeyId}
                  className="h-9 w-full rounded-lg border border-border bg-background px-2.5 text-xs text-foreground focus:border-foreground focus:outline-none"
                >
                  <option value="">
                    Dùng Key Mặc định hệ thống{" "}
                    {defaultKey
                      ? `(${defaultKey.label})`
                      : provKeys.length === 0
                        ? "— Chưa có key trong Kho!"
                        : ""}
                  </option>
                  {provKeys.map((k) => (
                    <option key={k.id} value={k.id}>
                      Gán riêng: {k.label} {k.isActive ? "" : "(Đang khóa)"}
                    </option>
                  ))}
                </select>
              </div>
            );
          })}
        </div>
      )}
    </form>
  );
}

export function UsersPanel({
  profiles,
  providers,
  keys,
  assignments,
  currentUserId,
  onFeedback,
}: UsersPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <p className="text-xs text-muted">
        Quản lý quyền dùng AI và hạn mức lượt gọi cho từng người dùng. Mặc định tài khoản sẽ dùng chung <strong>Key Mặc định</strong> của từng Nhà cung cấp, hoặc bạn có thể chọn gán 1 Key riêng từ <strong>Kho API Keys</strong> cho tài khoản cụ thể.
      </p>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
        <div className="divide-y divide-border">
          {profiles.map((profile) => {
            const map = new Map<string, string>();
            for (const a of assignments) {
              if (a.userId === profile.id) {
                map.set(a.providerId, a.aiKeyId);
              }
            }
            return (
              <UserAccessCard
                key={profile.id}
                profile={profile}
                isSelf={profile.id === currentUserId}
                providers={providers}
                keys={keys}
                userAssignments={map}
                onFeedback={onFeedback}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
