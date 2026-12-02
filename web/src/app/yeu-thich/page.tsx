"use client";

import { useEffect, useState } from "react";
import { Heart } from "lucide-react";
import { RoleGuard } from "@/components/role-guard";
import { DocumentCard } from "@/components/document-card";
import { listMyFavorites } from "@/lib/api-client";
import type { TramDocument } from "@/lib/documents";

function FavoritesList() {
  const [docs, setDocs] = useState<TramDocument[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    listMyFavorites()
      .then((d) => !cancelled && setDocs(d))
      .catch(() => !cancelled && setDocs([]));
    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        <Heart className="h-6 w-6 text-red-500" />
        Tài Liệu Yêu Thích
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Những tài liệu bạn đã đánh dấu yêu thích để xem lại sau.
      </p>

      {docs === null ? (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <div
              key={i}
              className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60"
            />
          ))}
        </div>
      ) : docs.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Chưa có tài liệu yêu thích</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Nhấn biểu tượng trái tim trên trang chi tiết tài liệu để lưu lại.
          </p>
        </div>
      ) : (
        <div className="mt-8 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {docs.map((doc) => (
            <DocumentCard key={doc.id} doc={doc} />
          ))}
        </div>
      )}
    </main>
  );
}

export default function FavoritesPage() {
  return (
    <RoleGuard
      allow={["member", "collaborator", "editor", "admin"]}
      title="Cần đăng nhập"
      description="Danh sách yêu thích chỉ hiển thị cho thành viên đã đăng nhập."
    >
      <FavoritesList />
    </RoleGuard>
  );
}
