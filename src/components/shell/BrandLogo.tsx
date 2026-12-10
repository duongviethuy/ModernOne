import Link from "next/link";

interface BrandLogoProps {
  compact?: boolean;
}

export function BrandLogo({ compact = false }: BrandLogoProps) {
  return (
    <Link
      href="/"
      className="group inline-flex items-center gap-2.5 focus:outline-none"
    >
      <span className="relative flex h-8 w-8 items-center justify-center rounded-lg border border-foreground/20 bg-foreground text-background transition-transform duration-200 group-hover:scale-[1.03]">
        <svg
          width="16"
          height="16"
          viewBox="0 0 24 24"
          fill="none"
          aria-hidden="true"
        >
          <rect
            x="3"
            y="3"
            width="7"
            height="18"
            fill="currentColor"
          />
          <rect
            x="14"
            y="3"
            width="7"
            height="7"
            fill="currentColor"
          />
          <rect
            x="14"
            y="14"
            width="7"
            height="7"
            stroke="currentColor"
            strokeWidth="2.2"
          />
        </svg>
      </span>
      {!compact && (
        <div className="flex flex-col leading-none">
          <span className="text-sm font-semibold tracking-tight text-foreground">
            MODERN ONE
          </span>
          <span className="mt-0.5 font-mono text-[10px] uppercase tracking-[0.18em] text-muted">
            Suite Platform
          </span>
        </div>
      )}
    </Link>
  );
}
