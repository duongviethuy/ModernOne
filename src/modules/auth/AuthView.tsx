"use client";

import { useActionState, useState } from "react";
import Link from "next/link";
import { ArrowLeft, ArrowRight, Lock, UserPlus } from "lucide-react";
import { BrandLogo } from "@/components/shell/BrandLogo";
import { ThemeToggle } from "@/components/shell/ThemeToggle";
import {
  signInAction,
  signUpAction,
  type AuthActionState,
} from "./actions";

interface AuthViewProps {
  nextPath?: string;
}

const initialState: AuthActionState = {};

export function AuthView({ nextPath = "/admin" }: AuthViewProps) {
  const [mode, setMode] = useState<"signin" | "signup">("signin");
  const [signInState, signInFormAction, signInPending] = useActionState(
    signInAction,
    initialState
  );
  const [signUpState, signUpFormAction, signUpPending] = useActionState(
    signUpAction,
    initialState
  );

  const activeState = mode === "signin" ? signInState : signUpState;
  const isPending = mode === "signin" ? signInPending : signUpPending;

  return (
    <div className="relative flex min-h-screen flex-col justify-between bg-background bg-architectural-grid px-4 py-6 sm:px-6">
      {/* Top Bar */}
      <div className="mx-auto flex w-full max-w-5xl items-center justify-between">
        <BrandLogo />
        <div className="flex items-center gap-2.5">
          <Link
            href="/"
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-border bg-surface-elevated px-3 text-xs font-medium text-muted transition-colors hover:border-border-strong hover:text-foreground"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Hub
          </Link>
          <ThemeToggle />
        </div>
      </div>

      {/* Centered Auth Card */}
      <div className="mx-auto my-10 w-full max-w-md">
        <div className="rounded-2xl border border-border bg-surface-elevated p-6 shadow-xs sm:p-8">
          <div className="space-y-2">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-2.5 py-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
              <Lock className="h-3 w-3" />
              Supabase Auth
            </span>
            <h1 className="text-2xl font-semibold tracking-tight text-foreground">
              {mode === "signin" ? "Đăng nhập Admin" : "Tạo tài khoản mới"}
            </h1>
            <p className="text-sm text-muted">
              {mode === "signin"
                ? "Đăng nhập để quản lý các mini-apps và dữ liệu nền tảng của Modern One."
                : "Tài khoản đăng ký đầu tiên trên hệ thống sẽ tự động được cấp quyền Admin."}
            </p>
          </div>

          {/* Mode Tabs */}
          <div className="mt-6 grid grid-cols-2 rounded-xl border border-border bg-surface p-1">
            <button
              type="button"
              onClick={() => setMode("signin")}
              className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                mode === "signin"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Đăng nhập
            </button>
            <button
              type="button"
              onClick={() => setMode("signup")}
              className={`rounded-lg py-2 text-xs font-medium transition-colors cursor-pointer ${
                mode === "signup"
                  ? "bg-accent text-accent-foreground"
                  : "text-muted hover:text-foreground"
              }`}
            >
              Đăng ký
            </button>
          </div>

          {/* Alerts */}
          {activeState.error && (
            <div className="mt-4 rounded-xl border border-foreground/30 bg-surface px-4 py-3 text-xs leading-relaxed text-foreground">
              <strong className="font-semibold">Lỗi: </strong>
              {activeState.error}
            </div>
          )}

          {activeState.success && (
            <div className="mt-4 rounded-xl border border-border-strong bg-surface px-4 py-3 text-xs leading-relaxed text-foreground">
              {activeState.success}
            </div>
          )}

          {mode === "signin" ? (
            <form action={signInFormAction} className="mt-6 space-y-4">
              <input type="hidden" name="next" value={nextPath} />

              <div className="space-y-1.5">
                <label
                  htmlFor="signin-email"
                  className="block font-mono text-[11px] uppercase tracking-wider text-muted"
                >
                  Email
                </label>
                <input
                  id="signin-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@modern.io.vn"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signin-password"
                  className="block font-mono text-[11px] uppercase tracking-wider text-muted"
                >
                  Mật khẩu
                </label>
                <input
                  id="signin-password"
                  name="password"
                  type="password"
                  required
                  autoComplete="current-password"
                  placeholder="••••••••"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                <span>{isPending ? "Đang đăng nhập..." : "Đăng nhập"}</span>
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>
          ) : (
            <form action={signUpFormAction} className="mt-6 space-y-4">
              <div className="space-y-1.5">
                <label
                  htmlFor="signup-name"
                  className="block font-mono text-[11px] uppercase tracking-wider text-muted"
                >
                  Họ và tên
                </label>
                <input
                  id="signup-name"
                  name="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Nguyễn Văn A"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-email"
                  className="block font-mono text-[11px] uppercase tracking-wider text-muted"
                >
                  Email
                </label>
                <input
                  id="signup-email"
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="admin@modern.io.vn"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                />
              </div>

              <div className="space-y-1.5">
                <label
                  htmlFor="signup-password"
                  className="block font-mono text-[11px] uppercase tracking-wider text-muted"
                >
                  Mật khẩu (tối thiểu 6 ký tự)
                </label>
                <input
                  id="signup-password"
                  name="password"
                  type="password"
                  required
                  minLength={6}
                  autoComplete="new-password"
                  placeholder="••••••••"
                  className="h-10 w-full rounded-lg border border-border bg-background px-3.5 text-sm text-foreground placeholder:text-muted focus:border-foreground focus:outline-none"
                />
              </div>

              <button
                type="submit"
                disabled={isPending}
                className="mt-2 inline-flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90 disabled:opacity-50 cursor-pointer"
              >
                <UserPlus className="h-4 w-4" />
                <span>{isPending ? "Đang tạo tài khoản..." : "Đăng ký tài khoản"}</span>
              </button>
            </form>
          )}
        </div>
      </div>

      {/* Footer */}
      <p className="text-center font-mono text-[11px] text-muted">
        Modern One · Authentication Module
      </p>
    </div>
  );
}
