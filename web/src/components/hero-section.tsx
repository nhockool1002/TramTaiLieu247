"use client";

import { Search } from "lucide-react";
import { useLibrary, scrollToLibrary } from "@/lib/library-context";
import type { DocumentFormat } from "@/lib/documents";

const popularTags = [
  "Kinh tế vi mô",
  "Hợp đồng lao động",
  "KPI",
  "IELTS",
  "Pitch Deck",
];

const stats = [
  { value: "52,400+", label: "Tài liệu đã kiểm duyệt", accent: "text-white" },
  { value: "100%", label: "Tải miễn phí", accent: "text-solar-400" },
  { value: "24/7", label: "Mở cửa cả ngày lẫn đêm", accent: "text-teal-400" },
];

export function HeroSection() {
  const { searchQuery, setSearchQuery, activeFormat, setActiveFormat } = useLibrary();

  return (
    <section className="relative overflow-hidden bg-gradient-to-br from-slateink via-cobalt-900 to-slate-900 py-14 text-white sm:py-20">
      <div
        className="absolute inset-0 opacity-15"
        style={{
          backgroundImage: "radial-gradient(#60A5FA 1px, transparent 1px)",
          backgroundSize: "28px 28px",
        }}
      />

      <div className="relative mx-auto max-w-5xl px-4 text-center sm:px-6 lg:px-8">
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/10 px-3.5 py-1.5 text-xs font-semibold text-solar-400 backdrop-blur-sm">
          <span className="h-2 w-2 animate-ping rounded-full bg-mint-500" />
          Tài liệu mới được thêm mỗi ngày
        </div>

        <h1 className="font-display text-3xl font-extrabold leading-tight tracking-tight sm:text-5xl lg:text-6xl">
          Tìm Kiếm & Tải Tài Liệu Chuẩn{" "}
          <br className="hidden sm:inline" />
          <span className="bg-gradient-to-r from-solar-400 via-amber-300 to-teal-300 bg-clip-text text-transparent">
            Chỉ Trong Một Chạm
          </span>
        </h1>

        <p className="mx-auto mt-4 max-w-2xl text-base text-slate-300 sm:text-lg">
          Hơn 50.000 tài liệu: giáo trình, đề thi có đáp án, biểu mẫu hành chính, mẫu
          hợp đồng, slide thuyết trình... gom lại một chỗ cho dễ tìm.
        </p>

        <div className="mx-auto mt-8 max-w-3xl">
          <div className="flex flex-col items-stretch gap-2 rounded-2xl border border-white/20 bg-white p-2 shadow-2xl dark:bg-slate-900 sm:flex-row">
            <div className="relative flex flex-1 items-center">
              <Search className="ml-3.5 h-5 w-5 shrink-0 text-slate-400" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Nhập tên tài liệu, môn học, mẫu hợp đồng, mã học phần..."
                className="w-full bg-transparent px-3 py-3 text-sm text-slate-900 focus:outline-none dark:text-white sm:text-base"
              />
            </div>
            <select
              value={activeFormat}
              onChange={(e) => setActiveFormat(e.target.value as DocumentFormat | "ALL")}
              className="rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 font-mono text-sm font-semibold text-slate-700 focus:outline-none dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200"
            >
              <option value="ALL">Tất cả định dạng</option>
              <option value="PDF">PDF (.pdf)</option>
              <option value="DOCX">Word (.docx)</option>
              <option value="XLSX">Excel (.xlsx)</option>
              <option value="PPTX">Slide (.pptx)</option>
            </select>
            <button
              onClick={scrollToLibrary}
              className="shrink-0 rounded-xl bg-solar-500 px-6 py-3 font-display text-sm font-bold text-slateink shadow-md transition hover:bg-solar-400 sm:text-base"
            >
              Tìm Tài Liệu
            </button>
          </div>

          <div className="mt-4 flex flex-wrap items-center justify-center gap-2 text-xs">
            <span className="text-slate-400">Từ khóa phổ biến:</span>
            {popularTags.map((tag) => (
              <button
                key={tag}
                onClick={() => {
                  setSearchQuery(tag);
                  scrollToLibrary();
                }}
                className="rounded-full bg-white/10 px-3 py-1 text-slate-200 transition hover:bg-white/20"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>

        <div className="mx-auto mt-12 grid max-w-2xl grid-cols-3 gap-4 border-t border-white/10 pt-8">
          {stats.map((stat) => (
            <div key={stat.label}>
              <div className={`font-display text-2xl font-extrabold sm:text-3xl ${stat.accent}`}>
                {stat.value}
              </div>
              <div className="mt-0.5 text-xs text-slate-300 sm:text-sm">{stat.label}</div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
