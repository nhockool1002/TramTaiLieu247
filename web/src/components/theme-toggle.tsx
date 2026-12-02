"use client";

import { Moon, Sun } from "lucide-react";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

export function ThemeToggle() {
  const { resolvedTheme, setTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  // next-themes resolves the persisted theme only after mount; rendering the
  // light-mode icon until then keeps this in sync with the server markup and
  // avoids a hydration mismatch when the stored preference is "dark".
  // eslint-disable-next-line react-hooks/set-state-in-effect
  useEffect(() => setMounted(true), []);

  const isDark = mounted && resolvedTheme === "dark";

  return (
    <button
      type="button"
      onClick={() => setTheme(isDark ? "light" : "dark")}
      aria-label="Chuyển đổi giao diện Sáng/Tối"
      className="flex items-center gap-1.5 rounded-xl border border-slate-700 bg-slate-800 p-2 text-xs font-medium text-solar-400 transition hover:bg-slate-700"
    >
      {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
      <span className="hidden sm:inline">{isDark ? "Nền Sáng" : "Nền Tối"}</span>
    </button>
  );
}
