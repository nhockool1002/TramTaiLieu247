import { cn } from "@/lib/utils";

interface LogoMarkProps {
  className?: string;
}

/** Biểu tượng khối trạm tài liệu — mái trạm chữ T + nhịp sóng 24/7. */
export function LogoMark({ className }: LogoMarkProps) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 80 80"
      className={cn("h-10 w-10", className)}
      aria-hidden="true"
    >
      <rect x="4" y="4" width="72" height="72" rx="18" fill="#2563EB" />
      <path d="M20 24 H60 L54 33 H44.5 V60 H35.5 V33 H26 Z" fill="#FFFFFF" />
      <circle cx="60" cy="22" r="6" fill="#F59E0B" />
      <path
        d="M22 53 C28 61, 52 61, 58 51"
        stroke="#14B8A6"
        strokeWidth="3.5"
        strokeLinecap="round"
        fill="none"
      />
    </svg>
  );
}

interface LogoProps {
  className?: string;
  tagline?: boolean;
}

export function Logo({ className, tagline = true }: LogoProps) {
  return (
    <div className={cn("flex items-center gap-2.5", className)}>
      <LogoMark className="shrink-0 transition-transform group-hover:scale-105" />
      <div>
        <div className="flex items-center gap-1.5">
          <span className="font-display text-xl font-extrabold tracking-tight text-slate-900 dark:text-white">
            TramTaiLieu
          </span>
          <span className="rounded-md bg-solar-500 px-1.5 py-0.5 font-mono text-xs font-extrabold text-slateink">
            247
          </span>
        </div>
        {tagline && (
          <p className="hidden text-[11px] text-slate-500 dark:text-slate-400 sm:block">
            Trạm Tri Thức Số 24/7
          </p>
        )}
      </div>
    </div>
  );
}
