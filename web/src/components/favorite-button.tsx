"use client";

import { useState } from "react";
import { Heart } from "lucide-react";
import { toggleFavorite, ApiClientError } from "@/lib/api-client";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/providers/toast-provider";

export function FavoriteButton({ docId, className }: { docId: string; className?: string }) {
  const { user, openLogin } = useAuth();
  const { toast } = useToast();
  const [favorited, setFavorited] = useState(false);
  const [busy, setBusy] = useState(false);

  const handleClick = async () => {
    if (!user) {
      openLogin();
      return;
    }
    setBusy(true);
    try {
      const next = await toggleFavorite(docId);
      setFavorited(next);
      toast(next ? "Đã thêm vào yêu thích." : "Đã bỏ khỏi yêu thích.", "success");
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không cập nhật được yêu thích.", "info");
    } finally {
      setBusy(false);
    }
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      disabled={busy}
      aria-pressed={favorited}
      className={
        className ??
        `flex items-center gap-1.5 rounded-xl border px-4 py-2 text-xs font-semibold transition sm:text-sm ${
          favorited
            ? "border-red-200 bg-red-50 text-red-600 dark:border-red-900 dark:bg-red-950/40 dark:text-red-400"
            : "border-slate-300 text-slate-700 hover:bg-slate-100 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
        }`
      }
    >
      <Heart className={`h-4 w-4 ${favorited ? "fill-current" : ""}`} />
      {favorited ? "Đã yêu thích" : "Yêu thích"}
    </button>
  );
}
