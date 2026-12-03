"use client";

import Image from "next/image";
import { Eye, FileSpreadsheet, FileText, Presentation, Sparkles } from "lucide-react";
import type { DocumentFormat, TramDocument } from "@/lib/documents";
import { DOCUMENT_COVER_FILES } from "@/lib/document-covers";
import { SUBJECT_COVER_FILES, slugifySubject } from "@/lib/subject-document-covers";

type PatternKind = "stripes" | "dots" | "grid" | "blobs";
type IconShape = "squircle" | "circle";

interface ThumbVariant {
  gradient: string;
  pattern: PatternKind;
  iconShape: IconShape;
}

// Last-resort look per format (used only if DOCUMENT_COVER_FILES is ever
// empty) — a handful of curated gradient/pattern/icon-shape combos so even
// this fallback-of-a-fallback isn't one flat repeated color.
const FORMAT_VARIANTS: Record<DocumentFormat, { icon: typeof FileText; variants: ThumbVariant[] }> = {
  PDF: {
    icon: FileText,
    variants: [
      { gradient: "from-red-500 to-rose-600", pattern: "stripes", iconShape: "squircle" },
      { gradient: "from-rose-600 to-pink-600", pattern: "dots", iconShape: "circle" },
      { gradient: "from-orange-500 via-red-600 to-rose-700", pattern: "blobs", iconShape: "squircle" },
      { gradient: "from-red-700 to-rose-900", pattern: "grid", iconShape: "circle" },
    ],
  },
  DOCX: {
    icon: FileText,
    variants: [
      { gradient: "from-blue-500 to-cobalt-600", pattern: "stripes", iconShape: "squircle" },
      { gradient: "from-sky-500 to-blue-700", pattern: "dots", iconShape: "circle" },
      { gradient: "from-indigo-500 via-blue-600 to-cobalt-700", pattern: "blobs", iconShape: "squircle" },
      { gradient: "from-cobalt-600 to-indigo-800", pattern: "grid", iconShape: "circle" },
    ],
  },
  XLSX: {
    icon: FileSpreadsheet,
    variants: [
      { gradient: "from-emerald-500 to-teal-600", pattern: "stripes", iconShape: "squircle" },
      { gradient: "from-teal-500 to-cyan-600", pattern: "dots", iconShape: "circle" },
      { gradient: "from-green-500 via-emerald-600 to-teal-700", pattern: "blobs", iconShape: "squircle" },
      { gradient: "from-teal-700 to-emerald-900", pattern: "grid", iconShape: "circle" },
    ],
  },
  PPTX: {
    icon: Presentation,
    variants: [
      { gradient: "from-orange-500 to-amber-600", pattern: "stripes", iconShape: "squircle" },
      { gradient: "from-amber-500 to-orange-700", pattern: "dots", iconShape: "circle" },
      { gradient: "from-yellow-500 via-orange-600 to-red-500", pattern: "blobs", iconShape: "squircle" },
      { gradient: "from-orange-700 to-amber-900", pattern: "grid", iconShape: "circle" },
    ],
  },
};

const PATTERN_STYLE: Record<PatternKind, React.CSSProperties> = {
  stripes: {
    backgroundImage:
      "repeating-linear-gradient(45deg, rgba(255,255,255,0.4) 0px, rgba(255,255,255,0.4) 1px, transparent 1px, transparent 28px)",
  },
  dots: {
    backgroundImage: "radial-gradient(rgba(255,255,255,0.45) 1.5px, transparent 1.5px)",
    backgroundSize: "14px 14px",
  },
  grid: {
    backgroundImage:
      "linear-gradient(rgba(255,255,255,0.25) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.25) 1px, transparent 1px)",
    backgroundSize: "20px 20px",
  },
  blobs: {
    backgroundImage:
      "radial-gradient(circle at 15% 20%, rgba(255,255,255,0.28), transparent 40%), radial-gradient(circle at 85% 85%, rgba(255,255,255,0.2), transparent 45%)",
  },
};

// Simple deterministic string hash (djb2-ish) — the same document always
// picks the same cover/variant, different documents spread across the pool.
function hashString(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (h * 33 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const SIZES = {
  sm: {
    box: "h-28",
    rounded: "rounded-xl",
    ring: "h-11 w-9",
    icon: "h-5 w-5",
    sparkle: "right-2.5 top-2.5 h-3.5 w-3.5",
    sizes: "(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw",
  },
  lg: {
    box: "h-72 sm:h-80",
    rounded: "rounded-3xl",
    ring: "h-24 w-20",
    icon: "h-10 w-10",
    sparkle: "right-6 top-6 h-5 w-5",
    sizes: "(max-width: 640px) 100vw, 768px",
  },
};

// Most documents don't have a real cover_image_url yet. Rather than show a
// flat placeholder box, each such document deterministically gets a stock
// photo themed to its subject when one of the 22 per-subject pools matches
// (see src/lib/subject-document-covers.ts — e.g. Hóa học gets chemistry
// imagery), falling back to the generic 309 "desk / documents / study" pool
// in public/document-covers (src/lib/document-covers.ts) otherwise. Same
// document always renders the same photo, different documents spread across
// the pool so a page full of cards doesn't look repetitive. The
// gradient/pattern treatment below only kicks in if no pool is available.
export function DocumentThumbnail({ doc, size = "sm" }: { doc: TramDocument; size?: "sm" | "lg" }) {
  const s = SIZES[size];
  const seed = doc.id || doc.slug || doc.title;

  const subjectSlug = doc.subject ? slugifySubject(doc.subject) : undefined;
  const subjectPool = subjectSlug ? SUBJECT_COVER_FILES[subjectSlug] : undefined;

  let stockCover: string | undefined;
  if (subjectPool && subjectPool.length > 0) {
    stockCover = `/document-covers/${subjectSlug}/${subjectPool[hashString(seed) % subjectPool.length]}`;
  } else if (DOCUMENT_COVER_FILES.length > 0) {
    stockCover = `/document-covers/${DOCUMENT_COVER_FILES[hashString(seed) % DOCUMENT_COVER_FILES.length]}`;
  }
  const isRealCover = Boolean(doc.coverImageUrl);
  const imageUrl = doc.coverImageUrl ?? stockCover;

  if (imageUrl) {
    return (
      <div
        className={`group/thumb relative ${s.box} w-full overflow-hidden ${s.rounded} border border-slate-200 shadow-sm dark:border-slate-800`}
      >
        {isRealCover ? (
          // eslint-disable-next-line @next/next/no-img-element -- R2-hosted, domain not known ahead of time
          <img
            src={imageUrl}
            alt={doc.title}
            className="h-full w-full object-cover transition duration-500 group-hover/thumb:scale-105"
          />
        ) : (
          <Image
            src={imageUrl}
            alt={doc.title}
            fill
            sizes={s.sizes}
            className="object-cover transition duration-500 group-hover/thumb:scale-105"
          />
        )}
        <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-slate-950/10 to-transparent" />
        {size === "lg" && (
          <>
            <div className="absolute left-4 top-4 flex items-center gap-1.5 rounded-lg bg-white/90 px-2.5 py-1 text-xs font-bold text-slate-900 backdrop-blur dark:bg-slate-900/90 dark:text-white">
              {doc.format ?? "Tài liệu"}
            </div>
            <div className="absolute bottom-4 left-4 right-4 flex items-center gap-1.5 text-xs font-medium text-white/90">
              <Eye className="h-3.5 w-3.5" />
              {isRealCover ? "Xem trước tài liệu" : "Chưa có ảnh xem trước"}
            </div>
          </>
        )}
      </div>
    );
  }

  const formatMeta = doc.format ? FORMAT_VARIANTS[doc.format] : undefined;
  const Icon = formatMeta?.icon ?? FileText;
  const variant = formatMeta ? formatMeta.variants[hashString(seed) % formatMeta.variants.length] : undefined;
  const gradient = variant?.gradient ?? "from-slate-400 to-slate-500";
  const iconShape = variant?.iconShape === "circle" ? "rounded-full" : "rounded-2xl";

  return (
    <div
      className={`relative flex ${s.box} w-full flex-col items-center justify-center overflow-hidden ${s.rounded} bg-gradient-to-br ${gradient} shadow-sm`}
    >
      <div className="absolute inset-0 opacity-[0.15]" style={variant ? PATTERN_STYLE[variant.pattern] : undefined} />
      <Sparkles className={`absolute ${s.sparkle} text-white/40`} />
      <div
        className={`relative flex ${s.ring} items-center justify-center ${iconShape} bg-white/15 shadow-lg ring-1 ring-white/30 backdrop-blur-sm`}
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
