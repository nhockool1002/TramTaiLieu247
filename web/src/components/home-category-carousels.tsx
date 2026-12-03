"use client";

import { useState } from "react";
import { Languages, Sparkles } from "lucide-react";
import type { DocumentFormat } from "@/lib/documents";
import type { TaxonomyNode } from "@/lib/taxonomy";
import { DocumentCarousel } from "@/components/document-carousel";

const FOREIGN_LANGUAGE_CATEGORY = "Ngoại ngữ";

function LanguageSection({ node, format }: { node: TaxonomyNode; format: DocumentFormat | "ALL" }) {
  const languages = node.children.filter((c) => c.name);
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null);

  return (
    <section className="mb-12">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
        <h2 className="flex items-center gap-2 font-display text-lg font-bold text-slate-900 dark:text-white">
          <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-cobalt-600/10 text-cobalt-600 dark:bg-blue-400/10 dark:text-blue-400">
            <Languages className="h-4 w-4" />
          </span>
          {node.name}
        </h2>
        <div className="flex flex-wrap items-center gap-1.5">
          <button
            onClick={() => setActiveLanguage(null)}
            className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
              activeLanguage === null
                ? "bg-cobalt-600 text-white shadow-sm"
                : "border border-slate-200 text-slate-600 hover:border-cobalt-600 hover:text-cobalt-600 dark:border-slate-700 dark:text-slate-300"
            }`}
          >
            Tất cả
          </button>
          {languages.map((lang) => (
            <button
              key={lang.id}
              onClick={() => setActiveLanguage(lang.name)}
              className={`rounded-full px-3 py-1.5 text-xs font-semibold transition ${
                activeLanguage === lang.name
                  ? "bg-cobalt-600 text-white shadow-sm"
                  : "border border-slate-200 text-slate-600 hover:border-cobalt-600 hover:text-cobalt-600 dark:border-slate-700 dark:text-slate-300"
              }`}
            >
              {lang.name}
            </button>
          ))}
        </div>
      </div>
      <DocumentCarousel
        category={node.name}
        subject={activeLanguage ?? undefined}
        format={format}
        emptyMessage="Chưa có tài liệu cho ngôn ngữ này."
      />
    </section>
  );
}

function CategorySection({ name, format }: { name: string; format: DocumentFormat | "ALL" }) {
  return (
    <section className="mb-12">
      <h2 className="mb-4 font-display text-lg font-bold text-slate-900 dark:text-white">{name}</h2>
      <DocumentCarousel category={name} format={format} />
    </section>
  );
}

export function HomeCategoryCarousels({
  taxonomy,
  format,
}: {
  taxonomy: TaxonomyNode[];
  format: DocumentFormat | "ALL";
}) {
  const topLevel = taxonomy.filter((n) => n.level === 1 && n.name);
  const languageNode = topLevel.find((n) => n.name === FOREIGN_LANGUAGE_CATEGORY);
  const otherCategories = topLevel.filter((n) => n.name !== FOREIGN_LANGUAGE_CATEGORY);

  if (topLevel.length === 0) {
    return (
      <div className="flex items-center justify-center gap-2 py-16 text-sm text-slate-400">
        <Sparkles className="h-4 w-4" />
        Đang tải danh mục...
      </div>
    );
  }

  return (
    <div>
      {languageNode && <LanguageSection node={languageNode} format={format} />}
      {otherCategories.map((node) => (
        <CategorySection key={node.id} name={node.name} format={format} />
      ))}
    </div>
  );
}
