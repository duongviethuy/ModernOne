"use client";

import { useActionState, useState } from "react";
import { Eye, EyeOff, Image as ImageIcon, MessageSquare, Save } from "lucide-react";
import type { UserProfile } from "@/modules/auth/session";
import { updateUserAccountAction, type AdminActionResult } from "./actions";

interface UsersPanelProps {
  profiles: UserProfile[];
  currentUserId: string;
  onFeedback: (res: AdminActionResult) => void;
}

const initialResult: AdminActionResult = {};

function UserAccountCard({
  profile,
  isSelf,
  onFeedback,
}: {
  profile: UserProfile;
  isSelf: boolean;
  onFeedback: (res: AdminActionResult) => void;
}) {
  const [showImageKey, setShowImageKey] = useState(false);
  const [showChatKey, setShowChatKey] = useState(false);

  const [, formAction, pending] = useActionState(
    async (prev: AdminActionResult, formData: FormData) => {
      const res = await updateUserAccountAction(prev, formData);
      onFeedback(res);
      return res;
    },
    initialResult
  );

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
            <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
              {profile.image_api_key ? "Có Key Ảnh" : "Chưa có Key Ảnh"}
            </span>
            <span className="rounded border border-border bg-surface px-1.5 py-0.5 font-mono text-[10px] text-muted">
              {profile.chat_api_key ? "Có Key Chat" : "Chưa có Key Chat"}
            </span>
          </div>
          <p className="font-mono text-xs text-muted">{profile.email}</p>
        </div>

        <div className="flex items-center gap-2">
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
            {pending ? "Đang lưu..." : "Lưu"}
          </button>
        </div>
      </div>

      {/* Per-account API keys (1 or 2 keys: Image & Chat) */}
      <div className="mt-4 grid grid-cols-1 gap-3 md:grid-cols-2">
        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
            <ImageIcon className="h-3 w-3 text-foreground" />
            API Key Tạo ảnh (Image)
          </label>
          <div className="relative">
            <input
              name="imageApiKey"
              type={showImageKey ? "text" : "password"}
              defaultValue={profile.image_api_key}
              placeholder="sk-... (dán key tạo ảnh cho tài khoản này)"
              className="h-9 w-full rounded-lg border border-border bg-background pl-3 pr-9 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowImageKey((v) => !v)}
              aria-label="Hiện/ẩn API Key Tạo ảnh"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer"
            >
              {showImageKey ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>

        <div className="space-y-1.5">
          <label className="flex items-center gap-1.5 font-mono text-[11px] uppercase tracking-wider text-muted">
            <MessageSquare className="h-3 w-3 text-foreground" />
            API Key Chat / LLM (tùy chọn)
          </label>
          <div className="relative">
            <input
              name="chatApiKey"
              type={showChatKey ? "text" : "password"}
              defaultValue={profile.chat_api_key}
              placeholder="sk-... (để trống sẽ dùng chung Key Tạo ảnh nếu có)"
              className="h-9 w-full rounded-lg border border-border bg-background pl-3 pr-9 font-mono text-xs text-foreground focus:border-foreground focus:outline-none"
            />
            <button
              type="button"
              onClick={() => setShowChatKey((v) => !v)}
              aria-label="Hiện/ẩn API Key Chat"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-foreground cursor-pointer"
            >
              {showChatKey ? (
                <EyeOff className="h-3.5 w-3.5" />
              ) : (
                <Eye className="h-3.5 w-3.5" />
              )}
            </button>
          </div>
        </div>
      </div>
    </form>
  );
}

export function UsersPanel({
  profiles,
  currentUserId,
  onFeedback,
}: UsersPanelProps) {
  return (
    <div className="flex flex-col gap-4">
      <div>
        <h2 className="text-sm font-semibold text-foreground">
          Cấp API Key trực tiếp theo từng tài khoản
        </h2>
        <p className="text-xs text-muted">
          Mỗi tài khoản có thể được cấp 1 API Key (dùng chung) hoặc 2 API Key riêng cho nhóm <strong>Tạo ảnh</strong> và <strong>Chat</strong>. Người dùng chỉ cần đăng nhập trên <code className="font-mono">app.modern.io.vn</code> để sử dụng.
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-border bg-surface-elevated">
        <div className="divide-y divide-border">
          {profiles.map((profile) => (
            <UserAccountCard
              key={profile.id}
              profile={profile}
              isSelf={profile.id === currentUserId}
              onFeedback={onFeedback}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
