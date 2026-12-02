"use client";

import { useEffect, useState } from "react";
import { adminListUsers, adminSetUserStatus, adminUpdateUserRole, ApiClientError } from "@/lib/api-client";
import type { AdminUser } from "@/lib/types";
import { useToast } from "@/components/providers/toast-provider";

const ROLES = ["member", "collaborator", "editor", "admin"];

export function UsersTab() {
  const { toast } = useToast();
  const [users, setUsers] = useState<AdminUser[] | null>(null);
  const [busyId, setBusyId] = useState<string | null>(null);

  const load = () => {
    adminListUsers()
      .then(setUsers)
      .catch(() => setUsers([]));
  };

  useEffect(load, []);

  const handleRoleChange = async (user: AdminUser, role: string) => {
    setBusyId(user.userId);
    try {
      await adminUpdateUserRole(user.userId, role as "member" | "collaborator" | "editor" | "admin");
      toast(`Đã cập nhật vai trò của ${user.displayName}.`, "success");
      load();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không cập nhật được vai trò.", "info");
    } finally {
      setBusyId(null);
    }
  };

  const handleToggleStatus = async (user: AdminUser) => {
    const nextStatus = user.status === "active" ? "locked" : "active";
    setBusyId(user.userId);
    try {
      await adminSetUserStatus(user.userId, nextStatus);
      toast(`Đã ${nextStatus === "locked" ? "khóa" : "mở"} tài khoản ${user.displayName}.`, "success");
      load();
    } catch (err) {
      toast(err instanceof ApiClientError ? err.message : "Không cập nhật được trạng thái.", "info");
    } finally {
      setBusyId(null);
    }
  };

  if (users === null) {
    return <div className="h-64 animate-pulse rounded-2xl border border-slate-200 bg-slate-100 dark:border-slate-800 dark:bg-slate-800/60" />;
  }

  return (
    <div className="overflow-x-auto rounded-2xl border border-slate-200 dark:border-slate-800">
      <table className="w-full min-w-[640px] text-left text-sm">
        <thead>
          <tr className="border-b border-slate-200 bg-slate-50 text-xs font-semibold uppercase text-slate-500 dark:border-slate-800 dark:bg-slate-800/60">
            <th className="p-3">Người dùng</th>
            <th className="p-3">Vai trò</th>
            <th className="p-3">Trạng thái</th>
            <th className="p-3" />
          </tr>
        </thead>
        <tbody>
          {users.length === 0 ? (
            <tr>
              <td colSpan={4} className="p-6 text-center text-xs text-slate-400">
                Chưa có người dùng.
              </td>
            </tr>
          ) : (
            users.map((u) => (
              <tr key={u.userId} className="border-b border-slate-100 dark:border-slate-800">
                <td className="p-3">
                  <p className="font-semibold text-slate-900 dark:text-white">{u.displayName}</p>
                  <p className="text-xs text-slate-400">{u.email}</p>
                </td>
                <td className="p-3">
                  <select
                    value={u.role}
                    disabled={busyId === u.userId}
                    onChange={(e) => handleRoleChange(u, e.target.value)}
                    className="rounded-lg border border-slate-200 bg-slate-50 px-2 py-1 text-xs dark:border-slate-700 dark:bg-slate-800"
                  >
                    {ROLES.map((r) => (
                      <option key={r} value={r}>
                        {r}
                      </option>
                    ))}
                  </select>
                </td>
                <td className="p-3">
                  <span
                    className={`rounded px-2 py-0.5 text-xs font-semibold ${
                      u.status === "active"
                        ? "bg-mint-600/10 text-mint-600 dark:text-teal-400"
                        : "bg-red-50 text-red-600 dark:bg-red-950/40 dark:text-red-400"
                    }`}
                  >
                    {u.status}
                  </span>
                </td>
                <td className="p-3 text-right">
                  <button
                    disabled={busyId === u.userId}
                    onClick={() => handleToggleStatus(u)}
                    className="rounded-lg border border-slate-300 px-3 py-1 text-xs font-semibold text-slate-600 hover:bg-slate-100 disabled:opacity-50 dark:border-slate-600 dark:text-slate-300 dark:hover:bg-slate-800"
                  >
                    {u.status === "active" ? "Khóa" : "Mở khóa"}
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
