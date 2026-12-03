"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import type { DocumentFormat, TramDocument } from "@/lib/documents";
import { searchDocuments } from "@/lib/api-client";
import { DocumentCard } from "@/components/document-card";

const PAGE_SIZE = 10;

export function DocumentCarousel({
  category,
  subject,
  format,
  emptyMessage = "Chưa có tài liệu nào.",
}: {
  category: string;
  subject?: string;
  format: DocumentFormat | "ALL";
  emptyMessage?: string;
}) {
  const [items, setItems] = useState<TramDocument[]>([]);
  const [total, setTotal] = useState<number | null>(null);
  const [pageIndex, setPageIndex] = useState(0);
  const [status, setStatus] = useState<"loading" | "ok" | "error">("loading");
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) {
        setStatus("loading");
        setPageIndex(0);
      }
    });
    searchDocuments({ category, subject, format: format !== "ALL" ? format : undefined, page: 1 })
      .then((res) => {
        if (cancelled) return;
        setItems(res.items);
        setTotal(res.total);
        setStatus("ok");
      })
      .catch(() => {
        if (!cancelled) setStatus("error");
      });
    return () => {
      cancelled = true;
    };
  }, [category, subject, format]);

  const canPrev = pageIndex > 0;
  const canNext = total !== null && (pageIndex + 1) * PAGE_SIZE < total;

  const goNext = async () => {
    if (!canNext || loadingMore) return;
    const nextIndex = pageIndex + 1;
    const needed = (nextIndex + 1) * PAGE_SIZE;
    if (items.length < needed && total !== null && items.length < total) {
      setLoadingMore(true);
      try {
        const backendPage = Math.floor(items.length / 20) + 1;
        const res = await searchDocuments({
          category,
          subject,
          format: format !== "ALL" ? format : undefined,
          page: backendPage,
        });
        setItems((prev) => [...prev, ...res.items]);
        setTotal(res.total);
      } finally {
        setLoadingMore(false);
      }
    }
    setPageIndex(nextIndex);
  };

  const goPrev = () => {
    if (canPrev) setPageIndex((i) => i - 1);
  };

  const visible = items.slice(pageIndex * PAGE_SIZE, pageIndex * PAGE_SIZE + PAGE_SIZE);
  const pageCount = total !== null ? Math.max(1, Math.ceil(total / PAGE_SIZE)) : 0;
  const progressPct = pageCount > 0 ? ((pageIndex + 1) / pageCount) * 100 : 0;

  return (
    <div>
      {status === "ok" && total !== null && total > 0 && (
        <div className="mb-4 flex items-center justify-between gap-4 rounded-xl border border-slate-200 bg-slate-50/70 px-3.5 py-2 dark:border-slate-800 dark:bg-slate-800/30">
          <div className="min-w-0">
            <p className="text-xs font-medium text-slate-500 dark:text-slate-400">
              <span className="font-semibold text-slate-800 dark:text-slate-100">
                {Math.min(pageIndex * PAGE_SIZE + 1, total)}–{Math.min((pageIndex + 1) * PAGE_SIZE, total)}
              </span>{" "}
              trên {total} tài liệu
            </p>
            <div className="mt-1.5 hidden h-1 w-32 overflow-hidden rounded-full bg-slate-200 dark:bg-slate-700 sm:block">
              <div
                className="h-full rounded-full bg-cobalt-600 transition-all duration-300 dark:bg-blue-400"
                style={{ width: `${progressPct}%` }}
              />
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span className="hidden text-xs font-semibold text-slate-400 dark:text-slate-500 sm:inline">
              Trang {pageIndex + 1}/{pageCount}
            </span>
            <div className="flex items-center gap-1.5">
              <button
                type="button"
                onClick={goPrev}
                disabled={!canPrev}
                aria-label="Trang trước"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-white text-slate-500 shadow-sm ring-1 ring-slate-200 transition hover:text-cobalt-600 hover:ring-cobalt-600 disabled:cursor-not-allowed disabled:opacity-30 disabled:hover:text-slate-500 disabled:hover:ring-slate-200 dark:bg-slate-900 dark:text-slate-400 dark:ring-slate-700 dark:hover:text-blue-400 dark:hover:ring-blue-400"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={goNext}
                disabled={!canNext || loadingMore}
                aria-label="Trang tiếp theo"
                className="flex h-8 w-8 items-center justify-center rounded-lg bg-cobalt-600 text-white shadow-sm transition hover:bg-cobalt-900 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-cobalt-600 dark:bg-blue-500 dark:hover:bg-blue-600"
              >
                {loadingMore ? (
                  <span className="h-3.5 w-3.5 animate-spin rounded-full border-2 border-white/60 border-t-white" />
                ) : (
                  <ChevronRight className="h-4 w-4" />
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {status === "loading" ? (
        <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:grid-rows-2">
          {Array.from({ length: PAGE_SIZE }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : status === "error" ? (
        <p className="py-8 text-center text-sm text-slate-400">Không tải được tài liệu.</p>
      ) : visible.length === 0 ? (
        <p className="py-8 text-center text-sm text-slate-400">{emptyMessage}</p>
      ) : (
        <div
          key={pageIndex}
          className="animate-fade-in relative grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:grid-rows-2"
        >
          {visible.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
          {loadingMore && (
            <div className="absolute inset-0 flex items-center justify-center rounded-2xl bg-white/60 dark:bg-slate-950/60">
              <div className="h-6 w-6 animate-spin rounded-full border-2 border-cobalt-600 border-t-transparent" />
            </div>
          )}
        </div>
      )}
    </div>
  );
}
