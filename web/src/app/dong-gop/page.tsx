"use client";

import { useEffect, useState } from "react";
import { CheckCircle2, ImageOff, Loader2, UploadCloud } from "lucide-react";
import { useToast } from "@/components/providers/toast-provider";
import { RoleGuard } from "@/components/role-guard";
import { createUploadUrl, createDocument, fetchTaxonomy, ApiClientError } from "@/lib/api-client";
import type { TaxonomyNode } from "@/lib/taxonomy";
import { generatePdfThumbnail } from "@/lib/pdf-thumbnail";

function SubmitDocumentForm() {
  const { toast } = useToast();
  const [taxonomy, setTaxonomy] = useState<TaxonomyNode[]>([]);
  const [file, setFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [level, setLevel] = useState("");
  const [subject, setSubject] = useState("");
  const [documentType, setDocumentType] = useState("");
  const [schoolYear, setSchoolYear] = useState("");
  const [hasAnswer, setHasAnswer] = useState(false);
  const [sourceName, setSourceName] = useState("");
  const [sourceUrl, setSourceUrl] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [result, setResult] = useState<{ id: string; status: string } | null>(null);

  const [coverBlob, setCoverBlob] = useState<Blob | null>(null);
  const [coverPreviewUrl, setCoverPreviewUrl] = useState<string | null>(null);
  const [generatingCover, setGeneratingCover] = useState(false);

  useEffect(() => {
    fetchTaxonomy().then(setTaxonomy).catch(() => {});
  }, []);

  // Auto cover: for PDFs we can rasterize page 1 client-side (pdf.js) and use
  // it as the document's thumbnail. DOCX/PPTX have no reliable browser-side
  // page renderer, so they fall back to the generic format icon everywhere
  // else in the UI — no cover_image_r2_key is sent for those.
  useEffect(() => {
    if (!file || file.type !== "application/pdf") {
      return;
    }

    let cancelled = false;
    queueMicrotask(() => {
      if (!cancelled) setGeneratingCover(true);
    });
    generatePdfThumbnail(file).then((blob) => {
      if (cancelled) return;
      setGeneratingCover(false);
      if (!blob) return;
      setCoverBlob(blob);
      setCoverPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return URL.createObjectURL(blob);
      });
    });

    return () => {
      cancelled = true;
      setGeneratingCover(false);
      setCoverBlob(null);
      setCoverPreviewUrl((prev) => {
        if (prev) URL.revokeObjectURL(prev);
        return null;
      });
    };
  }, [file]);

  const subjects = taxonomy.find((n) => n.name === level)?.children ?? [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!file) {
      toast("Chọn file tài liệu trước đã.", "info");
      return;
    }
    setSubmitting(true);
    try {
      const { uploadUrl, r2Key } = await createUploadUrl({ name: file.name, size: file.size, type: file.type });
      const putRes = await fetch(uploadUrl, { method: "PUT", body: file, headers: { "Content-Type": file.type } });
      if (!putRes.ok) throw new Error("Tải file lên kho lưu trữ thất bại.");

      let coverImageR2Key: string | undefined;
      if (coverBlob) {
        const cover = await createUploadUrl({ name: "cover.png", size: coverBlob.size, type: "image/png" });
        const coverPutRes = await fetch(cover.uploadUrl, {
          method: "PUT",
          body: coverBlob,
          headers: { "Content-Type": "image/png" },
        });
        if (coverPutRes.ok) coverImageR2Key = cover.r2Key;
        // Non-fatal: a failed cover upload just leaves the document without one.
      }

      const doc = await createDocument({
        title: title.trim(),
        description: description.trim(),
        level,
        subject,
        documentType: documentType.trim(),
        schoolYear: schoolYear.trim() || undefined,
        hasAnswer,
        r2Key,
        coverImageR2Key,
        sourceName: sourceName.trim() || undefined,
        sourceUrl: sourceUrl.trim() || undefined,
      });
      setResult(doc);
      toast("Đã gửi tài liệu! Đang chờ biên tập viên duyệt.", "success");
    } catch (err) {
      toast(err instanceof ApiClientError || err instanceof Error ? err.message : "Gửi tài liệu thất bại.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <CheckCircle2 className="h-12 w-12 text-mint-600 dark:text-teal-400" />
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
          Đã gửi tài liệu thành công
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Trạng thái hiện tại: <span className="font-semibold">{result.status}</span>. Tài liệu sẽ xuất hiện công khai
          sau khi được biên tập viên và admin duyệt.
        </p>
        <button
          onClick={() => setResult(null)}
          className="mt-6 rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-cobalt-900"
        >
          Đóng góp tài liệu khác
        </button>
      </main>
    );
  }

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        <UploadCloud className="h-6 w-6 text-cobalt-600 dark:text-blue-400" />
        Đóng Góp Tài Liệu
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Tài liệu sẽ được kiểm duyệt trước khi xuất bản công khai (không quét virus — vui lòng chỉ tải lên tài liệu bạn
        có quyền chia sẻ).
      </p>

      <form onSubmit={handleSubmit} className="mt-8 space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
            File tài liệu (PDF/DOCX/PPTX) *
          </label>
          <input
            type="file"
            required
            accept=".pdf,.docx,.pptx"
            onChange={(e) => setFile(e.target.files?.[0] ?? null)}
            className="block w-full text-sm text-slate-600 file:mr-3 file:rounded-lg file:border-0 file:bg-cobalt-600 file:px-3 file:py-2 file:text-xs file:font-semibold file:text-white dark:text-slate-300"
          />
          {file && (
            <div className="mt-3 flex items-center gap-3 rounded-xl border border-slate-200 bg-slate-50 p-3 dark:border-slate-700 dark:bg-slate-800/60">
              <div className="flex h-20 w-16 flex-none items-center justify-center overflow-hidden rounded-lg border border-slate-200 bg-white dark:border-slate-700 dark:bg-slate-900">
                {generatingCover ? (
                  <Loader2 className="h-5 w-5 animate-spin text-slate-400" />
                ) : coverPreviewUrl ? (
                  // eslint-disable-next-line @next/next/no-img-element -- local object URL, not a remote image
                  <img src={coverPreviewUrl} alt="Ảnh bìa tự động từ trang 1" className="h-full w-full object-cover" />
                ) : (
                  <ImageOff className="h-5 w-5 text-slate-300 dark:text-slate-600" />
                )}
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                {file.type === "application/pdf"
                  ? generatingCover
                    ? "Đang tạo ảnh bìa từ trang đầu tiên..."
                    : coverPreviewUrl
                      ? "Ảnh bìa tự động tạo từ trang đầu tiên của PDF."
                      : "Không tạo được ảnh bìa tự động — tài liệu vẫn gửi bình thường."
                  : "Chỉ tự động tạo ảnh bìa cho file PDF. DOCX/PPTX dùng icon định dạng mặc định."}
              </p>
            </div>
          )}
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
            Tiêu đề *
          </label>
          <input
            required
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            maxLength={500}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
            Mô tả *
          </label>
          <textarea
            required
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            rows={3}
            className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
          />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Cấp học *
            </label>
            <select
              required
              value={level}
              onChange={(e) => {
                setLevel(e.target.value);
                setSubject("");
              }}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
            >
              <option value="">— Chọn —</option>
              {taxonomy.map((n) => (
                <option key={n.id} value={n.name}>
                  {n.name}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Môn học *
            </label>
            {subjects.length > 0 ? (
              <select
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
              >
                <option value="">— Chọn —</option>
                {subjects.map((s) => (
                  <option key={s.id} value={s.name}>
                    {s.name}
                  </option>
                ))}
              </select>
            ) : (
              <input
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="VD: Toán"
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
              />
            )}
          </div>
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Loại tài liệu *
            </label>
            <input
              required
              value={documentType}
              onChange={(e) => setDocumentType(e.target.value)}
              placeholder="VD: Đề thi, Giáo trình..."
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Năm học
            </label>
            <input
              value={schoolYear}
              onChange={(e) => setSchoolYear(e.target.value)}
              placeholder="VD: 2025-2026"
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
        <label className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={hasAnswer} onChange={(e) => setHasAnswer(e.target.checked)} />
          Tài liệu có kèm đáp án / lời giải
        </label>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Nguồn (tùy chọn)
            </label>
            <input
              value={sourceName}
              onChange={(e) => setSourceName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              URL nguồn (tùy chọn)
            </label>
            <input
              value={sourceUrl}
              onChange={(e) => setSourceUrl(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
        </div>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-cobalt-600 py-2.5 text-sm font-bold text-white shadow-md transition hover:bg-cobalt-900 disabled:opacity-60"
        >
          {submitting ? "Đang gửi..." : "Gửi Tài Liệu"}
        </button>
      </form>
    </main>
  );
}

export default function ContributePage() {
  return (
    <RoleGuard allow={["admin"]} title="Không đủ quyền" description="Đăng nhập bằng tài khoản Admin để đóng góp tài liệu.">
      <SubmitDocumentForm />
    </RoleGuard>
  );
}
