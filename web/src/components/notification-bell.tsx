"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Bell } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { listMyNotifications, markNotificationRead } from "@/lib/api-client";
import type { NotificationItem } from "@/lib/types";

export function NotificationBell() {
  const { user } = useAuth();
  const [items, setItems] = useState<NotificationItem[]>([]);
  const [loaded, setLoaded] = useState(false);

  useEffect(() => {
    if (!user) return;
    let cancelled = false;
    listMyNotifications()
      .then((list) => {
        if (!cancelled) setItems(list);
      })
      .catch(() => {})
      .finally(() => {
        if (!cancelled) setLoaded(true);
      });
    return () => {
      cancelled = true;
    };
  }, [user]);

  if (!user) return null;

  const unreadCount = items.filter((n) => !n.isRead).length;

  const handleOpen = (open: boolean) => {
    if (open && !loaded) return;
  };

  const handleItemClick = async (item: NotificationItem) => {
    if (item.isRead) return;
    setItems((prev) => prev.map((n) => (n.id === item.id ? { ...n, isRead: true } : n)));
    try {
      await markNotificationRead(item.id);
    } catch {
      // bỏ qua — vẫn giữ trạng thái đã đọc ở client, thử đồng bộ lại ở lần mở tiếp theo
    }
  };

  return (
    <DropdownMenu.Root onOpenChange={handleOpen}>
      <DropdownMenu.Trigger asChild>
        <button
          aria-label="Thông báo"
          className="relative rounded-xl border border-slate-200 p-2.5 text-slate-600 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
        >
          <Bell className="h-4 w-4" />
          {unreadCount > 0 && (
            <span className="absolute -right-1 -top-1 flex h-4 min-w-4 items-center justify-center rounded-full bg-solar-500 px-1 text-[10px] font-bold text-slateink">
              {unreadCount > 9 ? "9+" : unreadCount}
            </span>
          )}
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-40 w-80 max-w-[90vw] rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="flex items-center justify-between px-3 py-2">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Thông báo</p>
            <Link href="/thong-bao" className="text-xs font-semibold text-cobalt-600 hover:underline dark:text-blue-400">
              Xem tất cả
            </Link>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
          {items.length === 0 ? (
            <p className="px-3 py-6 text-center text-xs text-slate-400 dark:text-slate-500">
              {loaded ? "Chưa có thông báo nào." : "Đang tải..."}
            </p>
          ) : (
            <div className="max-h-80 overflow-y-auto">
              {items.slice(0, 8).map((item) => (
                <DropdownMenu.Item
                  key={item.id}
                  onSelect={() => handleItemClick(item)}
                  className={`flex cursor-pointer flex-col gap-0.5 rounded-lg px-3 py-2.5 text-xs outline-none transition hover:bg-slate-100 dark:hover:bg-slate-800 ${
                    item.isRead ? "text-slate-500 dark:text-slate-400" : "font-medium text-slate-900 dark:text-white"
                  }`}
                >
                  <span className="flex items-center gap-1.5">
                    {!item.isRead && <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-cobalt-600" />}
                    <span className="line-clamp-2">{item.message}</span>
                  </span>
                </DropdownMenu.Item>
              ))}
            </div>
          )}
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
