"use client";

import { useEffect, useState } from "react";
import {
  adminListImportLogs,
  adminCheckDuplicates,
  adminImportDocumentsBulk,
  adminGetImportBatchStatus,
  ApiClientError,
} from "@/lib/api-client";
import type { ImportLogEntry, DuplicateCheckResult, ImportBatchStatus } from "@/lib/types";
import { useToast } from "@/components/providers/toast-provider";

const SAMPLE = `[\n  { "title": "Đề thi Toán 12 - mã 115", "source_url": "https://example.com/de-thi-toan-12.pdf" }\n]`;

export function ImportTab() {
  const { toast } = useToast();
  const [logs, setLogs] = useState<ImportLogEntry[] | null>(null);
  const [raw, setRaw] = useState(SAMPLE);
  const [dupResults, setDupResults] = useState<DuplicateCheckResult[] | null>(null);
  const [checking, setChecking] = useState(false);
  const [importing, setImporting] = useState(false);
  const [batchId, setBatchId] = useState("");
  const [batchStatus, setBatchStatus] = useState<ImportBatchStatus | null>(null);
  const [lookingUp, setLookingUp] = useState(false);

  useEffect(() => {
    adminListImportLogs()
      .then(setLogs)
      .catch(() => setLogs([]));
  }, []);

  const parseCandidates = (): { source_url: string; title?: string }[] | null => {
    try {
      const parsed = JSON.parse(raw);
      if (!Array.isArray(parsed)) throw new Error();
      return parsed;
    } catch {
      toast("JSON không hợp lệ — cần một mảng các đối tượng.", "info");
      return null;
    }
  };

  const handleCheckDuplicates = async () => {
    const candidates = parseCandidates();
    if (!candidates) return;
    setChecking(true);
    try {
      const results = await adminCheckDuplicates(candidates);
      setDupResults(results);
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không kiểm tra được trùng lặp.", "info");
    } finally {
      setChecking(false);
    }
  };

  const handleImport = async () => {
    const candidates = parseCandidates();
    if (!candidates) return;
    setImporting(true);
    try {
      const res = await adminImportDocumentsBulk(candidates);
      toast(`Đã import: ${res.accepted} thành công, ${res.rejected} bị từ chối (batch ${res.batchId}).`, "success");
      setBatchId(res.batchId);
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Import hàng loạt thất bại.", "info");
    } finally {
      setImporting(false);
    }
  };

  const handleLookupBatch = async () => {
    if (!batchId.trim()) return;
    setLookingUp(true);
    try {
      const status = await adminGetImportBatchStatus(batchId.trim());
      setBatchStatus(status);
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không tra cứu được batch.", "info");
    } finally {
      setLookingUp(false);
    }
  };

  return (
    <div className="space-y-8">
      <div>
        <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">
          Công cụ import hàng loạt (dành cho agent/admin)
        </h3>
        <p className="mb-3 text-xs text-slate-500 dark:text-slate-400">
          Dán mảng JSON ứng viên tài liệu (mỗi item có ít nhất <code>source_url</code>), kiểm tra trùng lặp trước khi
          chạy import. Tài liệu import luôn vào <code>pending_editor</code>, không auto-publish.
        </p>
        <textarea
          value={raw}
          onChange={(e) => setRaw(e.target.value)}
          rows={8}
          className="w-full rounded-xl border border-slate-200 bg-slate-50 p-3 font-mono text-xs dark:border-slate-700 dark:bg-slate-800"
        />
        <div className="mt-3 flex gap-2">
          <button
            onClick={handleCheckDuplicates}
            disabled={checking}
            className="rounded-lg border border-slate-300 px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-200 dark:hover:bg-slate-800"
          >
            {checking ? "Đang kiểm tra..." : "Kiểm tra trùng lặp"}
          </button>
          <button
            onClick={handleImport}
            disabled={importing}
            className="rounded-lg bg-cobalt-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {importing ? "Đang chạy..." : "Chạy Import"}
          </button>
        </div>

        {dupResults && (
          <ul className="mt-4 space-y-1.5 text-xs">
            {dupResults.map((r, i) => (
              <li
                key={i}
                className={`rounded-lg px-3 py-2 ${
                  r.isDuplicate
                    ? "bg-amber-50 text-amber-700 dark:bg-amber-950/30 dark:text-amber-400"
                    : "bg-mint-600/10 text-mint-700 dark:text-teal-400"
                }`}
              >
                {r.isDuplicate ? "Trùng lặp" : "Chưa trùng"}: {r.sourceUrl}
              </li>
            ))}
          </ul>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">Tra cứu batch</h3>
        <div className="flex gap-2">
          <input
            value={batchId}
            onChange={(e) => setBatchId(e.target.value)}
            placeholder="batch_id"
            className="flex-1 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-800"
          />
          <button
            onClick={handleLookupBatch}
            disabled={lookingUp}
            className="rounded-lg bg-cobalt-600 px-4 py-2 text-xs font-semibold text-white disabled:opacity-60"
          >
            {lookingUp ? "..." : "Tra cứu"}
          </button>
        </div>
        {batchStatus && (
          <div className="mt-3 rounded-xl border border-slate-200 p-3 text-xs dark:border-slate-800">
            <p>
              Trạng thái: <span className="font-semibold">{batchStatus.status}</span> — {batchStatus.createdDocuments}/
              {batchStatus.total} đã tạo, {batchStatus.skippedDuplicate} bỏ qua (trùng lặp)
            </p>
          </div>
        )}
      </div>

      <div>
        <h3 className="mb-3 font-display text-sm font-bold text-slate-900 dark:text-white">Lịch sử import</h3>
        {logs === null ? (
          <div className="h-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />
        ) : logs.length === 0 ? (
          <p className="text-xs text-slate-400">Chưa có batch import nào.</p>
        ) : (
          <div className="overflow-x-auto rounded-xl border border-slate-200 dark:border-slate-800">
            <table className="w-full min-w-[480px] text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
                  <th className="p-2.5">Batch</th>
                  <th className="p-2.5">Tổng</th>
                  <th className="p-2.5">Đã tạo</th>
                  <th className="p-2.5">Bỏ qua</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((l) => (
                  <tr key={l.batchId} className="border-b border-slate-100 dark:border-slate-800">
                    <td className="p-2.5 font-mono">{l.batchId}</td>
                    <td className="p-2.5">{l.total}</td>
                    <td className="p-2.5">{l.createdDocuments}</td>
                    <td className="p-2.5">{l.skippedDuplicate}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
