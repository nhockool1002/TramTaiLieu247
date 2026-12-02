"use client";

import { useState } from "react";
import { ShieldCheck } from "lucide-react";
import { RoleGuard } from "@/components/role-guard";
import { OverviewTab } from "./overview-tab";
import { UsersTab } from "./users-tab";
import { DocumentsTab } from "./documents-tab";
import { TaxonomyTab } from "./taxonomy-tab";
import { SoftwareTab } from "./software-tab";
import { ImportTab } from "./import-tab";
import { WebhookTab } from "./webhook-tab";

const TABS = [
  { key: "overview", label: "Tổng quan" },
  { key: "users", label: "Người dùng" },
  { key: "documents", label: "Tài liệu" },
  { key: "taxonomy", label: "Danh mục" },
  { key: "software", label: "Phần mềm" },
  { key: "import", label: "Import" },
  { key: "webhook", label: "Thông báo" },
] as const;

type TabKey = (typeof TABS)[number]["key"];

function AdminDashboard() {
  const [active, setActive] = useState<TabKey>("overview");

  return (
    <main className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="flex items-center gap-2 font-display text-2xl font-extrabold text-slate-900 dark:text-white sm:text-3xl">
        <ShieldCheck className="h-6 w-6 text-cobalt-600 dark:text-blue-400" />
        Trang Quản Trị
      </h1>

      <div className="mt-6 flex gap-1.5 overflow-x-auto border-b border-slate-200 pb-px dark:border-slate-800">
        {TABS.map((tab) => (
          <button
            key={tab.key}
            onClick={() => setActive(tab.key)}
            className={`shrink-0 whitespace-nowrap rounded-t-lg px-3.5 py-2.5 text-xs font-semibold transition sm:text-sm ${
              active === tab.key
                ? "border-b-2 border-cobalt-600 text-cobalt-600 dark:text-blue-400"
                : "text-slate-500 hover:text-slate-700 dark:text-slate-400 dark:hover:text-slate-200"
            }`}
          >
            {tab.label}
          </button>
        ))}
      </div>

      <div className="mt-6">
        {active === "overview" && <OverviewTab />}
        {active === "users" && <UsersTab />}
        {active === "documents" && <DocumentsTab />}
        {active === "taxonomy" && <TaxonomyTab />}
        {active === "software" && <SoftwareTab />}
        {active === "import" && <ImportTab />}
        {active === "webhook" && <WebhookTab />}
      </div>
    </main>
  );
}

export default function AdminPage() {
  return (
    <RoleGuard allow={["admin"]} title="Không đủ quyền" description="Trang quản trị chỉ dành cho admin.">
      <AdminDashboard />
    </RoleGuard>
  );
}
