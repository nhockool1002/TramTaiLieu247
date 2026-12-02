"use client";

import { Eye, FileSpreadsheet, FileText, Presentation, Sparkles } from "lucide-react";
import type { DocumentFormat, TramDocument } from "@/lib/documents";

const FORMAT_PREVIEW: Record<DocumentFormat, { gradient: string; icon: typeof FileText }> = {
  PDF: { gradient: "from-red-500 to-rose-600", icon: FileText },
  DOCX: { gradient: "from-blue-500 to-cobalt-600", icon: FileText },
  XLSX: { gradient: "from-emerald-500 to-teal-600", icon: FileSpreadsheet },
  PPTX: { gradient: "from-orange-500 to-amber-600", icon: Presentation },
};

const SIZES = {
  sm: {
    box: "h-32",
    rounded: "rounded-xl",
    ring: "h-12 w-10",
    icon: "h-6 w-6",
    sparkle: "right-2.5 top-2.5 h-3.5 w-3.5",
  },
  lg: {
    box: "h-72 sm:h-80",
    rounded: "rounded-3xl",
    ring: "h-24 w-20",
    icon: "h-10 w-10",
    sparkle: "right-6 top-6 h-5 w-5",
  },
};

// No document in the current seed data has cover_image_url set yet, so this
// placeholder (icon + format-colored gradient, no real page content) is what
// renders almost everywhere — it exists to give every card/hero a consistent
// visual anchor instead of a blank/text-only box, not to fake a real preview.
export function DocumentThumbnail({ doc, size = "sm" }: { doc: TramDocument; size?: "sm" | "lg" }) {
  const s = SIZES[size];

  if (doc.coverImageUrl) {
    return (
      <div
        className={`group/thumb relative ${s.box} w-full overflow-hidden ${s.rounded} border border-slate-200 shadow-sm dark:border-slate-800`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element -- R2-hosted, domain not known ahead of time */}
        <img
          src={doc.coverImageUrl}
          alt={doc.title}
          className="h-full w-full object-cover transition duration-500 group-hover/thumb:scale-105"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
        {size === "lg" && (
          <>
            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-900 backdrop-blur dark:bg-slate-900/90 dark:text-white">
              {doc.format ?? "Tài liệu"}
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-1.5 text-xs font-medium text-white/90">
              <Eye className="h-3.5 w-3.5" />
              Xem trước tài liệu
            </div>
          </>
        )}
      </div>
    );
  }

  const meta = doc.format ? FORMAT_PREVIEW[doc.format] : undefined;
  const Icon = meta?.icon ?? FileText;
  const gradient = meta?.gradient ?? "from-slate-400 to-slate-500";

  return (
    <div
      className={`relative flex ${s.box} w-full flex-col items-center justify-center overflow-hidden ${s.rounded} bg-gradient-to-br ${gradient} shadow-sm`}
    >
      <div
        className="absolute inset-0 opacity-[0.15]"
        style={{
          backgroundImage:
            "repeating-linear-gradient(0deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 1px, transparent 1px, transparent 28px)",
        }}
      />
      <Sparkles className={`absolute ${s.sparkle} text-white/40`} />
      <div
        className={`relative flex ${s.ring} items-center justify-center rounded-2xl bg-white/15 shadow-lg ring-1 ring-white/30 backdrop-blur-sm`}
      >
        <Icon className={`${s.icon} text-white`} strokeWidth={1.5} />
      </div>
      {size === "lg" && (
        <>
          <p className="relative mt-4 flex items-center gap-1.5 text-sm font-semibold text-white/90">
            <Eye className="h-4 w-4" />
            Chưa có ảnh xem trước
          </p>
          <p className="relative mt-1 text-xs text-white/70">
            {doc.format ?? "Tài liệu"} • Tải xuống để xem toàn bộ nội dung
          </p>
        </>
      )}
    </div>
  );
}
