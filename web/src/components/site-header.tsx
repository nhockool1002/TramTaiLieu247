"use client";

import { useState } from "react";
import Link from "next/link";
import { Menu, Search, X } from "lucide-react";
import { Logo } from "@/components/logo";
import { ThemeToggle } from "@/components/theme-toggle";
import { UserMenu } from "@/components/user-menu";
import { NotificationBell } from "@/components/notification-bell";
import { useLibrary, scrollToLibrary } from "@/lib/library-context";
import { useAuth } from "@/lib/auth-context";

export function SiteHeader() {
  const { categories, searchQuery, setSearchQuery, setActiveCategory } = useLibrary();
  const { user } = useAuth();
  const [mobileOpen, setMobileOpen] = useState(false);
  const navCategories = categories.slice(0, 4);

  const handleNavClick = (category: string) => {
    setActiveCategory(category);
    setMobileOpen(false);
    scrollToLibrary();
  };

  return (
    <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 shadow-sm backdrop-blur-md dark:border-slate-800 dark:bg-slate-900/95">
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <a href="#top" className="group flex shrink-0 items-center gap-2.5">
          <Logo />
        </a>

        {/* Search — desktop */}
        <div className="mx-4 hidden max-w-md flex-1 lg:flex">
          <div className="relative w-full">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh giáo trình, biểu mẫu, đề thi..."
              className="w-full rounded-xl border border-slate-200 bg-slate-100 py-2 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
        </div>

        <nav className="hidden items-center gap-5 text-sm font-medium text-slate-600 dark:text-slate-300 xl:flex">
          {navCategories.map((cat) => (
            <button
              key={cat}
              onClick={() => handleNavClick(cat)}
              className="transition hover:text-cobalt-600 dark:hover:text-blue-400"
            >
              {cat}
            </button>
          ))}
          <Link href="/phan-mem" className="transition hover:text-cobalt-600 dark:hover:text-blue-400">
            Phần mềm
          </Link>
        </nav>

        <div className="flex items-center gap-2 sm:gap-2.5">
          <div className="hidden sm:block">
            <NotificationBell />
          </div>
          <div className="hidden sm:block">
            <UserMenu />
          </div>
          <div className="hidden sm:block">
            <ThemeToggle />
          </div>
          <button
            type="button"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label="Mở menu"
            className="rounded-xl border border-slate-200 p-2.5 text-slate-600 dark:border-slate-700 dark:text-slate-300 xl:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>
      </div>

      {/* Mobile panel: search + nav + theme toggle */}
      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-4 dark:border-slate-800 dark:bg-slate-900 xl:hidden">
          <div className="relative mb-4 lg:hidden">
            <Search className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Tìm nhanh giáo trình, biểu mẫu, đề thi..."
              className="w-full rounded-xl border border-slate-200 bg-slate-100 py-2.5 pl-10 pr-4 text-sm focus:outline-none focus:ring-2 focus:ring-cobalt-600 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <nav className="flex flex-col gap-1 text-sm font-medium text-slate-700 dark:text-slate-200">
            {categories.map((cat) => (
              <button
                key={cat}
                onClick={() => handleNavClick(cat)}
                className="rounded-lg px-2 py-2.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
              >
                {cat}
              </button>
            ))}
            <Link
              href="/phan-mem"
              onClick={() => setMobileOpen(false)}
              className="rounded-lg px-2 py-2.5 text-left transition hover:bg-slate-100 dark:hover:bg-slate-800"
            >
              Phần mềm
            </Link>
          </nav>
          <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 dark:border-slate-800 sm:hidden">
            <span className="text-xs text-slate-500 dark:text-slate-400">
              {user ? user.name : "Tài khoản"}
            </span>
            <UserMenu />
          </div>
          <div className="mt-3 flex justify-between border-t border-slate-100 pt-3 dark:border-slate-800 sm:hidden">
            <span className="text-xs text-slate-500 dark:text-slate-400">Giao diện</span>
            <ThemeToggle />
          </div>
        </div>
      )}
    </header>
  );
}
