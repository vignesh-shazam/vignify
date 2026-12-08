"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { Bell, ChevronDown, Search } from "lucide-react";
import { VignifyLogo } from "@vignify/ui";
import { ThemeSwitcher } from "@/components/theme-switcher";

type WebHeaderProps = {
  active?:
    | "wallpapers"
    | "themes"
    | "icon-packs"
    | "ringtones"
    | "widgets"
    | "creators"
    | "community"
    | "explore"
    | "profile";
  user?: {
    displayName: string;
    avatarUrl?: string | null;
  } | null;
  onNotifyClick?: () => void;
  showMarketplaceBadge?: boolean;
  hideAuthActions?: boolean;
  hideNavLinks?: boolean;
};

const navLinks: {
  key: NonNullable<WebHeaderProps["active"]>;
  label: string;
  href: string;
}[] = [
  { key: "wallpapers", label: "Wallpapers", href: "/explore/wallpapers" },
  { key: "themes", label: "Themes", href: "/explore/themes" },
  { key: "icon-packs", label: "Icons", href: "/explore/icon-packs" },
  { key: "ringtones", label: "Ringtones", href: "/explore/ringtones" },
  { key: "widgets", label: "Widgets", href: "/explore/widgets" },
  { key: "creators", label: "Creators", href: "/creator" },
  { key: "community", label: "Community", href: "/about" },
];

export function WebHeader({
  active,
  user,
  onNotifyClick,
  showMarketplaceBadge = false,
  hideAuthActions = false,
  hideNavLinks = false,
}: WebHeaderProps) {
  const searchInputRef = useRef<HTMLInputElement>(null);
  const [notifyToast, setNotifyToast] = useState("");

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        searchInputRef.current?.focus();
      }
    }
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, []);

  const initials = (user?.displayName?.[0] || "V").toUpperCase();

  return (
    <header className="sticky top-0 z-40 border-b border-indigo-400/15 bg-[#030817]/85 backdrop-blur-xl">
      <div className="mx-auto flex min-h-16 w-full max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link
            href="/"
            className="inline-flex items-center gap-2.5 text-lg font-extrabold tracking-tight text-white"
            aria-label="Vignify home"
          >
            <VignifyLogo size={28} ariaLabel="Vignify mark" />
            <span>Vignify</span>
          </Link>

          {showMarketplaceBadge && active !== "profile" && (
            <span className="hidden items-center gap-2 rounded-full border border-indigo-400/35 bg-[#121c42]/70 px-3 py-1 text-[10px] font-semibold tracking-wider text-indigo-100 uppercase xl:inline-flex">
              <span className="h-1.5 w-1.5 rounded-full bg-[#ff62d0] shadow-[0_0_8px_#ff62d0]" />
              Android Customization Marketplace
            </span>
          )}
        </div>

        {!hideNavLinks && (
          <nav
            className="hidden items-center gap-5 lg:flex"
            aria-label="Main navigation"
          >
            {navLinks.map((item) => (
              <Link
                key={item.key}
                href={item.href}
                className={`text-xs font-medium transition-colors ${
                  active === item.key
                    ? "text-[#00d9ff]"
                    : "text-slate-300/80 hover:text-white"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
        )}

        <div className="flex items-center gap-2.5">
          <form
            action="/search"
            method="get"
            className="hidden h-9 w-52 items-center gap-2 rounded-full border border-indigo-400/25 bg-[#0b1530]/80 px-3 sm:flex xl:w-64"
          >
            <input
              ref={searchInputRef}
              type="search"
              name="q"
              placeholder="Search wallpapers, themes, icons..."
              aria-label="Search wallpapers and themes"
              className="min-w-0 flex-1 bg-transparent text-xs text-white outline-none placeholder:text-slate-400"
            />
            <button
              type="submit"
              aria-label="Search"
              className="text-slate-400 transition-colors hover:text-[#00d9ff]"
            >
              <Search size={14} aria-hidden="true" />
            </button>
          </form>

          <ThemeSwitcher compact />

          {user ? (
            <>
              <button
                type="button"
                aria-label="Notifications"
                onClick={() => {
                  if (onNotifyClick) {
                    onNotifyClick();
                  } else {
                    setNotifyToast("You're all caught up!");
                    window.setTimeout(() => setNotifyToast(""), 2500);
                  }
                }}
                className="relative grid h-9 w-9 place-items-center rounded-full border border-indigo-400/25 bg-[#0b1530]/80 text-slate-200 transition hover:border-purple-400/50 hover:text-white"
              >
                <Bell size={16} aria-hidden="true" />
                <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#f000e8]" />
              </button>

              <Link
                href="/profile"
                className="inline-flex items-center gap-2 rounded-full border border-indigo-400/25 bg-[#0b1530]/85 py-1 pl-1 pr-3 text-xs font-semibold text-white transition hover:border-purple-400/60"
              >
                <span className="grid h-7 w-7 place-items-center rounded-full bg-gradient-to-br from-[#8b2cff] to-[#00d9ff] text-[11px] font-bold text-white">
                  {initials}
                </span>
                <span className="hidden max-w-[130px] truncate sm:inline">
                  {user.displayName}
                </span>
                <ChevronDown size={13} className="text-slate-400" aria-hidden="true" />
              </Link>
            </>
          ) : !hideAuthActions ? (
            <div className="flex items-center gap-2">
              <Link
                href="/?auth=login"
                className="rounded-full px-3 py-1.5 text-xs font-medium text-slate-200 transition hover:text-white"
              >
                Sign in
              </Link>
              <Link
                href="/creator/upload"
                className="inline-flex items-center rounded-full bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-3.5 py-1.5 text-xs font-semibold text-white shadow-[0_0_20px_rgba(139,44,255,0.35)] transition hover:brightness-110"
              >
                Upload
              </Link>
            </div>
          ) : null}
        </div>
      </div>

      {notifyToast && (
        <div
          role="status"
          className="border-t border-indigo-400/15 bg-[#0b1530] px-4 py-1.5 text-center text-xs text-[#00d9ff]"
        >
          {notifyToast}
        </div>
      )}
    </header>
  );
}

export function WebFooter() {
  return (
    <footer className="relative z-10 border-t border-indigo-400/15 bg-[#030817]/90">
      <div className="mx-auto flex w-full max-w-[1440px] flex-col gap-4 px-4 py-7 sm:flex-row sm:items-center sm:justify-between sm:px-6 lg:px-8">
        <div className="flex items-center gap-3">
          <Link href="/" className="inline-flex items-center gap-2 text-base font-bold text-white">
            <VignifyLogo size={24} ariaLabel="Vignify mark" />
            <span>Vignify</span>
          </Link>
          <span className="hidden text-xs text-slate-400 sm:inline">
            Your Android Customization Hub
          </span>
        </div>

        <nav className="flex flex-wrap gap-5 text-xs text-slate-400" aria-label="Footer navigation">
          <Link href="/explore" className="hover:text-white">Explore</Link>
          <Link href="/categories" className="hover:text-white">Categories</Link>
          <Link href="/creator" className="hover:text-white">Creators</Link>
          <Link href="/about" className="hover:text-white">About</Link>
          <Link href="/help" className="hover:text-white">Help</Link>
          <Link href="/privacy" className="hover:text-white">Privacy</Link>
          <Link href="/terms" className="hover:text-white">Terms</Link>
        </nav>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} Vignify. All rights reserved.
        </p>
      </div>
    </footer>
  );
}
