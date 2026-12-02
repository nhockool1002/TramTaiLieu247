"use client";

import {
  createContext,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import {
  type DocumentCategory,
  type DocumentFormat,
  type TramDocument,
  initialDocuments,
} from "@/lib/documents";

interface LibraryContextValue {
  documents: TramDocument[];
  filteredDocuments: TramDocument[];
  activeCategory: DocumentCategory | "ALL";
  activeFormat: DocumentFormat | "ALL";
  searchQuery: string;
  setActiveCategory: (category: DocumentCategory | "ALL") => void;
  setActiveFormat: (format: DocumentFormat | "ALL") => void;
  setSearchQuery: (value: string) => void;
  resetFilters: () => void;
  isFiltered: boolean;
  previewDocId: string | null;
  openPreview: (id: string) => void;
  closePreview: () => void;
  incrementDownload: (id: string) => void;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<TramDocument[]>(initialDocuments);
  const [activeCategory, setActiveCategory] = useState<DocumentCategory | "ALL">("ALL");
  const [activeFormat, setActiveFormat] = useState<DocumentFormat | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewDocId, setPreviewDocId] = useState<string | null>(null);

  const filteredDocuments = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return documents.filter((doc) => {
      const matchCat = activeCategory === "ALL" || doc.category === activeCategory;
      const matchFmt = activeFormat === "ALL" || doc.format === activeFormat;
      const matchSearch =
        !q ||
        doc.title.toLowerCase().includes(q) ||
        doc.category.toLowerCase().includes(q) ||
        doc.desc.toLowerCase().includes(q) ||
        doc.id.toLowerCase().includes(q);
      return matchCat && matchFmt && matchSearch;
    });
  }, [documents, activeCategory, activeFormat, searchQuery]);

  const isFiltered =
    activeCategory !== "ALL" || activeFormat !== "ALL" || searchQuery.trim() !== "";

  const resetFilters = () => {
    setActiveCategory("ALL");
    setActiveFormat("ALL");
    setSearchQuery("");
  };

  const incrementDownload = (id: string) => {
    setDocuments((prev) =>
      prev.map((doc) => (doc.id === id ? { ...doc, downloads: doc.downloads + 1 } : doc))
    );
  };

  const value: LibraryContextValue = {
    documents,
    filteredDocuments,
    activeCategory,
    activeFormat,
    searchQuery,
    setActiveCategory,
    setActiveFormat,
    setSearchQuery,
    resetFilters,
    isFiltered,
    previewDocId,
    openPreview: setPreviewDocId,
    closePreview: () => setPreviewDocId(null),
    incrementDownload,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used within LibraryProvider");
  return ctx;
}

export function scrollToLibrary() {
  document.getElementById("document-library")?.scrollIntoView({ behavior: "smooth" });
}
