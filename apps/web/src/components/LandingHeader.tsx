"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Link from "next/link";
import { Moon, Search, Sparkles, Sun, X } from "lucide-react";
import { VignifyLogo } from "@vignify/ui";
import { LandingAuthActions } from "@/components/landing-auth";
import { useTheme } from "@/components/theme-provider";
import { useMounted } from "@/hooks/use-mounted";

const NAV_LINKS = [
  { label: "Wallpapers", href: "/explore/wallpapers" },
  { label: "Themes", href: "/explore/themes" },
  { label: "Icons", href: "/explore/icon-packs" },
  { label: "Ringtones", href: "/explore/ringtones" },
  { label: "Widgets", href: "/explore/widgets" },
  { label: "Creators", href: "/creator" },
  { label: "Community", href: "/about" },
] as const;

export function LandingHeader() {
  const [searchOpen, setSearchOpen] = useState(false);
  const [themeMenuOpen, setThemeMenuOpen] = useState(false);
  const [query, setQuery] = useState("");
  const searchInputRef = useRef<HTMLInputElement>(null);
  const themeWrapRef = useRef<HTMLDivElement>(null);
  const { theme, setTheme } = useTheme();
  const mounted = useMounted();

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      } else if (event.key === "Escape") {
        setSearchOpen(false);
        setThemeMenuOpen(false);
      }
    }

    function handleClickOutside(event: MouseEvent) {
      if (
        themeWrapRef.current &&
        !themeWrapRef.current.contains(event.target as Node)
      ) {
        setThemeMenuOpen(false);
      }
    }

    window.addEventListener("keydown", handleKeyDown);
    window.addEventListener("mousedown", handleClickOutside);
    return () => {
      window.removeEventListener("keydown", handleKeyDown);
      window.removeEventListener("mousedown", handleClickOutside);
    };
  }, []);

  useEffect(() => {
    if (searchOpen) {
      window.setTimeout(() => searchInputRef.current?.focus(), 40);
    }
  }, [searchOpen]);

  function handleSearchSubmit(event: FormEvent<HTMLFormElement>) {
    if (!query.trim()) {
      event.preventDefault();
      searchInputRef.current?.focus();
    }
  }

  const ActiveThemeIcon =
    mounted && theme === "light"
      ? Sun
      : mounted && theme === "glassy"
        ? Sparkles
        : Moon;

  return (
    <>
      <header className="v-landing-header">
        <div className="v-landing-container v-landing-header__inner">
          <Link
            href="/"
            className="v-landing-brand"
            aria-label="Vignify home"
          >
            <VignifyLogo size={30} ariaLabel="Vignify mark" />
            <span>Vignify</span>
          </Link>

          <nav className="v-landing-nav" aria-label="Main navigation">
            {NAV_LINKS.map((item) => (
              <Link key={item.label} href={item.href} className="v-landing-nav__link">
                {item.label}
              </Link>
            ))}
          </nav>

          <div className="v-landing-header__actions">
            <button
              type="button"
              onClick={() => setSearchOpen(true)}
              className="v-landing-icon-btn"
              aria-label="Search wallpapers, themes, and icons"
              title="Search (Ctrl+K)"
            >
              <Search size={18} aria-hidden="true" />
            </button>

            <div className="relative" ref={themeWrapRef}>
              <button
                type="button"
                onClick={() => setThemeMenuOpen((open) => !open)}
                className="v-landing-theme-btn"
                aria-label="Toggle color theme"
                aria-expanded={themeMenuOpen}
              >
                <ActiveThemeIcon size={16} aria-hidden="true" />
              </button>

              {themeMenuOpen && (
                <div
                  className="v-landing-theme-popover"
                  role="menu"
                  aria-label="Theme options"
                >
                  {(
                    [
                      { id: "dark", label: "Dark", Icon: Moon },
                      { id: "light", label: "Light", Icon: Sun },
                      { id: "glassy", label: "Glassy", Icon: Sparkles },
                    ] as const
                  ).map(({ id, label, Icon }) => (
                    <button
                      key={id}
                      type="button"
                      role="menuitemradio"
                      aria-checked={theme === id}
                      onClick={() => {
                        setTheme(id);
                        setThemeMenuOpen(false);
                      }}
                      className={`v-landing-theme-option${
                        theme === id ? " is-active" : ""
                      }`}
                    >
                      <Icon size={14} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  ))}
                </div>
              )}
            </div>

            <LandingAuthActions />
          </div>
        </div>
      </header>

      {/* Expandable Search Modal Overlay */}
      {searchOpen && (
        <div
          className="v-landing-search-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Search Vignify"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setSearchOpen(false);
          }}
        >
          <div className="v-landing-search-modal">
            <form
              action="/search"
              method="get"
              onSubmit={handleSearchSubmit}
              className="v-landing-search-form"
            >
              <Search size={18} className="text-purple-300" aria-hidden="true" />
              <input
                ref={searchInputRef}
                type="search"
                name="q"
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder="Search wallpapers, themes, icon packs, ringtones..."
                aria-label="Search wallpapers, themes, and icons"
              />
              <button type="submit" className="v-landing-search-submit">
                Search
              </button>
              <button
                type="button"
                onClick={() => setSearchOpen(false)}
                className="v-landing-search-close"
                aria-label="Close search"
              >
                <X size={16} aria-hidden="true" />
              </button>
            </form>
            <div className="v-landing-search-hints">
              <span>Quick tags:</span>
              {["Aurora", "Neon", "AMOLED", "HyperOS", "Minimal", "Anime"].map(
                (tag) => (
                  <Link
                    key={tag}
                    href={`/search?q=${encodeURIComponent(tag)}`}
                    onClick={() => setSearchOpen(false)}
                    className="v-landing-search-tag"
                  >
                    {tag}
                  </Link>
                ),
              )}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
