"use client";

import { useState } from "react";
import { LogOut, ShieldCheck, UserRound } from "lucide-react";
import { useAuth, type AuthUser } from "@/lib/auth-context";
import { useToast } from "@/components/providers/toast-provider";

export default function AccountPage() {
  const { user, openLogin } = useAuth();

  if (!user) {
    return (
      <main className="mx-auto flex max-w-xl flex-col items-center px-4 py-24 text-center sm:px-6">
        <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-slate-100 text-slate-400 dark:bg-slate-800">
          <UserRound className="h-7 w-7" />
        </div>
        <h1 className="mt-4 font-display text-xl font-bold text-slate-900 dark:text-white">
          Bạn cần đăng nhập để xem trang này
        </h1>
        <p className="mt-2 text-sm text-slate-500 dark:text-slate-400">
          Cài đặt cá nhân chỉ hiển thị cho thành viên đã đăng nhập vào TramTaiLieu247.
        </p>
        <button
          onClick={openLogin}
          className="mt-6 rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-cobalt-900"
        >
          Đăng nhập ngay
        </button>
      </main>
    );
  }

  // Khoá theo email: mỗi tài khoản khác nhau sẽ mount lại form với giá trị mặc định đúng.
  return <AccountSettings key={user.email} user={user} />;
}

function AccountSettings({ user }: { user: AuthUser }) {
  const { updateProfile, logout } = useAuth();
  const { toast } = useToast();
  const [name, setName] = useState(user.name);
  const [saving, setSaving] = useState(false);

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) return;
    setSaving(true);
    try {
      await updateProfile(trimmed);
      toast("Đã lưu thay đổi hồ sơ cá nhân.", "success");
    } catch (err) {
      toast(err instanceof Error ? err.message : "Lưu thất bại, thử lại sau.", "info");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = async () => {
    await logout();
    toast("Đã đăng xuất khỏi TramTaiLieu247.", "info");
  };

  return (
    <main className="mx-auto max-w-2xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        Cài Đặt Cá Nhân
      </h1>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">
        Quản lý thông tin tài khoản TramTaiLieu247 của bạn.
      </p>

      <div className="mt-8 rounded-2xl border border-slate-200 bg-white p-6 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div className="mb-6 flex items-center gap-4">
          <span className="flex h-16 w-16 items-center justify-center rounded-full bg-cobalt-600 text-2xl font-bold text-white">
            {user.name.trim().charAt(0).toUpperCase() || "?"}
          </span>
          <div>
            <p className="font-display text-lg font-bold text-slate-900 dark:text-white">
              {user.name}
            </p>
            <p className="text-sm text-slate-500 dark:text-slate-400">{user.email}</p>
          </div>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Tên hiển thị
            </label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800"
            />
          </div>
          <div>
            <label className="mb-1 block text-xs font-semibold uppercase text-slate-500 dark:text-slate-400">
              Email đăng nhập
            </label>
            <input
              type="email"
              value={user.email}
              disabled
              className="w-full cursor-not-allowed rounded-xl border border-slate-200 bg-slate-100 px-3.5 py-2.5 text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400"
            />
          </div>
          <button
            type="submit"
            disabled={saving}
            className="rounded-xl bg-cobalt-600 px-5 py-2.5 text-sm font-semibold text-white shadow-md transition hover:bg-cobalt-900 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {saving ? "Đang lưu..." : "Lưu Thay Đổi"}
          </button>
        </form>
      </div>

      <div className="mt-6 flex items-center justify-between rounded-2xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900">
        <div className="flex items-center gap-2 text-sm text-slate-600 dark:text-slate-300">
          <ShieldCheck className="h-4 w-4 text-mint-600 dark:text-teal-400" />
          Vai trò hiện tại: <span className="font-semibold">Thành viên</span>
        </div>
        <button
          onClick={handleLogout}
          className="flex items-center gap-1.5 rounded-xl border border-red-200 px-4 py-2 text-xs font-semibold text-red-600 transition hover:bg-red-50 dark:border-red-900 dark:text-red-400 dark:hover:bg-red-950/40 sm:text-sm"
        >
          <LogOut className="h-4 w-4" />
          Đăng xuất
        </button>
      </div>
    </main>
  );
}
