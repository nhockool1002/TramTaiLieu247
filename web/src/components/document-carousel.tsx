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

  return (
    <div>
      <div className="mb-3 flex items-center justify-end gap-2">
        {total !== null && total > 0 && (
          <span className="mr-auto text-xs text-slate-400 dark:text-slate-500">
            {Math.min(pageIndex * PAGE_SIZE + 1, total)}–{Math.min((pageIndex + 1) * PAGE_SIZE, total)} / {total}
          </span>
        )}
        <button
          type="button"
          onClick={goPrev}
          disabled={!canPrev}
          aria-label="Trang trước"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-cobalt-600 hover:text-cobalt-600 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-400"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <button
          type="button"
          onClick={goNext}
          disabled={!canNext || loadingMore}
          aria-label="Trang tiếp theo"
          className="flex h-8 w-8 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition hover:border-cobalt-600 hover:text-cobalt-600 disabled:cursor-not-allowed disabled:opacity-30 dark:border-slate-700 dark:text-slate-400 dark:hover:border-blue-400 dark:hover:text-blue-400"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
      </div>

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
