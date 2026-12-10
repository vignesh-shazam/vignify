"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  Box,
  Check,
  ChevronRight,
  Crown,
  Droplet,
  Globe,
  Heart,
  Layers3,
  LayoutGrid,
  Leaf,
  List,
  Loader2,
  MoreVertical,
  Orbit,
  Pause,
  Play,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  User,
  X,
} from "lucide-react";
import type { PublicCategoryContentItem } from "@/lib/public-content";
import {
  CURATED_LIVE_WALLPAPERS,
  mapPublicLiveWallpaperToCatalogItem,
  type CatalogLiveWallpaperItem,
  type LiveWallpaperAccentTone,
  type LiveWallpaperCategoryKey,
  type LiveWallpaperDeviceFilter,
  type LiveWallpaperQualityFilter,
  type LiveWallpaperResolutionFilter,
  type LiveWallpaperTierFilter,
} from "@/lib/live-wallpapers-catalog";
import { formatCompactCount } from "@/lib/wallpapers-catalog";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";
import { ExploreTopBar, type ExploreViewer } from "../explore-client";

type DayLiveTile = {
  id: string;
  label: Exclude<LiveWallpaperCategoryKey, "All"> | "More";
  imageSrc: string;
  kind:
    | "nature"
    | "scifi"
    | "fantasy"
    | "abstract"
    | "anime"
    | "space"
    | "3d"
    | "more";
};

const LIVE_OF_DAY_TILES: readonly DayLiveTile[] = [
  {
    id: "lod-nature",
    label: "Nature",
    imageSrc: "/images/landing/sunset-peaks.jpg",
    kind: "nature",
  },
  {
    id: "lod-scifi",
    label: "Sci-Fi",
    imageSrc: "/images/live-wallpapers/tile-scifi.jpg",
    kind: "scifi",
  },
  {
    id: "lod-fantasy",
    label: "Fantasy",
    imageSrc: "/images/live-wallpapers/tile-fantasy.jpg",
    kind: "fantasy",
  },
  {
    id: "lod-abstract",
    label: "Abstract",
    imageSrc: "/images/landing/cosmic-waves.jpg",
    kind: "abstract",
  },
  {
    id: "lod-anime",
    label: "Anime",
    imageSrc: "/images/themes/anime-crimson.jpg",
    kind: "anime",
  },
  {
    id: "lod-space",
    label: "Space",
    imageSrc: "/images/landing/dark-galaxy.jpg",
    kind: "space",
  },
  {
    id: "lod-3d",
    label: "3D",
    imageSrc: "/images/themes/glass-cubes.jpg",
    kind: "3d",
  },
  {
    id: "lod-more",
    label: "More",
    imageSrc: "/images/live-wallpapers/digital-tunnel.jpg",
    kind: "more",
  },
];

const CATEGORY_OPTIONS: readonly LiveWallpaperCategoryKey[] = [
  "All",
  "Nature",
  "Sci-Fi",
  "Fantasy",
  "Abstract",
  "Anime",
  "Space",
  "3D",
];

const RESOLUTION_OPTIONS: readonly {
  value: LiveWallpaperResolutionFilter;
  label: string;
}[] = [
  { value: "all", label: "Resolution: Any" },
  { value: "4K 60fps", label: "4K 60fps" },
  { value: "4K 30fps", label: "4K 30fps" },
  { value: "FHD+ 120Hz", label: "FHD+ 120Hz" },
  { value: "WQHD+ AMOLED", label: "WQHD+ AMOLED" },
];

const QUALITY_OPTIONS: readonly {
  value: LiveWallpaperQualityFilter;
  label: string;
}[] = [
  { value: "all", label: "Quality: Any" },
  { value: "OLED Loop", label: "OLED Loop" },
  { value: "HDR10+", label: "HDR10+" },
  { value: "Gyro Parallax", label: "Gyro Parallax" },
  { value: "Ultra Fluid", label: "Ultra Fluid" },
];

const DEVICE_OPTIONS: readonly {
  value: LiveWallpaperDeviceFilter;
  label: string;
}[] = [
  { value: "all", label: "Device: Any" },
  { value: "Universal Android", label: "Universal Android" },
  { value: "Samsung One UI", label: "Samsung One UI" },
  { value: "Xiaomi HyperOS", label: "Xiaomi HyperOS" },
  { value: "Pixel Material You", label: "Pixel Material You" },
];

const TIER_OPTIONS: readonly {
  value: LiveWallpaperTierFilter;
  label: string;
}[] = [
  { value: "all", label: "Type: Free & Premium" },
  { value: "free", label: "Type: Free Only" },
  { value: "premium", label: "Type: Premium Only" },
];

const ACCENT_CHIPS: readonly {
  value: "all" | LiveWallpaperAccentTone;
  label: string;
  swatchClass: string;
}[] = [
  {
    value: "all",
    label: "All Colors",
    swatchClass:
      "bg-gradient-to-br from-fuchsia-500 via-cyan-400 to-emerald-400",
  },
  { value: "violet", label: "Neon Violet", swatchClass: "bg-fuchsia-500" },
  { value: "cyan", label: "Ocean Cyan", swatchClass: "bg-cyan-400" },
  { value: "emerald", label: "Nature Emerald", swatchClass: "bg-emerald-400" },
  { value: "rose", label: "Sakura & Anime", swatchClass: "bg-rose-500" },
  { value: "indigo", label: "Cosmic Night", swatchClass: "bg-indigo-400" },
  { value: "amber", label: "Dragon Gold", swatchClass: "bg-amber-400" },
];

const PAGE_SIZE = 10;

function DayTileIcon({ kind }: { kind: DayLiveTile["kind"] }) {
  switch (kind) {
    case "nature":
      return <Leaf size={17} aria-hidden="true" />;
    case "scifi":
      return <Orbit size={17} aria-hidden="true" />;
    case "fantasy":
      return <Sparkles size={17} aria-hidden="true" />;
    case "abstract":
      return <Droplet size={17} aria-hidden="true" />;
    case "anime":
      return <Box size={17} aria-hidden="true" />;
    case "space":
      return <Globe size={17} aria-hidden="true" />;
    case "3d":
      return <Layers3 size={17} aria-hidden="true" />;
    case "more":
      return <LayoutGrid size={17} aria-hidden="true" />;
  }
}

type LiveWallpapersCatalogClientProps = {
  viewer: ExploreViewer;
  initialLiveWallpapers: PublicCategoryContentItem[];
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
};

export function LiveWallpapersCatalogClient({
  viewer,
  initialLiveWallpapers,
  pageTitle = "Live Wallpapers",
  pageDescription = "Bring your screen to life with stunning animated live wallpapers.",
  activeNav = "Live Wallpapers",
}: LiveWallpapersCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<LiveWallpaperCategoryKey>("All");
  const [resolutionFilter, setResolutionFilter] =
    useState<LiveWallpaperResolutionFilter>("all");
  const [qualityFilter, setQualityFilter] =
    useState<LiveWallpaperQualityFilter>("all");
  const [deviceFilter, setDeviceFilter] =
    useState<LiveWallpaperDeviceFilter>("all");
  const [tierFilter, setTierFilter] = useState<LiveWallpaperTierFilter>("all");
  const [accentFilter, setAccentFilter] = useState<
    "all" | LiveWallpaperAccentTone
  >("all");
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [playingIds, setPlayingIds] = useState<Record<string, boolean>>({});
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>(
    {},
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] =
    useState<CatalogLiveWallpaperItem | null>(null);
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fxSeqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  function pushToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function togglePlayLoop(item: CatalogLiveWallpaperItem) {
    setPlayingIds((prev) => {
      const next = !prev[item.id];
      return { ...prev, [item.id]: next };
    });
  }

  function toggleLike(item: CatalogLiveWallpaperItem) {
    const next = !likedIds[item.id];
    const mode: "like" | "unlike" = next ? "like" : "unlike";
    const nextSeq = ++fxSeqRef.current;

    setLikedIds((prev) => ({ ...prev, [item.id]: next }));
    setBurstId(item.id);
    setCenterFx((prev) => ({ ...prev, [item.id]: { mode, seq: nextSeq } }));

    window.setTimeout(() => {
      setBurstId((prev) => (prev === item.id ? null : prev));
    }, 420);

    window.setTimeout(() => {
      setCenterFx((prev) => {
        if (prev[item.id]?.seq !== nextSeq) return prev;
        const copy = { ...prev };
        delete copy[item.id];
        return copy;
      });
    }, 900);
  }

  function handleSaveLiveWallpaper(item: CatalogLiveWallpaperItem) {
    setOpenMenuId(null);
    pushToast(
      item.isPremium
        ? `Preview loop saved for ${item.title} (${item.resolution})`
        : `Saved ${item.title} (${item.resolution} · ${item.fpsLabel})`,
    );
  }

  async function handleCopyShare(item: CatalogLiveWallpaperItem) {
    setOpenMenuId(null);
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast(`Copied ${item.title} link!`);
    } catch {
      pushToast("Ready to share");
    }
  }

  function resetAllFilters() {
    setSearchQuery("");
    setSelectedCategory("All");
    setResolutionFilter("all");
    setQualityFilter("all");
    setDeviceFilter("all");
    setTierFilter("all");
    setAccentFilter("all");
  }

  const liveMapped = useMemo(
    () => initialLiveWallpapers.map(mapPublicLiveWallpaperToCatalogItem),
    [initialLiveWallpapers],
  );

  const q = searchQuery.trim().toLowerCase();
  const hasAnyFilter =
    Boolean(q) ||
    selectedCategory !== "All" ||
    resolutionFilter !== "all" ||
    qualityFilter !== "all" ||
    deviceFilter !== "all" ||
    tierFilter !== "all" ||
    accentFilter !== "all";

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (resolutionFilter !== "all" ? 1 : 0) +
    (qualityFilter !== "all" ? 1 : 0) +
    (deviceFilter !== "all" ? 1 : 0) +
    (tierFilter !== "all" ? 1 : 0) +
    (accentFilter !== "all" ? 1 : 0);

  const combinedLiveWallpapers = useMemo(
    () => [...liveMapped, ...CURATED_LIVE_WALLPAPERS],
    [liveMapped],
  );

  const filteredLiveWallpapers = useMemo(() => {
    return combinedLiveWallpapers.filter((item) => {
      if (
        selectedCategory !== "All" &&
        !item.tags.includes(selectedCategory)
      ) {
        return false;
      }
      if (resolutionFilter !== "all" && item.resolution !== resolutionFilter) {
        return false;
      }
      if (qualityFilter !== "all" && item.quality !== qualityFilter) {
        return false;
      }
      if (deviceFilter !== "all" && item.device !== deviceFilter) {
        return false;
      }
      if (tierFilter === "free" && item.isPremium) return false;
      if (tierFilter === "premium" && !item.isPremium) return false;
      if (accentFilter !== "all" && item.accentTone !== accentFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${item.title} ${item.subtitle} ${item.creator} ${item.resolution} ${item.quality} ${item.device} ${item.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    combinedLiveWallpapers,
    selectedCategory,
    resolutionFilter,
    qualityFilter,
    deviceFilter,
    tierFilter,
    accentFilter,
    q,
  ]);

  const effectiveVisibleCount = Math.min(
    visibleCount,
    filteredLiveWallpapers.length,
  );
  const visibleLiveWallpapers = useMemo(
    () => filteredLiveWallpapers.slice(0, effectiveVisibleCount),
    [filteredLiveWallpapers, effectiveVisibleCount],
  );
  const hasMoreToShow =
    visibleLiveWallpapers.length < filteredLiveWallpapers.length;

  const loadMoreLiveWallpapers = useCallback(() => {
    if (!hasMoreToShow || isLoadingMore) return;
    setIsLoadingMore(true);
    window.setTimeout(() => {
      setVisibleCount((prev) => prev + PAGE_SIZE);
      setIsLoadingMore(false);
    }, 380);
  }, [hasMoreToShow, isLoadingMore]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMoreToShow) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          loadMoreLiveWallpapers();
        }
      },
      { rootMargin: "180px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMoreToShow, loadMoreLiveWallpapers]);

  return (
    <div className="relative flex min-w-0 flex-1 flex-col">
      <ExploreTopBar
        viewer={viewer}
        activeNav={activeNav}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setVisibleCount(PAGE_SIZE);
        }}
      />

      <main className="relative mx-auto w-full max-w-[1380px] flex-1 px-4 pb-16 pt-4 sm:px-7">
        {/* Atmospheric Cosmic Planet Hero Backdrop */}
        <div
          aria-hidden="true"
          className="v-live-hero-backdrop pointer-events-none absolute -top-2 right-0 h-[320px] w-full overflow-hidden rounded-b-3xl opacity-75"
        >
          <div className="relative ml-auto h-full w-full max-w-[820px]">
            <Image
              src="/images/live-wallpapers/hero-cosmos.jpg"
              alt=""
              fill
              priority
              sizes="820px"
              className="object-cover object-right"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#050514] via-[#050514]/45 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#050514] via-transparent to-[#050514]/65" />
          </div>
        </div>

        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="relative z-10 mb-3 flex items-center gap-1.5 text-xs text-slate-400"
        >
          <Link
            href="/explore"
            className="v-exp-breadcrumb-link transition hover:text-white"
          >
            Explore
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="v-exp-breadcrumb-current font-semibold text-white">
            Live Wallpapers
          </span>
        </nav>

        {/* Page Title & Subtitle */}
        <header className="v-exp-rise relative z-10 mb-6 flex items-start gap-3.5">
          <div className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-fuchsia-400/35 bg-fuchsia-500/15 text-[#f472b6] shadow-[0_0_26px_rgba(236,72,153,0.45)]">
            <Play
              size={22}
              className="translate-x-[1px] fill-current/25"
              strokeWidth={2.2}
              aria-hidden="true"
            />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[32px]">
              {pageTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-300/85">{pageDescription}</p>
          </div>
        </header>

        {/* Live Wallpapers of the Day — Single Horizontal Row */}
        <section
          aria-label="Live Wallpapers of the Day"
          className="v-exp-rise v-exp-d1 relative z-10 mb-6"
        >
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-white sm:text-[17px]">
            <span className="grid h-6 w-6 place-items-center rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/15 text-[#e879f9]">
              <Star size={14} aria-hidden="true" />
            </span>
            <span>Live Wallpapers of the Day</span>
          </h2>

          <div className="grid grid-flow-col auto-cols-[minmax(136px,1fr)] gap-3 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {LIVE_OF_DAY_TILES.map((tile) => {
              const isMoreTile = tile.label === "More";
              const isSelected =
                !isMoreTile && selectedCategory === tile.label;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    if (tile.label === "More") {
                      setFilterDrawerOpen((prev) => !prev);
                      return;
                    }
                    const categoryLabel = tile.label;
                    setSelectedCategory((prev) =>
                      prev === categoryLabel ? "All" : categoryLabel,
                    );
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`v-exp-card v-exp-flash-btn group relative flex h-[106px] w-full flex-col items-center justify-end overflow-hidden rounded-[18px] text-center transition ${
                    isSelected
                      ? "border-[#e879f9]/85 shadow-[0_0_26px_rgba(217,70,239,0.5)]"
                      : ""
                  }`}
                >
                  <Image
                    src={tile.imageSrc}
                    alt={tile.label}
                    fill
                    sizes="180px"
                    className={`object-cover transition-transform duration-500 group-hover:scale-110 ${
                      isMoreTile ? "opacity-45" : ""
                    }`}
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050614]/92 via-[#090b22]/30 to-transparent" />
                  <div className="relative z-10 flex flex-col items-center gap-1 pb-2.5">
                    <span className="grid h-7 w-7 place-items-center rounded-full border border-white/25 bg-black/35 text-white backdrop-blur-md">
                      <DayTileIcon kind={tile.kind} />
                    </span>
                    <span className="v-exp-overlay-text text-[12px] font-semibold tracking-wide text-white">
                      {tile.label}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filter Toolbar (No Sort Dropdown) */}
        <section
          aria-label="Live wallpaper filters"
          className="v-exp-rise v-exp-d2 relative z-10 mb-6 rounded-2xl border border-purple-400/20 bg-[#0d1026]/85 p-2 shadow-[0_14px_38px_rgba(5,4,18,0.65)] backdrop-blur-xl"
        >
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                aria-expanded={filterDrawerOpen}
                onClick={() => setFilterDrawerOpen((prev) => !prev)}
                className={`v-exp-flash-btn inline-flex items-center gap-2 rounded-xl px-4 py-2 text-xs font-bold transition ${
                  filterDrawerOpen || activeFilterCount > 0
                    ? "bg-gradient-to-r from-[#8b5cf6] via-[#a855f7] to-[#ec4899] text-white shadow-[0_0_24px_rgba(168,85,247,0.58)]"
                    : "bg-gradient-to-r from-[#7c3aed] to-[#c026d3] text-white shadow-[0_0_18px_rgba(168,85,247,0.45)]"
                }`}
              >
                <SlidersHorizontal size={14} aria-hidden="true" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/25 px-1 text-[10px]">
                    {activeFilterCount}
                  </span>
                )}
              </button>

              <div className="h-5 w-px bg-white/10 max-sm:hidden" />

              <select
                aria-label="Filter by category"
                value={selectedCategory}
                onChange={(e) => {
                  setSelectedCategory(
                    e.target.value as LiveWallpaperCategoryKey,
                  );
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {CATEGORY_OPTIONS.map((cat) => (
                  <option key={cat} value={cat}>
                    {cat === "All" ? "Category: All" : cat}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by resolution"
                value={resolutionFilter}
                onChange={(e) => {
                  setResolutionFilter(
                    e.target.value as LiveWallpaperResolutionFilter,
                  );
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {RESOLUTION_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by quality"
                value={qualityFilter}
                onChange={(e) => {
                  setQualityFilter(
                    e.target.value as LiveWallpaperQualityFilter,
                  );
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {QUALITY_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by device"
                value={deviceFilter}
                onChange={(e) => {
                  setDeviceFilter(e.target.value as LiveWallpaperDeviceFilter);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {DEVICE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by free or premium"
                value={tierFilter}
                onChange={(e) => {
                  setTierFilter(e.target.value as LiveWallpaperTierFilter);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {TIER_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>
            </div>

            <div className="flex items-center gap-1.5">
              <button
                type="button"
                aria-label="Grid view"
                aria-pressed={viewMode === "grid"}
                onClick={() => setViewMode("grid")}
                className={`v-exp-flash-btn grid h-9 w-9 place-items-center rounded-xl transition ${
                  viewMode === "grid"
                    ? "bg-gradient-to-br from-[#9333ea] to-[#ec4899] text-white shadow-[0_0_20px_rgba(168,85,247,0.6)]"
                    : "border border-white/10 bg-[#121633] text-slate-400 hover:text-white"
                }`}
              >
                <LayoutGrid size={16} aria-hidden="true" />
              </button>
              <button
                type="button"
                aria-label="List view"
                aria-pressed={viewMode === "list"}
                onClick={() => setViewMode("list")}
                className={`v-exp-flash-btn grid h-9 w-9 place-items-center rounded-xl transition ${
                  viewMode === "list"
                    ? "bg-gradient-to-br from-[#9333ea] to-[#ec4899] text-white shadow-[0_0_20px_rgba(168,85,247,0.6)]"
                    : "border border-white/10 bg-[#121633] text-slate-400 hover:text-white"
                }`}
              >
                <List size={16} aria-hidden="true" />
              </button>
            </div>
          </div>

          {filterDrawerOpen && (
            <div className="mt-3 border-t border-white/10 pt-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2">
                <span className="text-[11px] font-semibold uppercase tracking-wider text-purple-300/80">
                  Live Wallpaper Atmosphere & Color Tone
                </span>
                {hasAnyFilter && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="inline-flex items-center gap-1 rounded-full border border-fuchsia-400/35 bg-fuchsia-500/15 px-3 py-1 text-[11px] font-semibold text-fuchsia-200 transition hover:bg-fuchsia-500/25"
                  >
                    <X size={12} aria-hidden="true" />
                    Reset Filters
                  </button>
                )}
              </div>

              <div className="flex flex-wrap gap-2">
                {ACCENT_CHIPS.map((chip) => {
                  const active = accentFilter === chip.value;
                  return (
                    <button
                      key={chip.value}
                      type="button"
                      onClick={() => {
                        setAccentFilter(chip.value);
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-xs font-medium transition ${
                        active
                          ? "border-[#e879f9]/80 bg-purple-500/30 text-white shadow-[0_0_16px_rgba(217,70,239,0.4)]"
                          : "border-white/12 bg-[#141838] text-slate-300 hover:border-purple-400/40 hover:text-white"
                      }`}
                    >
                      <span
                        className={`h-2.5 w-2.5 rounded-full ${chip.swatchClass}`}
                        aria-hidden="true"
                      />
                      <span>{chip.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}
        </section>

        {/* Live Wallpapers Grid / List */}
        {visibleLiveWallpapers.length === 0 ? (
          <div className="v-exp-card flex flex-col items-center justify-center rounded-[22px] px-6 py-16 text-center">
            <Play size={34} className="mb-3 text-[#c084fc]" aria-hidden="true" />
            <p className="text-base font-bold text-white">
              No live wallpapers match your active filters
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try clearing one of the resolution, quality, or device filters.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="v-exp-flash-btn mt-4 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] px-5 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]"
            >
              Show All Live Wallpapers
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleLiveWallpapers.map((item) => {
              const isPlaying = Boolean(playingIds[item.id]);
              const liked = Boolean(likedIds[item.id]);
              const isBursting = burstId === item.id;
              const activeCenterFx = centerFx[item.id];
              const isMenuOpen = openMenuId === item.id;

              return (
                <article
                  key={item.id}
                  onClick={() => setPreviewItem(item)}
                  className="v-exp-card group relative flex cursor-pointer flex-col overflow-visible rounded-[18px] p-2.5 transition hover:border-purple-400/45"
                >
                  {/* Video Loop Preview Window */}
                  <div className="relative aspect-[16/10.5] w-full overflow-hidden rounded-[13px]">
                    <Image
                      src={item.imageSrc}
                      alt={item.title}
                      fill
                      sizes="(max-width: 640px) 100vw, (max-width: 1024px) 33vw, 280px"
                      className={`object-cover transition-transform duration-700 ${
                        isPlaying
                          ? "v-live-wp-playing"
                          : "group-hover:scale-105"
                      }`}
                    />
                    <div className="pointer-events-none absolute inset-0 bg-gradient-to-b from-black/50 via-transparent to-black/55" />

                    {/* Top Overlay: Clickable @creator left, Free/Premium right */}
                    <div className="relative z-10 flex items-center justify-between gap-1.5 p-2">
                      <Link
                        href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="v-exp-overlay-text inline-flex min-w-0 items-center gap-1.5 rounded-full bg-black/40 px-2 py-0.5 text-[11px] font-medium text-white backdrop-blur-md transition hover:bg-purple-500/50"
                      >
                        <span
                          className={`grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[8.5px] font-bold text-white ${item.creatorAccent}`}
                        >
                          {item.creatorInitial}
                        </span>
                        <span className="truncate">{item.creator}</span>
                      </Link>

                      {item.isPremium ? (
                        <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[10px] font-semibold text-purple-100 backdrop-blur-md">
                          <Crown
                            size={10}
                            className="text-amber-400"
                            aria-hidden="true"
                          />
                          <span>Premium</span>
                        </span>
                      ) : (
                        <span className="shrink-0 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
                          Free
                        </span>
                      )}
                    </div>

                    {/* Centered Frosted Play / Pause Toggle */}
                    <button
                      type="button"
                      aria-label={
                        isPlaying
                          ? `Pause ${item.title} live preview`
                          : `Play ${item.title} live preview`
                      }
                      aria-pressed={isPlaying}
                      onClick={(e) => {
                        e.stopPropagation();
                        togglePlayLoop(item);
                      }}
                      className={`v-exp-flash-btn absolute left-1/2 top-1/2 z-10 grid h-11 w-11 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border backdrop-blur-md transition duration-200 hover:scale-110 active:scale-95 ${
                        isPlaying
                          ? "border-[#e879f9]/90 bg-purple-600/75 text-white shadow-[0_0_24px_rgba(217,70,239,0.75)]"
                          : "border-white/75 bg-black/40 text-white shadow-[0_6px_20px_rgba(0,0,0,0.45)]"
                      }`}
                    >
                      {isPlaying ? (
                        <Pause size={17} className="fill-current" />
                      ) : (
                        <Play
                          size={17}
                          className="translate-x-[1px] fill-current"
                        />
                      )}
                    </button>

                    {/* Active Loop Pill */}
                    {isPlaying && (
                      <span className="v-exp-overlay-text pointer-events-none absolute bottom-2 left-2 z-10 inline-flex items-center gap-1 rounded-full border border-fuchsia-400/50 bg-black/60 px-2 py-0.5 text-[9.5px] font-semibold text-fuchsia-200 backdrop-blur-md">
                        <span className="h-1.5 w-1.5 animate-ping rounded-full bg-fuchsia-400" />
                        <span>LIVE · {item.fpsLabel}</span>
                      </span>
                    )}

                    {/* Center Heart / Broken Heart Sand Drop */}
                    {activeCenterFx && (
                      <CenterLikeHeartBurst
                        key={`${item.id}-${activeCenterFx.seq}`}
                        mode={activeCenterFx.mode}
                      />
                    )}
                  </div>

                  {/* Title */}
                  <div className="mt-2.5 min-w-0 px-0.5">
                    <p className="truncate text-[13.5px] font-bold text-white">
                      {item.title}
                    </p>
                  </div>

                  {/* Footer: Like Count, Display-only Downloads, Overflow Menu */}
                  <div className="mt-2 flex items-center justify-between px-0.5 pt-0.5 text-[11.5px] text-slate-300">
                    <div className="flex items-center gap-3.5">
                      <button
                        type="button"
                        aria-label={`Like ${item.title}`}
                        aria-pressed={liked}
                        onClick={(e) => {
                          e.stopPropagation();
                          toggleLike(item);
                        }}
                        className={`inline-flex items-center gap-1 font-medium transition active:scale-90 ${
                          liked
                            ? "text-[#ec4899]"
                            : "text-slate-300 hover:text-[#f472b6]"
                        } ${isBursting ? "scale-125" : ""}`}
                      >
                        <Heart
                          size={14}
                          className={
                            liked
                              ? "fill-[#ec4899] text-[#ec4899]"
                              : "text-[#e879f9]"
                          }
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">
                          {formatCompactCount(
                            item.likesCount + (liked ? 1 : 0),
                          )}
                        </span>
                      </button>

                      {/* Display-only Download Count */}
                      <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                        <ArrowDownToLine
                          size={13}
                          className="text-slate-400"
                          aria-hidden="true"
                        />
                        <span className="tabular-nums">
                          {formatCompactCount(item.downloadsCount)}
                        </span>
                      </span>
                    </div>

                    <div
                      className="relative"
                      onClick={(e) => e.stopPropagation()}
                    >
                      <button
                        type="button"
                        aria-label={`More actions for ${item.title}`}
                        aria-expanded={isMenuOpen}
                        onClick={() =>
                          setOpenMenuId((prev) =>
                            prev === item.id ? null : item.id,
                          )
                        }
                        className="grid h-6 w-6 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <MoreVertical size={15} />
                      </button>

                      {isMenuOpen && (
                        <div className="absolute bottom-8 right-0 z-30 w-44 rounded-xl border border-purple-400/30 bg-[#0d1026]/95 p-1.5 text-xs shadow-2xl backdrop-blur-xl">
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setPreviewItem(item);
                            }}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition hover:bg-purple-500/20 hover:text-white"
                          >
                            <Play size={13} className="text-[#c084fc]" />
                            <span>Preview Live Loop</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveLiveWallpaper(item)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition hover:bg-purple-500/20 hover:text-white"
                          >
                            <ArrowDownToLine
                              size={13}
                              className="text-cyan-400"
                            />
                            <span>Save Live Wallpaper</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleCopyShare(item)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition hover:bg-purple-500/20 hover:text-white"
                          >
                            <Share2 size={13} className="text-pink-400" />
                            <span>Copy Link</span>
                          </button>
                          <Link
                            href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition hover:bg-purple-500/20 hover:text-white"
                          >
                            <User size={13} className="text-emerald-400" />
                            <span>View Creator</span>
                          </Link>
                        </div>
                      )}
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {visibleLiveWallpapers.map((item) => {
              const isPlaying = Boolean(playingIds[item.id]);
              const liked = Boolean(likedIds[item.id]);
              return (
                <article
                  key={item.id}
                  onClick={() => setPreviewItem(item)}
                  className="v-exp-card flex cursor-pointer flex-wrap items-center justify-between gap-4 rounded-[18px] p-3.5 transition hover:border-purple-400/45"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-xl">
                      <Image
                        src={item.imageSrc}
                        alt={item.title}
                        fill
                        sizes="160px"
                        className={`object-cover ${isPlaying ? "v-live-wp-playing" : ""}`}
                      />
                      <button
                        type="button"
                        aria-label={isPlaying ? "Pause loop" : "Play loop"}
                        onClick={(e) => {
                          e.stopPropagation();
                          togglePlayLoop(item);
                        }}
                        className="absolute left-1/2 top-1/2 grid h-8 w-8 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border border-white/75 bg-black/50 text-white backdrop-blur-md"
                      >
                        {isPlaying ? (
                          <Pause size={13} className="fill-current" />
                        ) : (
                          <Play
                            size={13}
                            className="translate-x-[0.5px] fill-current"
                          />
                        )}
                      </button>
                    </div>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <p className="truncate text-sm font-bold text-white">
                          {item.title}
                        </p>
                        {item.isPremium ? (
                          <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[10px] font-semibold text-purple-100">
                            <Crown size={10} className="text-amber-400" />
                            Premium · ₹{item.priceInr}
                          </span>
                        ) : (
                          <span className="rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[10px] font-semibold text-white">
                            Free
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-slate-400">
                        {item.subtitle} · {item.quality} · {item.device}
                      </p>
                      <Link
                        href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                        onClick={(e) => e.stopPropagation()}
                        className="mt-1 inline-block text-xs font-medium text-[#c084fc] hover:underline"
                      >
                        {item.creator}
                      </Link>
                    </div>
                  </div>

                  <div className="flex items-center gap-4 text-xs text-slate-300">
                    <button
                      type="button"
                      aria-label={`Like ${item.title}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        toggleLike(item);
                      }}
                      className="inline-flex items-center gap-1.5 font-medium transition hover:text-[#ec4899]"
                    >
                      <Heart
                        size={14}
                        className={
                          liked
                            ? "fill-[#ec4899] text-[#ec4899]"
                            : "text-[#e879f9]"
                        }
                      />
                      <span className="tabular-nums">
                        {formatCompactCount(item.likesCount + (liked ? 1 : 0))}
                      </span>
                    </button>
                    <span className="inline-flex items-center gap-1 font-semibold text-slate-300">
                      <ArrowDownToLine size={13} className="text-slate-400" />
                      <span className="tabular-nums">
                        {formatCompactCount(item.downloadsCount)}
                      </span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Infinite Scroll Sentinel */}
        <div
          ref={sentinelRef}
          className="mt-9 flex flex-col items-center justify-center gap-2 text-xs text-slate-400"
        >
          {isLoadingMore ? (
            <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#121633] px-4 py-2 text-purple-200">
              <Loader2 size={14} className="animate-spin text-[#c084fc]" />
              <span>Loading live wallpapers...</span>
            </span>
          ) : hasMoreToShow ? (
            <button
              type="button"
              onClick={loadMoreLiveWallpapers}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-slate-300 transition hover:border-purple-400/45 hover:text-white"
            >
              Scroll down to load more live wallpapers
            </button>
          ) : (
            visibleLiveWallpapers.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-slate-400">
                <Check size={13} className="text-emerald-400" />
                <span>No more live wallpapers to load</span>
              </span>
            )
          )}
        </div>
      </main>

      {/* Live Wallpaper Motion Preview Modal */}
      {previewItem && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
          onClick={() => setPreviewItem(null)}
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="v-exp-card w-full max-w-xl rounded-[24px] border border-purple-400/35 bg-[#0c0e22]/95 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.78)]"
          >
            <div className="mb-3 flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="text-lg font-extrabold text-white">
                    {previewItem.title}
                  </h3>
                  {previewItem.isPremium ? (
                    <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568] px-2.5 py-0.5 text-[10.5px] font-semibold text-purple-100">
                      <Crown size={11} className="text-amber-400" />
                      Premium · ₹{previewItem.priceInr}
                    </span>
                  ) : (
                    <span className="rounded-full border border-teal-300/30 bg-[#0d9488] px-2.5 py-0.5 text-[10.5px] font-semibold text-white">
                      Free
                    </span>
                  )}
                </div>
                <p className="mt-0.5 text-xs text-slate-400">
                  {previewItem.subtitle} · {previewItem.quality} ·{" "}
                  {previewItem.device}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close live wallpaper preview"
                onClick={() => setPreviewItem(null)}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="relative mb-4 aspect-video w-full overflow-hidden rounded-2xl border border-white/15">
              <Image
                src={previewItem.imageSrc}
                alt={previewItem.title}
                fill
                sizes="600px"
                className="v-live-wp-playing object-cover"
              />
              <span className="v-exp-overlay-text absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/45 bg-black/55 px-2.5 py-1 text-[10.5px] font-semibold text-fuchsia-200 backdrop-blur-md">
                <span className="h-2 w-2 animate-ping rounded-full bg-fuchsia-400" />
                <span>
                  {previewItem.fpsLabel} · {previewItem.durationLabel}
                </span>
              </span>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <Link
                href={`/creators/${encodeURIComponent(previewItem.creatorSlug)}`}
                className="inline-flex items-center gap-2 text-xs font-semibold text-[#c084fc] hover:underline"
              >
                <span
                  className={`grid h-6 w-6 place-items-center rounded-full bg-gradient-to-br text-[10px] font-bold text-white ${previewItem.creatorAccent}`}
                >
                  {previewItem.creatorInitial}
                </span>
                <span>{previewItem.creator}</span>
              </Link>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleLike(previewItem)}
                  className="inline-flex items-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-slate-200 transition hover:border-pink-400/50 hover:text-white"
                >
                  <Heart
                    size={13}
                    className={
                      likedIds[previewItem.id]
                        ? "fill-[#ec4899] text-[#ec4899]"
                        : "text-[#e879f9]"
                    }
                  />
                  <span>
                    {formatCompactCount(
                      previewItem.likesCount +
                        (likedIds[previewItem.id] ? 1 : 0),
                    )}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSaveLiveWallpaper(previewItem)}
                  className="v-exp-flash-btn inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] px-4 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]"
                >
                  <ArrowDownToLine size={13} />
                  <span>
                    {previewItem.isPremium
                      ? `Get Live Loop · ₹${previewItem.priceInr}`
                      : "Set Live Wallpaper"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div
          role="status"
          className="fixed bottom-5 right-5 z-50 rounded-xl border border-purple-400/40 bg-[#121533]/95 px-4 py-2.5 text-xs font-semibold text-white shadow-[0_12px_32px_rgba(0,0,0,0.65)] backdrop-blur-xl"
        >
          {toastMsg}
        </div>
      )}
    </div>
  );
}
