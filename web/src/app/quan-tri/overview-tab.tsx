"use client";

import { useEffect, useState } from "react";
import { adminStatsOverview, adminStatsSearchKeywords, adminStatsTopDocuments } from "@/lib/api-client";
import type { AdminStatsOverview, SearchKeywordStat, TopDocumentStat } from "@/lib/types";

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
      <p className="text-xs font-semibold uppercase text-slate-400">{label}</p>
      <p className="mt-1 font-display text-2xl font-extrabold text-slate-900 dark:text-white">
        {value.toLocaleString("vi-VN")}
      </p>
    </div>
  );
}

function BarList<T>({ data, labelFn, valueFn }: { data: T[]; labelFn: (x: T) => string; valueFn: (x: T) => number }) {
  const max = Math.max(1, ...data.map(valueFn));
  return (
    <ul className="space-y-2.5">
      {data.map((item, i) => (
        <li key={i} className="text-sm">
          <div className="mb-1 flex items-center justify-between text-xs">
            <span className="truncate text-slate-600 dark:text-slate-300">{labelFn(item)}</span>
            <span className="font-semibold text-slate-900 dark:text-white">{valueFn(item).toLocaleString("vi-VN")}</span>
          </div>
          <div className="h-1.5 w-full rounded-full bg-slate-100 dark:bg-slate-800">
            <div
              className="h-1.5 rounded-full bg-cobalt-600"
              style={{ width: `${Math.max(4, (valueFn(item) / max) * 100)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}

export function OverviewTab() {
  const [stats, setStats] = useState<AdminStatsOverview | null>(null);
  const [keywords, setKeywords] = useState<SearchKeywordStat[]>([]);
  const [topDocs, setTopDocs] = useState<TopDocumentStat[]>([]);

  useEffect(() => {
    adminStatsOverview().then(setStats).catch(() => {});
    adminStatsSearchKeywords().then(setKeywords).catch(() => {});
    adminStatsTopDocuments().then(setTopDocs).catch(() => {});
  }, []);

  return (
    <div>
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
        <StatCard label="Người dùng" value={stats?.totalUsers ?? 0} />
        <StatCard label="Tài liệu" value={stats?.totalDocuments ?? 0} />
        <StatCard label="Phần mềm" value={stats?.totalSoftware ?? 0} />
        <StatCard label="Chờ kiểm duyệt" value={stats?.pendingModeration ?? 0} />
        <StatCard label="Lượt tải (30 ngày)" value={stats?.totalDownloads30d ?? 0} />
      </div>

      <div className="mt-8 grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">Từ khóa tìm kiếm phổ biến</h3>
          {keywords.length === 0 ? (
            <p className="text-xs text-slate-400">Chưa có dữ liệu.</p>
          ) : (
            <BarList data={keywords} labelFn={(k) => k.keyword} valueFn={(k) => k.count} />
          )}
        </div>
        <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
          <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">Top tài liệu được tải</h3>
          {topDocs.length === 0 ? (
            <p className="text-xs text-slate-400">Chưa có dữ liệu.</p>
          ) : (
            <BarList data={topDocs} labelFn={(d) => d.title} valueFn={(d) => d.downloadCountInRange} />
          )}
        </div>
      </div>
    </div>
  );
}
