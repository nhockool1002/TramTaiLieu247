"use client";

import { useEffect, useState } from "react";
import { Trash2 } from "lucide-react";
import { listSoftware, adminCreateSoftware, adminDeleteSoftware, ApiClientError } from "@/lib/api-client";
import type { SoftwareItem } from "@/lib/types";
import { useToast } from "@/components/providers/toast-provider";

export function SoftwareTab() {
  const { toast } = useToast();
  const [items, setItems] = useState<SoftwareItem[] | null>(null);
  const [name, setName] = useState("");
  const [description, setDescription] = useState("");
  const [officialUrl, setOfficialUrl] = useState("");
  const [platforms, setPlatforms] = useState("windows, macos, linux");
  const [pricingModel, setPricingModel] = useState("free");
  const [formatCompatibility, setFormatCompatibility] = useState("docx, xlsx, pptx");
  const [offlineSupport, setOfflineSupport] = useState(true);
  const [vietnameseSupport, setVietnameseSupport] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  const load = () => {
    listSoftware()
      .then(setItems)
      .catch(() => setItems([]));
  };

  useEffect(load, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !officialUrl.trim()) return;
    setSubmitting(true);
    try {
      await adminCreateSoftware({
        name: name.trim(),
        description: description.trim(),
        platforms: platforms.split(",").map((p) => p.trim()).filter(Boolean),
        pricing_model: pricingModel,
        offline_support: offlineSupport,
        vietnamese_support: vietnameseSupport,
        format_compatibility: formatCompatibility.split(",").map((p) => p.trim()).filter(Boolean),
        official_url: officialUrl.trim(),
      });
      toast("Đã thêm phần mềm.", "success");
      setName("");
      setDescription("");
      setOfficialUrl("");
      load();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không tạo được phần mềm.", "info");
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (item: SoftwareItem) => {
    if (!window.confirm(`Xóa phần mềm "${item.name}"?`)) return;
    try {
      await adminDeleteSoftware(item.id);
      toast("Đã xóa phần mềm.", "success");
      load();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không xóa được.", "info");
    }
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[2fr_1fr]">
      <div className="rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">Danh mục phần mềm</h3>
        {items === null ? (
          <div className="h-40 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ) : items.length === 0 ? (
          <p className="text-xs text-slate-400">Chưa có phần mềm nào.</p>
        ) : (
          <ul className="divide-y divide-slate-100 dark:divide-slate-800">
            {items.map((s) => (
              <li key={s.id} className="flex items-center justify-between py-2.5">
                <span className="text-sm text-slate-700 dark:text-slate-300">{s.name}</span>
                <button onClick={() => handleDelete(s)} className="text-slate-400 hover:text-red-500">
                  <Trash2 className="h-4 w-4" />
                </button>
              </li>
            ))}
          </ul>
        )}
      </div>

      <form onSubmit={handleCreate} className="h-fit space-y-3 rounded-2xl border border-slate-200 p-4 dark:border-slate-800">
        <h3 className="font-display text-sm font-bold text-slate-900 dark:text-white">Thêm phần mềm</h3>
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Tên phần mềm"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <textarea
          value={description}
          onChange={(e) => setDescription(e.target.value)}
          placeholder="Mô tả"
          rows={3}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <input
          value={officialUrl}
          onChange={(e) => setOfficialUrl(e.target.value)}
          placeholder="URL trang chủ"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <input
          value={platforms}
          onChange={(e) => setPlatforms(e.target.value)}
          placeholder="Nền tảng (phân tách bằng dấu phẩy)"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <input
          value={formatCompatibility}
          onChange={(e) => setFormatCompatibility(e.target.value)}
          placeholder="Định dạng hỗ trợ (phân tách bằng dấu phẩy)"
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        />
        <select
          value={pricingModel}
          onChange={(e) => setPricingModel(e.target.value)}
          className="w-full rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
        >
          <option value="free">free</option>
          <option value="freemium">freemium</option>
        </select>
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={offlineSupport} onChange={(e) => setOfflineSupport(e.target.checked)} />
          Dùng offline
        </label>
        <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-300">
          <input type="checkbox" checked={vietnameseSupport} onChange={(e) => setVietnameseSupport(e.target.checked)} />
          Hỗ trợ Tiếng Việt
        </label>
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-lg bg-cobalt-600 py-2 text-xs font-semibold text-white disabled:opacity-60"
        >
          {submitting ? "Đang thêm..." : "Thêm phần mềm"}
        </button>
      </form>
    </div>
  );
}
