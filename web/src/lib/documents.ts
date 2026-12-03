export type DocumentFormat = "PDF" | "DOCX" | "XLSX" | "PPTX";

const KNOWN_FORMATS: DocumentFormat[] = ["PDF", "DOCX", "XLSX", "PPTX"];

export interface TramDocument {
  id: string;
  slug: string;
  title: string;
  category?: string;
  subject?: string;
  format?: DocumentFormat;
  size?: string;
  pages?: string;
  downloads: number;
  rating: number;
  desc?: string;
  toc?: string[];
  coverImageUrl?: string | null;
  status?: string;
  uploaderId?: string;
}

export const formats: DocumentFormat[] = KNOWN_FORMATS;

// Backend response shapes aren't fully locked down yet (fields vary between
// the search summary and the detail endpoint, and some are still missing
// from the live API). This normalizer fills in safe fallbacks for anything
// absent instead of crashing the UI on an unexpected/partial payload.
export function normalizeDocument(raw: Record<string, unknown>): TramDocument {
  // SEARCH_DOCUMENTS returns "format"; GET_DOCUMENT_DETAIL returns the same
  // value under "file_format" instead — accept either so the detail page's
  // format badge/JSON-LD don't silently go blank depending on which endpoint
  // supplied the data.
  const rawFormat = raw.format ?? raw.file_format;
  const format = typeof rawFormat === "string" && KNOWN_FORMATS.includes(rawFormat as DocumentFormat)
    ? (rawFormat as DocumentFormat)
    : undefined;

  const toc = Array.isArray(raw.toc) ? raw.toc.filter((x): x is string => typeof x === "string") : undefined;

  return {
    id: String(raw.id ?? raw.slug ?? ""),
    slug: String(raw.slug ?? raw.id ?? ""),
    title: typeof raw.title === "string" ? raw.title : "Tài liệu chưa đặt tên",
    category: typeof raw.category === "string" ? raw.category : undefined,
    subject: typeof raw.subject === "string" ? raw.subject : undefined,
    format,
    size: typeof raw.size === "string" ? raw.size : undefined,
    pages: typeof raw.pages === "string" ? raw.pages : undefined,
    downloads:
      typeof raw.download_count === "number"
        ? raw.download_count
        : typeof raw.downloads === "number"
          ? raw.downloads
          : 0,
    rating:
      typeof raw.rating_avg === "number" ? raw.rating_avg : typeof raw.rating === "number" ? raw.rating : 0,
    desc: typeof raw.desc === "string" ? raw.desc : typeof raw.description === "string" ? raw.description : undefined,
    toc,
    coverImageUrl: typeof raw.cover_image_url === "string" ? raw.cover_image_url : null,
    status: typeof raw.status === "string" ? raw.status : undefined,
    uploaderId: typeof raw.uploader_id === "string" ? raw.uploader_id : undefined,
  };
}

const MIME_TYPES: Record<DocumentFormat, string> = {
  PDF: "application/pdf",
  DOCX: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  XLSX: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  PPTX: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
};

export function mimeTypeForFormat(format?: DocumentFormat) {
  return format ? MIME_TYPES[format] : undefined;
}

export function formatBadgeClass(format?: DocumentFormat) {
  switch (format) {
    case "PDF":
      return "bg-red-50 text-red-600 border-red-200 dark:bg-red-950/60 dark:text-red-400 dark:border-red-900";
    case "DOCX":
      return "bg-blue-50 text-blue-600 border-blue-200 dark:bg-blue-950/60 dark:text-blue-400 dark:border-blue-900";
    case "XLSX":
      return "bg-emerald-50 text-emerald-600 border-emerald-200 dark:bg-emerald-950/60 dark:text-emerald-400 dark:border-emerald-900";
    case "PPTX":
      return "bg-orange-50 text-orange-600 border-orange-200 dark:bg-orange-950/60 dark:text-orange-400 dark:border-orange-900";
    default:
      return "bg-slate-100 text-slate-700 border-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:border-slate-700";
  }
}
