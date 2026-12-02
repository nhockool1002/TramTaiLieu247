"use client";

import { useEffect, useState } from "react";
import { Bell, CheckCheck } from "lucide-react";
import { RoleGuard } from "@/components/role-guard";
import { listMyNotifications, markNotificationRead } from "@/lib/api-client";
import type { NotificationItem } from "@/lib/types";

function NotificationsList() {
  const [items, setItems] = useState<NotificationItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;
    listMyNotifications()
      .then((d) => !cancelled && setItems(d))
      .catch(() => !cancelled && setItems([]));
    return () => {
      cancelled = true;
    };
  }, []);

  const handleRead = async (item: NotificationItem) => {
    if (item.isRead || !items) return;
    setItems(items.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
    try {
      await markNotificationRead(item.id);
    } catch {
      // giữ nguyên trạng thái client-side, thử lại ở lần tải sau
    }
  };

  return (
    <main className="mx-auto max-w-3xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        <Bell className="h-6 w-6 text-solar-500" />
        Thông Báo
      </h1>

      {items === null ? (
        <div className="mt-8 space-y-3">
          {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="h-16 animate-pulse rounded-xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
          ))}
        </div>
      ) : items.length === 0 ? (
        <div className="mt-8 rounded-2xl border border-slate-200 bg-white py-16 text-center dark:border-slate-800 dark:bg-slate-900">
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Chưa có thông báo nào</h3>
          <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
            Thông báo về tài liệu, bình luận và duyệt bài sẽ xuất hiện ở đây.
          </p>
        </div>
      ) : (
        <ul className="mt-8 space-y-2.5">
          {items.map((item) => (
            <li
              key={item.id}
              onClick={() => handleRead(item)}
              className={`flex cursor-pointer items-start gap-3 rounded-xl border p-4 transition ${
                item.isRead
                  ? "border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900"
                  : "border-cobalt-200 bg-cobalt-50/60 dark:border-blue-900 dark:bg-blue-950/20"
              }`}
            >
              {item.isRead ? (
                <CheckCheck className="mt-0.5 h-4 w-4 shrink-0 text-slate-300 dark:text-slate-600" />
              ) : (
                <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-cobalt-600" />
              )}
              <div>
                <p className={`text-sm ${item.isRead ? "text-slate-600 dark:text-slate-300" : "font-semibold text-slate-900 dark:text-white"}`}>
                  {item.message}
                </p>
                <p className="mt-0.5 text-xs text-slate-400">{item.createdAt}</p>
              </div>
            </li>
          ))}
        </ul>
      )}
    </main>
  );
}

export default function NotificationsPage() {
  return (
    <RoleGuard
      allow={["member", "collaborator", "editor", "admin"]}
      title="Cần đăng nhập"
      description="Thông báo chỉ hiển thị cho thành viên đã đăng nhập."
    >
      <NotificationsList />
    </RoleGuard>
  );
}
