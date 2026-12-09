"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  Building2,
  Car,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Flame,
  Gamepad2,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  Leaf,
  List,
  Loader2,
  Orbit,
  PawPrint,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  X,
  type LucideIcon,
} from "lucide-react";
import type { PublicWallpaper } from "@/lib/public-wallpapers";
import {
  CURATED_WALLPAPERS,
  formatCompactCount,
  mapPublicWallpaperToCatalogItem,
  type CatalogWallpaperItem,
  type ColorTone,
  type OrientationFilter,
  type ResolutionFilter,
  type TierFilter,
  type TypeFilter,
  type WallpaperTagKey,
} from "@/lib/wallpapers-catalog";
import {
  ExploreTopBar,
  readLocalClockLabel,
  type ExploreViewer,
} from "../explore-client";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";

const PRIMARY_TAGS: readonly { key: WallpaperTagKey; Icon: LucideIcon }[] = [
  { key: "All", Icon: Layers },
  { key: "Nature", Icon: Leaf },
  { key: "Abstract", Icon: Layers },
  { key: "Minimal", Icon: Square },
  { key: "Anime", Icon: Gamepad2 },
  { key: "Space", Icon: Orbit },
  { key: "City", Icon: Building2 },
  { key: "Animals", Icon: PawPrint },
  { key: "Cars", Icon: Car },
];

const EXTRA_TAGS: readonly { key: WallpaperTagKey; Icon: LucideIcon }[] = [
  { key: "AMOLED", Icon: Sparkles },
  { key: "Cyberpunk", Icon: Building2 },
  { key: "3D Art", Icon: Layers },
];

const COLOR_SWATCHES: readonly {
  key: ColorTone;
  label: string;
  hex: string;
}[] = [
  { key: "all", label: "All Colors", hex: "linear-gradient(135deg,#8b5cf6,#ec4899)" },
  { key: "purple", label: "Violet", hex: "#9333ea" },
  { key: "cyan", label: "Cyan", hex: "#06b6d4" },
  { key: "sunset", label: "Sunset", hex: "#f97316" },
  { key: "emerald", label: "Emerald", hex: "#10b981" },
  { key: "obsidian", label: "AMOLED", hex: "#09090b" },
];

const INITIAL_CURATED_BATCH = 12;
const CURATED_PAGE_SIZE = 6;

export function WallpapersCatalogClient({
  viewer,
  initialLiveWallpapers,
  initialLiveHasMore = false,
  pageTitle = "Wallpapers",
  pageDescription = "Discover stunning wallpapers in 4K, HD and more for your Android device.",
  activeNav = "Wallpapers",
}: {
  viewer: ExploreViewer;
  initialLiveWallpapers: PublicWallpaper[];
  initialLiveHasMore?: boolean;
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<WallpaperTagKey>("All");
  const [showMoreTags, setShowMoreTags] = useState(false);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);
  const [resolution, setResolution] = useState<ResolutionFilter>("all");
  const [orientation, setOrientation] = useState<OrientationFilter>("all");
  const [typeFilter, setTypeFilter] = useState<TypeFilter>("all");
  const [tierFilter, setTierFilter] = useState<TierFilter>("all");
  const [colorTone, setColorTone] = useState<ColorTone>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  // Incremental live DB pagination + progressive showcase batching
  const [liveRows, setLiveRows] = useState<PublicWallpaper[]>(initialLiveWallpapers);
  const [livePage, setLivePage] = useState(1);
  const [liveHasMore, setLiveHasMore] = useState(initialLiveHasMore);
  const [curatedVisibleCount, setCuratedVisibleCount] = useState(
    Math.min(INITIAL_CURATED_BATCH, CURATED_WALLPAPERS.length),
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>({});
  const fxSeqRef = useRef(0);
  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CatalogWallpaperItem | null>(
    null,
  );
  const [phonePreviewOn, setPhonePreviewOn] = useState(true);
  const [clock, setClock] = useState<{ time: string; date: string } | null>(
    null,
  );

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingLockRef = useRef(false);

  useEffect(() => {
    const syncId = window.setTimeout(() => setClock(readLocalClockLabel()), 0);
    const intervalId = window.setInterval(
      () => setClock(readLocalClockLabel()),
      1000,
    );
    return () => {
      window.clearTimeout(syncId);
      window.clearInterval(intervalId);
    };
  }, []);

  useEffect(() => {
    function onEscape(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreviewItem(null);
      }
    }
    document.addEventListener("keydown", onEscape);
    return () => document.removeEventListener("keydown", onEscape);
  }, []);

  function pushToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  async function toggleLike(item: CatalogWallpaperItem) {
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

    if (item.isLiveDb) {
      try {
        await fetch("/api/favorites", {
          method: next ? "POST" : "DELETE",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ wallpaperId: item.id }),
        });
      } catch {
        // Ignore transient network errors
      }
    }
  }

  function triggerPreviewModalDownload(item: CatalogWallpaperItem) {
    const href = item.isLiveDb
      ? `/api/wallpapers/${item.id}/image?download=1`
      : item.imageSrc;

    const anchor = document.createElement("a");
    anchor.href = href;
    anchor.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
    document.body.appendChild(anchor);
    anchor.click();
    anchor.remove();
    pushToast(`Saved ${item.title} (${item.resolution})`);
  }

  async function handleCopyShare(item: CatalogWallpaperItem) {
    const shareUrl = item.isLiveDb
      ? `${window.location.origin}/wallpapers/${item.id}`
      : window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast("Wallpaper link copied!");
    } catch {
      pushToast("Ready to share");
    }
  }

  function resetAllFilters() {
    setSearchQuery("");
    setSelectedTag("All");
    setResolution("all");
    setOrientation("all");
    setTypeFilter("all");
    setTierFilter("all");
    setColorTone("all");
  }

  const liveMapped = useMemo(
    () => liveRows.map(mapPublicWallpaperToCatalogItem),
    [liveRows],
  );

  // Wallpaper of the Day: sorted by download count desc, showcasing Free & Premium
  const wotdMarqueeHalves = useMemo(() => {
    const combined = [...liveMapped, ...CURATED_WALLPAPERS];
    const sorted = [...combined].sort(
      (a, b) => b.downloadsCount - a.downloadsCount,
    );
    const featured = sorted.slice(0, 10);
    const ensureDense: CatalogWallpaperItem[] = [];
    while (ensureDense.length < 8 && featured.length > 0) {
      ensureDense.push(...featured);
    }
    return [ensureDense, ensureDense] as const;
  }, [liveMapped]);

  const activeFilterCount =
    (resolution !== "all" ? 1 : 0) +
    (orientation !== "all" ? 1 : 0) +
    (typeFilter !== "all" ? 1 : 0) +
    (tierFilter !== "all" ? 1 : 0) +
    (colorTone !== "all" ? 1 : 0);

  const q = searchQuery.trim().toLowerCase();
  const hasAnySearchOrFilter =
    Boolean(q) || selectedTag !== "All" || activeFilterCount > 0;

  const hasMoreToLoad =
    !hasAnySearchOrFilter &&
    (liveHasMore || curatedVisibleCount < CURATED_WALLPAPERS.length);

  const handleLoadMore = useCallback(async () => {
    if (loadingLockRef.current || !hasMoreToLoad) return;
    loadingLockRef.current = true;
    setIsLoadingMore(true);

    try {
      if (liveHasMore) {
        const nextPage = livePage + 1;
        const res = await fetch(
          `/api/wallpapers?page=${nextPage}&limit=12&sort=trending`,
        );
        if (res.ok) {
          const json = (await res.json()) as {
            wallpapers?: PublicWallpaper[];
            hasMore?: boolean;
          };
          const incoming = Array.isArray(json.wallpapers)
            ? json.wallpapers
            : [];
          if (incoming.length > 0) {
            setLiveRows((prev) => {
              const seen = new Set(prev.map((w) => w.id));
              return [...prev, ...incoming.filter((w) => !seen.has(w.id))];
            });
          }
          setLivePage(nextPage);
          setLiveHasMore(Boolean(json.hasMore));
        } else {
          setLiveHasMore(false);
        }
      } else if (curatedVisibleCount < CURATED_WALLPAPERS.length) {
        await new Promise((resolve) => window.setTimeout(resolve, 420));
        setCuratedVisibleCount((prev) =>
          Math.min(CURATED_WALLPAPERS.length, prev + CURATED_PAGE_SIZE),
        );
      }
    } catch {
      setLiveHasMore(false);
    } finally {
      loadingLockRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMoreToLoad, liveHasMore, livePage, curatedVisibleCount]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMoreToLoad) return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) {
          void handleLoadMore();
        }
      },
      { rootMargin: "140px 0px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [handleLoadMore, hasMoreToLoad]);

  // When searching or filtering, include all items; otherwise paginate progressively on scroll.
  const activePool = hasAnySearchOrFilter
    ? [...liveMapped, ...CURATED_WALLPAPERS]
    : [...liveMapped, ...CURATED_WALLPAPERS.slice(0, curatedVisibleCount)];

  const filteredItems = activePool.filter((item) => {
    if (selectedTag !== "All" && item.tag !== selectedTag) return false;
    if (resolution !== "all" && item.resolution !== resolution) return false;
    if (orientation !== "all" && item.orientation !== orientation)
      return false;
    if (typeFilter !== "all" && item.type !== typeFilter) return false;
    if (tierFilter === "free" && item.isPremium) return false;
    if (tierFilter === "premium" && !item.isPremium) return false;
    if (colorTone !== "all" && item.colorTone !== colorTone) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.creator.toLowerCase().includes(q) ||
      item.tag.toLowerCase().includes(q)
    );
  });

  const displayTags = showMoreTags
    ? [...PRIMARY_TAGS, ...EXTRA_TAGS]
    : PRIMARY_TAGS;

  const clockTime = clock?.time ?? "10:08";
  const clockDate = clock?.date ?? "Wed, Dec 9";

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <ExploreTopBar
        viewer={viewer}
        activeNav={activeNav}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-14 pt-5 sm:px-7">
        {/* Breadcrumb */}
        <nav
          className="mb-3 flex items-center gap-1.5 text-xs text-slate-400"
          aria-label="Breadcrumb"
        >
          <Link
            href="/explore"
            className="v-exp-breadcrumb-link transition hover:text-white active:scale-95"
          >
            Explore
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="v-exp-breadcrumb-current font-semibold text-white">
            {pageTitle}
          </span>
        </nav>

        {/* Page Hero Heading */}
        <div className="v-exp-rise mb-5 flex items-start gap-3.5">
          <span className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-purple-400/35 bg-purple-500/20 text-[#c084fc] shadow-[0_0_22px_rgba(168,85,247,0.3)]">
            <ImageIcon size={21} aria-hidden="true" />
          </span>
          <div>
            <h1 className="text-[28px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">
              {pageTitle}
            </h1>
            <p className="mt-0.5 text-[13px] text-[#9aa3c2]">
              {pageDescription}
            </p>
          </div>
        </div>

        {/* Wallpaper of the Day — Auto Smooth Infinite Loop Sorted by Downloads */}
        <section
          className="v-exp-rise mb-6"
          aria-label="Wallpaper of the Day"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold text-white">
              <Flame
                size={16}
                className="text-amber-400"
                fill="currentColor"
                aria-hidden="true"
              />
              <span>Wallpaper of the Day</span>
            </h2>
            <span className="text-[11px] font-medium text-slate-400">
              Top downloaded · Free &amp; Premium picks
            </span>
          </div>

          <div className="v-wotd-marquee-viewport">
            <div className="v-wotd-marquee-track">
              {wotdMarqueeHalves.map((half, halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex shrink-0 gap-3.5 pr-3.5"
                >
                  {half.map((item, idx) => (
                    <article
                      key={`${item.id}-${halfIdx}-${idx}`}
                      className="v-exp-card group relative h-32 w-[196px] shrink-0 overflow-hidden rounded-2xl sm:w-[214px]"
                    >
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        tabIndex={halfIdx === 1 ? -1 : 0}
                        aria-label={`Preview ${item.title} by ${item.creator}`}
                        className="absolute inset-0 h-full w-full text-left"
                      >
                        <Image
                          src={item.imageSrc}
                          alt={item.title}
                          fill
                          unoptimized={item.isLiveDb}
                          sizes="220px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#050716]/95 via-[#050716]/35 to-black/25"
                        />
                      </button>

                      {/* Top Left: Clickable Creator Link · Top Right: Free / Premium */}
                      <div className="pointer-events-none relative z-10 flex items-center justify-between gap-1.5 p-2">
                        <Link
                          href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                          onClick={(e) => e.stopPropagation()}
                          tabIndex={halfIdx === 1 ? -1 : 0}
                          className="pointer-events-auto inline-flex max-w-[55%] items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[9.5px] font-medium text-white backdrop-blur-md transition hover:bg-purple-600/85"
                        >
                          <span className="truncate">{item.creator}</span>
                        </Link>

                        {item.isPremium ? (
                          <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[9.5px] font-semibold text-purple-100 backdrop-blur-md">
                            <Crown
                              size={9}
                              className="text-amber-400"
                              aria-hidden="true"
                            />
                            <span>Premium</span>
                          </span>
                        ) : (
                          <span className="shrink-0 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-md">
                            Free
                          </span>
                        )}
                      </div>

                      {/* Bottom Metadata */}
                      <div className="pointer-events-none relative z-10 mt-auto flex items-end justify-between gap-2 px-2.5 pt-5 pb-2">
                        <div className="min-w-0">
                          <p className="v-exp-overlay-text truncate text-[12px] font-bold text-white">
                            {item.title}
                          </p>
                          <div className="mt-0.5 flex items-center gap-1.5 text-[10px] font-semibold text-slate-300">
                            <ArrowDownToLine size={10} aria-hidden="true" />
                            <span>{formatCompactCount(item.downloadsCount)}</span>
                          </div>
                        </div>

                        <span
                          className={`shrink-0 text-[10.5px] font-bold ${
                            item.isPremium
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          ₹{item.priceInr}
                        </span>
                      </div>
                    </article>
                  ))}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Tag Pills Row + Filters right next to More + Grid/List */}
        <div className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div
              className="v-exp-no-scrollbar flex min-w-0 flex-1 items-center gap-2 overflow-x-auto pb-1"
              role="tablist"
              aria-label="Filter wallpapers by category tag"
            >
              {displayTags.map(({ key, Icon }) => {
                const active = selectedTag === key;
                return (
                  <button
                    key={key}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setSelectedTag(key)}
                    className={`v-exp-chip inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                      active
                        ? "v-exp-chip--active v-exp-flash-btn"
                        : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"
                    }`}
                  >
                    <Icon size={13} aria-hidden="true" />
                    <span>{key}</span>
                  </button>
                );
              })}

              <button
                type="button"
                onClick={() => setShowMoreTags((prev) => !prev)}
                className="v-exp-chip inline-flex shrink-0 items-center gap-1 rounded-full border border-indigo-400/20 bg-[#0d1128]/90 px-3.5 py-1.5 text-xs font-semibold text-slate-300 hover:border-purple-400/50 hover:text-white"
              >
                <span>{showMoreTags ? "Less" : "More"}</span>
                <ChevronDown
                  size={13}
                  className={`transition-transform duration-200 ${
                    showMoreTags ? "rotate-180" : ""
                  }`}
                  aria-hidden="true"
                />
              </button>

              {/* Filters button relocated immediately to the right of More */}
              <button
                type="button"
                onClick={() => setShowFiltersDrawer((prev) => !prev)}
                aria-expanded={showFiltersDrawer}
                className={`v-exp-chip inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold transition ${
                  showFiltersDrawer || activeFilterCount > 0
                    ? "border-purple-400/70 bg-purple-600/30 text-white shadow-[0_0_16px_rgba(168,85,247,0.3)]"
                    : "border-indigo-400/25 bg-[#0c1026]/90 text-slate-200 hover:border-purple-400/55"
                }`}
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>Filters</span>
                {activeFilterCount > 0 && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-fuchsia-500 px-1 text-[10px] font-bold text-white">
                    {activeFilterCount}
                  </span>
                )}
              </button>
            </div>

            <div className="flex shrink-0 items-center gap-2">
              <div className="flex items-center gap-1 rounded-xl border border-indigo-400/20 bg-[#0c1026]/90 p-1">
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  aria-pressed={viewMode === "grid"}
                  className={`grid h-7 w-7 place-items-center rounded-lg transition active:scale-90 ${
                    viewMode === "grid"
                      ? "bg-gradient-to-r from-[#8b2cf5] to-[#dd23df] text-white shadow-[0_0_14px_rgba(192,38,211,0.45)]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <LayoutGrid size={15} aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  aria-pressed={viewMode === "list"}
                  className={`grid h-7 w-7 place-items-center rounded-lg transition active:scale-90 ${
                    viewMode === "list"
                      ? "bg-gradient-to-r from-[#8b2cf5] to-[#dd23df] text-white shadow-[0_0_14px_rgba(192,38,211,0.45)]"
                      : "text-slate-400 hover:text-white"
                  }`}
                >
                  <List size={15} aria-hidden="true" />
                </button>
              </div>
            </div>
          </div>

          {/* All Filter Options Consolidated Inside Filters Panel */}
          {showFiltersDrawer && (
            <div className="v-exp-popover-enter space-y-3 rounded-2xl border border-purple-400/25 bg-[#0a0d22]/92 p-4 shadow-[0_14px_40px_rgba(5,6,20,0.6)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-xs font-semibold text-slate-200">
                  Filter Options
                </span>
                {hasAnySearchOrFilter && (
                  <button
                    type="button"
                    onClick={resetAllFilters}
                    className="text-xs font-semibold text-[#e879f9] transition hover:text-white active:scale-95"
                  >
                    Reset all filters
                  </button>
                )}
              </div>

              <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>Resolution</span>
                  <select
                    value={resolution}
                    aria-label="Filter by resolution"
                    onChange={(e) =>
                      setResolution(e.target.value as ResolutionFilter)
                    }
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All Resolutions</option>
                    <option value="4K UHD">4K UHD (2160p)</option>
                    <option value="2K QHD">2K QHD (1440p)</option>
                    <option value="Full HD">Full HD (1080p)</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>Orientation</span>
                  <select
                    value={orientation}
                    aria-label="Filter by orientation"
                    onChange={(e) =>
                      setOrientation(e.target.value as OrientationFilter)
                    }
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All Orientations</option>
                    <option value="Portrait">Portrait (Mobile)</option>
                    <option value="Landscape">Landscape (Desktop)</option>
                    <option value="Square">Square (1:1)</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>Type</span>
                  <select
                    value={typeFilter}
                    aria-label="Filter by wallpaper type"
                    onChange={(e) =>
                      setTypeFilter(e.target.value as TypeFilter)
                    }
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All Types</option>
                    <option value="Static 4K">Static 4K</option>
                    <option value="AMOLED">AMOLED Black</option>
                    <option value="Live">Live / Parallax</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>Pricing</span>
                  <select
                    value={tierFilter}
                    aria-label="Filter by free or premium"
                    onChange={(e) =>
                      setTierFilter(e.target.value as TierFilter)
                    }
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All (Free &amp; Premium)</option>
                    <option value="free">Free Only (₹0)</option>
                    <option value="premium">Premium Only</option>
                  </select>
                </label>
              </div>

              <div className="flex flex-wrap items-center gap-2 border-t border-white/10 pt-3">
                <span className="text-[11px] font-semibold text-slate-300">
                  Match Theme Color:
                </span>
                {COLOR_SWATCHES.map((swatch) => {
                  const selected = colorTone === swatch.key;
                  return (
                    <button
                      key={swatch.key}
                      type="button"
                      onClick={() => setColorTone(swatch.key)}
                      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-medium transition active:scale-95 ${
                        selected
                          ? "border-purple-300 bg-purple-500/25 text-white"
                          : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25"
                      }`}
                    >
                      <span
                        className="h-3 w-3 rounded-full border border-white/25"
                        style={{ background: swatch.hex }}
                        aria-hidden="true"
                      />
                      <span>{swatch.label}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {hasAnySearchOrFilter && !showFiltersDrawer && (
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Showing{" "}
                <strong className="text-white">{filteredItems.length}</strong>{" "}
                {filteredItems.length === 1 ? "wallpaper" : "wallpapers"}
              </span>
              <button
                type="button"
                onClick={resetAllFilters}
                className="font-semibold text-[#e879f9] transition hover:text-white active:scale-95"
              >
                Clear filters
              </button>
            </div>
          )}
        </div>

        {/* Empty State */}
        {filteredItems.length === 0 ? (
          <div className="v-exp-card flex min-h-60 flex-col items-center justify-center rounded-3xl p-8 text-center">
            <Sparkles
              size={28}
              className="text-purple-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-bold text-white">
              No wallpapers match those filters
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Try clearing a resolution, color, or category filter to see more
              4K setups.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="v-exp-flash-btn mt-4 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2 text-xs font-semibold text-white"
            >
              Reset all filters
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* 6-Column Portrait Wallpaper Cards */
          <div className="v-exp-rise grid grid-cols-2 gap-3.5 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6">
            {filteredItems.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              const likesDisplay = formatCompactCount(
                item.likesCount + (liked ? 1 : 0),
              );
              const downloadsDisplay = formatCompactCount(item.downloadsCount);
              const activeCenterFx = centerFx[item.id];

              return (
                <article
                  key={item.id}
                  className="v-exp-card group relative flex aspect-[9/14.5] flex-col overflow-hidden rounded-[18px]"
                >
                  {/* Full Bleed Background Artwork */}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`Preview ${item.title} by ${item.creator}`}
                    className="absolute inset-0 h-full w-full text-left"
                  >
                    <Image
                      src={item.imageSrc}
                      alt={item.title}
                      fill
                      unoptimized={item.isLiveDb}
                      sizes="(max-width: 640px) 50vw, (max-width: 1024px) 25vw, 220px"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                  </button>

                  {/* Top-Left: Clickable Creator Link · Top-Right: Free/Premium */}
                  <div className="pointer-events-none relative z-10 flex items-center justify-between gap-1.5 p-2.5">
                    <Link
                      href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                      onClick={(e) => e.stopPropagation()}
                      aria-label={`View creator profile ${item.creator}`}
                      className="pointer-events-auto inline-flex max-w-[60%] items-center gap-1.5 rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-medium text-white backdrop-blur-md transition hover:bg-purple-600/85 hover:underline active:scale-95"
                    >
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[8px] font-bold text-white ${item.creatorAccent}`}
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

                  {/* Center Heart (Like) / Broken Heart Sand-Drop (Unlike) Overlay */}
                  {activeCenterFx && (
                    <div
                      key={activeCenterFx.seq}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                    >
                      <CenterLikeHeartBurst mode={activeCenterFx.mode} />
                    </div>
                  )}

                  {/* Bottom Frosted Metadata Footer with Wallpaper Title Above Like Button */}
                  <div className="relative z-10 mt-auto border-t border-white/10 bg-[#060919]/85 px-2.5 py-2 backdrop-blur-md">
                    <p className="v-exp-overlay-text mb-1 truncate text-[12px] font-semibold leading-tight text-white">
                      {item.title}
                    </p>

                    <div className="flex items-end justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => void toggleLike(item)}
                        aria-label={
                          liked
                            ? `Unlike ${item.title}`
                            : `Like ${item.title}`
                        }
                        aria-pressed={liked}
                        className={`inline-flex items-center gap-1 text-[11px] font-semibold transition active:scale-90 ${
                          burstId === item.id ? "v-exp-heart-pop" : ""
                        }`}
                      >
                        <Heart
                          size={14}
                          className={
                            liked
                              ? "fill-rose-500 text-rose-500"
                              : "text-[#ec4899]"
                          }
                          aria-hidden="true"
                        />
                        <span className="text-slate-200">{likesDisplay}</span>
                      </button>

                      {/* Display-only Download Count & Price (Not a Download Button) */}
                      <div className="text-right leading-tight">
                        <p
                          className={`text-[11px] font-bold ${
                            item.isPremium
                              ? "text-amber-400"
                              : "text-emerald-400"
                          }`}
                        >
                          ₹{item.priceInr}
                        </p>
                        <span
                          className="mt-0.5 inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-300"
                          aria-label={`${downloadsDisplay} downloads`}
                        >
                          <ArrowDownToLine size={11} aria-hidden="true" />
                          <span>{downloadsDisplay}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        ) : (
          /* List View Mode */
          <div className="v-exp-rise space-y-2.5">
            {filteredItems.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              return (
                <article
                  key={item.id}
                  className="v-exp-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-3"
                >
                  <div className="flex min-w-0 items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      aria-label={`Preview ${item.title}`}
                      className="relative h-16 w-12 shrink-0 overflow-hidden rounded-xl"
                    >
                      <Image
                        src={item.imageSrc}
                        alt={item.title}
                        fill
                        unoptimized={item.isLiveDb}
                        sizes="64px"
                        className="object-cover"
                      />
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-bold text-white">
                          {item.title}
                        </p>
                        {item.isPremium ? (
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#3c1568] px-2 py-0.5 text-[10px] font-semibold text-amber-300">
                            <Crown size={10} aria-hidden="true" />₹{item.priceInr}
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#0d9488] px-2 py-0.5 text-[10px] font-semibold text-white">
                            Free
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-xs text-slate-400">
                        <Link
                          href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                          className="font-semibold text-[#c084fc] hover:underline"
                        >
                          {item.creator}
                        </Link>{" "}
                        · {item.tag} · {item.resolution} · {item.orientation} ·{" "}
                        {item.type}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => void toggleLike(item)}
                      aria-label={`Like ${item.title}`}
                      className="inline-flex items-center gap-1 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-white/10 active:scale-95"
                    >
                      <Heart
                        size={13}
                        className={
                          liked
                            ? "fill-rose-500 text-rose-500"
                            : "text-[#ec4899]"
                        }
                        aria-hidden="true"
                      />
                      <span>
                        {formatCompactCount(item.likesCount + (liked ? 1 : 0))}
                      </span>
                    </button>

                    <span className="inline-flex items-center gap-1 rounded-full border border-white/10 bg-white/[0.04] px-3 py-1.5 text-xs font-semibold text-slate-300">
                      <ArrowDownToLine size={13} aria-hidden="true" />
                      <span>{formatCompactCount(item.downloadsCount)}</span>
                    </span>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Infinite Scroll Sentinel & Status Message */}
        {filteredItems.length > 0 && (
          <div
            ref={sentinelRef}
            role="status"
            aria-live="polite"
            className="mt-8 flex flex-col items-center justify-center gap-2 py-3 text-xs font-medium text-slate-400"
          >
            {isLoadingMore ? (
              <span className="inline-flex items-center gap-2 rounded-full border border-purple-400/25 bg-[#0b0f26]/85 px-4 py-2 text-slate-200 shadow-[0_0_20px_rgba(139,92,246,0.2)]">
                <Loader2
                  size={14}
                  className="animate-spin text-[#c084fc]"
                  aria-hidden="true"
                />
                <span>Loading wallpapers...</span>
              </span>
            ) : hasMoreToLoad ? (
              <span className="text-slate-400">
                Scroll down to load more wallpapers
              </span>
            ) : (
              <span className="rounded-full border border-indigo-400/20 bg-[#0b0f26]/70 px-4 py-1.5 text-slate-400">
                No more wallpapers to load
              </span>
            )}
          </div>
        )}
      </main>

      {/* Phone Lock-Screen & Detail Preview Modal */}
      {previewItem && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={previewItem.title}
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) setPreviewItem(null);
          }}
        >
          <div className="v-exp-popover-enter relative grid w-full max-w-2xl gap-5 overflow-hidden rounded-3xl border border-purple-400/35 bg-[#090d22] p-5 shadow-2xl sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-90"
            >
              <X size={16} aria-hidden="true" />
            </button>

            {/* Left Visual: Toggleable Android Lock Screen Frame */}
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#050816] p-4">
              <div
                className={`relative aspect-[9/16] w-52 overflow-hidden transition-all duration-300 ${
                  phonePreviewOn
                    ? "rounded-[28px] border-[3px] border-purple-300/50 shadow-[0_18px_45px_rgba(139,92,246,0.35)]"
                    : "rounded-2xl border border-white/15"
                }`}
              >
                <Image
                  src={previewItem.imageSrc}
                  alt={previewItem.title}
                  fill
                  unoptimized={previewItem.isLiveDb}
                  sizes="220px"
                  className="object-cover"
                />
                {phonePreviewOn && (
                  <div className="relative z-10 flex h-full flex-col justify-between p-4 text-white">
                    <div className="text-center">
                      <span className="mx-auto block h-1.5 w-10 rounded-full bg-black/75" />
                      <p className="mt-4 text-3xl font-extrabold tracking-tight drop-shadow-md">
                        {clockTime}
                      </p>
                      <p className="mt-0.5 text-[11px] font-medium text-white/90 drop-shadow">
                        {clockDate}
                      </p>
                    </div>
                    <div className="flex items-center justify-between px-2 pb-1">
                      <span className="grid h-7 w-7 place-items-center rounded-full bg-black/45 backdrop-blur">
                        <Smartphone size={13} aria-hidden="true" />
                      </span>
                      <span className="rounded-full bg-black/45 px-2.5 py-1 text-[10px] font-medium backdrop-blur">
                        Swipe to unlock
                      </span>
                    </div>
                  </div>
                )}
              </div>

              <button
                type="button"
                onClick={() => setPhonePreviewOn((p) => !p)}
                className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-indigo-400/25 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-slate-200 transition hover:bg-white/10 active:scale-95"
              >
                <Smartphone size={13} aria-hidden="true" />
                <span>
                  {phonePreviewOn
                    ? "Hide Phone Frame"
                    : "Preview on Lock Screen"}
                </span>
              </button>
            </div>

            {/* Right Specs & Actions */}
            <div className="flex flex-col justify-between py-2">
              <div>
                <div className="flex items-center gap-2 pr-8">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      previewItem.isPremium
                        ? "bg-[#3c1568] text-amber-300"
                        : "bg-[#0d9488] text-white"
                    }`}
                  >
                    {previewItem.isPremium
                      ? `Premium · ₹${previewItem.priceInr}`
                      : "Free · ₹0"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {previewItem.tag}
                  </span>
                </div>

                <h3 className="mt-2.5 text-xl font-bold text-white">
                  {previewItem.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  Created by{" "}
                  <Link
                    href={`/creators/${encodeURIComponent(previewItem.creatorSlug)}`}
                    className="font-semibold text-[#c084fc] hover:underline"
                  >
                    {previewItem.creator}
                  </Link>
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Resolution</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.resolution}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Orientation</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.orientation}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Format</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.type}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Downloads</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {formatCompactCount(previewItem.downloadsCount)}
                    </p>
                  </div>
                </div>
              </div>

              <div className="mt-5 space-y-2.5">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => void toggleLike(previewItem)}
                    className="inline-flex flex-1 items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 active:scale-95"
                  >
                    <Heart
                      size={14}
                      className={
                        likedIds[previewItem.id]
                          ? "fill-rose-500 text-rose-500"
                          : "text-[#ec4899]"
                      }
                      aria-hidden="true"
                    />
                    <span>
                      {likedIds[previewItem.id] ? "Favorited" : "Favorite"}
                    </span>
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyShare(previewItem)}
                    className="inline-flex items-center justify-center gap-1.5 rounded-full border border-white/15 bg-white/5 px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-white/10 active:scale-95"
                    aria-label="Share wallpaper"
                  >
                    <Share2 size={14} aria-hidden="true" />
                    <span>Share</span>
                  </button>
                </div>

                {previewItem.isLiveDb ? (
                  <Link
                    href={`/wallpapers/${previewItem.id}`}
                    className="v-exp-flash-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
                  >
                    <span>Open Full Wallpaper Details</span>
                  </Link>
                ) : (
                  <button
                    type="button"
                    onClick={() => triggerPreviewModalDownload(previewItem)}
                    className="v-exp-flash-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
                  >
                    <ArrowDownToLine size={14} aria-hidden="true" />
                    <span>
                      {previewItem.isPremium
                        ? `Download Preview (₹${previewItem.priceInr})`
                        : "Download 4K Wallpaper (Free)"}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {toastMsg && (
        <div role="status" className="vignify-download-toast">
          <Check size={15} aria-hidden="true" />
          <span>{toastMsg}</span>
        </div>
      )}
    </div>
  );
}
