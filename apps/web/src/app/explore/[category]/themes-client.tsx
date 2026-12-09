"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  Box,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Flame,
  Heart,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  Moon,
  Share2,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  Square,
  Sun,
  X,
} from "lucide-react";
import type { PublicThemeItem } from "@/lib/public-themes";
import {
  CURATED_THEMES,
  mapPublicThemeToCatalogItem,
  type AndroidVersionFilter,
  type CatalogThemeItem,
  type DeviceBrandFilter,
  type ThemeColorTone,
  type ThemeTagKey,
  type ThemeTierFilter,
  type UiStyleFilter,
} from "@/lib/themes-catalog";
import { formatCompactCount } from "@/lib/wallpapers-catalog";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";
import {
  ExploreTopBar,
  readLocalClockLabel,
  type ExploreViewer,
} from "../explore-client";

function MiMarkSvg({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <rect
        x="2"
        y="3"
        width="20"
        height="18"
        rx="5"
        stroke="currentColor"
        strokeWidth="2"
      />
      <path
        d="M6.5 16V9.2C6.5 8.5 7 8 7.8 8H12.5C13.6 8 14.3 8.7 14.3 9.8V16M10.4 16V11.2M17.5 16V8"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
      />
    </svg>
  );
}

function AndroidBotSvg({ size = 13 }: { size?: number }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
    >
      <path
        d="M5.5 16.5C5.5 11.8 8.4 8.5 12 8.5C15.6 8.5 18.5 11.8 18.5 16.5H5.5Z"
        stroke="currentColor"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path
        d="M8.5 8.8L6.8 5.6M15.5 8.8L17.2 5.6"
        stroke="currentColor"
        strokeWidth="1.9"
        strokeLinecap="round"
      />
      <circle cx="9.6" cy="13.2" r="1.1" fill="currentColor" />
      <circle cx="14.4" cy="13.2" r="1.1" fill="currentColor" />
    </svg>
  );
}

type TagDef = {
  key: ThemeTagKey;
  renderIcon: () => React.ReactNode;
};

const PRIMARY_TAGS: readonly TagDef[] = [
  { key: "All", renderIcon: () => <Layers size={13} aria-hidden="true" /> },
  { key: "MIUI", renderIcon: () => <MiMarkSvg size={13} /> },
  { key: "HyperOS", renderIcon: () => <Layers size={13} aria-hidden="true" /> },
  { key: "Android", renderIcon: () => <AndroidBotSvg size={14} /> },
  { key: "Minimal", renderIcon: () => <Square size={12} aria-hidden="true" /> },
  { key: "Glass", renderIcon: () => <Box size={13} aria-hidden="true" /> },
  { key: "Dark", renderIcon: () => <Moon size={13} aria-hidden="true" /> },
  { key: "Light", renderIcon: () => <Sun size={13} aria-hidden="true" /> },
  { key: "Anime", renderIcon: () => <Sparkles size={13} aria-hidden="true" /> },
];

const EXTRA_TAGS: readonly TagDef[] = [
  { key: "AMOLED", renderIcon: () => <Moon size={13} aria-hidden="true" /> },
  {
    key: "Material You",
    renderIcon: () => <Smartphone size={13} aria-hidden="true" />,
  },
  { key: "One UI", renderIcon: () => <Layers size={13} aria-hidden="true" /> },
];

const COLOR_SWATCHES: readonly {
  key: ThemeColorTone;
  label: string;
  hex: string;
}[] = [
  {
    key: "all",
    label: "All Palettes",
    hex: "linear-gradient(135deg,#8b5cf6,#ec4899)",
  },
  { key: "sunset", label: "Sunset", hex: "#f97316" },
  { key: "purple", label: "Violet", hex: "#9333ea" },
  { key: "cyan", label: "Cyan Glass", hex: "#06b6d4" },
  { key: "emerald", label: "Emerald", hex: "#10b981" },
  { key: "obsidian", label: "AMOLED", hex: "#09090b" },
  { key: "light", label: "Daylight", hex: "#cbd5e1" },
];

const INITIAL_BATCH = 6;
const SCROLL_BATCH_SIZE = 6;

function DualPhoneThemePreview({
  item,
  clockTime,
  clockDate,
  size = "card",
}: {
  item: CatalogThemeItem;
  clockTime: string;
  clockDate: string;
  size?: "card" | "modal";
}) {
  const isModal = size === "modal";
  const textTone = item.isLightSurface
    ? "text-slate-800"
    : "text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.65)]";

  return (
    <div
      className={`relative flex items-end justify-center ${
        isModal ? "gap-3 py-2" : "h-[168px] px-3 pt-2"
      }`}
    >
      {/* Left Phone: Lock Screen */}
      <div
        className={`relative overflow-hidden border border-white/25 bg-[#070a18] shadow-[0_10px_24px_rgba(0,0,0,0.58)] transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5 ${
          isModal
            ? "aspect-[9/17] w-36 rounded-[22px] border-2"
            : "-mr-2 aspect-[9/16.5] w-[48%] rounded-[13px]"
        }`}
      >
        <Image
          src={item.imageSrc}
          alt={`${item.title} lock screen`}
          fill
          unoptimized={item.isLiveDb}
          sizes={isModal ? "160px" : "120px"}
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            item.isLightSurface
              ? "bg-gradient-to-b from-white/30 via-transparent to-slate-900/20"
              : "bg-gradient-to-b from-black/35 via-transparent to-black/45"
          }`}
        />

        <div
          className={`relative z-10 flex h-full flex-col items-center justify-between ${
            isModal ? "p-3" : "p-1.5"
          }`}
        >
          <div className="flex w-full flex-col items-center">
            <span
              className={`rounded-full bg-black/75 ${
                isModal ? "h-1.5 w-8" : "h-[2.5px] w-4"
              }`}
            />
            <span
              className={`font-bold tracking-tight ${textTone} ${
                isModal ? "mt-3 text-xl" : "mt-1.5 text-[11px] leading-none"
              }`}
            >
              {clockTime}
            </span>
            <span
              className={`${textTone} opacity-85 ${
                isModal ? "mt-0.5 text-[9px]" : "mt-0.5 text-[5.5px] leading-none"
              }`}
            >
              {clockDate}
            </span>
          </div>

          <span
            className={`rounded-full ${
              item.isLightSurface ? "bg-slate-800/35" : "bg-white/45"
            } ${isModal ? "h-1 w-10" : "h-[2px] w-5"}`}
          />
        </div>
      </div>

      {/* Right Phone: Home Screen + Themed Icons & Dock */}
      <div
        className={`relative overflow-hidden border border-white/25 bg-[#070a18] shadow-[0_12px_28px_rgba(0,0,0,0.68)] transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-1 ${
          isModal
            ? "mt-4 aspect-[9/17] w-36 rounded-[22px] border-2"
            : "mt-2.5 aspect-[9/16.5] w-[48%] rounded-[13px]"
        }`}
      >
        <Image
          src={item.imageSrc}
          alt={`${item.title} home screen`}
          fill
          unoptimized={item.isLiveDb}
          sizes={isModal ? "160px" : "120px"}
          className="object-cover"
        />
        <div
          aria-hidden="true"
          className={`absolute inset-0 ${
            item.isLightSurface
              ? "bg-gradient-to-b from-white/25 via-transparent to-slate-900/25"
              : "bg-gradient-to-b from-black/25 via-black/15 to-black/55"
          }`}
        />

        <div
          className={`relative z-10 flex h-full flex-col justify-between ${
            isModal ? "p-3" : "p-1.5"
          }`}
        >
          {/* Top Mini Widget Pill */}
          <div className="flex flex-col items-center">
            <span
              className={`rounded-full bg-black/75 ${
                isModal ? "h-1.5 w-8" : "h-[2.5px] w-4"
              }`}
            />
            <div
              className={`w-full rounded-lg border border-white/25 backdrop-blur-md ${
                item.isLightSurface ? "bg-white/55 text-slate-800" : "bg-black/35 text-white"
              } ${
                isModal
                  ? "mt-2.5 px-2.5 py-1.5 text-[10px]"
                  : "mt-1.5 px-1.5 py-0.5 text-[6px]"
              }`}
            >
              <div className="flex items-center justify-between font-bold leading-none">
                <span>{clockTime}</span>
                <span className="opacity-75">24°</span>
              </div>
            </div>
          </div>

          {/* 3x2 Mini App Icons + Frosted Dock */}
          <div className={isModal ? "space-y-2" : "space-y-1"}>
            <div className={`grid grid-cols-3 ${isModal ? "gap-1.5" : "gap-1"}`}>
              {item.iconColors.map((hex, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  style={{ backgroundColor: hex }}
                  className={`block aspect-square shadow-sm ring-1 ring-white/25 ${
                    isModal ? "rounded-lg" : "rounded-[3.5px]"
                  }`}
                />
              ))}
            </div>

            <div
              className={`grid grid-cols-4 rounded-md border border-white/20 backdrop-blur-md ${
                item.isLightSurface ? "bg-white/50" : "bg-black/45"
              } ${isModal ? "gap-1.5 p-1.5" : "gap-0.5 p-0.5"}`}
            >
              {item.dockColors.map((hex, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  style={{ backgroundColor: hex }}
                  className={`block aspect-square ring-1 ring-white/25 ${
                    isModal ? "rounded-md" : "rounded-[2.5px]"
                  }`}
                />
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function ThemesCatalogClient({
  viewer,
  initialLiveThemes,
  pageTitle = "Themes",
  pageDescription = "Give your Android a brand new look with beautiful, custom themes.",
  activeNav = "Themes",
}: {
  viewer: ExploreViewer;
  initialLiveThemes: PublicThemeItem[];
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedTag, setSelectedTag] = useState<ThemeTagKey>("All");
  const [showMoreTags, setShowMoreTags] = useState(false);
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);

  const [androidVersion, setAndroidVersion] =
    useState<AndroidVersionFilter>("all");
  const [deviceBrand, setDeviceBrand] = useState<DeviceBrandFilter>("all");
  const [uiStyle, setUiStyle] = useState<UiStyleFilter>("all");
  const [tierFilter, setTierFilter] = useState<ThemeTierFilter>("all");
  const [colorTone, setColorTone] = useState<ThemeColorTone>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [visibleCuratedCount, setVisibleCuratedCount] = useState(
    Math.min(INITIAL_BATCH, CURATED_THEMES.length),
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>(
    {},
  );
  const fxSeqRef = useRef(0);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CatalogThemeItem | null>(null);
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

  function toggleLike(item: CatalogThemeItem) {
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

  function handleApplyOrDownloadTheme(item: CatalogThemeItem) {
    pushToast(
      item.isPremium
        ? `Previewing ${item.title} (${item.subtitle})`
        : `Ready to apply ${item.title} (${item.androidVersion})`,
    );
  }

  async function handleCopyShare(item: CatalogThemeItem) {
    const shareUrl = window.location.href;
    try {
      await navigator.clipboard.writeText(shareUrl);
      pushToast(`Copied ${item.title} link!`);
    } catch {
      pushToast("Ready to share");
    }
  }

  function resetAllFilters() {
    setSearchQuery("");
    setSelectedTag("All");
    setAndroidVersion("all");
    setDeviceBrand("all");
    setUiStyle("all");
    setTierFilter("all");
    setColorTone("all");
  }

  const liveMapped = useMemo(
    () => initialLiveThemes.map(mapPublicThemeToCatalogItem),
    [initialLiveThemes],
  );

  // Themes of the Day: sorted by download count descending, Free & Premium
  const totdMarqueeHalves = useMemo(() => {
    const combined = [...liveMapped, ...CURATED_THEMES];
    const sorted = [...combined].sort(
      (a, b) => b.downloadsCount - a.downloadsCount,
    );
    const featured = sorted.slice(0, 10);
    const ensureDense: CatalogThemeItem[] = [];
    while (ensureDense.length < 8 && featured.length > 0) {
      ensureDense.push(...featured);
    }
    return [ensureDense, ensureDense] as const;
  }, [liveMapped]);

  const activeFilterCount =
    (androidVersion !== "all" ? 1 : 0) +
    (deviceBrand !== "all" ? 1 : 0) +
    (uiStyle !== "all" ? 1 : 0) +
    (tierFilter !== "all" ? 1 : 0) +
    (colorTone !== "all" ? 1 : 0);

  const q = searchQuery.trim().toLowerCase();
  const hasAnyFilter =
    Boolean(q) || selectedTag !== "All" || activeFilterCount > 0;

  const hasMoreToLoad =
    !hasAnyFilter && visibleCuratedCount < CURATED_THEMES.length;

  const handleLoadMore = useCallback(async () => {
    if (loadingLockRef.current || !hasMoreToLoad) return;
    loadingLockRef.current = true;
    setIsLoadingMore(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      setVisibleCuratedCount((prev) =>
        Math.min(CURATED_THEMES.length, prev + SCROLL_BATCH_SIZE),
      );
    } finally {
      loadingLockRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMoreToLoad]);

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

  const activePool = hasAnyFilter
    ? [...liveMapped, ...CURATED_THEMES]
    : [...liveMapped, ...CURATED_THEMES.slice(0, visibleCuratedCount)];

  const filteredItems = activePool.filter((item) => {
    if (selectedTag !== "All" && !item.tags.includes(selectedTag)) return false;
    if (androidVersion !== "all" && item.androidVersion !== androidVersion)
      return false;
    if (deviceBrand !== "all" && item.deviceBrand !== deviceBrand)
      return false;
    if (uiStyle !== "all" && item.uiStyle !== uiStyle) return false;
    if (tierFilter === "free" && item.isPremium) return false;
    if (tierFilter === "premium" && !item.isPremium) return false;
    if (colorTone !== "all" && item.colorTone !== colorTone) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.creator.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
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
            <Layers size={21} aria-hidden="true" />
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

        {/* Themes of the Day — Seamless Infinite Loop Sorted by Downloads */}
        <section className="v-exp-rise mb-6" aria-label="Themes of the Day">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold text-white">
              <Flame
                size={16}
                className="text-rose-400"
                fill="currentColor"
                aria-hidden="true"
              />
              <span>Themes of the Day</span>
            </h2>
            <span className="text-[11px] font-medium text-slate-400">
              Top downloaded · Free &amp; Premium picks
            </span>
          </div>

          <div className="v-wotd-marquee-viewport">
            <div className="v-wotd-marquee-track">
              {totdMarqueeHalves.map((half, halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex shrink-0 gap-3.5 pr-3.5"
                >
                  {half.map((item, idx) => (
                    <article
                      key={`${item.id}-${halfIdx}-${idx}`}
                      className="v-exp-card group relative h-32 w-[204px] shrink-0 overflow-hidden rounded-2xl sm:w-[222px]"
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
                          sizes="230px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                        <div
                          aria-hidden="true"
                          className="absolute inset-0 bg-gradient-to-t from-[#050716]/95 via-[#050716]/35 to-black/30"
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
              aria-label="Filter themes by tag"
            >
              {displayTags.map(({ key, renderIcon }) => {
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
                    {renderIcon()}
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
                {hasAnyFilter && (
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
                  <span>Android Version</span>
                  <select
                    value={androidVersion}
                    aria-label="Filter by Android version"
                    onChange={(e) =>
                      setAndroidVersion(e.target.value as AndroidVersionFilter)
                    }
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All Android Versions</option>
                    <option value="Android 15">Android 15</option>
                    <option value="Android 14">Android 14</option>
                    <option value="Android 13">Android 13</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>Device / Brand</span>
                  <select
                    value={deviceBrand}
                    aria-label="Filter by device or brand"
                    onChange={(e) =>
                      setDeviceBrand(e.target.value as DeviceBrandFilter)
                    }
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All Devices / Brands</option>
                    <option value="Xiaomi / HyperOS">Xiaomi / HyperOS</option>
                    <option value="Pixel / AOSP">Pixel / AOSP</option>
                    <option value="Samsung One UI">Samsung One UI</option>
                    <option value="OnePlus / Nothing">OnePlus / Nothing</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>UI Style</span>
                  <select
                    value={uiStyle}
                    aria-label="Filter by UI style"
                    onChange={(e) => setUiStyle(e.target.value as UiStyleFilter)}
                    className="v-exp-select h-9 w-full rounded-xl border border-indigo-400/20 px-3 text-xs font-medium"
                  >
                    <option value="all">All UI Styles</option>
                    <option value="Minimalist">Minimalist</option>
                    <option value="Glassmorphism">Glassmorphism</option>
                    <option value="AMOLED Dark">AMOLED Dark</option>
                    <option value="Vibrant Anime">Vibrant Anime</option>
                    <option value="Light Clean">Light Clean</option>
                  </select>
                </label>

                <label className="space-y-1 text-[11px] font-medium text-slate-400">
                  <span>Type</span>
                  <select
                    value={tierFilter}
                    aria-label="Filter by free or premium type"
                    onChange={(e) => setTierFilter(e.target.value as ThemeTierFilter)}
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
                  Theme Color Palette:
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

          {hasAnyFilter && !showFiltersDrawer && (
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Showing{" "}
                <strong className="text-white">{filteredItems.length}</strong>{" "}
                {filteredItems.length === 1 ? "theme" : "themes"}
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

        {/* Theme Grid / List */}
        {filteredItems.length === 0 ? (
          <div className="v-exp-card flex min-h-60 flex-col items-center justify-center rounded-3xl p-8 text-center">
            <Sparkles
              size={28}
              className="text-purple-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-bold text-white">
              No themes match those filters
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Try clearing Android version, device brand, or UI style filters to
              discover more themes.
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
          /* 6-Column Dual-Phone Theme Cards */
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
                  className="v-exp-card group relative flex flex-col justify-between overflow-hidden rounded-[18px] p-2.5"
                >
                  {/* Top Row: Creator (Top Left) · Free/Premium (Top Right) */}
                  <div className="relative z-10 mb-1.5 flex items-center justify-between gap-1.5">
                    <Link
                      href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                      aria-label={`View creator profile ${item.creator}`}
                      className="inline-flex max-w-[60%] items-center gap-1.5 rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10px] font-medium text-slate-200 transition hover:bg-purple-600/75 hover:text-white"
                    >
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[8px] font-bold text-white ${item.creatorAccent}`}
                      >
                        {item.creatorInitial}
                      </span>
                      <span className="truncate">{item.creator}</span>
                    </Link>

                    {item.isPremium ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[9.5px] font-semibold text-purple-100">
                        <Crown
                          size={9}
                          className="text-amber-400"
                          aria-hidden="true"
                        />
                        <span>Premium</span>
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[9.5px] font-semibold text-white">
                        Free
                      </span>
                    )}
                  </div>

                  {/* Interactive Dual-Phone Lock/Home Visual */}
                  <button
                    type="button"
                    onClick={() => setPreviewItem(item)}
                    aria-label={`Preview ${item.title} by ${item.creator}`}
                    className="relative z-10 w-full cursor-pointer text-left focus:outline-none"
                  >
                    <DualPhoneThemePreview
                      item={item}
                      clockTime={clockTime}
                      clockDate={clockDate}
                    />
                  </button>

                  {/* Center Heart / Broken Heart Sand-Drop Animation */}
                  {activeCenterFx && (
                    <div
                      key={activeCenterFx.seq}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                    >
                      <CenterLikeHeartBurst mode={activeCenterFx.mode} />
                    </div>
                  )}

                  {/* Bottom Title, Subtitle & Price */}
                  <div className="relative z-10 mt-2.5">
                    <div className="flex items-end justify-between gap-2">
                      <div className="min-w-0">
                        <p className="truncate text-[12.5px] font-bold leading-tight text-white">
                          {item.title}
                        </p>
                        <p className="v-theme-meta-muted mt-0.5 truncate text-[10.5px] text-slate-400">
                          {item.subtitle}
                        </p>
                      </div>

                      {item.isPremium && (
                        <span className="shrink-0 text-[12px] font-bold text-amber-400">
                          ₹{item.priceInr}
                        </span>
                      )}
                    </div>

                    {/* Bottom Divider + Stats */}
                    <div className="mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <button
                        type="button"
                        onClick={() => toggleLike(item)}
                        aria-label={
                          liked ? `Unlike ${item.title}` : `Like ${item.title}`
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
                        <span className="v-theme-meta-muted text-slate-200">
                          {likesDisplay}
                        </span>
                      </button>

                      <span
                        className="v-theme-meta-muted inline-flex items-center gap-1 text-[10.5px] font-semibold text-slate-300"
                        aria-label={`${downloadsDisplay} downloads`}
                      >
                        <ArrowDownToLine size={11} aria-hidden="true" />
                        <span>{downloadsDisplay}</span>
                      </span>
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
                      <p className="v-theme-meta-muted mt-0.5 text-xs text-slate-400">
                        <Link
                          href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                          className="font-semibold text-[#c084fc] hover:underline"
                        >
                          {item.creator}
                        </Link>{" "}
                        · {item.subtitle} · {item.androidVersion} ·{" "}
                        {item.deviceBrand}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => toggleLike(item)}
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

        {/* Infinite Scroll Sentinel */}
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
                <span>Loading themes...</span>
              </span>
            ) : hasMoreToLoad ? (
              <span className="text-slate-400">
                Scroll down to load more themes
              </span>
            ) : (
              <span className="rounded-full border border-indigo-400/20 bg-[#0b0f26]/70 px-4 py-1.5 text-slate-400">
                No more themes to load
              </span>
            )}
          </div>
        )}
      </main>

      {/* Dual-Phone Theme Preview Modal */}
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
          <div className="v-exp-popover-enter relative grid w-full max-w-3xl gap-5 overflow-hidden rounded-3xl border border-purple-400/35 bg-[#090d22] p-5 shadow-2xl md:grid-cols-2">
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-90"
            >
              <X size={16} aria-hidden="true" />
            </button>

            <div className="flex items-center justify-center rounded-2xl bg-[#050816] p-4">
              <DualPhoneThemePreview
                item={previewItem}
                clockTime={clockTime}
                clockDate={clockDate}
                size="modal"
              />
            </div>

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
                      : "Free Theme"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {previewItem.subtitle}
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
                    <p className="text-[10.5px] text-slate-400">
                      Android Version
                    </p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.androidVersion}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">
                      Device / Brand
                    </p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.deviceBrand}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">UI Style</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.uiStyle}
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
                    onClick={() => toggleLike(previewItem)}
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
                    aria-label="Share theme"
                  >
                    <Share2 size={14} aria-hidden="true" />
                    <span>Share</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyOrDownloadTheme(previewItem)}
                  className="v-exp-flash-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
                >
                  <ArrowDownToLine size={14} aria-hidden="true" />
                  <span>
                    {previewItem.isPremium
                      ? `Get Theme Pack (₹${previewItem.priceInr})`
                      : "Apply Free Theme Pack"}
                  </span>
                </button>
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
