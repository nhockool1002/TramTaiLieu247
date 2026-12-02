"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import { CheckCircle2, ExternalLink, Laptop2, XCircle } from "lucide-react";
import { getSoftwareDetail, rateSoftware, createSoftwareReview, ApiClientError } from "@/lib/api-client";
import type { SoftwareItem } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/providers/toast-provider";
import { StarRatingDisplay, StarRatingInput } from "@/components/star-rating";

const pricingLabel: Record<string, string> = { free: "Miễn phí", freemium: "Freemium" };

export default function SoftwareDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const { user } = useAuth();
  const { toast } = useToast();
  const [software, setSoftware] = useState<SoftwareItem | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "not-found">("loading");
  const [ratingAvg, setRatingAvg] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);

  useEffect(() => {
    getSoftwareDetail(slug)
      .then((s) => {
        setSoftware(s);
        setRatingAvg(s.ratingAvg);
        setStatus("ok");
      })
      .catch(() => setStatus("not-found"));
  }, [slug]);

  const handleRate = async (stars: number) => {
    if (!software) return;
    try {
      const res = await rateSoftware(software.id, stars);
      setRatingAvg(res.ratingAvg);
      setRatingCount(res.ratingCount);
      toast("Cảm ơn bạn đã đánh giá!", "success");
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không gửi được đánh giá.", "info");
    }
  };

  if (status === "loading") {
    return (
      <main className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
        <div className="h-72 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
      </main>
    );
  }

  if (status === "not-found" || !software) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <Laptop2 className="h-12 w-12 text-slate-300" />
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">Không tìm thấy phần mềm</h1>
        <Link href="/phan-mem" className="mt-6 rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-semibold text-white">
          Quay lại danh sách
        </Link>
      </main>
    );
  }

  const canReview = user && ["editor", "admin"].includes(user.role ?? "");

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
      <div className="flex items-start justify-between gap-4">
        <div>
          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {software.name}
          </h1>
          <div className="mt-2 flex items-center gap-3">
            <StarRatingDisplay value={ratingAvg} count={ratingCount || undefined} size="md" />
            <span className="rounded-lg bg-mint-600/10 px-2.5 py-1 text-xs font-bold text-mint-600 dark:text-teal-400">
              {pricingLabel[software.pricingModel] ?? software.pricingModel}
            </span>
          </div>
        </div>
        {software.officialUrl && (
          <a
            href={software.officialUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="flex shrink-0 items-center gap-1.5 rounded-xl bg-cobalt-600 px-4 py-2.5 text-xs font-semibold text-white shadow-md transition hover:bg-cobalt-900 sm:text-sm"
          >
            Trang chủ
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        )}
      </div>

      {software.description && (
        <p className="mt-6 text-sm leading-relaxed text-slate-600 dark:text-slate-300">{software.description}</p>
      )}

      <div className="mt-6 grid grid-cols-2 gap-4 text-sm">
        <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase text-slate-400">Nền tảng</p>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{software.platforms.join(", ") || "—"}</p>
        </div>
        <div className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
          <p className="text-xs font-semibold uppercase text-slate-400">Định dạng hỗ trợ</p>
          <p className="mt-1 text-slate-700 dark:text-slate-300">{software.formatCompatibility.join(", ") || "—"}</p>
        </div>
      </div>

      {(software.pros.length > 0 || software.cons.length > 0) && (
        <div className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2">
          {software.pros.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-mint-600 dark:text-teal-400">Ưu điểm</p>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {software.pros.map((p) => (
                  <li key={p} className="flex items-start gap-1.5">
                    <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-mint-600 dark:text-teal-400" />
                    {p}
                  </li>
                ))}
              </ul>
            </div>
          )}
          {software.cons.length > 0 && (
            <div>
              <p className="mb-2 text-xs font-semibold uppercase text-red-500">Hạn chế</p>
              <ul className="space-y-1.5 text-sm text-slate-600 dark:text-slate-300">
                {software.cons.map((c) => (
                  <li key={c} className="flex items-start gap-1.5">
                    <XCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-500" />
                    {c}
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>
      )}

      <div className="mt-8 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
        <p className="mb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">Đánh giá phần mềm này</p>
        <StarRatingInput onRate={handleRate} disabled={!user} />
        {!user && <p className="mt-1 text-xs text-slate-400">Đăng nhập để đánh giá.</p>}
      </div>

      {canReview && <ReviewForm softwareId={software.id} />}
    </main>
  );
}

function ReviewForm({ softwareId }: { softwareId: string }) {
  const { toast } = useToast();
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) return;
    setSubmitting(true);
    try {
      await createSoftwareReview(softwareId, title.trim(), content.trim());
      toast("Đã đăng bài review.", "success");
      setTitle("");
      setContent("");
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không đăng được bài review.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="mt-8 space-y-3 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
      <p className="text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
        Viết bài review (Biên tập viên)
      </p>
      <input
        value={title}
        onChange={(e) => setTitle(e.target.value)}
        placeholder="Tiêu đề review"
        maxLength={255}
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
      />
      <textarea
        value={content}
        onChange={(e) => setContent(e.target.value)}
        rows={4}
        placeholder="Nội dung review..."
        className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
      />
      <button
        type="submit"
        disabled={submitting}
        className="rounded-lg bg-cobalt-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
      >
        {submitting ? "Đang đăng..." : "Đăng Review"}
      </button>
    </form>
  );
}
