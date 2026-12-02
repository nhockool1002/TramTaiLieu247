"use client";

import * as DropdownMenu from "@radix-ui/react-dropdown-menu";
import Link from "next/link";
import { ChevronDown, Heart, LogOut, ScanSearch, Settings, ShieldCheck, Upload, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth-context";
import { useToast } from "@/components/providers/toast-provider";

export function UserMenu() {
  const { user, isLoading, logout, openLogin } = useAuth();
  const { toast } = useToast();

  if (isLoading) {
    return <div className="h-9 w-24 animate-pulse rounded-xl bg-slate-100 dark:bg-slate-800" />;
  }

  if (!user) {
    return (
      <button
        onClick={openLogin}
        className="flex items-center gap-1.5 rounded-xl bg-cobalt-600 px-3.5 py-2.5 text-xs font-semibold text-white shadow-sm transition hover:bg-cobalt-900 sm:text-sm"
      >
        <UserRound className="h-4 w-4" />
        <span>Đăng nhập</span>
      </button>
    );
  }

  const initial = user.name.trim().charAt(0).toUpperCase() || "?";

  const handleLogout = async () => {
    await logout();
    toast("Đã đăng xuất khỏi TramTaiLieu247.", "info");
  };

  return (
    <DropdownMenu.Root>
      <DropdownMenu.Trigger asChild>
        <button className="flex items-center gap-2 rounded-xl border border-slate-200 py-1.5 pl-1.5 pr-2.5 text-sm font-medium text-slate-700 transition hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-cobalt-600 text-xs font-bold text-white">
            {initial}
          </span>
          <span className="hidden max-w-[8rem] truncate sm:inline">{user.name}</span>
          <ChevronDown className="h-4 w-4 text-slate-400" />
        </button>
      </DropdownMenu.Trigger>
      <DropdownMenu.Portal>
        <DropdownMenu.Content
          align="end"
          sideOffset={8}
          className="z-40 w-56 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl dark:border-slate-700 dark:bg-slate-900"
        >
          <div className="px-3 py-2">
            <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">
              {user.name}
            </p>
            <p className="truncate text-xs text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
          <DropdownMenu.Separator className="my-1 h-px bg-slate-100 dark:bg-slate-800" />
          <DropdownMenu.Item asChild>
            <Link
              href="/tai-khoan"
              className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Settings className="h-4 w-4" />
              Cài đặt cá nhân
            </Link>
          </DropdownMenu.Item>
          <DropdownMenu.Item asChild>
            <Link
              href="/yeu-thich"
              className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              <Heart className="h-4 w-4" />
              Tài liệu yêu thích
            </Link>
          </DropdownMenu.Item>
          {user.role === "admin" && (
            <DropdownMenu.Item asChild>
              <Link
                href="/dong-gop"
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <Upload className="h-4 w-4" />
                Đóng góp tài liệu
              </Link>
            </DropdownMenu.Item>
          )}
          {["editor", "admin"].includes(user.role ?? "") && (
            <DropdownMenu.Item asChild>
              <Link
                href="/kiem-duyet"
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ScanSearch className="h-4 w-4" />
                Hàng đợi kiểm duyệt
              </Link>
            </DropdownMenu.Item>
          )}
          {user.role === "admin" && (
            <DropdownMenu.Item asChild>
              <Link
                href="/quan-tri"
                className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-slate-700 outline-none transition hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <ShieldCheck className="h-4 w-4" />
                Trang quản trị
              </Link>
            </DropdownMenu.Item>
          )}
          <DropdownMenu.Item
            onSelect={handleLogout}
            className="flex cursor-pointer items-center gap-2 rounded-lg px-3 py-2 text-sm text-red-600 outline-none transition hover:bg-red-50 dark:text-red-400 dark:hover:bg-red-950/40"
          >
            <LogOut className="h-4 w-4" />
            Đăng xuất
          </DropdownMenu.Item>
        </DropdownMenu.Content>
      </DropdownMenu.Portal>
    </DropdownMenu.Root>
  );
}
