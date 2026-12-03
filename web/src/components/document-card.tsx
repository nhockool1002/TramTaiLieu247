"use client";

import Link from "next/link";
import { Download, Star } from "lucide-react";
import { formatBadgeClass, type TramDocument } from "@/lib/documents";
import { useLibrary } from "@/lib/library-context";
import { useToast } from "@/components/providers/toast-provider";
import { DocumentThumbnail } from "@/components/document-thumbnail";

export function DocumentCard({ doc }: { doc: TramDocument }) {
  const { openPreview, downloadDocument } = useLibrary();
  const { toast } = useToast();

  const handleDownload = async () => {
    const win = window.open("", "_blank", "noopener,noreferrer");
    try {
      const url = await downloadDocument(doc);
      if (win) win.location.href = url;
      else window.location.href = url;
      toast(`Đang tải xuống: "${doc.title}"${doc.format ? ` (${doc.format})` : ""}`, "success");
    } catch (err) {
      win?.close();
      toast(err instanceof Error ? err.message : "Tải xuống thất bại, thử lại sau.", "info");
    }
  };

  return (
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-3.5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cobalt-500/50 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="mb-2.5">
          <DocumentThumbnail doc={doc} size="sm" />
        </div>

        <div className="mb-1.5 flex items-center justify-between gap-2">
          <span
            className={`rounded-md border px-2 py-0.5 font-mono text-[10px] font-bold ${formatBadgeClass(doc.format)}`}
          >
            {doc.format ?? "Tài liệu"}
          </span>
          <div className="flex items-center gap-2 text-[11px] text-slate-400 dark:text-slate-500">
            {doc.category && <span className="truncate font-semibold text-cobalt-600 dark:text-blue-400">{doc.category}</span>}
            <span className="flex shrink-0 items-center gap-0.5 font-semibold text-amber-500">
              <Star className="h-3 w-3 fill-current" />
              {doc.rating.toFixed(1)}
            </span>
          </div>
        </div>

        <h3 className="line-clamp-2 font-display text-sm font-bold leading-snug text-slate-900 transition group-hover:text-cobalt-600 dark:text-white dark:group-hover:text-blue-400">
          <Link href={doc.slug.startsWith("/") ? doc.slug : `/${doc.slug}`}>{doc.title}</Link>
        </h3>
      </div>

      <div className="mt-3 border-t border-slate-100 pt-3 dark:border-slate-800">
        <div className="mb-2.5 flex items-center justify-between font-mono text-[10px] text-slate-500 dark:text-slate-400">
          <span>{[doc.size, doc.pages].filter(Boolean).join(" • ") || "—"}</span>
          <span className="flex items-center gap-1">
            <Download className="h-3 w-3" />
            {doc.downloads.toLocaleString("vi-VN")}
          </span>
        </div>

        <div className="flex items-center gap-1.5">
          <button
            onClick={() => openPreview(doc)}
            className="flex-1 rounded-lg bg-slate-100 px-2.5 py-1.5 text-[11px] font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Xem trước
          </button>
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-1 rounded-lg bg-cobalt-600 px-2.5 py-1.5 text-[11px] font-semibold text-white shadow-sm transition hover:bg-cobalt-900"
          >
            <Download className="h-3 w-3" />
            Tải ngay
          </button>
        </div>
      </div>
    </article>
  );
}
