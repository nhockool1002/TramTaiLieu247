"use client";

import { useEffect, useState } from "react";
import { ScanSearch } from "lucide-react";
import { RoleGuard } from "@/components/role-guard";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/providers/toast-provider";
import {
  listModerationQueue,
  editorReviewDocument,
  adminReviewDocument,
  ApiClientError,
} from "@/lib/api-client";
import type { ModerationQueueItem } from "@/lib/types";

const statusLabel: Record<string, string> = {
  pending_editor: "Chờ biên tập viên",
  pending_admin: "Chờ admin",
  published: "Đã xuất bản",
  rejected: "Đã từ chối",
};

function ModerationQueue() {
  const { user } = useAuth();
  const { toast } = useToast();
  const [items, setItems] = useState<ModerationQueueItem[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    listModerationQueue()
      .then(setItems)
      .catch(() => setItems([]));
  };

  useEffect(load, []);

  const handleDecision = async (item: ModerationQueueItem, decision: "approve" | "reject" | "publish") => {
    const reason =
      decision !== "approve" && decision !== "publish"
        ? window.prompt("Lý do từ chối (không bắt buộc):") ?? undefined
        : undefined;
    setBusyId(item.id);
    try {
      if (item.status === "pending_editor") {
        await editorReviewDocument(item.id, decision === "reject" ? "reject" : "approve", reason);
      } else {
        await adminReviewDocument(item.id, decision === "reject" ? "reject" : "publish", reason);
      }
      toast("Đã cập nhật trạng thái kiểm duyệt.", "success");
      load();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không cập nhật được.", "info");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <main className="mx-auto max-w-5xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        <ScanSearch className="h-6 w-6 text-cobalt-600 dark:text-blue-400" />
        Hàng Đợi Kiểm Duyệt
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Biên tập viên duyệt bước 1 (pending_editor), admin duyệt xuất bản ở bước 2 (pending_admin).
      </p>

      {items === null ? (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-20 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Hàng đợi trống</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">Không có tài liệu nào chờ kiểm duyệt.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-3">
          {items.map((item) => {
            const canEditorAct = item.status === "pending_editor" && (user?.role === "editor" || user?.role === "admin");
            const canAdminAct = item.status === "pending_admin" && user?.role === "admin";
            return (
              <li key={item.id} className="rounded-xl border border-slate-200 p-4 dark:border-slate-800">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold text-slate-900 dark:text-white">{item.title}</p>
                    <p className="mt-0.5 flex flex-wrap items-center gap-2 text-xs text-slate-400">
                      <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono dark:bg-slate-800">
                        {statusLabel[item.status] ?? item.status}
                      </span>
                      {item.source && <span>Nguồn: {item.source}</span>}
                      {item.copyrightRisk && <span>Rủi ro bản quyền: {item.copyrightRisk}</span>}
                    </p>
                  </div>
                  {(canEditorAct || canAdminAct) && (
                    <div className="flex gap-2">
                      <button
                        disabled={busyId === item.id}
                        onClick={() => handleDecision(item, canEditorAct ? "approve" : "publish")}
                        className="rounded-lg bg-mint-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        {canEditorAct ? "Duyệt" : "Xuất bản"}
                      </button>
                      <button
                        disabled={busyId === item.id}
                        onClick={() => handleDecision(item, "reject")}
                        className="rounded-lg bg-red-600 px-3 py-1.5 text-xs font-semibold text-white disabled:opacity-50"
                      >
                        Từ chối
                      </button>
                    </div>
                  )}
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}

export default function ModerationPage() {
  return (
    <RoleGuard allow={["editor", "admin"]} title="Không đủ quyền" description="Trang này dành cho biên tập viên và admin.">
      <ModerationQueue />
    </RoleGuard>
  );
}
