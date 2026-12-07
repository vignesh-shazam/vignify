"use client";

import { useEffect, useState } from "react";
import { Moon, Sun, Sparkles } from "lucide-react";
import { useMounted } from "@/hooks/use-mounted";
import { getStoredTheme, type Theme } from "@/lib/theme";

export function ThemeSwitcher({ compact = false }: { compact?: boolean } = {}) {
  const [theme, setTheme] = useState<Theme>(getStoredTheme);
  const mounted = useMounted();

  useEffect(() => {
    if (mounted) {
      localStorage.setItem("theme", theme);
      document.documentElement.setAttribute("data-theme", theme);
    }
  }, [theme, mounted]);

  if (!mounted) {
    return null;
  }

  if (compact) {
    return (
      <div className="landing-theme-toggle" role="group" aria-label="Color theme">
        <button
          type="button"
          className={theme === "dark" ? "landing-theme-toggle__option is-active" : "landing-theme-toggle__option"}
          onClick={() => setTheme("dark")}
          aria-label="Dark theme"
          aria-pressed={theme === "dark"}
        >
          <Moon size={13} />
        </button>
        <button
          type="button"
          className={theme === "light" ? "landing-theme-toggle__option is-active" : "landing-theme-toggle__option"}
          onClick={() => setTheme("light")}
          aria-label="Light theme"
          aria-pressed={theme === "light"}
        >
          <Sun size={13} />
        </button>
      </div>
    );
  }

  return (
    <div className="flex items-center gap-2 p-1 rounded-full bg-[var(--muted)] border border-[var(--border)]">
      <button
        onClick={() => setTheme("dark")}
        className={`p-2 rounded-full transition-all duration-300 ${
          theme === "dark"
            ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        }`}
        aria-label="Dark mode"
      >
        <Moon size={18} />
      </button>
      <button
        onClick={() => setTheme("light")}
        className={`p-2 rounded-full transition-all duration-300 ${
          theme === "light"
            ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        }`}
        aria-label="Light mode"
      >
        <Sun size={18} />
      </button>
      <button
        onClick={() => setTheme("glassy")}
        className={`p-2 rounded-full transition-all duration-300 ${
          theme === "glassy"
            ? "bg-[var(--primary)] text-[var(--primary-foreground)] shadow-lg"
            : "text-[var(--muted-foreground)] hover:text-[var(--foreground)]"
        }`}
        aria-label="Glassy mode"
      >
        <Sparkles size={18} />
      </button>
    </div>
  );
}
