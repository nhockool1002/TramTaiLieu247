"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { Columns3, Laptop2 } from "lucide-react";
import { listSoftware, compareSoftware } from "@/lib/api-client";
import type { SoftwareItem } from "@/lib/types";
import { StarRatingDisplay } from "@/components/star-rating";

const pricingLabel: Record<string, string> = {
  free: "Miễn phí",
  freemium: "Freemium",
};

export default function SoftwareListPage() {
  const [items, setItems] = useState<SoftwareItem[] | null>(null);
  const [selected, setSelected] = useState<string[]>([]);
  const [compareData, setCompareData] = useState<SoftwareItem[] | null>(null);
  const [comparing, setComparing] = useState(false);

  useEffect(() => {
    listSoftware()
      .then(setItems)
      .catch(() => setItems([]));
  }, []);

  const toggleSelect = (id: string) => {
    setSelected((prev) => {
      if (prev.includes(id)) return prev.filter((x) => x !== id);
      if (prev.length >= 4) return prev;
      return [...prev, id];
    });
  };

  const handleCompare = async () => {
    if (selected.length < 2) return;
    setComparing(true);
    try {
      const data = await compareSoftware(selected);
      setCompareData(data.length > 0 ? data : items?.filter((i) => selected.includes(i.id)) ?? []);
    } catch {
      setCompareData(items?.filter((i) => selected.includes(i.id)) ?? []);
    } finally {
      setComparing(false);
    }
  };

  const allRows = useMemo(
    () => [
      { label: "Giá", render: (s: SoftwareItem) => pricingLabel[s.pricingModel] ?? s.pricingModel },
      { label: "Nền tảng", render: (s: SoftwareItem) => s.platforms.join(", ") || "—" },
      { label: "Dùng offline", render: (s: SoftwareItem) => (s.offlineSupport ? "Có" : "Không") },
      { label: "Hỗ trợ Tiếng Việt", render: (s: SoftwareItem) => (s.vietnameseSupport ? "Có" : "Không") },
      { label: "Định dạng tương thích", render: (s: SoftwareItem) => s.formatCompatibility.join(", ") || "—" },
      { label: "Đánh giá", render: (s: SoftwareItem) => s.ratingAvg.toFixed(1) },
    ],
    []
  );

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        <Laptop2 className="h-6 w-6 text-cobalt-600 dark:text-blue-400" />
        Phần Mềm Hỗ Trợ Học Tập
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Các phần mềm đọc/soạn thảo tài liệu được đội ngũ TramTaiLieu247 gợi ý. Chọn tối đa 4 phần mềm để so sánh.
      </p>

      {selected.length > 0 && (
        <div className="mt-4 flex items-center gap-3 rounded-xl border border-cobalt-200 bg-cobalt-50/60 px-4 py-2.5 text-xs dark:border-blue-900 dark:bg-blue-950/20 sm:text-sm">
          <span className="font-semibold text-cobalt-700 dark:text-blue-300">Đã chọn {selected.length}/4</span>
          <button
            onClick={handleCompare}
            disabled={selected.length < 2 || comparing}
            className="flex items-center gap-1.5 rounded-lg bg-cobalt-600 px-3 py-1.5 font-semibold text-white disabled:opacity-50"
          >
            <Columns3 className="h-3.5 w-3.5" />
            {comparing ? "Đang so sánh..." : "So sánh"}
          </button>
          <button onClick={() => setSelected([])} className="text-slate-500 hover:underline">
            Bỏ chọn
          </button>
        </div>
      )}

      {compareData && compareData.length > 0 && (
        <div className="mt-6 overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 dark:border-slate-800 dark:bg-slate-800/60">
                <th className="p-3 text-xs font-semibold uppercase text-slate-500">So sánh</th>
                {compareData.map((s) => (
                  <th key={s.id} className="p-3 font-display font-bold text-slate-900 dark:text-white">
                    {s.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {allRows.map((row) => (
                <tr key={row.label} className="border-b border-slate-100 dark:border-slate-800">
                  <td className="p-3 text-xs font-semibold text-slate-500 dark:text-slate-400">{row.label}</td>
                  {compareData.map((s) => (
                    <td key={s.id} className="p-3 text-slate-700 dark:text-slate-300">
                      {row.render(s)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {items === null ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="h-48 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Chưa có phần mềm nào</h3>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {items.map((s) => (
            <div
              key={s.id}
              className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900"
            >
              <div>
                <div className="mb-2 flex items-start justify-between gap-2">
                  <Link href={`/phan-mem/${s.slug}`} className="font-display text-base font-bold text-slate-900 hover:text-cobalt-600 dark:text-white dark:hover:text-blue-400">
                    {s.name}
                  </Link>
                  <input
                    type="checkbox"
                    checked={selected.includes(s.id)}
                    onChange={() => toggleSelect(s.id)}
                    className="mt-1 h-4 w-4"
                    aria-label={`Chọn ${s.name} để so sánh`}
                  />
                </div>
                <StarRatingDisplay value={s.ratingAvg} />
                <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{s.platforms.join(" • ") || "—"}</p>
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className="rounded-lg bg-mint-600/10 px-2.5 py-1 text-xs font-bold text-mint-600 dark:text-teal-400">
                  {pricingLabel[s.pricingModel] ?? s.pricingModel}
                </span>
                <Link href={`/phan-mem/${s.slug}`} className="text-xs font-semibold text-cobalt-600 hover:underline dark:text-blue-400">
                  Chi tiết →
                </Link>
              </div>
            </div>
          ))}
        </div>
      )}
    </main>
  );
}
