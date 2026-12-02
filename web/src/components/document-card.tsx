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
    <article className="group flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition-all duration-300 hover:-translate-y-1 hover:border-cobalt-500/50 hover:shadow-xl dark:border-slate-800 dark:bg-slate-900">
      <div>
        <div className="mb-3.5">
          <DocumentThumbnail doc={doc} size="sm" />
        </div>

        <div className="mb-3.5 flex items-center justify-between gap-2">
          <span
            className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${formatBadgeClass(doc.format)}`}
          >
            {doc.format ?? "Tài liệu"}
          </span>
          <div className="flex items-center gap-1 text-xs font-semibold text-amber-500">
            <Star className="h-3.5 w-3.5 fill-current" />
            <span>{doc.rating.toFixed(1)}</span>
          </div>
        </div>

        {doc.category && (
          <div className="mb-1.5 text-[11px] font-semibold text-cobalt-600 dark:text-blue-400">
            {doc.category}
          </div>
        )}

        <h3 className="line-clamp-2 font-display text-base font-bold leading-snug text-slate-900 transition group-hover:text-cobalt-600 dark:text-white dark:group-hover:text-blue-400">
          <Link href={doc.slug.startsWith("/") ? doc.slug : `/${doc.slug}`}>{doc.title}</Link>
        </h3>

        {doc.desc && (
          <p className="mt-2 line-clamp-2 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
            {doc.desc}
          </p>
        )}
      </div>

      <div className="mt-5 border-t border-slate-100 pt-4 dark:border-slate-800">
        <div className="mb-3.5 flex items-center justify-between font-mono text-[11px] text-slate-500 dark:text-slate-400">
          <span>{[doc.size, doc.pages].filter(Boolean).join(" • ") || "—"}</span>
          <span className="flex items-center gap-1">
            <Download className="h-3.5 w-3.5" />
            {doc.downloads.toLocaleString("vi-VN")}
          </span>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => openPreview(doc)}
            className="flex-1 rounded-xl bg-slate-100 px-3 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            Xem trước
          </button>
          <button
            onClick={handleDownload}
            className="flex flex-1 items-center justify-center gap-1 rounded-xl bg-cobalt-600 px-3 py-2 text-xs font-semibold text-white shadow-sm transition hover:bg-cobalt-900"
          >
            <Download className="h-3.5 w-3.5" />
            Tải ngay
          </button>
        </div>
      </div>
    </article>
  );
}
