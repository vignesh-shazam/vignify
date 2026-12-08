"use client";

import { useState, type FormEvent } from "react";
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
    image: "/images/landing/hero-phones.png",
  },
  {
    eyebrow: "4K AMOLED Drop",
    title: "Neon Nebula Wallpapers",
    description: "Crisp high-contrast wallpapers tuned for OLED displays.",
    ctaLabel: "Browse Wallpapers",
    ctaHref: "/explore/wallpapers",
    image: "/images/landing/category-wallpapers.png",
  },
  {
    eyebrow: "Icon Studio",
    title: "Prism & Glass Icon Packs",
    description: "Consistent adaptive icon packs crafted by top creators.",
    ctaLabel: "Explore Icons",
    ctaHref: "/explore/icon-packs",
    image: "/images/landing/category-icons.png",
  },
  {
    eyebrow: "Audio & Widgets",
    title: "Ringtones & HUD Controls",
    description: "Clean notification chimes and glassmorphism widgets.",
    ctaLabel: "Explore Widgets",
    ctaHref: "/explore/widgets",
    image: "/images/landing/category-widgets.png",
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

  async function handleLogout() {
    try {
      const supabase = createBrowserSupabaseClient();
      await supabase.auth.signOut();
    } catch {
      // Ignore sign-out errors
    }
    router.push("/");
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

      {/* Featured Themes Collection Carousel */}
      <div className="mb-8">
        <div className="relative flex flex-col items-start justify-between gap-6 overflow-hidden rounded-2xl border border-indigo-400/25 bg-gradient-to-r from-[#23104c] via-[#401674] to-[#1a2259] p-6 sm:flex-row sm:items-center sm:px-12">
          <button
            type="button"
            aria-label="Previous slide"
            onClick={() =>
              setSlideIndex((i) => (i - 1 + featuredSlides.length) % featuredSlides.length)
            }
            className="absolute left-3 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white transition hover:bg-black/60 sm:inline-flex"
          >
            <ChevronLeft size={16} />
          </button>

          <div className="max-w-md">
            <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#67e8f9]">
              <Sparkles size={14} aria-hidden="true" /> {activeSlide.eyebrow}
            </span>
            <h2 className="mt-1.5 text-2xl font-bold text-white">
              {activeSlide.title}
            </h2>
            <p className="mt-1.5 text-xs leading-relaxed text-slate-200/80 sm:text-sm">
              {activeSlide.description}
            </p>
            <Link
              href={activeSlide.ctaHref}
              className="mt-4 inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#852bff] to-[#ed16e9] px-4 py-2 text-xs font-semibold text-white shadow-[0_8px_20px_rgba(133,43,255,0.4)] transition hover:brightness-110 active:scale-95"
            >
              {activeSlide.ctaLabel} <ArrowRight size={14} aria-hidden="true" />
            </Link>
          </div>

          <div className="relative h-36 w-full shrink-0 overflow-hidden rounded-xl sm:w-72">
            <Image
              src={activeSlide.image}
              alt={activeSlide.title}
              fill
              unoptimized
              className="object-contain"
            />
          </div>

          <button
            type="button"
            aria-label="Next slide"
            onClick={() => setSlideIndex((i) => (i + 1) % featuredSlides.length)}
            className="absolute right-3 top-1/2 z-10 hidden h-8 w-8 -translate-y-1/2 items-center justify-center rounded-full border border-white/15 bg-black/35 text-white transition hover:bg-black/60 sm:inline-flex"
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
