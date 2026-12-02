"use client";

import { useEffect, useState } from "react";
import { adminListDocuments } from "@/lib/api-client";
import type { AdminDocumentSummary } from "@/lib/types";

export function DocumentsTab() {
  const [docs, setDocs] = useState<AdminDocumentSummary[] | null>(null);

  useEffect(() => {
    adminListDocuments()
      .then(setDocs)
      .catch(() => setDocs([]));
  }, []);

  if (docs === null) {
    return <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[560px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
            <th className="p-3">Tiêu đề</th>
            <th className="p-3">Trạng thái</th>
            <th className="p-3">Người đăng</th>
          </tr>
        </thead>
        <tbody>
          {docs.length === 0 ? (
            <tr>
              <td colSpan={3} className="p-6 text-center text-xs text-slate-400">
                Chưa có tài liệu nào.
              </td>
            </tr>
          ) : (
            docs.map((d) => (
              <tr key={d.id} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3 font-medium text-slate-900 dark:text-white">{d.title}</td>
                <td className="p-3">
                  <span className="rounded bg-slate-100 px-2 py-0.5 font-mono text-xs dark:bg-slate-800">{d.status}</span>
                </td>
                <td className="p-3 text-xs text-slate-400">{d.uploaderId}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
