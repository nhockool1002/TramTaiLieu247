"use client";

import { AlertTriangle, ArrowLeft, SearchX } from "lucide-react";
import { formats, type DocumentFormat } from "@/lib/documents";
import { useLibrary } from "@/lib/library-context";
import { DocumentCard } from "@/components/document-card";
import { CategorySections } from "@/components/category-sections";
import { HomeCategoryCarousels } from "@/components/home-category-carousels";

const formatPillClass: Record<DocumentFormat | "ALL", string> = {
  ALL: "bg-slate-900 text-white dark:bg-white dark:text-slate-900",
  PDF: "bg-red-50 text-red-600 border border-red-200 dark:bg-red-950/50 dark:text-red-400 dark:border-red-900",
  DOCX: "bg-blue-50 text-blue-600 border border-blue-200 dark:bg-blue-950/50 dark:text-blue-400 dark:border-blue-900",
  XLSX: "bg-emerald-50 text-emerald-600 border border-emerald-200 dark:bg-emerald-950/50 dark:text-emerald-400 dark:border-emerald-900",
  PPTX: "bg-orange-50 text-orange-600 border border-orange-200 dark:bg-orange-950/50 dark:text-orange-400 dark:border-orange-900",
};

export function LibrarySection() {
  const {
    documents,
    taxonomy,
    categories,
    isLoading,
    error,
    activeCategory,
    activeSubject,
    activeFormat,
    searchQuery,
    setActiveCategory,
    setActiveSubject,
    setActiveFormat,
    isFiltered,
    resetFilters,
  } = useLibrary();

  const hasSections =
    activeSubject === null &&
    searchQuery.trim() === "" &&
    activeCategory !== "ALL" &&
    taxonomy.some((n) => n.level === 1 && n.name === activeCategory && n.children.length > 0);

  // Default landing view (no category/subject/search picked yet): feature
  // curated per-category carousels instead of one flat, unsorted grid of
  // every document. Picking a category tab, drilling into a subject, or
  // searching all fall through to the existing behavior below.
  const showHomeCarousels = activeCategory === "ALL" && activeSubject === null && searchQuery.trim() === "";

  return (
    <main id="document-library" className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      {/* Filter bar */}
      <div className="flex flex-col justify-between gap-4 border-b border-slate-200 pb-6 dark:border-slate-800 lg:flex-row lg:items-center">
        <div className="flex items-center gap-2 overflow-x-auto pb-2 lg:pb-0">
          <button
            onClick={() => setActiveCategory("ALL")}
            className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-semibold transition sm:text-sm ${
              activeCategory === "ALL"
                ? "bg-cobalt-600 text-white shadow-sm"
                : "border border-slate-200 bg-white text-slate-700 hover:border-cobalt-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
            }`}
          >
            Tất cả danh mục
          </button>
          {categories.map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`shrink-0 whitespace-nowrap rounded-xl px-4 py-2 text-xs font-medium transition sm:text-sm ${
                activeCategory === cat
                  ? "bg-cobalt-600 font-semibold text-white shadow-sm"
                  : "border border-slate-200 bg-white text-slate-700 hover:border-cobalt-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          <span className="mr-1 text-xs text-slate-500 dark:text-slate-400">Định dạng:</span>
          {(["ALL", ...formats] as const).map((fmt) => (
            <button
              key={fmt}
              onClick={() => setActiveFormat(fmt)}
              className={`rounded-lg px-2.5 py-1 font-mono text-xs font-bold transition ${formatPillClass[fmt]} ${
                activeFormat === fmt ? "ring-2 ring-cobalt-600 ring-offset-1 dark:ring-offset-slateink" : ""
              }`}
            >
              {fmt}
            </button>
          ))}
        </div>
      </div>

      <div className="my-5 flex items-center justify-between">
        {activeSubject ? (
          <button
            onClick={() => setActiveSubject(null)}
            className="flex items-center gap-1.5 text-sm font-semibold text-slate-600 hover:text-cobalt-600 dark:text-slate-300 dark:hover:text-blue-400"
          >
            <ArrowLeft className="h-4 w-4" />
            {activeCategory} / {activeSubject}
          </button>
        ) : hasSections ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            Duyệt theo chủ đề trong <strong className="text-slate-900 dark:text-white">{activeCategory}</strong>
          </p>
        ) : showHomeCarousels ? (
          <p className="text-sm text-slate-600 dark:text-slate-400">Khám phá tài liệu theo danh mục</p>
        ) : (
          <p className="text-sm text-slate-600 dark:text-slate-400">
            {isLoading ? (
              "Đang tìm..."
            ) : (
              <>
                Tìm thấy <strong className="text-slate-900 dark:text-white">{documents.length}</strong> tài liệu
              </>
            )}
          </p>
        )}
        {isFiltered && (
          <button
            onClick={resetFilters}
            className="text-xs font-semibold text-cobalt-600 hover:underline dark:text-blue-400"
          >
            × Xóa bộ lọc tìm kiếm
          </button>
        )}
      </div>

      {showHomeCarousels ? (
        <HomeCategoryCarousels taxonomy={taxonomy} format={activeFormat} />
      ) : hasSections ? (
        <CategorySections
          taxonomy={taxonomy}
          category={activeCategory}
          format={activeFormat}
          onSelectSubject={setActiveSubject}
        />
      ) : isLoading ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div
              key={i}
              className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-red-200 bg-red-50 py-16 text-center dark:border-red-900 dark:bg-red-950/30">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-100 text-red-500 dark:bg-red-900/60">
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            Không kết nối được với trạm
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">{error}</p>
        </div>
      ) : documents.length > 0 ? (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {documents.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      ) : (
        <div className="rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <div className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
            <SearchX className="h-7 w-7" />
          </div>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">
            {isFiltered ? "Không tìm thấy tài liệu khớp từ khóa" : "Trạm chưa có tài liệu nào"}
          </h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            {isFiltered
              ? "Thử tìm với từ khóa ngắn gọn hơn hoặc đặt lại bộ lọc định dạng."
              : "Tài liệu đang được bổ sung, quay lại sau nhé."}
          </p>
          {isFiltered && (
            <button
              onClick={resetFilters}
              className="mt-4 rounded-xl bg-cobalt-600 px-4 py-2 text-sm font-semibold text-white transition hover:bg-cobalt-900"
            >
              Xem tất cả tài liệu
            </button>
          )}
        </div>
      )}
    </main>
  );
}
