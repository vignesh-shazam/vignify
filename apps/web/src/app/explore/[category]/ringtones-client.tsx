"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  ArrowDownToLine,
  AudioWaveform,
  Bell,
  Check,
  ChevronRight,
  Clapperboard,
  Crown,
  Flame,
  Headphones,
  Heart,
  LayoutGrid,
  Leaf,
  List,
  Loader2,
  MoreHorizontal,
  Music2,
  Pause,
  Play,
  Share2,
  SlidersHorizontal,
  Smile,
  Sparkles,
  User,
  Volume2,
  X,
} from "lucide-react";
import type { PublicCategoryContentItem } from "@/lib/public-content";
import {
  CURATED_RINGTONES,
  mapPublicRingtoneToCatalogItem,
  type CatalogRingtoneItem,
  type RingtoneCategoryKey,
  type RingtoneDurationFilter,
  type RingtoneMoodFilter,
  type RingtoneQualityFilter,
  type RingtoneTierFilter,
  type RingtoneWaveformColor,
} from "@/lib/ringtones-catalog";
import { startRingtoneSynthPreview } from "@/lib/ringtone-audio";
import { formatCompactCount } from "@/lib/wallpapers-catalog";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";
import { ExploreTopBar, type ExploreViewer } from "../explore-client";

const WAVE_BAR_HEIGHTS = [
  16, 28, 22, 44, 34, 62, 48, 84, 58, 96, 72, 100, 68, 92, 54, 80, 42, 66, 36,
  50, 26, 38, 20, 28, 16,
] as const;

function getWaveBarClasses(color: RingtoneWaveformColor): string {
  switch (color) {
    case "magenta":
      return "bg-gradient-to-t from-purple-600 via-fuchsia-400 to-pink-400 shadow-[0_0_8px_rgba(232,121,249,0.65)]";
    case "cyan":
      return "bg-gradient-to-t from-blue-600 via-cyan-400 to-sky-300 shadow-[0_0_8px_rgba(34,211,238,0.65)]";
    case "emerald":
      return "bg-gradient-to-t from-emerald-600 via-green-400 to-lime-300 shadow-[0_0_8px_rgba(52,211,153,0.65)]";
    case "violet":
      return "bg-gradient-to-t from-indigo-600 via-violet-400 to-fuchsia-400 shadow-[0_0_8px_rgba(167,139,250,0.65)]";
    case "orange":
      return "bg-gradient-to-t from-orange-600 via-amber-400 to-yellow-300 shadow-[0_0_8px_rgba(251,146,60,0.65)]";
    case "sky":
      return "bg-gradient-to-t from-cyan-600 via-sky-400 to-teal-300 shadow-[0_0_8px_rgba(56,189,248,0.65)]";
    case "gold":
      return "bg-gradient-to-t from-amber-600 via-yellow-400 to-amber-200 shadow-[0_0_8px_rgba(250,204,21,0.65)]";
    case "pink":
      return "bg-gradient-to-t from-rose-600 via-pink-400 to-fuchsia-300 shadow-[0_0_8px_rgba(244,114,182,0.65)]";
    case "purple":
      return "bg-gradient-to-t from-violet-700 via-purple-400 to-pink-400 shadow-[0_0_8px_rgba(192,132,252,0.65)]";
    case "peach":
      return "bg-gradient-to-t from-rose-500 via-orange-300 to-amber-200 shadow-[0_0_8px_rgba(253,186,116,0.65)]";
  }
}

type DayCategoryTile = {
  id: string;
  label: Exclude<RingtoneCategoryKey, "All">;
  kind:
    | "trending"
    | "music"
    | "beats"
    | "cinematic"
    | "notification"
    | "nature"
    | "anime"
    | "funny";
};

const RINGTONES_OF_DAY_TILES: readonly DayCategoryTile[] = [
  { id: "rod-trending", label: "Trending", kind: "trending" },
  { id: "rod-music", label: "Music", kind: "music" },
  { id: "rod-beats", label: "BGM / Beats", kind: "beats" },
  { id: "rod-cinematic", label: "Cinematic", kind: "cinematic" },
  { id: "rod-notification", label: "Notification", kind: "notification" },
  { id: "rod-nature", label: "Nature", kind: "nature" },
  { id: "rod-anime", label: "Anime", kind: "anime" },
  { id: "rod-funny", label: "Funny", kind: "funny" },
];

const WAVE_COLOR_SWATCHES: readonly {
  key: RingtoneWaveformColor | "all";
  label: string;
  hex: string;
}[] = [
  {
    key: "all",
    label: "All Tones",
    hex: "linear-gradient(135deg,#e879f9,#22d3ee)",
  },
  { key: "magenta", label: "Cyber Pink", hex: "#e879f9" },
  { key: "cyan", label: "Electric Cyan", hex: "#22d3ee" },
  { key: "emerald", label: "Nature Green", hex: "#34d399" },
  { key: "gold", label: "Cinematic Gold", hex: "#facc15" },
  { key: "orange", label: "Warm Beats", hex: "#fb923c" },
  { key: "violet", label: "Anime Violet", hex: "#a78bfa" },
];

function DayTileVisual({ kind }: { kind: DayCategoryTile["kind"] }) {
  switch (kind) {
    case "trending":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#7f1d1d_0%,#4c0519_55%,#09081a_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#fb7185] drop-shadow-[0_0_18px_rgba(251,113,133,0.75)] transition-transform duration-300 group-hover:scale-110">
            <Flame size={34} fill="currentColor" aria-hidden="true" />
          </div>
        </>
      );
    case "music":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#4c1d95_0%,#2e1065_55%,#08091a_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#c4b5fd] drop-shadow-[0_0_18px_rgba(167,139,250,0.75)] transition-transform duration-300 group-hover:scale-110">
            <Music2 size={34} aria-hidden="true" />
          </div>
        </>
      );
    case "beats":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#1e3a8a_0%,#172554_55%,#070818_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#60a5fa] drop-shadow-[0_0_18px_rgba(96,165,250,0.8)] transition-transform duration-300 group-hover:scale-110">
            <Headphones size={34} aria-hidden="true" />
          </div>
        </>
      );
    case "cinematic":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#581c87_0%,#3b0764_55%,#08081a_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#d8b4fe] drop-shadow-[0_0_18px_rgba(192,132,252,0.7)] transition-transform duration-300 group-hover:scale-110">
            <Clapperboard size={34} aria-hidden="true" />
          </div>
        </>
      );
    case "notification":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#78350f_0%,#451a03_55%,#090814_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#fcd34d] drop-shadow-[0_0_18px_rgba(252,211,77,0.75)] transition-transform duration-300 group-hover:scale-110">
            <Bell size={34} aria-hidden="true" />
          </div>
        </>
      );
    case "nature":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#064e3b_0%,#052e16_55%,#060b14_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#34d399] drop-shadow-[0_0_18px_rgba(52,211,153,0.75)] transition-transform duration-300 group-hover:scale-110">
            <Leaf size={34} fill="currentColor" aria-hidden="true" />
          </div>
        </>
      );
    case "anime":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#5b21b6_0%,#2e1065_55%,#08071a_100%)]"
          />
          <svg
            width="38"
            height="38"
            viewBox="0 0 40 40"
            fill="none"
            aria-hidden="true"
            className="relative z-10 mb-auto mt-2.5 drop-shadow-[0_0_16px_rgba(217,70,239,0.75)] transition-transform duration-300 group-hover:scale-110"
          >
            <path
              d="M20 5L24.5 11.5L32 9L28 16L34 20.5L26.5 22L28 29L20 26L12 29L13.5 22L6 20.5L12 16L8 9L15.5 11.5L20 5Z"
              fill="#e9d5ff"
              stroke="#c084fc"
              strokeWidth="1.2"
            />
            <circle cx="20" cy="24" r="5.5" fill="#e9d5ff" />
          </svg>
        </>
      );
    case "funny":
      return (
        <>
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,#854d0e_0%,#422006_55%,#090814_100%)]"
          />
          <div className="relative z-10 mb-auto mt-3 text-[#fde047] drop-shadow-[0_0_18px_rgba(253,224,71,0.75)] transition-transform duration-300 group-hover:scale-110">
            <Smile size={34} aria-hidden="true" />
          </div>
        </>
      );
  }
}

function RingtoneWaveformStrip({
  color,
  isPlaying,
  compact = false,
}: {
  color: RingtoneWaveformColor;
  isPlaying: boolean;
  compact?: boolean;
}) {
  const barClasses = getWaveBarClasses(color);
  const scaleHeight = compact ? 0.36 : 0.56;

  return (
    <div className="flex min-w-0 flex-1 items-center justify-center gap-[2.5px]">
      {WAVE_BAR_HEIGHTS.map((heightPct, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          style={{
            height: `${Math.max(4, Math.round(heightPct * scaleHeight))}px`,
            animationDelay: `${(idx % 6) * 85}ms`,
          }}
          className={`w-[2.5px] shrink-0 rounded-full transition-all duration-200 ${barClasses} ${
            isPlaying ? "v-wave-bar--playing" : "opacity-90"
          }`}
        />
      ))}
    </div>
  );
}

const INITIAL_BATCH = 10;
const SCROLL_BATCH_SIZE = 5;

export function RingtonesCatalogClient({
  viewer,
  initialLiveRingtones,
  pageTitle = "Ringtones",
  pageDescription = "Discover and download high-quality ringtones for your Android device.",
  activeNav = "Ringtones",
}: {
  viewer: ExploreViewer;
  initialLiveRingtones: PublicCategoryContentItem[];
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState<RingtoneCategoryKey>("All");
  const [durationFilter, setDurationFilter] =
    useState<RingtoneDurationFilter>("all");
  const [moodFilter, setMoodFilter] = useState<RingtoneMoodFilter>("all");
  const [tierFilter, setTierFilter] = useState<RingtoneTierFilter>("all");
  const [qualityFilter, setQualityFilter] =
    useState<RingtoneQualityFilter>("all");
  const [waveColorFilter, setWaveColorFilter] = useState<
    RingtoneWaveformColor | "all"
  >("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [visibleCuratedCount, setVisibleCuratedCount] = useState(
    Math.min(INITIAL_BATCH, CURATED_RINGTONES.length),
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioStopRef = useRef<(() => void) | null>(null);

  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>(
    {},
  );
  const fxSeqRef = useRef(0);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CatalogRingtoneItem | null>(
    null,
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingLockRef = useRef(false);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setPreviewItem(null);
        setOpenMenuId(null);
      }
    }
    function onMouseDown() {
      setOpenMenuId(null);
    }
    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onMouseDown);
    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onMouseDown);
    };
  }, []);

  useEffect(() => {
    return () => {
      audioStopRef.current?.();
    };
  }, []);

  function pushToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function stopCurrentAudio() {
    if (audioStopRef.current) {
      audioStopRef.current();
      audioStopRef.current = null;
    }
    setPlayingId(null);
  }

  function togglePlayRingtone(item: CatalogRingtoneItem) {
    if (playingId === item.id) {
      stopCurrentAudio();
      return;
    }

    stopCurrentAudio();
    setPlayingId(item.id);
    audioStopRef.current = startRingtoneSynthPreview(item.synthProfile, () => {
      setPlayingId((prev) => (prev === item.id ? null : prev));
      audioStopRef.current = null;
    });
  }

  function toggleLike(item: CatalogRingtoneItem) {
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

  function handleDownloadRingtone(item: CatalogRingtoneItem) {
    setOpenMenuId(null);
    pushToast(
      item.isPremium
        ? `Preview clip saved for ${item.title} (${item.quality})`
        : `Saved ${item.title} (${item.durationLabel} · ${item.quality})`,
    );
  }

  async function handleCopyShare(item: CatalogRingtoneItem) {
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
    setDurationFilter("all");
    setMoodFilter("all");
    setTierFilter("all");
    setQualityFilter("all");
    setWaveColorFilter("all");
  }

  const liveMapped = useMemo(
    () => initialLiveRingtones.map(mapPublicRingtoneToCatalogItem),
    [initialLiveRingtones],
  );

  // Seamless dual-half marquee for Ringtones of the Day
  const marqueeHalves = useMemo(
    () => [RINGTONES_OF_DAY_TILES, RINGTONES_OF_DAY_TILES] as const,
    [],
  );

  const q = searchQuery.trim().toLowerCase();
  const hasAnyFilter =
    Boolean(q) ||
    selectedCategory !== "All" ||
    durationFilter !== "all" ||
    moodFilter !== "all" ||
    tierFilter !== "all" ||
    qualityFilter !== "all" ||
    waveColorFilter !== "all";

  const hasMoreToLoad =
    !hasAnyFilter && visibleCuratedCount < CURATED_RINGTONES.length;

  const handleLoadMore = useCallback(async () => {
    if (loadingLockRef.current || !hasMoreToLoad) return;
    loadingLockRef.current = true;
    setIsLoadingMore(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      setVisibleCuratedCount((prev) =>
        Math.min(CURATED_RINGTONES.length, prev + SCROLL_BATCH_SIZE),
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
    ? [...liveMapped, ...CURATED_RINGTONES]
    : [...liveMapped, ...CURATED_RINGTONES.slice(0, visibleCuratedCount)];

  const filteredItems = activePool.filter((item) => {
    if (selectedCategory !== "All" && !item.tags.includes(selectedCategory))
      return false;
    if (durationFilter === "short" && item.durationSec >= 20) return false;
    if (
      durationFilter === "medium" &&
      (item.durationSec < 20 || item.durationSec > 35)
    )
      return false;
    if (durationFilter === "long" && item.durationSec <= 35) return false;
    if (moodFilter !== "all" && item.mood !== moodFilter) return false;
    if (tierFilter === "free" && item.isPremium) return false;
    if (tierFilter === "premium" && !item.isPremium) return false;
    if (qualityFilter !== "all" && item.quality !== qualityFilter) return false;
    if (waveColorFilter !== "all" && item.waveformColor !== waveColorFilter)
      return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.subtitle.toLowerCase().includes(q) ||
      item.creator.toLowerCase().includes(q) ||
      item.tags.some((t) => t.toLowerCase().includes(q))
    );
  });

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
          <span className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/40 bg-fuchsia-500/20 text-[#e879f9] shadow-[0_0_22px_rgba(217,70,239,0.3)]">
            <Music2 size={21} aria-hidden="true" />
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

        {/* Ringtones of the Day — Seamless Infinite Marquee */}
        <section
          className="v-exp-rise mb-6"
          aria-label="Ringtones of the Day"
        >
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold text-white">
              <AudioWaveform
                size={18}
                className="text-[#e879f9]"
                aria-hidden="true"
              />
              <span>Ringtones of the Day</span>
            </h2>
          </div>

          <div className="v-wotd-marquee-viewport">
            <div className="v-wotd-marquee-track">
              {marqueeHalves.map((half, halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex shrink-0 gap-3 pr-3"
                >
                  {half.map((tile) => {
                    const isSelected = selectedCategory === tile.label;
                    return (
                      <button
                        key={`${tile.id}-${halfIdx}`}
                        type="button"
                        tabIndex={halfIdx === 1 ? -1 : 0}
                        onClick={() =>
                          setSelectedCategory((prev) =>
                            prev === tile.label ? "All" : tile.label,
                          )
                        }
                        className={`v-exp-card group relative flex h-[108px] w-[154px] shrink-0 flex-col items-center justify-end overflow-hidden rounded-2xl p-2.5 text-center ${
                          isSelected
                            ? "ring-2 ring-[#e879f9] ring-offset-2 ring-offset-[#050514]"
                            : ""
                        }`}
                      >
                        <DayTileVisual kind={tile.kind} />
                        <span className="v-exp-overlay-text relative z-10 text-[12px] font-semibold tracking-tight text-white">
                          {tile.label}
                        </span>
                      </button>
                    );
                  })}
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Filter Bar Row Matching Ringtones Mockup */}
        <div className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => setShowFiltersDrawer((prev) => !prev)}
                aria-expanded={showFiltersDrawer}
                className="v-exp-chip v-exp-chip--active v-exp-flash-btn inline-flex h-9 items-center gap-1.5 rounded-full border px-4 text-xs font-semibold text-white"
              >
                <SlidersHorizontal size={13} aria-hidden="true" />
                <span>Filters</span>
                {waveColorFilter !== "all" && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/25 px-1 text-[10px] font-bold">
                    1
                  </span>
                )}
              </button>

              <select
                value={selectedCategory}
                aria-label="Filter by ringtone category"
                onChange={(e) =>
                  setSelectedCategory(e.target.value as RingtoneCategoryKey)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="All">Category: All</option>
                <option value="Trending">Trending</option>
                <option value="Music">Music</option>
                <option value="BGM / Beats">BGM / Beats</option>
                <option value="Cinematic">Cinematic</option>
                <option value="Notification">Notification</option>
                <option value="Nature">Nature</option>
                <option value="Anime">Anime</option>
                <option value="Funny">Funny</option>
              </select>

              <select
                value={durationFilter}
                aria-label="Filter by duration"
                onChange={(e) =>
                  setDurationFilter(e.target.value as RingtoneDurationFilter)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Duration: Any</option>
                <option value="short">Short (&lt; 20s)</option>
                <option value="medium">Medium (20–35s)</option>
                <option value="long">Long (&gt; 35s)</option>
              </select>

              <select
                value={moodFilter}
                aria-label="Filter by mood"
                onChange={(e) =>
                  setMoodFilter(e.target.value as RingtoneMoodFilter)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Mood: Any</option>
                <option value="Energetic">Energetic</option>
                <option value="Epic">Epic</option>
                <option value="Chill / Relax">Chill / Relax</option>
                <option value="Clean Alert">Clean Alert</option>
                <option value="Playful">Playful</option>
              </select>

              <select
                value={tierFilter}
                aria-label="Filter by free or premium type"
                onChange={(e) =>
                  setTierFilter(e.target.value as RingtoneTierFilter)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Type: Free &amp; Premium</option>
                <option value="free">Free Only (₹0)</option>
                <option value="premium">Premium Only</option>
              </select>

              <select
                value={qualityFilter}
                aria-label="Filter by audio quality"
                onChange={(e) =>
                  setQualityFilter(e.target.value as RingtoneQualityFilter)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Audio Quality: Any</option>
                <option value="Lossless FLAC">Lossless FLAC</option>
                <option value="320kbps MP3">320kbps MP3</option>
                <option value="HD AAC">HD AAC</option>
              </select>
            </div>

            <div className="flex shrink-0 items-center gap-1 rounded-xl border border-indigo-400/20 bg-[#0c1026]/90 p-1">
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

          {showFiltersDrawer && (
            <div className="v-exp-popover-enter flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-purple-400/25 bg-[#0a0d22]/90 px-4 py-3">
              <div className="flex flex-wrap items-center gap-2.5">
                <span className="text-xs font-semibold text-slate-300">
                  Waveform Tone Filter:
                </span>
                {WAVE_COLOR_SWATCHES.map((swatch) => {
                  const selected = waveColorFilter === swatch.key;
                  return (
                    <button
                      key={swatch.key}
                      type="button"
                      onClick={() => setWaveColorFilter(swatch.key)}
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
          )}

          {hasAnyFilter && !showFiltersDrawer && (
            <div className="flex items-center justify-between text-xs text-slate-400">
              <span>
                Showing{" "}
                <strong className="text-white">{filteredItems.length}</strong>{" "}
                {filteredItems.length === 1 ? "ringtone" : "ringtones"}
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

        {/* Ringtones Grid / List */}
        {filteredItems.length === 0 ? (
          <div className="v-exp-card flex min-h-60 flex-col items-center justify-center rounded-3xl p-8 text-center">
            <Sparkles
              size={28}
              className="text-purple-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-bold text-white">
              No ringtones match those filters
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Try clearing duration, mood, or audio quality filters to explore
              more tracks.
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
          /* 5-Column Neon Waveform Ringtone Cards */
          <div className="v-exp-rise grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {filteredItems.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              const likesDisplay = formatCompactCount(
                item.likesCount + (liked ? 1 : 0),
              );
              const downloadsDisplay = formatCompactCount(item.downloadsCount);
              const activeCenterFx = centerFx[item.id];
              const isPlaying = playingId === item.id;

              return (
                <article
                  key={item.id}
                  className="v-exp-card group relative flex flex-col justify-between overflow-visible rounded-[18px] p-3.5"
                >
                  {/* Top Row: Creator Link Left · Free/Premium Right */}
                  <div className="relative z-10 flex items-center justify-between gap-2">
                    <Link
                      href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                      aria-label={`View creator profile ${item.creator}`}
                      className="inline-flex max-w-[62%] items-center gap-1.5 rounded-full bg-white/[0.06] px-1.5 py-0.5 text-[10.5px] font-medium text-slate-200 transition hover:bg-purple-600/75 hover:text-white"
                    >
                      <span
                        className={`grid h-4 w-4 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[8px] font-bold text-white ${item.creatorAccent}`}
                      >
                        {item.creatorInitial}
                      </span>
                      <span className="truncate">{item.creator}</span>
                    </Link>

                    {item.isPremium ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2.5 py-0.5 text-[10px] font-semibold text-purple-100">
                        <Crown
                          size={9}
                          className="text-amber-400"
                          aria-hidden="true"
                        />
                        <span>Premium</span>
                      </span>
                    ) : (
                      <span className="shrink-0 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        Free
                      </span>
                    )}
                  </div>

                  {/* Interactive Horizontal Waveform Player Row */}
                  <div className="relative my-3.5 flex items-center gap-2.5">
                    <button
                      type="button"
                      onClick={() => togglePlayRingtone(item)}
                      aria-label={
                        isPlaying ? `Pause ${item.title}` : `Play ${item.title}`
                      }
                      aria-pressed={isPlaying}
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition active:scale-90 ${
                        isPlaying
                          ? "border-fuchsia-300 bg-gradient-to-r from-[#8b31f7] to-[#e522de] text-white shadow-[0_0_20px_rgba(217,70,239,0.6)]"
                          : "border-white/35 bg-[#090d22] text-white shadow-[0_0_14px_rgba(139,92,246,0.2)] hover:border-purple-400 hover:bg-purple-600/30"
                      }`}
                    >
                      {isPlaying ? (
                        <Pause size={14} fill="currentColor" aria-hidden="true" />
                      ) : (
                        <Play
                          size={14}
                          fill="currentColor"
                          className="ml-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    <button
                      type="button"
                      onClick={() => togglePlayRingtone(item)}
                      aria-label={`Toggle audio waveform for ${item.title}`}
                      className="flex min-w-0 flex-1 items-center focus:outline-none"
                    >
                      <RingtoneWaveformStrip
                        color={item.waveformColor}
                        isPlaying={isPlaying}
                        compact
                      />
                    </button>

                    <span className="v-theme-meta-muted shrink-0 text-[11px] font-semibold tabular-nums text-slate-300">
                      {item.durationLabel}
                    </span>

                    {/* Center Heart / Broken Heart Sand-Drop Burst */}
                    {activeCenterFx && (
                      <div
                        key={activeCenterFx.seq}
                        aria-hidden="true"
                        className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                      >
                        <CenterLikeHeartBurst mode={activeCenterFx.mode} />
                      </div>
                    )}
                  </div>

                  {/* Title & Subtitle */}
                  <div className="mb-2.5">
                    <button
                      type="button"
                      onClick={() => setPreviewItem(item)}
                      className="block w-full truncate text-left text-[13.5px] font-bold leading-snug text-white transition hover:text-[#e879f9]"
                    >
                      {item.title}
                    </button>
                    <p className="v-theme-meta-muted mt-0.5 truncate text-[11px] text-slate-400">
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Bottom Divider + Stats + Overflow Menu */}
                  <div className="relative flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                    <div className="flex items-center gap-3">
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
                          size={13}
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
                        className="v-theme-meta-muted inline-flex items-center gap-1 text-[11px] font-semibold text-slate-300"
                        aria-label={`${downloadsDisplay} downloads`}
                      >
                        <ArrowDownToLine size={11} aria-hidden="true" />
                        <span>{downloadsDisplay}</span>
                      </span>
                    </div>

                    <div className="relative">
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          setOpenMenuId((prev) =>
                            prev === item.id ? null : item.id,
                          );
                        }}
                        aria-label={`More actions for ${item.title}`}
                        aria-expanded={openMenuId === item.id}
                        className="grid h-6 w-6 place-items-center rounded-md text-slate-400 transition hover:bg-white/10 hover:text-white active:scale-90"
                      >
                        <MoreHorizontal size={15} aria-hidden="true" />
                      </button>

                      {openMenuId === item.id && (
                        <div
                          onMouseDown={(e) => e.stopPropagation()}
                          className="v-exp-popover-enter absolute right-0 bottom-full z-30 mb-1.5 flex w-44 flex-col gap-0.5 rounded-xl border border-indigo-400/35 bg-[#0b1028]/95 p-1.5 shadow-2xl backdrop-blur-xl"
                        >
                          <button
                            type="button"
                            onClick={() => {
                              setOpenMenuId(null);
                              setPreviewItem(item);
                            }}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                          >
                            <Volume2 size={12} aria-hidden="true" />
                            <span>Open Player Modal</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDownloadRingtone(item)}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                          >
                            <ArrowDownToLine size={12} aria-hidden="true" />
                            <span>Save Ringtone</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => void handleCopyShare(item)}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                          >
                            <Share2 size={12} aria-hidden="true" />
                            <span>Copy Share Link</span>
                          </button>
                          <Link
                            href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                            className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-[#c084fc] hover:bg-white/10 hover:text-white"
                          >
                            <User size={12} aria-hidden="true" />
                            <span>Creator Profile</span>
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
          /* List View Mode */
          <div className="v-exp-rise space-y-2.5">
            {filteredItems.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              const isPlaying = playingId === item.id;
              return (
                <article
                  key={item.id}
                  className="v-exp-card flex flex-wrap items-center justify-between gap-4 rounded-2xl p-3.5"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <button
                      type="button"
                      onClick={() => togglePlayRingtone(item)}
                      aria-label={
                        isPlaying ? `Pause ${item.title}` : `Play ${item.title}`
                      }
                      className={`grid h-10 w-10 shrink-0 place-items-center rounded-full border transition active:scale-90 ${
                        isPlaying
                          ? "border-fuchsia-300 bg-gradient-to-r from-[#8b31f7] to-[#e522de] text-white"
                          : "border-white/25 bg-[#090d22] text-white hover:border-purple-400"
                      }`}
                    >
                      {isPlaying ? (
                        <Pause size={14} fill="currentColor" aria-hidden="true" />
                      ) : (
                        <Play
                          size={14}
                          fill="currentColor"
                          className="ml-0.5"
                          aria-hidden="true"
                        />
                      )}
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => setPreviewItem(item)}
                          className="truncate text-sm font-bold text-white hover:text-[#e879f9]"
                        >
                          {item.title}
                        </button>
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
                        · {item.subtitle} · {item.durationLabel} · {item.quality}
                      </p>
                    </div>
                  </div>

                  <div className="hidden w-48 sm:flex">
                    <RingtoneWaveformStrip
                      color={item.waveformColor}
                      isPlaying={isPlaying}
                      compact
                    />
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

        {/* Bottom Infinite Scroll Sentinel */}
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
                <span>Loading ringtones...</span>
              </span>
            ) : hasMoreToLoad ? (
              <span className="text-slate-400">
                Scroll down to load more ringtones
              </span>
            ) : (
              <span className="rounded-full border border-indigo-400/20 bg-[#0b0f26]/70 px-4 py-1.5 text-slate-400">
                No more ringtones to load
              </span>
            )}
          </div>
        )}
      </main>

      {/* Interactive Ringtone Player Modal */}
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
          <div className="v-exp-popover-enter relative w-full max-w-lg overflow-hidden rounded-3xl border border-purple-400/35 bg-[#090d22] p-6 shadow-2xl">
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close ringtone player"
              className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-90"
            >
              <X size={16} aria-hidden="true" />
            </button>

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
                  : "Free Ringtone"}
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

            {/* Studio Equalizer Deck */}
            <div className="mt-4 flex items-center gap-3 rounded-2xl border border-white/10 bg-[#050816] p-4">
              <button
                type="button"
                onClick={() => togglePlayRingtone(previewItem)}
                aria-label={
                  playingId === previewItem.id
                    ? `Pause ${previewItem.title}`
                    : `Play ${previewItem.title}`
                }
                className="v-exp-flash-btn grid h-12 w-12 shrink-0 place-items-center rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] text-white shadow-[0_0_22px_rgba(217,70,239,0.5)]"
              >
                {playingId === previewItem.id ? (
                  <Pause size={18} fill="currentColor" aria-hidden="true" />
                ) : (
                  <Play
                    size={18}
                    fill="currentColor"
                    className="ml-0.5"
                    aria-hidden="true"
                  />
                )}
              </button>

              <RingtoneWaveformStrip
                color={previewItem.waveformColor}
                isPlaying={playingId === previewItem.id}
              />

              <span className="shrink-0 text-xs font-semibold tabular-nums text-slate-300">
                {previewItem.durationLabel}
              </span>
            </div>

            <div className="mt-4 grid grid-cols-3 gap-2 text-xs">
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                <p className="text-[10.5px] text-slate-400">Mood</p>
                <p className="mt-0.5 font-semibold text-white">
                  {previewItem.mood}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                <p className="text-[10.5px] text-slate-400">Audio</p>
                <p className="mt-0.5 font-semibold text-white">
                  {previewItem.quality}
                </p>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                <p className="text-[10.5px] text-slate-400">Downloads</p>
                <p className="mt-0.5 font-semibold text-white">
                  {formatCompactCount(previewItem.downloadsCount)}
                </p>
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
                  aria-label="Share ringtone"
                >
                  <Share2 size={14} aria-hidden="true" />
                  <span>Share</span>
                </button>
              </div>

              <button
                type="button"
                onClick={() => handleDownloadRingtone(previewItem)}
                className="v-exp-flash-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
              >
                <ArrowDownToLine size={14} aria-hidden="true" />
                <span>
                  {previewItem.isPremium
                    ? `Download Preview (${previewItem.quality} · ₹${previewItem.priceInr})`
                    : `Download Free (${previewItem.quality})`}
                </span>
              </button>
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
