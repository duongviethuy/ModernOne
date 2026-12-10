import Link from "next/link";
import { ArrowLeft } from "lucide-react";

export default function NotFound() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-background bg-architectural-grid px-4 text-center">
      <div className="flex max-w-md flex-col items-center rounded-2xl border border-border bg-surface-elevated p-8">
        <span className="font-mono text-xs uppercase tracking-[0.25em] text-muted">
          Error 404
        </span>
        <h1 className="mt-3 text-2xl font-semibold tracking-tight text-foreground">
          Trang hoặc ứng dụng không khả dụng
        </h1>
        <p className="mt-2 text-sm leading-relaxed text-muted">
          Đường dẫn này không tồn tại hoặc mini-app tương ứng hiện đang được ẩn
          bởi quản trị viên.
        </p>
        <Link
          href="/"
          className="mt-6 inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-accent-foreground transition-opacity hover:opacity-90"
        >
          <ArrowLeft className="h-4 w-4" />
          Quay về Modern One Hub
        </Link>
      </div>
    </div>
  );
}
