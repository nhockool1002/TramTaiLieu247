"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";
import Link from "next/link";
import {
  ArrowRight,
  BookOpen,
  Download,
  FileWarning,
  FileX,
  HardDrive,
  History,
  Layers,
  Lock,
  MessageSquare,
  ShieldCheck,
  Tag,
} from "lucide-react";
import { formatBadgeClass, type TramDocument } from "@/lib/documents";
import {
  getDocumentDetail,
  getRelatedDocuments,
  listComments,
  createComment,
  rateDocument,
  reportDocumentCopyright,
  getModerationLog,
  requestDownload,
  ApiClientError,
} from "@/lib/api-client";
import type { DocumentComment, ModerationLogEntry, RelatedDocument } from "@/lib/types";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/providers/toast-provider";
import { FavoriteButton } from "@/components/favorite-button";
import { StarRatingDisplay, StarRatingInput } from "@/components/star-rating";
import { DocumentThumbnail } from "@/components/document-thumbnail";

export default function DocumentDetailPage() {
  const params = useParams<{ slug: string[] }>();
  const slugSegments = Array.isArray(params.slug) ? params.slug : [];
  const fullSlug = "/" + slugSegments.join("/");

  const { user } = useAuth();
  const { toast } = useToast();

  const [doc, setDoc] = useState<TramDocument | null>(null);
  const [status, setStatus] = useState<"loading" | "ok" | "not-found">("loading");
  const [related, setRelated] = useState<RelatedDocument[]>([]);
  const [comments, setComments] = useState<DocumentComment[]>([]);
  const [newComment, setNewComment] = useState("");
  const [postingComment, setPostingComment] = useState(false);
  const [ratingAvg, setRatingAvg] = useState(0);
  const [ratingCount, setRatingCount] = useState(0);
  const [reportOpen, setReportOpen] = useState(false);
  const [modLog, setModLog] = useState<ModerationLogEntry[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setStatus("loading");
    });
    getDocumentDetail(fullSlug)
      .then((d) => {
        if (cancelled) return;
        setDoc(d);
        setRatingAvg(d.rating);
        setStatus("ok");
        getRelatedDocuments(d.id).then((r) => !cancelled && setRelated(r)).catch(() => {});
        listComments(d.id).then((c) => !cancelled && setComments(c)).catch(() => {});
      })
      .catch(() => {
        if (!cancelled) setStatus("not-found");
      });
    return () => {
      cancelled = true;
    };
  }, [fullSlug]);

  const canSeeModerationLog =
    !!doc && !!user && (user.role === "editor" || user.role === "admin" || user.id === doc.uploaderId);

  useEffect(() => {
    if (!doc || !canSeeModerationLog) return;
    getModerationLog(doc.id)
      .then(setModLog)
      .catch(() => setModLog([]));
  }, [doc, canSeeModerationLog]);

  if (status === "loading") {
    return (
      <main className="mx-auto max-w-4xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-96 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
      </main>
    );
  }

  if (status === "not-found" || !doc) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <FileX className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
          Không tìm thấy tài liệu
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Tài liệu này có thể đã bị gỡ hoặc đường dẫn không chính xác.
        </p>
        <Link
          href="/"
          className="mt-6 rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-cobalt-900"
        >
          Về trang chủ
        </Link>
      </main>
    );
  }

  const handleDownload = async () => {
    const win = window.open("", "_blank", "noopener,noreferrer");
    try {
      const { downloadUrl } = await requestDownload(doc.id);
      if (win) win.location.href = downloadUrl;
      else window.location.href = downloadUrl;
      toast(`Đang tải xuống: "${doc.title}"`, "success");
    } catch (err) {
      win?.close();
      toast(err instanceof ApiClientError ? err.message : "Tải xuống thất bại.", "info");
    }
  };

  const handleRate = async (stars: number) => {
    try {
      const res = await rateDocument(doc.id, stars);
      setRatingAvg(res.ratingAvg);
      setRatingCount(res.ratingCount);
      toast("Cảm ơn bạn đã đánh giá!", "success");
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không gửi được đánh giá.", "info");
    }
  };

  const handlePostComment = async (e: React.FormEvent) => {
    e.preventDefault();
    const content = newComment.trim();
    if (!content) return;
    setPostingComment(true);
    try {
      const c = await createComment(doc.id, content);
      setComments((prev) => [c, ...prev]);
      setNewComment("");
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không gửi được bình luận.", "info");
    } finally {
      setPostingComment(false);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[2fr_1fr]">
        <div>
          <div className="mb-5 animate-fade-in">
            <DocumentThumbnail doc={doc} size="lg" />
          </div>

          <div className="mb-4 flex flex-wrap items-center gap-2">
            <span className={`rounded-lg border px-2.5 py-1 font-mono text-xs font-bold ${formatBadgeClass(doc.format)}`}>
              {doc.format ?? "Tài liệu"}
            </span>
            {doc.category && (
              <span className="flex items-center gap-1 rounded-lg bg-cobalt-600/10 px-2.5 py-1 text-xs font-semibold text-cobalt-600 dark:bg-blue-400/10 dark:text-blue-400">
                <Tag className="h-3 w-3" />
                {doc.category}
              </span>
            )}
            {doc.status && doc.status !== "published" && (
              <span className="rounded-lg bg-amber-50 px-2.5 py-1 text-xs font-bold text-amber-600 dark:bg-amber-950/40 dark:text-amber-400">
                {doc.status}
              </span>
            )}
          </div>

          <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
            {doc.title}
          </h1>

          <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-slate-500 dark:text-slate-400">
            <StarRatingDisplay value={ratingAvg} count={ratingCount || undefined} />
            <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium dark:bg-slate-800">
              <Download className="h-3.5 w-3.5" />
              {doc.downloads.toLocaleString("vi-VN")} lượt tải
            </span>
            {doc.size && (
              <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium dark:bg-slate-800">
                <HardDrive className="h-3.5 w-3.5" />
                {doc.size}
              </span>
            )}
            {doc.pages && (
              <span className="flex items-center gap-1.5 rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium dark:bg-slate-800">
                <Layers className="h-3.5 w-3.5" />
                {doc.pages}
              </span>
            )}
          </div>

          {doc.desc && (
            <p className="mt-6 rounded-xl border border-slate-200/70 bg-slate-50 p-4 text-sm leading-relaxed text-slate-600 dark:border-slate-700 dark:bg-slate-800/70 dark:text-slate-300">
              {doc.desc}
            </p>
          )}

          {doc.toc && doc.toc.length > 0 && (
            <div className="mt-6">
              <h2 className="mb-2.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                Mục lục &amp; Nội dung chính:
              </h2>
              <ul className="space-y-2 rounded-xl border border-slate-200 bg-crisppaper p-4 font-mono text-xs text-slate-600 dark:border-slate-800 dark:bg-slate-950/60 dark:text-slate-300 sm:text-sm">
                {doc.toc.map((item) => (
                  <li key={item} className="flex items-start gap-2">
                    <span className="text-cobalt-600 dark:text-blue-400">▸</span>
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="mt-8 flex flex-wrap items-center gap-3">
            <button
              onClick={handleDownload}
              className="group flex items-center gap-1.5 rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-bold text-white shadow-md transition hover:-translate-y-0.5 hover:bg-cobalt-900 hover:shadow-lg active:translate-y-0"
            >
              <Download className="h-4 w-4 transition group-hover:translate-y-0.5" />
              Tải Tài Liệu Ngay
            </button>
            <FavoriteButton docId={doc.id} />
            <button
              onClick={() => setReportOpen((v) => !v)}
              className="flex items-center gap-1.5 rounded-xl border border-slate-300 px-4 py-2.5 text-xs font-semibold text-slate-600 transition hover:bg-slate-100 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800 sm:text-sm"
            >
              <FileWarning className="h-4 w-4" />
              Báo vi phạm bản quyền
            </button>
          </div>

          {reportOpen && <ReportForm docId={doc.id} onDone={() => setReportOpen(false)} />}

          <div className="mt-8 rounded-xl border border-slate-200 p-4 dark:border-slate-800">
            <p className="mb-2 text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Đánh giá tài liệu này
            </p>
            <StarRatingInput onRate={handleRate} disabled={!user} />
            {!user && <p className="mt-1 text-xs text-slate-400">Đăng nhập để đánh giá.</p>}
          </div>

          {canSeeModerationLog && modLog && (
            <div className="mt-8">
              <h2 className="mb-2.5 flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                <History className="h-4 w-4" />
                Lịch sử kiểm duyệt
              </h2>
              {modLog.length === 0 ? (
                <p className="text-xs text-slate-400">Chưa có lịch sử kiểm duyệt.</p>
              ) : (
                <ul className="space-y-1.5 text-xs text-slate-600 dark:text-slate-300">
                  {modLog.map((entry, i) => (
                    <li key={i} className="flex items-center gap-2 rounded-lg bg-slate-50 px-3 py-2 dark:bg-slate-800/60">
                      <ShieldCheck className="h-3.5 w-3.5 text-mint-600 dark:text-teal-400" />
                      <span className="font-semibold">{entry.step}</span>
                      <span>→ {entry.decision}</span>
                      <span className="ml-auto text-slate-400">{entry.at}</span>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          )}

          <div className="mt-10">
            <h2 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
              <MessageSquare className="h-4 w-4" />
              Bình luận ({comments.length})
            </h2>
            {user ? (
              <form onSubmit={handlePostComment} className="mb-4 flex gap-2">
                <input
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Viết bình luận..."
                  maxLength={1000}
                  className="flex-1 rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
                />
                <button
                  type="submit"
                  disabled={postingComment || !newComment.trim()}
                  className="rounded-xl bg-cobalt-600 px-4 py-2.5 text-xs font-semibold text-white disabled:cursor-not-allowed disabled:opacity-60 sm:text-sm"
                >
                  {postingComment ? "..." : "Gửi"}
                </button>
              </form>
            ) : (
              <p className="mb-4 text-xs text-slate-400">Đăng nhập để bình luận.</p>
            )}
            {comments.length === 0 ? (
              <p className="text-xs text-slate-400">Chưa có bình luận nào.</p>
            ) : (
              <ul className="space-y-3">
                {comments.map((c) => (
                  <li key={c.id} className="rounded-xl border border-slate-200 p-3.5 dark:border-slate-800">
                    <div className="mb-1 flex items-center justify-between">
                      <span className="text-xs font-semibold text-slate-900 dark:text-white">{c.userDisplayName}</span>
                      <span className="text-[11px] text-slate-400">{c.createdAt}</span>
                    </div>
                    <p className="text-sm text-slate-600 dark:text-slate-300">{c.content}</p>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>

        <aside className="space-y-5">
          {related.length > 0 && (
            <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
              <h2 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
                <BookOpen className="h-4 w-4 text-cobalt-600 dark:text-blue-400" />
                Tài liệu liên quan
              </h2>
              <ul className="space-y-2">
                {related.map((r, i) => (
                  <li key={r.id}>
                    <Link
                      href={r.slug.startsWith("/") ? r.slug : `/${r.slug}`}
                      className="group flex items-start gap-2.5 rounded-xl border border-transparent p-2 transition hover:border-slate-200 hover:bg-slate-50 dark:hover:border-slate-700 dark:hover:bg-slate-800/60"
                    >
                      <span className="flex h-7 w-7 flex-none items-center justify-center rounded-lg bg-cobalt-600/10 text-xs font-bold text-cobalt-600 dark:bg-blue-400/10 dark:text-blue-400">
                        {i + 1}
                      </span>
                      <span className="line-clamp-2 flex-1 text-sm text-slate-700 group-hover:text-cobalt-600 dark:text-slate-300 dark:group-hover:text-blue-400">
                        {r.title}
                      </span>
                      <ArrowRight className="mt-1 h-3.5 w-3.5 flex-none text-slate-300 opacity-0 transition group-hover:translate-x-0.5 group-hover:text-cobalt-600 group-hover:opacity-100 dark:text-slate-600 dark:group-hover:text-blue-400" />
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-mint-600/5 to-cobalt-600/5 p-4 dark:border-slate-800 dark:from-teal-400/5 dark:to-blue-400/5">
            <h2 className="mb-3 flex items-center gap-1.5 font-display text-sm font-bold text-slate-900 dark:text-white">
              <ShieldCheck className="h-4 w-4 text-mint-600 dark:text-teal-400" />
              An toàn &amp; đáng tin cậy
            </h2>
            <ul className="space-y-2.5 text-xs text-slate-600 dark:text-slate-300">
              <li className="flex items-center gap-2">
                <ShieldCheck className="h-3.5 w-3.5 flex-none text-mint-600 dark:text-teal-400" />
                Đã quét an toàn, không mã độc
              </li>
              <li className="flex items-center gap-2">
                <Lock className="h-3.5 w-3.5 flex-none text-mint-600 dark:text-teal-400" />
                Tải xuống trực tiếp, không chuyển hướng
              </li>
              <li className="flex items-center gap-2">
                <History className="h-3.5 w-3.5 flex-none text-mint-600 dark:text-teal-400" />
                Có kiểm duyệt &amp; lịch sử minh bạch
              </li>
            </ul>
          </div>
        </aside>
      </div>
    </main>
  );
}

function ReportForm({ docId, onDone }: { docId: string; onDone: () => void }) {
  const { toast } = useToast();
  const [reason, setReason] = useState("");
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!reason.trim()) return;
    setSubmitting(true);
    try {
      await reportDocumentCopyright(docId, reason.trim(), email.trim() || undefined);
      toast("Đã gửi báo cáo. Cảm ơn bạn!", "success");
      onDone();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không gửi được báo cáo.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      className="mt-4 space-y-3 rounded-xl border border-red-200 bg-red-50 p-4 dark:border-red-900 dark:bg-red-950/20"
    >
      <p className="text-xs font-semibold text-red-700 dark:text-red-400">Báo cáo vi phạm bản quyền</p>
      <textarea
        value={reason}
        onChange={(e) => setReason(e.target.value)}
        required
        placeholder="Mô tả vi phạm..."
        rows={3}
        className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 dark:border-red-900 dark:bg-slate-900"
      />
      <input
        type="email"
        value={email}
        onChange={(e) => setEmail(e.target.value)}
        placeholder="Email liên hệ (không bắt buộc)"
        className="w-full rounded-lg border border-red-200 bg-white px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-red-400 dark:border-red-900 dark:bg-slate-900"
      />
      <div className="flex gap-2">
        <button
          type="submit"
          disabled={submitting}
          className="rounded-lg bg-red-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {submitting ? "Đang gửi..." : "Gửi báo cáo"}
        </button>
        <button type="button" onClick={onDone} className="rounded-lg px-4 py-2 text-xs font-semibold text-slate-500">
          Hủy
        </button>
      </div>
    </form>
  );
}
