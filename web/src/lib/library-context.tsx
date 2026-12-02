"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  type ReactNode,
} from "react";
import type { DocumentFormat, TramDocument } from "@/lib/documents";
import { searchDocuments, getDocumentDetail, requestDownload, fetchTaxonomy } from "@/lib/api-client";

interface LibraryContextValue {
  documents: TramDocument[];
  isLoading: boolean;
  error: string | null;
  categories: string[];
  activeCategory: string | "ALL";
  activeFormat: DocumentFormat | "ALL";
  searchQuery: string;
  setActiveCategory: (category: string | "ALL") => void;
  setActiveFormat: (format: DocumentFormat | "ALL") => void;
  setSearchQuery: (value: string) => void;
  resetFilters: () => void;
  isFiltered: boolean;
  previewDoc: TramDocument | null;
  isPreviewLoading: boolean;
  openPreview: (doc: TramDocument) => void;
  closePreview: () => void;
  downloadDocument: (doc: TramDocument) => Promise<string>;
}

const LibraryContext = createContext<LibraryContextValue | null>(null);

export function LibraryProvider({ children }: { children: ReactNode }) {
  const [documents, setDocuments] = useState<TramDocument[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string | "ALL">("ALL");
  const [activeFormat, setActiveFormat] = useState<DocumentFormat | "ALL">("ALL");
  const [searchQuery, setSearchQuery] = useState("");
  const [previewDoc, setPreviewDoc] = useState<TramDocument | null>(null);
  const [isPreviewLoading, setIsPreviewLoading] = useState(false);

  useEffect(() => {
    fetchTaxonomy()
      .then((nodes) => {
        const topLevel = nodes.filter((n) => n.level === 1 && n.name).map((n) => n.name);
        setCategories(topLevel);
      })
      .catch(() => {
        // Danh mục chỉ dùng để dựng bộ lọc — im lặng bỏ qua nếu lỗi, không chặn trang.
      });
  }, []);

  useEffect(() => {
    let cancelled = false;
    const handle = setTimeout(() => {
      if (cancelled) return;
      setIsLoading(true);
      searchDocuments({
        q: searchQuery.trim() || undefined,
        category: activeCategory !== "ALL" ? activeCategory : undefined,
        format: activeFormat !== "ALL" ? activeFormat : undefined,
      })
        .then((res) => {
          if (cancelled) return;
          setDocuments(res.items);
          setError(null);
        })
        .catch((err) => {
          if (cancelled) return;
          setDocuments([]);
          setError(err instanceof Error ? err.message : "Không tải được danh sách tài liệu.");
        })
        .finally(() => {
          if (!cancelled) setIsLoading(false);
        });
    }, 300);
    return () => {
      cancelled = true;
      clearTimeout(handle);
    };
  }, [searchQuery, activeCategory, activeFormat]);

  const openPreview = (doc: TramDocument) => {
    setPreviewDoc(doc);
    setIsPreviewLoading(true);
    getDocumentDetail(doc.slug)
      .then((full) => {
        setPreviewDoc((current) => (current && current.slug === doc.slug ? { ...current, ...full } : current));
      })
      .catch(() => {
        // Giữ nguyên dữ liệu tóm tắt đã có nếu không tải được chi tiết đầy đủ.
      })
      .finally(() => setIsPreviewLoading(false));
  };

  const closePreview = () => setPreviewDoc(null);

  const bumpDownloadCount = (slugOrId: string) => {
    setDocuments((prev) =>
      prev.map((d) => (d.id === slugOrId || d.slug === slugOrId ? { ...d, downloads: d.downloads + 1 } : d))
    );
    setPreviewDoc((prev) =>
      prev && (prev.id === slugOrId || prev.slug === slugOrId) ? { ...prev, downloads: prev.downloads + 1 } : prev
    );
  };

  const downloadDocument = async (doc: TramDocument) => {
    const { downloadUrl } = await requestDownload(doc.id);
    bumpDownloadCount(doc.id);
    return downloadUrl;
  };

  const resetFilters = () => {
    setActiveCategory("ALL");
    setActiveFormat("ALL");
    setSearchQuery("");
  };

  const isFiltered = activeCategory !== "ALL" || activeFormat !== "ALL" || searchQuery.trim() !== "";

  const value: LibraryContextValue = {
    documents,
    isLoading,
    error,
    categories,
    activeCategory,
    activeFormat,
    searchQuery,
    setActiveCategory,
    setActiveFormat,
    setSearchQuery,
    resetFilters,
    isFiltered,
    previewDoc,
    isPreviewLoading,
    openPreview,
    closePreview,
    downloadDocument,
  };

  return <LibraryContext.Provider value={value}>{children}</LibraryContext.Provider>;
}

export function useLibrary() {
  const ctx = useContext(LibraryContext);
  if (!ctx) throw new Error("useLibrary must be used within LibraryProvider");
  return ctx;
}

export function scrollToLibrary() {
  document.getElementById("document-library")?.scrollIntoView({ behavior: "smooth", block: "start" });
}
