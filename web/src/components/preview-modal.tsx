"use client";

import * as Dialog from "@radix-ui/react-dialog";
import { Download, ShieldCheck, X } from "lucide-react";
import { formatBadgeClass } from "@/lib/documents";
import { useLibrary } from "@/lib/library-context";
import { useToast } from "@/components/providers/toast-provider";

export function PreviewModal() {
  const { previewDoc: doc, isPreviewLoading, closePreview, downloadDocument } = useLibrary();
  const { toast } = useToast();

  const handleDownload = async () => {
    if (!doc) return;
    const win = window.open("", "_blank", "noopener,noreferrer");
    try {
      const url = await downloadDocument(doc);
      if (win) win.location.href = url;
      else window.location.href = url;
      toast(`Đang tải xuống: "${doc.title}"${doc.format ? ` (${doc.format})` : ""}`, "success");
      closePreview();
    } catch (err) {
      win?.close();
      toast(err instanceof Error ? err.message : "Tải xuống thất bại, thử lại sau.", "info");
    }
  };

  return (
    <Dialog.Root open={!!doc} onOpenChange={(open) => !open && closePreview()}>
      <Dialog.Portal>
        <Dialog.Overlay className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm data-[state=open]:animate-fade-in" />
        <Dialog.Content
          className="fixed left-1/2 top-1/2 z-50 w-[calc(100%-2rem)] max-w-2xl -translate-x-1/2 -translate-y-1/2 overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-2xl data-[state=open]:animate-fade-in dark:border-slate-700 dark:bg-slate-900"
          aria-describedby={undefined}
        >
          {doc && (
            <>
              <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4 dark:border-slate-800">
                <div className="flex items-center gap-2">
                  <span
                    className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold ${formatBadgeClass(doc.format)}`}
                  >
                    {doc.format ?? "Tài liệu"}
                  </span>
                  {isPreviewLoading && (
                    <span className="text-xs text-slate-400">Đang tải chi tiết...</span>
                  )}
                </div>
                <Dialog.Close asChild>
                  <button
                    aria-label="Đóng"
                    className="rounded-lg p-1.5 text-slate-400 transition hover:bg-slate-100 hover:text-slate-700 dark:hover:bg-slate-800 dark:hover:text-white"
                  >
                    <X className="h-5 w-5" />
                  </button>
                </Dialog.Close>
              </div>

              <div className="max-h-[70vh] overflow-y-auto p-6">
                {doc.coverImageUrl && (
                  // eslint-disable-next-line @next/next/no-img-element -- R2-hosted, domain not known ahead of time
                  <img
                    src={doc.coverImageUrl}
                    alt={doc.title}
                    className="mb-4 h-48 w-full rounded-xl border border-slate-200 object-cover dark:border-slate-800"
                  />
                )}
                <Dialog.Title className="font-display text-xl font-bold text-slate-900 dark:text-white sm:text-2xl">
                  {doc.title}
                </Dialog.Title>

                <div className="mt-3 flex flex-wrap items-center gap-4 text-xs text-slate-500 dark:text-slate-400">
                  {doc.category && (
                    <>
                      <span className="font-medium text-cobalt-600 dark:text-blue-400">{doc.category}</span>
                      <span>•</span>
                    </>
                  )}
                  {doc.size && (
                    <>
                      <span>Dung lượng: {doc.size}</span>
                      <span>•</span>
                    </>
                  )}
                  {doc.pages && (
                    <>
                      <span>Độ dài: {doc.pages}</span>
                      <span>•</span>
                    </>
                  )}
                  <span>{doc.downloads.toLocaleString("vi-VN")} lượt tải</span>
                </div>

                {doc.desc && (
                  <p className="mt-4 rounded-xl border border-slate-200/70 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
                    {doc.desc}
                  </p>
                )}

                {doc.toc && doc.toc.length > 0 && (
                  <div className="mt-5">
                    <h4 className="mb-2.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                      Mục lục &amp; Nội dung chính trong tệp:
                    </h4>
                    <ul className="space-y-2 rounded-xl border border-slate-200 bg-crisppaper p-4 font-mono text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 sm:text-sm">
                      {doc.toc.map((item) => (
                        <li key={item} className="flex items-start gap-2">
                          <span className="text-cobalt-600 dark:text-blue-400">▸</span>
                          <span>{item}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-3 border-t border-slate-200 bg-slate-50 px-6 py-4 dark:border-slate-800 dark:bg-slate-800/50">
                <span className="flex items-center gap-1 text-xs font-medium text-mint-600 dark:text-teal-400">
                  <ShieldCheck className="h-4 w-4" />
                  Đã quét an toàn
                </span>
                <div className="flex items-center gap-2">
                  <Dialog.Close asChild>
                    <button className="rounded-xl border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800 sm:text-sm">
                      Đóng
                    </button>
                  </Dialog.Close>
                  <button
                    onClick={handleDownload}
                    className="flex items-center gap-1.5 rounded-xl bg-cobalt-600 px-5 py-2 text-xs font-bold text-white shadow-md transition hover:bg-cobalt-900 sm:text-sm"
                  >
                    <Download className="h-4 w-4" />
                    Tải Tài Liệu Ngay
                  </button>
                </div>
              </div>
            </>
          )}
        </Dialog.Content>
      </Dialog.Portal>
    </Dialog.Root>
  );
}
