"use client";

import { useEffect, useState, type FormEvent } from "react";
import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowRight,
  Bell,
  ChevronLeft,
  ChevronRight,
  Crown,
  Flame,
  FolderHeart,
  Heart,
  Home,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  LogOut,
  Menu,
  MessageSquare,
  Music2,
  Palette,
  PlayCircle,
  Settings,
  SlidersHorizontal,
  Sparkles,
  Upload,
  User,
  Users,
  X,
} from "lucide-react";
import { VignifyLogo } from "@vignify/ui";
import { CONTENT_STYLES, type ContentStyle } from "@vignify/shared";
import { createClient as createBrowserSupabaseClient } from "@vignify/supabase/client";
import type { PublicWallpaperSort } from "@/lib/public-wallpapers";

export type ExploreWallpaperSummary = {
  id: string;
  title: string;
  style: string | null;
  downloadsCount: number;
};

const categoryChips = [
  { label: "All", href: "/explore", Icon: Layers },
  { label: "Wallpapers", href: "/explore/wallpapers", Icon: ImageIcon },
  { label: "Themes", href: "/explore/themes", Icon: Palette },
  { label: "Icons", href: "/explore/icon-packs", Icon: LayoutGrid },
  { label: "Ringtones", href: "/explore/ringtones", Icon: Music2 },
  { label: "Widgets", href: "/explore/widgets", Icon: LayoutGrid },
  { label: "Live Wallpapers", href: "/explore/live-wallpapers", Icon: PlayCircle },
  { label: "Controls", href: "/explore/setups", Icon: SlidersHorizontal },
] as const;

const featuredSlides = [
  {
    eyebrow: "Featured Collection",
    title: "New Themes Collection ✨",
    description: "Premium themes to give your phone a fresh, stunning look.",
    ctaLabel: "Explore Themes",
    ctaHref: "/explore/themes",
    bgClass: "from-[#1a093b] via-[#511387] to-[#122668]",
    accentGlow: "bg-[#ed16e9]/35",
  },
  {
    eyebrow: "4K AMOLED Drop",
    title: "Neon Nebula Wallpapers",
    description: "Crisp high-contrast wallpapers tuned for OLED displays.",
    ctaLabel: "Browse Wallpapers",
    ctaHref: "/explore/wallpapers",
    bgClass: "from-[#07112e] via-[#2b105e] to-[#0b4b6e]",
    accentGlow: "bg-[#00d9ff]/30",
  },
  {
    eyebrow: "Icon Studio",
    title: "Prism & Glass Icon Packs",
    description: "Consistent adaptive icon packs crafted by top creators.",
    ctaLabel: "Explore Icons",
    ctaHref: "/explore/icon-packs",
    bgClass: "from-[#0f173a] via-[#4c1d95] to-[#1e3a8a]",
    accentGlow: "bg-[#852bff]/35",
  },
  {
    eyebrow: "Audio & Widgets",
    title: "Ringtones & HUD Controls",
    description: "Clean notification chimes and glassmorphism widgets.",
    ctaLabel: "Explore Widgets",
    ctaHref: "/explore/widgets",
    bgClass: "from-[#1a0d38] via-[#701a75] to-[#0f172a]",
    accentGlow: "bg-[#f472b6]/30",
  },
] as const;

const exploreCategories = [
  { name: "Wallpapers", count: "25,600+", href: "/explore/wallpapers", Icon: ImageIcon },
  { name: "Themes", count: "4,800+", href: "/explore/themes", Icon: Palette },
  { name: "Icons", count: "12,300+", href: "/explore/icon-packs", Icon: LayoutGrid },
  { name: "Ringtones", count: "3,200+", href: "/explore/ringtones", Icon: Music2 },
  { name: "Widgets", count: "5,100+", href: "/explore/widgets", Icon: Layers },
  { name: "Live Wallpapers", count: "2,200+", href: "/explore/live-wallpapers", Icon: PlayCircle },
  { name: "Controls", count: "1,400+", href: "/explore/setups", Icon: SlidersHorizontal },
  { name: "Collections", count: "950+", href: "/categories", Icon: Sparkles },
] as const;

const sortOptions: { label: string; value: PublicWallpaperSort }[] = [
  { label: "Latest", value: "latest" },
  { label: "Trending", value: "trending" },
  { label: "Featured", value: "featured" },
  { label: "Title A–Z", value: "title-az" },
  { label: "Price: low to high", value: "price-low" },
  { label: "Price: high to low", value: "price-high" },
];

export function ExploreMobileNav() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label="Open navigation menu"
        className="grid h-9 w-9 place-items-center rounded-xl border border-indigo-400/25 bg-[#0b1530]/85 text-white transition hover:border-[#00d9ff]/50 lg:hidden"
      >
        <Menu size={18} aria-hidden="true" />
      </button>

      {open && (
        <div
          className="fixed inset-0 z-50 flex bg-black/70 backdrop-blur-sm lg:hidden"
          role="dialog"
          aria-modal="true"
          aria-label="Explore navigation"
        >
          <div className="flex h-full w-64 flex-col justify-between overflow-y-auto border-r border-indigo-400/20 bg-[#070b1d] p-4">
            <div>
              <div className="mb-4 flex items-center justify-between">
                <Link
                  href="/"
                  onClick={() => setOpen(false)}
                  className="flex items-center gap-2 text-lg font-extrabold text-white"
                >
                  <VignifyLogo size={26} ariaLabel="Vignify mark" />
                  <span>Vignify</span>
                </Link>
                <button
                  type="button"
                  onClick={() => setOpen(false)}
                  aria-label="Close navigation menu"
                  className="grid h-8 w-8 place-items-center rounded-lg text-slate-300 hover:bg-white/10 hover:text-white"
                >
                  <X size={18} />
                </button>
              </div>

              <nav className="flex flex-col gap-1">
                {[
                  { label: "Home", href: "/", Icon: Home, active: false },
                  { label: "Explore", href: "/explore", Icon: Layers, active: true },
                  { label: "Wallpapers", href: "/explore/wallpapers", Icon: ImageIcon, active: false },
                  { label: "Themes", href: "/explore/themes", Icon: Palette, active: false },
                  { label: "Icons", href: "/explore/icon-packs", Icon: LayoutGrid, active: false },
                  { label: "Ringtones", href: "/explore/ringtones", Icon: Music2, active: false },
                  { label: "Widgets", href: "/explore/widgets", Icon: Layers, active: false },
                  { label: "Live Wallpapers", href: "/explore/live-wallpapers", Icon: PlayCircle, active: false },
                  { label: "Controls", href: "/explore/setups", Icon: SlidersHorizontal, active: false },
                  { label: "Creators", href: "/creator", Icon: Users, active: false },
                  { label: "Community", href: "/about", Icon: MessageSquare, active: false },
                ].map(({ label, href, Icon, active }) => (
                  <Link
                    key={label}
                    href={href}
                    onClick={() => setOpen(false)}
                    className={`flex items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium ${
                      active
                        ? "bg-gradient-to-r from-[#852bff] to-[#ed16e9] text-white"
                        : "text-slate-300 hover:bg-white/5 hover:text-white"
                    }`}
                  >
                    <Icon size={16} aria-hidden="true" />
                    <span>{label}</span>
                  </Link>
                ))}
              </nav>
            </div>

            <div className="mt-4 rounded-2xl border border-indigo-400/25 bg-[#120d31] p-3.5">
              <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-amber-400/15 text-amber-300">
                <Crown size={15} aria-hidden="true" />
              </span>
              <p className="mt-2 text-xs font-bold text-white">Become a Creator</p>
              <Link
                href="/creator/upload"
                onClick={() => setOpen(false)}
                className="mt-2.5 inline-flex w-full items-center justify-center gap-1 rounded-xl bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-3 py-2 text-xs font-semibold text-white"
              >
                Start Creating <ArrowRight size={12} aria-hidden="true" />
              </Link>
            </div>
          </div>
          <button
            type="button"
            aria-label="Close navigation backdrop"
            className="flex-1"
            onClick={() => setOpen(false)}
          />
        </div>
      )}
    </>
  );
}

export function ExploreTopActions() {
  const router = useRouter();
  const [notifOpen, setNotifOpen] = useState(false);

  useEffect(() => {
    router.prefetch("/");
  }, [router]);

  async function handleLogout() {
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors
    }
    router.replace("/");
    router.refresh();
  }

  return (
    <div className="flex items-center gap-2.5">
      <div className="relative">
        <button
          type="button"
          onClick={() => setNotifOpen((o) => !o)}
          aria-label="Notifications"
          className="relative grid h-9 w-9 place-items-center rounded-full border border-indigo-400/25 bg-[#0b1530]/80 text-slate-200 transition hover:border-purple-400/50 hover:text-white"
        >
          <Bell size={16} aria-hidden="true" />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-[#f000e8]" />
        </button>

        {notifOpen && (
          <div className="absolute right-0 top-full z-40 mt-2 w-60 rounded-xl border border-indigo-400/30 bg-[#0b122a]/95 p-3 text-xs text-slate-200 shadow-xl backdrop-blur-xl">
            <p className="font-semibold text-white">Notifications</p>
            <p className="mt-1 text-slate-400">You&apos;re all caught up!</p>
          </div>
        )}
      </div>

      <div className="group relative z-30">
        <Link
          href="/profile"
          aria-label="Profile menu"
          className="grid h-9 w-9 place-items-center rounded-full border border-indigo-400/30 bg-gradient-to-br from-[#8b2cff] to-[#00d9ff] text-white transition hover:brightness-110"
        >
          <User size={16} aria-hidden="true" />
        </Link>

        <div className="invisible absolute right-0 top-full mt-1.5 flex w-48 flex-col gap-0.5 rounded-xl border border-indigo-400/30 bg-[#0b122a]/95 p-1.5 opacity-0 shadow-xl backdrop-blur-xl transition-all duration-150 group-hover:visible group-hover:opacity-100">
          {[
            { label: "Profile", href: "/profile", Icon: User },
            { label: "My Uploads", href: "/profile?tab=uploads", Icon: Upload },
            { label: "Liked Wallpapers", href: "/profile?tab=liked", Icon: Heart },
            { label: "Collections", href: "/profile?tab=collections", Icon: FolderHeart },
            { label: "Upload Content", href: "/creator/upload", Icon: Sparkles },
            { label: "Settings", href: "/profile?tab=settings", Icon: Settings },
          ].map(({ label, href, Icon }) => (
            <Link
              key={label}
              href={href}
              className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-medium text-slate-200 transition hover:bg-white/10 hover:text-white"
            >
              <Icon size={14} className="text-[#67e8f9]" aria-hidden="true" />
              <span>{label}</span>
            </Link>
          ))}
          <div className="my-1 border-t border-white/10" role="separator" />
          <button
            type="button"
            onClick={() => void handleLogout()}
            className="flex items-center gap-2.5 rounded-lg px-2.5 py-2 text-xs font-semibold text-rose-300 transition hover:bg-rose-500/15 hover:text-rose-200"
          >
            <LogOut size={14} aria-hidden="true" />
            <span>Log out</span>
          </button>
        </div>
      </div>
    </div>
  );
}

export function ExploreShowcase({
  trendingWallpapers,
}: {
  trendingWallpapers: ExploreWallpaperSummary[];
  initialFavoriteIds?: string[];
}) {
  const [slideIndex, setSlideIndex] = useState(0);

  const activeSlide = featuredSlides[slideIndex];

  return (
    <>
      {/* Category Filter Chips */}
      <div
        className="mb-6 flex flex-wrap gap-2"
        role="navigation"
        aria-label="Explore categories"
      >
        {categoryChips.map(({ label, href, Icon }, idx) => (
          <Link
            key={label}
            href={href}
            className={`inline-flex items-center gap-1.5 rounded-full px-3.5 py-1.5 text-xs font-semibold transition active:scale-95 ${
              idx === 0
                ? "bg-gradient-to-r from-[#852bff] to-[#ed16e9] text-white shadow-[0_6px_18px_rgba(133,43,255,0.35)]"
                : "border border-indigo-400/25 bg-[#0b122a]/80 text-slate-300 hover:border-[#00d9ff]/50 hover:text-white"
            }`}
          >
            <Icon size={13} aria-hidden="true" />
            <span>{label}</span>
          </Link>
        ))}
      </div>

      {/* Featured Themes Collection Carousel — pure coded UI, zero images */}
      <div className="mb-8">
        <div
          className={`group relative flex min-h-[215px] items-center justify-between gap-6 overflow-hidden rounded-2xl border border-indigo-400/25 bg-gradient-to-r ${activeSlide.bgClass} p-6 transition-colors duration-500 sm:px-12`}
        >
          {/* Realistic layered SVG aurora waves & mountain silhouette BG */}
          <svg
            className="pointer-events-none absolute inset-0 h-full w-full opacity-75"
            viewBox="0 0 1200 300"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <defs>
              <linearGradient id="vignifyWave1" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#852bff" stopOpacity="0.15" />
                <stop offset="50%" stopColor="#ed16e9" stopOpacity="0.45" />
                <stop offset="100%" stopColor="#00d9ff" stopOpacity="0.3" />
              </linearGradient>
              <linearGradient id="vignifyWave2" x1="0%" y1="0%" x2="100%" y2="0%">
                <stop offset="0%" stopColor="#00d9ff" stopOpacity="0.1" />
                <stop offset="60%" stopColor="#852bff" stopOpacity="0.4" />
                <stop offset="100%" stopColor="#ed16e9" stopOpacity="0.25" />
              </linearGradient>
            </defs>
            <path
              d="M0,210 C220,120 420,260 680,170 C900,95 1060,210 1200,145 L1200,300 L0,300 Z"
              fill="url(#vignifyWave1)"
            />
            <path
              d="M0,245 C260,180 480,285 760,205 C960,150 1100,235 1200,190 L1200,300 L0,300 Z"
              fill="url(#vignifyWave2)"
            />
          </svg>
          <span
            className={`pointer-events-none absolute -right-10 -top-16 h-64 w-64 rounded-full blur-3xl transition-all duration-700 group-hover:scale-110 ${activeSlide.accentGlow}`}
            aria-hidden="true"
          />
          <span
            className="pointer-events-none absolute bottom-0 left-1/3 h-40 w-80 rounded-full bg-[#00d9ff]/15 blur-3xl"
            aria-hidden="true"
          />

          <button
            type="button"
            aria-label="Previous slide"
            onClick={() =>
              setSlideIndex((i) => (i - 1 + featuredSlides.length) % featuredSlides.length)
            }
            className="relative z-10 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/60 sm:inline-flex"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="relative z-10 max-w-md">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#67e8f9]">
              <Sparkles size={14} aria-hidden="true" /> {activeSlide.eyebrow}
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-white">
              {activeSlide.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200/85 sm:text-sm">
              {activeSlide.description}
            </p>
            <Link
              href={activeSlide.ctaHref}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(133,43,255,0.4)] transition hover:brightness-110 active:scale-95"
            >
              {activeSlide.ctaLabel} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          {/* Realistic coded 4-phone showcase (pure CSS + SVG + Lucide icons) */}
          <div
            className="relative z-10 hidden h-48 w-80 shrink-0 items-end justify-center md:flex"
            aria-hidden="true"
          >
            {/* Phone 1 (far left, tilted) */}
            <div className="relative -mr-3 h-32 w-16 -rotate-12 overflow-hidden rounded-[14px] border border-white/25 bg-[#090d24] p-1 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1">
              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[10px] bg-gradient-to-b from-[#2e026d] via-[#7e22ce] to-[#0f172a] p-1.5">
                <span className="mx-auto h-1 w-5 rounded-full bg-black/70" />
                <div className="text-center">
                  <p className="text-[9px] font-bold tracking-tight text-white">10:08</p>
                  <p className="text-[5px] text-white/70">Wed, Jan 29</p>
                </div>
                <div className="h-6 rounded-t-lg bg-gradient-to-t from-[#1e1b4b] to-transparent" />
              </div>
            </div>

            {/* Phone 2 (mid left) */}
            <div className="relative -mr-3 z-10 h-40 w-20 -rotate-6 overflow-hidden rounded-[16px] border border-white/30 bg-[#090d24] p-1 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1.5">
              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[12px] bg-gradient-to-b from-[#4a044e] via-[#be185d] to-[#1e1b4b] p-1.5">
                <div className="flex items-center justify-between px-1">
                  <span className="text-[5px] font-semibold text-white/80">5G</span>
                  <span className="h-1.5 w-6 rounded-full bg-black/80" />
                  <span className="h-1 w-2 rounded-sm bg-emerald-400" />
                </div>
                <div className="text-center">
                  <p className="text-[11px] font-bold tracking-tight text-white">10:08</p>
                  <p className="text-[6px] text-pink-100/80">Neon Pulse</p>
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-black/30 p-1 backdrop-blur-sm">
                  <span className="grid h-3.5 place-items-center rounded bg-[#852bff]/80 text-white"><Palette size={7} /></span>
                  <span className="grid h-3.5 place-items-center rounded bg-[#00d9ff]/70 text-white"><ImageIcon size={7} /></span>
                  <span className="grid h-3.5 place-items-center rounded bg-[#ed16e9]/75 text-white"><Music2 size={7} /></span>
                </div>
              </div>
            </div>

            {/* Phone 3 (hero center) */}
            <div className="relative z-20 h-48 w-24 overflow-hidden rounded-[18px] border-2 border-white/35 bg-[#070b1e] p-1 shadow-[0_20px_45px_rgba(0,0,0,0.75)] transition-transform duration-500 group-hover:-translate-y-2">
              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[13px] bg-gradient-to-b from-[#1e1b4b] via-[#7c3aed] to-[#ec4899] p-2">
                <div className="flex items-center justify-between px-0.5">
                  <span className="text-[6px] font-semibold text-white/85">10:08</span>
                  <span className="h-2 w-7 rounded-full bg-black/85" />
                  <span className="h-1.5 w-2.5 rounded-sm bg-white/80" />
                </div>
                <div className="text-center">
                  <p className="text-[15px] font-extrabold leading-none tracking-tight text-white drop-shadow">10:08</p>
                  <p className="mt-0.5 text-[6px] font-medium text-white/85">Wed, Jan 29</p>
                </div>
                <div className="space-y-1.5">
                  <div className="grid grid-cols-3 gap-1">
                    <span className="grid h-4 place-items-center rounded-md bg-white/20 text-white backdrop-blur"><ImageIcon size={8} /></span>
                    <span className="grid h-4 place-items-center rounded-md bg-[#00d9ff]/45 text-white backdrop-blur"><Palette size={8} /></span>
                    <span className="grid h-4 place-items-center rounded-md bg-[#ed16e9]/50 text-white backdrop-blur"><Layers size={8} /></span>
                  </div>
                  <div className="flex items-center justify-around rounded-lg bg-black/35 py-1 backdrop-blur-md">
                    <span className="h-2.5 w-2.5 rounded-full bg-[#00d9ff]/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-[#ed16e9]/80" />
                    <span className="h-2.5 w-2.5 rounded-full bg-white/80" />
                  </div>
                </div>
              </div>
            </div>

            {/* Phone 4 (right, tilted) */}
            <div className="relative -ml-3 z-10 h-40 w-20 rotate-6 overflow-hidden rounded-[16px] border border-white/25 bg-[#090d24] p-1 shadow-2xl transition-transform duration-500 group-hover:-translate-y-1.5">
              <div className="relative flex h-full w-full flex-col justify-between overflow-hidden rounded-[12px] bg-gradient-to-b from-[#0f172a] via-[#4c1d95] to-[#db2777] p-1.5">
                <span className="mx-auto h-1.5 w-6 rounded-full bg-black/80" />
                <div className="text-center">
                  <p className="text-[11px] font-bold text-white">10:08</p>
                  <p className="text-[5.5px] text-cyan-200/80">Glass Icons</p>
                </div>
                <div className="grid grid-cols-3 gap-1 rounded-lg bg-white/10 p-1 backdrop-blur">
                  <span className="h-2.5 rounded bg-white/30" />
                  <span className="h-2.5 rounded bg-cyan-300/50" />
                  <span className="h-2.5 rounded bg-pink-300/50" />
                  <span className="h-2.5 rounded bg-purple-300/50" />
                  <span className="h-2.5 rounded bg-white/30" />
                  <span className="h-2.5 rounded bg-cyan-300/50" />
                </div>
              </div>
            </div>
          </div>

          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setSlideIndex((i) => (i + 1) % featuredSlides.length)}
            className="relative z-10 hidden h-8 w-8 shrink-0 items-center justify-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition hover:bg-black/60 sm:inline-flex"
          >
            <ChevronRight size={16} />
          </button>
        </div>

        <div className="mt-2.5 flex items-center justify-center gap-1.5">
          {featuredSlides.map((slide, idx) => (
            <button
              key={slide.title}
              type="button"
              aria-label={`Go to slide ${idx + 1}`}
              onClick={() => setSlideIndex(idx)}
              className={`h-1.5 rounded-full transition-all ${
                idx === slideIndex ? "w-4 bg-[#ed16e9]" : "w-1.5 bg-white/25 hover:bg-white/50"
              }`}
            />
          ))}
        </div>
      </div>

      {/* Trending Now — display-only auto smooth scroll */}
      <section className="mb-8" aria-label="Trending Now">
        <div className="mb-3 flex items-center justify-between">
          <h2 className="inline-flex items-center gap-2 text-base font-bold text-white">
            <Flame size={17} className="text-[#ff62d0]" aria-hidden="true" />
            Trending Now
          </h2>
        </div>

        <div className="vignify-trending-scroll overflow-hidden">
          <div className="vignify-trending-track">
            {(() => {
              const baseCards = [
                ...trendingWallpapers.map((w) => ({
                  id: w.id,
                  title: w.title,
                  sub: w.style || "Wallpaper",
                  src: `/api/wallpapers/${w.id}/image`,
                })),
                { id: "tr-1", title: "Sunset Peaks 4K", sub: "@naturearts", src: "https://images.unsplash.com/photo-1519681393784-d120267933ba?auto=format&fit=crop&w=500&q=80" },
                { id: "tr-2", title: "Neon City", sub: "@pixelverse", src: "https://images.unsplash.com/photo-1519608487953-e999c86e7455?auto=format&fit=crop&w=500&q=80" },
                { id: "tr-3", title: "Fluid Gradient", sub: "@designhub", src: "https://images.unsplash.com/photo-1557683316-973673baf926?auto=format&fit=crop&w=500&q=80" },
                { id: "tr-4", title: "Forest Mist", sub: "@wildlooks", src: "https://images.unsplash.com/photo-1470770841072-f978cf4d019e?auto=format&fit=crop&w=500&q=80" },
                { id: "tr-5", title: "Cosmic Nebula", sub: "@spaceart", src: "https://images.unsplash.com/photo-1462331940025-496dfbfc7564?auto=format&fit=crop&w=500&q=80" },
                { id: "tr-6", title: "Ocean Pulse", sub: "@deepblue", src: "https://images.unsplash.com/photo-1518837695005-2083093ee35b?auto=format&fit=crop&w=500&q=80" },
              ];
              const half = [...baseCards, ...baseCards];
              return [
                ...half.map((c, idx) => ({ ...c, key: `a-${idx}-${c.id}` })),
                ...half.map((c, idx) => ({ ...c, key: `b-${idx}-${c.id}` })),
              ].map((card) => (
                <div
                  key={card.key}
                  className="w-36 shrink-0 overflow-hidden rounded-xl border border-indigo-400/20 bg-[#0b122a]/85"
                >
                  <div className="relative aspect-[16/10] overflow-hidden">
                    <Image
                      src={card.src}
                      alt={card.title}
                      fill
                      unoptimized
                      className="object-cover"
                    />
                  </div>
                  <div className="p-2">
                    <p className="truncate text-[11px] font-semibold text-white">{card.title}</p>
                    <p className="truncate text-[10px] text-slate-400">{card.sub}</p>
                  </div>
                </div>
              ));
            })()}
          </div>
        </div>
      </section>

      {/* Explore by Category */}
      <section className="mb-8" aria-label="Explore by Category">
        <h2 className="mb-3 text-base font-bold text-white">Explore by Category</h2>
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {exploreCategories.map(({ name, count, href, Icon }) => (
            <Link
              key={name}
              href={href}
              className="flex items-center justify-between rounded-xl border border-indigo-400/20 bg-[#0b122a]/80 px-3.5 py-3 transition hover:border-[#852bff]/60 hover:bg-[#131c3d] active:scale-[0.98]"
            >
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-8 w-8 items-center justify-center rounded-lg bg-[#852bff]/20 text-[#00d9ff]">
                  <Icon size={16} aria-hidden="true" />
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">{name}</p>
                  <p className="text-[11px] text-slate-400">{count}</p>
                </div>
              </div>
              <ArrowRight size={13} className="text-slate-400" aria-hidden="true" />
            </Link>
          ))}
        </div>
      </section>
    </>
  );
}

type Props = {
  initialQuery: string;
  initialStyle: ContentStyle | "";
  initialPrice: "free" | "paid" | "";
  initialSort: PublicWallpaperSort;
};

export function ExploreFilters({
  initialQuery,
  initialStyle,
  initialPrice,
  initialSort,
}: Props) {
  const router = useRouter();
  const [search, setSearch] = useState(initialQuery);
  const [style, setStyle] = useState<ContentStyle | "">(initialStyle);
  const [price, setPrice] = useState<"free" | "paid" | "">(initialPrice);
  const [sort, setSort] = useState<PublicWallpaperSort>(initialSort);

  function navigate(next: {
    q?: string;
    style?: ContentStyle | "";
    price?: "free" | "paid" | "";
    sort?: PublicWallpaperSort;
  }) {
    const params = new URLSearchParams();
    const nextQ = (next.q ?? search).trim();
    const nextStyle = next.style ?? style;
    const nextPrice = next.price ?? price;
    const nextSort = next.sort ?? sort;

    if (nextQ) params.set("q", nextQ);
    if (nextStyle) params.set("style", nextStyle);
    if (nextPrice) params.set("price", nextPrice);
    if (nextSort !== "latest") params.set("sort", nextSort);

    const qs = params.toString();
    router.push(qs ? `/explore?${qs}` : "/explore");
  }

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    navigate({});
  }

  return (
    <div className="mb-8 space-y-4">
      <form onSubmit={handleSubmit} className="flex flex-wrap items-center gap-3">
        <div className="relative min-w-[220px] flex-1">
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search wallpapers by title..."
            aria-label="Search wallpapers by title"
            className="h-11 w-full rounded-xl border border-indigo-400/25 bg-[#0b1530]/85 px-4 text-sm text-white placeholder:text-slate-400 focus:border-[#00d9ff] focus:outline-none"
          />
        </div>

        <select
          value={style}
          aria-label="Filter by style"
          onChange={(e) => {
            const val = e.target.value as ContentStyle | "";
            setStyle(val);
            navigate({ style: val });
          }}
          className="h-11 rounded-xl border border-indigo-400/25 bg-[#0b1530]/85 px-3 text-sm text-white focus:border-[#00d9ff] focus:outline-none"
        >
          <option value="">All styles</option>
          {CONTENT_STYLES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>

        <select
          value={price}
          aria-label="Filter by price"
          onChange={(e) => {
            const val = e.target.value as "free" | "paid" | "";
            setPrice(val);
            navigate({ price: val });
          }}
          className="h-11 rounded-xl border border-indigo-400/25 bg-[#0b1530]/85 px-3 text-sm text-white focus:border-[#00d9ff] focus:outline-none"
        >
          <option value="">All prices</option>
          <option value="free">Free</option>
          <option value="paid">Paid</option>
        </select>

        <select
          value={sort}
          aria-label="Sort wallpapers"
          onChange={(e) => {
            const val = e.target.value as PublicWallpaperSort;
            setSort(val);
            navigate({ sort: val });
          }}
          className="h-11 rounded-xl border border-indigo-400/25 bg-[#0b1530]/85 px-3 text-sm text-white focus:border-[#00d9ff] focus:outline-none"
        >
          {sortOptions.map((opt) => (
            <option key={opt.value} value={opt.value}>
              {opt.label}
            </option>
          ))}
        </select>

        <button
          type="submit"
          className="h-11 rounded-xl bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-5 text-sm font-semibold text-white transition hover:brightness-110 active:scale-95"
        >
          Apply
        </button>
      </form>
    </div>
  );
}
