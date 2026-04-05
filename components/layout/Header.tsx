"use client";

import { Menu, Sun, Moon, Shield, Eye } from "lucide-react";
import { useAppStore } from "@/store";
import { Role } from "@/types";

export default function Header() {
  const { role, setRole, toggleTheme, theme, setSidebarOpen } = useAppStore();

  return (
    <header className="h-16 flex items-center justify-between px-4 md:px-6 border-b border-[hsl(var(--border-subtle))] bg-[hsl(var(--surface-secondary))]">
      <div className="flex items-center gap-3">
        <button
          onClick={() => setSidebarOpen(true)}
          className="md:hidden p-2 rounded-lg hover:bg-[hsl(var(--surface-tertiary))] text-[hsl(var(--text-muted))]"
        >
          <Menu className="w-5 h-5" />
        </button>
        <div className="hidden md:block">
          <p className="text-xs text-[hsl(var(--text-muted))]">
            {new Date().toLocaleDateString("en-IN", { weekday: "long", year: "numeric", month: "long", day: "numeric" })}
          </p>
        </div>
      </div>

      <div className="flex items-center gap-2">
        {/* Role switcher */}
        <div className="flex items-center gap-1.5 bg-[hsl(var(--surface-tertiary))] rounded-xl p-1">
          {(["admin", "viewer"] as Role[]).map((r) => (
            <button
              key={r}
              onClick={() => setRole(r)}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all duration-150 ${
                role === r
                  ? "bg-[hsl(var(--surface-secondary))] text-[hsl(var(--text))] shadow-sm"
                  : "text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))]"
              }`}
            >
              {r === "admin" ? <Shield className="w-3.5 h-3.5" /> : <Eye className="w-3.5 h-3.5" />}
              <span className="capitalize">{r}</span>
            </button>
          ))}
        </div>

        {/* Theme toggle */}
        <button
          onClick={toggleTheme}
          className="p-2 rounded-xl hover:bg-[hsl(var(--surface-tertiary))] text-[hsl(var(--text-muted))] hover:text-[hsl(var(--text))] transition-all"
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? <Moon className="w-4 h-4" /> : <Sun className="w-4 h-4" />}
        </button>
      </div>
    </header>
  );
}
