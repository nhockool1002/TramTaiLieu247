"use client";

import { useState, type ReactNode } from "react";
import { Backpack, BookOpen, GraduationCap, Languages, Layers, Library, School } from "lucide-react";
import type { DocumentFormat } from "@/lib/documents";
import type { TaxonomyNode } from "@/lib/taxonomy";
import { DocumentCarousel } from "@/components/document-carousel";

const FOREIGN_LANGUAGE_CATEGORY = "Ngoại ngữ";

// Deterministic string hash so the same category name always gets the same
// icon/color accent — different categories read as distinct colored bars
// instead of identical plain bold-text headings.
function hashString(s: string): number {
  let h = 5381;
  for (let i = 0; i < s.length; i++) {
    h = (h * 33 + s.charCodeAt(i)) | 0;
  }
  return Math.abs(h);
}

const CATEGORY_ACCENTS = [
  {
    icon: GraduationCap,
    bar: "border-cobalt-100 bg-cobalt-50/60 dark:border-blue-900/40 dark:bg-blue-950/20",
    iconBg: "bg-cobalt-600/15 text-cobalt-600 dark:bg-blue-400/15 dark:text-blue-400",
  },
  {
    icon: BookOpen,
    bar: "border-emerald-100 bg-emerald-50/60 dark:border-emerald-900/40 dark:bg-emerald-950/20",
    iconBg: "bg-emerald-600/15 text-emerald-600 dark:bg-emerald-400/15 dark:text-emerald-400",
  },
  {
    icon: School,
    bar: "border-amber-100 bg-amber-50/60 dark:border-amber-900/40 dark:bg-amber-950/20",
    iconBg: "bg-amber-600/15 text-amber-600 dark:bg-amber-400/15 dark:text-amber-400",
  },
  {
    icon: Backpack,
    bar: "border-purple-100 bg-purple-50/60 dark:border-purple-900/40 dark:bg-purple-950/20",
    iconBg: "bg-purple-600/15 text-purple-600 dark:bg-purple-400/15 dark:text-purple-400",
  },
  {
    icon: Library,
    bar: "border-rose-100 bg-rose-50/60 dark:border-rose-900/40 dark:bg-rose-950/20",
    iconBg: "bg-rose-600/15 text-rose-600 dark:bg-rose-400/15 dark:text-rose-400",
  },
  {
    icon: Layers,
    bar: "border-cyan-100 bg-cyan-50/60 dark:border-cyan-900/40 dark:bg-cyan-950/20",
    iconBg: "bg-cyan-600/15 text-cyan-600 dark:bg-cyan-400/15 dark:text-cyan-400",
  },
];

function SectionBar({
  icon: Icon,
  iconBg,
  barClass,
  title,
  children,
}: {
  icon: typeof BookOpen;
  iconBg: string;
  barClass: string;
  title: string;
  children?: ReactNode;
}) {
  return (
    <div className={`mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-3 ${barClass}`}>
      <h2 className="flex items-center gap-3 font-display text-base font-bold text-slate-900 dark:text-white sm:text-lg">
        <span className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${iconBg}`}>
          <Icon className="h-4 w-4" />
        </span>
        {title}
      </h2>
      {children}
    </div>
  );
}

function LanguageSection({ node, format }: { node: TaxonomyNode; format: DocumentFormat | "ALL" }) {
  const languages = node.children.filter((c) => c.name);
  const [activeLanguage, setActiveLanguage] = useState<string | null>(null);

  return (
    <section className="mb-12">
      <SectionBar
        icon={Languages}
        iconBg="bg-cobalt-600/15 text-cobalt-600 dark:bg-blue-400/15 dark:text-blue-400"
        barClass="border-cobalt-100 bg-cobalt-50/60 dark:border-blue-900/40 dark:bg-blue-950/20"
        title={node.name}
      >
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
      </SectionBar>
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
  const accent = CATEGORY_ACCENTS[hashString(name) % CATEGORY_ACCENTS.length];
  return (
    <section className="mb-12">
      <SectionBar icon={accent.icon} iconBg={accent.iconBg} barClass={accent.bar} title={name} />
      <DocumentCarousel category={name} format={format} />
    </section>
  );
}

function SectionSkeleton() {
  return (
    <section className="mb-12">
      <div className="mb-4 h-14 w-full animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800/60" />
      <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-5 lg:grid-rows-2">
        {Array.from({ length: 10 }).map((_, i) => (
          <div
            key={i}
            className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
          />
        ))}
      </div>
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
      <div>
        <SectionSkeleton />
        <SectionSkeleton />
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
