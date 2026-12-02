"use client";

import { ShieldAlert, UserRound } from "lucide-react";
import { useAuth } from "@/lib/auth-context";

export function RoleGuard({
  allow,
  title,
  description,
  children,
}: {
  allow: string[];
  title: string;
  description: string;
  children: React.ReactNode;
}) {
  const { user, isLoading, openLogin } = useAuth();

  if (isLoading) {
    return (
      <main className="mx-auto max-w-5xl px-4 py-16 sm:px-6 lg:px-8">
        <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />
      </main>
    );
  }

  if (!user) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <UserRound className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
          Bạn cần đăng nhập để xem trang này
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">{description}</p>
        <button
          onClick={openLogin}
          className="mt-6 rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-cobalt-900"
        >
          Đăng nhập ngay
        </button>
      </main>
    );
  }

  if (!allow.includes(user.role ?? "member")) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-950/40">
          <ShieldAlert className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">{title}</h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Tài khoản của bạn chưa có đủ quyền để xem trang này.
        </p>
      </main>
    );
  }

  return <>{children}</>;
}
