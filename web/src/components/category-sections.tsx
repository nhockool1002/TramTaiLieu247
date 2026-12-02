"use client";

import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import type { DocumentFormat, TramDocument } from "@/lib/documents";
import type { TaxonomyNode } from "@/lib/taxonomy";
import { searchDocuments } from "@/lib/api-client";
import { DocumentCard } from "@/components/document-card";

const PREVIEW_COUNT = 4;

function SubjectSection({
  category,
  subject,
  format,
  onViewAll,
}: {
  category: string;
  subject: string;
  format: DocumentFormat | "ALL";
  onViewAll: () => void;
}) {
  const [documents, setDocuments] = useState<TramDocument[]>([]);
  const [total, setTotal] = useState(0);
  const [status, setStatus] = useState<"loading" | "ok" | "empty">("loading");

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setStatus("loading");
    });
    searchDocuments({ category, subject, format: format !== "ALL" ? format : undefined })
      .then((res) => {
        if (cancelled) return;
        setDocuments(res.items);
        setTotal(res.total);
        setStatus(res.items.length > 0 ? "ok" : "empty");
      })
      .catch(() => {
        if (!cancelled) setStatus("empty");
      });
    return () => {
      cancelled = true;
    };
  }, [category, subject, format]);

  if (status === "empty") return null;

  return (
    <div className="mb-10">
      <div className="mb-4 flex items-end justify-between">
        <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
          {subject}
          {status === "ok" && (
            <span className="ml-2 text-sm font-normal text-slate-400 dark:text-slate-500">({total})</span>
          )}
        </h3>
        {status === "ok" && total > PREVIEW_COUNT && (
          <button
            onClick={onViewAll}
            className="flex items-center gap-1 text-xs font-semibold text-cobalt-600 hover:underline dark:text-blue-400"
          >
            Xem tất cả
            <ArrowRight className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {status === "loading" ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: PREVIEW_COUNT }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {documents.slice(0, PREVIEW_COUNT).map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </div>
  );
}

export function CategorySections({
  taxonomy,
  category,
  format,
  onSelectSubject,
}: {
  taxonomy: TaxonomyNode[];
  category: string;
  format: DocumentFormat | "ALL";
  onSelectSubject: (subject: string) => void;
}) {
  const node = taxonomy.find((n) => n.level === 1 && n.name === category);
  const subjects = node?.children.filter((c) => c.name) ?? [];

  if (subjects.length === 0) return null;

  return (
    <div>
      {subjects.map((s) => (
        <SubjectSection
          key={s.id}
          category={category}
          subject={s.name}
          format={format}
          onViewAll={() => onSelectSubject(s.name)}
        />
      ))}
    </div>
  );
}
