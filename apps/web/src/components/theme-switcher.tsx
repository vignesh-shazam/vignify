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
    const ActiveIcon =
      theme === "light" ? Sun : theme === "glassy" ? Sparkles : Moon;

    return (
      <div className="group relative z-30" aria-label="Color theme">
        <button
          type="button"
          className="grid h-9 w-9 place-items-center rounded-full border border-indigo-400/25 bg-[#0b1530]/85 text-white shadow-sm transition hover:border-[#00d9ff]/60"
          aria-label={`Theme: ${theme}`}
        >
          <ActiveIcon size={16} />
        </button>

        <div className="invisible absolute right-0 top-full mt-1.5 flex w-28 flex-col gap-1 rounded-xl border border-indigo-400/30 bg-[#0b122a]/95 p-1.5 opacity-0 shadow-xl backdrop-blur-xl transition-all duration-150 group-hover:visible group-hover:opacity-100">
          {(
            [
              { id: "dark", label: "Dark", Icon: Moon },
              { id: "light", label: "Light", Icon: Sun },
              { id: "glassy", label: "Glass", Icon: Sparkles },
            ] as const
          ).map(({ id, label, Icon }) => (
            <button
              key={id}
              type="button"
              onClick={() => setTheme(id)}
              className={`flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-xs font-semibold transition ${
                theme === id
                  ? "bg-gradient-to-r from-[#852bff] to-[#ed16e9] text-white"
                  : "text-slate-300 hover:bg-white/10 hover:text-white"
              }`}
            >
              <Icon size={13} />
              <span>{label}</span>
            </button>
          ))}
        </div>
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
