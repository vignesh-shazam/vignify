"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  Camera,
  Check,
  ChevronRight,
  Crown,
  ExternalLink,
  Folder,
  Heart,
  Image as ImageIcon,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  MessageSquare,
  MoreHorizontal,
  Music2,
  Pause,
  Phone,
  Play,
  Share2,
  ShoppingCart,
  Trash2,
  Upload,
  UploadCloud,
  X,
} from "lucide-react";
import {
  CURATED_COLLECTION_ITEMS,
  type CollectionAssetKind,
  type CollectionIconPreset,
  type CollectionOwnedItem,
} from "@/lib/collections-catalog";
import { formatCompactCount } from "@/lib/wallpapers-catalog";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";
import {
  ExploreTopBar,
  readLocalClockLabel,
  type ExploreViewer,
} from "../explore/explore-client";

type OwnershipTab = "all" | "uploaded" | "purchased";
type CategoryTab = "All" | CollectionAssetKind;

const WAVEFORM_BARS = [
  18, 28, 42, 32, 56, 74, 48, 86, 62, 95, 72, 100, 78, 92, 64, 88, 52, 76, 40,
  58, 34, 44, 24, 30, 20,
] as const;

const PURPLE_GLASS_ICONS = [
  Phone,
  MessageSquare,
  ImageIcon,
  Camera,
  Phone,
  Play,
  Music2,
  Folder,
] as const;

const COLORPOP_TILES = [
  { Icon: Phone, bg: "from-emerald-400 to-green-600" },
  { Icon: MessageSquare, bg: "from-sky-400 to-blue-600" },
  { Icon: Heart, bg: "from-pink-400 to-rose-600" },
  { Icon: Camera, bg: "from-amber-400 to-orange-500" },
  { Icon: Play, bg: "from-fuchsia-400 to-purple-600" },
  { Icon: Music2, bg: "from-indigo-400 to-blue-600" },
] as const;

function CollectionThemePreview({
  item,
  clockTime,
}: {
  item: CollectionOwnedItem;
  clockTime: string;
}) {
  const clockClass = item.isLightSurface
    ? "text-slate-800"
    : "text-white drop-shadow";

  return (
    <div className="flex h-[132px] items-end justify-center overflow-hidden rounded-xl border border-white/10 bg-[#070a1b] px-3 pt-2.5">
      {/* Left Phone */}
      <div className="relative -mr-2 aspect-[9/16.5] w-[46%] overflow-hidden rounded-[11px] border border-white/25 bg-[#060918] shadow-lg transition-transform duration-300 group-hover:-translate-x-0.5 group-hover:-translate-y-0.5">
        <Image
          src={item.imageSrc}
          alt={item.title}
          fill
          unoptimized={item.isLiveDb}
          sizes="110px"
          className="object-cover"
        />
        <div className="relative z-10 flex h-full flex-col items-center justify-between p-1.5">
          <div className="flex flex-col items-center">
            <span className="h-[2px] w-3.5 rounded-full bg-black/75" />
            <span className={`mt-1.5 text-[10px] font-bold leading-none ${clockClass}`}>
              {clockTime}
            </span>
          </div>
          <span className="h-[2px] w-4 rounded-full bg-white/40" />
        </div>
      </div>

      {/* Right Phone */}
      <div className="relative mt-2 aspect-[9/16.5] w-[46%] overflow-hidden rounded-[11px] border border-white/25 bg-[#060918] shadow-xl transition-transform duration-300 group-hover:translate-x-0.5 group-hover:-translate-y-1">
        <Image
          src={item.imageSrc}
          alt={`${item.title} home screen`}
          fill
          unoptimized={item.isLiveDb}
          sizes="110px"
          className="object-cover"
        />
        <div className="relative z-10 flex h-full flex-col justify-between p-1.5">
          <div className="flex flex-col items-center">
            <span className="h-[2px] w-3.5 rounded-full bg-black/75" />
            <div className="mt-1.5 w-full rounded bg-black/35 px-1 py-0.5 text-[5.5px] font-semibold text-white backdrop-blur-sm">
              {clockTime}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-0.5">
            {["#8b5cf6", "#ec4899", "#06b6d4", "#f97316", "#10b981", "#6366f1"].map(
              (hex, idx) => (
                <span
                  key={idx}
                  aria-hidden="true"
                  style={{ backgroundColor: hex }}
                  className="block aspect-square rounded-[2.5px]"
                />
              ),
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function CollectionIconsPreview({ preset }: { preset?: CollectionIconPreset }) {
  if (preset === "colorpop") {
    return (
      <div className="grid h-[132px] place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#070a1b] p-3">
        <div className="grid grid-cols-3 gap-2">
          {COLORPOP_TILES.map(({ Icon, bg }, idx) => (
            <span
              key={idx}
              className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br text-white shadow-[inset_0_2px_3px_rgba(255,255,255,0.4),0_4px_10px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105 ${bg}`}
            >
              <Icon size={17} aria-hidden="true" />
            </span>
          ))}
        </div>
      </div>
    );
  }

  const isGold = preset === "gold-oled";
  return (
    <div className="grid h-[132px] place-items-center overflow-hidden rounded-xl border border-white/10 bg-[#070a1b] p-3">
      <div className="grid grid-cols-4 gap-2">
        {PURPLE_GLASS_ICONS.map((SlotIcon, idx) => (
          <span
            key={idx}
            className={`grid h-9 w-9 place-items-center rounded-[10px] border transition-transform duration-300 group-hover:scale-105 ${
              isGold
                ? "border-amber-400/40 bg-[#141522] text-amber-300 shadow-[inset_0_1px_1px_rgba(250,204,21,0.2)]"
                : "border-purple-400/45 bg-gradient-to-br from-violet-600/75 to-fuchsia-600/65 text-white shadow-[0_4px_14px_rgba(147,51,234,0.4)]"
            }`}
          >
            <SlotIcon size={15} aria-hidden="true" />
          </span>
        ))}
      </div>
    </div>
  );
}

function CollectionRingtonePreview({
  item,
  isPlaying,
  onTogglePlay,
}: {
  item: CollectionOwnedItem;
  isPlaying: boolean;
  onTogglePlay: () => void;
}) {
  const isCyan = item.ringtoneColor === "cyan";
  const barColor = isCyan
    ? "bg-gradient-to-t from-sky-500 via-cyan-300 to-sky-400 shadow-[0_0_8px_rgba(56,189,248,0.6)]"
    : "bg-gradient-to-t from-purple-500 via-fuchsia-400 to-pink-400 shadow-[0_0_8px_rgba(232,121,249,0.65)]";

  return (
    <div className="relative flex h-[132px] flex-col items-center justify-between overflow-hidden rounded-xl border border-white/10 bg-[radial-gradient(circle_at_50%_45%,rgba(126,34,206,0.28),#060918_75%)] px-3 py-3">
      <div className="mt-2 flex h-12 w-full items-center justify-center gap-[3px]">
        {WAVEFORM_BARS.map((heightPct, idx) => (
          <span
            key={idx}
            aria-hidden="true"
            style={{
              height: `${Math.round(heightPct * 0.44)}px`,
              animationDelay: `${(idx % 6) * 90}ms`,
            }}
            className={`w-[3px] rounded-full transition-all duration-200 ${barColor} ${
              isPlaying ? "v-wave-bar--playing" : "opacity-85"
            }`}
          />
        ))}
      </div>

      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          onTogglePlay();
        }}
        aria-label={isPlaying ? `Pause ${item.title}` : `Play ${item.title}`}
        aria-pressed={isPlaying}
        className={`grid h-9 w-9 place-items-center rounded-full border transition active:scale-90 ${
          isPlaying
            ? "border-fuchsia-300 bg-gradient-to-r from-[#8b31f7] to-[#e522de] text-white shadow-[0_0_18px_rgba(217,70,239,0.6)]"
            : "border-white/30 bg-white/10 text-white hover:border-purple-300 hover:bg-purple-500/30"
        }`}
      >
        {isPlaying ? (
          <Pause size={14} fill="currentColor" aria-hidden="true" />
        ) : (
          <Play size={14} fill="currentColor" className="ml-0.5" aria-hidden="true" />
        )}
      </button>
    </div>
  );
}

function getKindIcon(kind: CollectionAssetKind) {
  if (kind === "Theme") return <Layers size={12} aria-hidden="true" />;
  if (kind === "Icons") return <LayoutGrid size={12} aria-hidden="true" />;
  if (kind === "Ringtone") return <Music2 size={12} aria-hidden="true" />;
  return <ImageIcon size={12} aria-hidden="true" />;
}

const INITIAL_VISIBLE = 10;
const PAGE_INCREMENT = 5;

export function MyCollectionsClient({
  viewer,
  initialLiveItems,
}: {
  viewer: ExploreViewer;
  initialLiveItems: CollectionOwnedItem[];
}) {
  const [items, setItems] = useState<CollectionOwnedItem[]>(() => [
    ...initialLiveItems,
    ...CURATED_COLLECTION_ITEMS,
  ]);
  const [ownershipTab, setOwnershipTab] = useState<OwnershipTab>("all");
  const [categoryTab, setCategoryTab] = useState<CategoryTab>("All");
  const [searchQuery, setSearchQuery] = useState("");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>(
    {},
  );
  const fxSeqRef = useRef(0);

  const [playingId, setPlayingId] = useState<string | null>(null);
  const audioStopRef = useRef<(() => void) | null>(null);

  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CollectionOwnedItem | null>(
    null,
  );
  const [toastMsg, setToastMsg] = useState<string | null>(null);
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
    function onDocKeyDown(e: KeyboardEvent) {
      if (e.key === "Escape") {
        setPreviewItem(null);
        setOpenMenuId(null);
      }
    }
    function onDocMouseDown() {
      setOpenMenuId(null);
    }
    document.addEventListener("keydown", onDocKeyDown);
    document.addEventListener("mousedown", onDocMouseDown);
    return () => {
      document.removeEventListener("keydown", onDocKeyDown);
      document.removeEventListener("mousedown", onDocMouseDown);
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

  function handleTogglePlayRingtone(item: CollectionOwnedItem) {
    if (playingId === item.id) {
      stopCurrentAudio();
      return;
    }

    stopCurrentAudio();
    setPlayingId(item.id);

    try {
      const AudioCtx = window.AudioContext;
      if (!AudioCtx) return;
      const ctx = new AudioCtx();
      const master = ctx.createGain();
      master.gain.setValueAtTime(0.06, ctx.currentTime);
      master.connect(ctx.destination);

      const notes =
        item.ringtoneTone === "rain"
          ? [293.66, 369.99, 440, 587.33]
          : item.ringtoneTone === "chime"
            ? [523.25, 659.25, 783.99, 1046.5]
            : [220, 277.18, 329.63, 440];

      const oscs = notes.map((freq, idx) => {
        const osc = ctx.createOscillator();
        const noteGain = ctx.createGain();
        osc.type = idx % 2 === 0 ? "sine" : "triangle";
        osc.frequency.setValueAtTime(freq, ctx.currentTime);
        noteGain.gain.setValueAtTime(0.001, ctx.currentTime);
        noteGain.gain.exponentialRampToValueAtTime(
          0.18,
          ctx.currentTime + 0.25 + idx * 0.14,
        );
        noteGain.gain.exponentialRampToValueAtTime(
          0.02,
          ctx.currentTime + 3.2,
        );
        osc.connect(noteGain);
        noteGain.connect(master);
        osc.start();
        return osc;
      });

      const autoStopId = window.setTimeout(() => {
        stopCurrentAudio();
      }, 3400);

      audioStopRef.current = () => {
        window.clearTimeout(autoStopId);
        for (const osc of oscs) {
          try {
            osc.stop();
          } catch {
            // Already stopped
          }
        }
        void ctx.close().catch(() => {});
      };
    } catch {
      // Visual equalizer playback still runs cleanly if AudioContext is blocked
    }
  }

  function toggleLike(item: CollectionOwnedItem) {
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

  function handleDownloadItem(item: CollectionOwnedItem) {
    setOpenMenuId(null);
    if (item.kind === "Wallpaper") {
      const href = item.isLiveDb
        ? `/api/wallpapers/${item.id}/image?download=1`
        : item.imageSrc;
      const a = document.createElement("a");
      a.href = href;
      a.download = `${item.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.jpg`;
      document.body.appendChild(a);
      a.click();
      a.remove();
    }
    pushToast(`Saved ${item.title}`);
  }

  async function handleCopyShare(item: CollectionOwnedItem) {
    setOpenMenuId(null);
    try {
      await navigator.clipboard.writeText(window.location.href);
      pushToast(`Copied ${item.title} link!`);
    } catch {
      pushToast("Ready to share");
    }
  }

  function handleRemoveFromCollection(item: CollectionOwnedItem) {
    setOpenMenuId(null);
    if (playingId === item.id) stopCurrentAudio();
    if (previewItem?.id === item.id) setPreviewItem(null);
    setItems((prev) => prev.filter((x) => x.id !== item.id));
    pushToast(`Removed ${item.title} from My Collections`);
  }

  // Exact counts across the collection
  const wallpapersTotal = items.filter((i) => i.kind === "Wallpaper").length;
  const themesTotal = items.filter((i) => i.kind === "Theme").length;
  const iconsTotal = items.filter((i) => i.kind === "Icons").length;
  const ringtonesTotal = items.filter((i) => i.kind === "Ringtone").length;
  const uploadsTotal = items.filter((i) => i.ownership === "uploaded").length;
  const purchasesTotal = items.filter((i) => i.ownership === "purchased").length;

  const tabFiltered = items.filter((item) => {
    if (ownershipTab === "uploaded" && item.ownership !== "uploaded")
      return false;
    if (ownershipTab === "purchased" && item.ownership !== "purchased")
      return false;
    return true;
  });

  const catCounts = {
    All: tabFiltered.length,
    Wallpaper: tabFiltered.filter((i) => i.kind === "Wallpaper").length,
    Theme: tabFiltered.filter((i) => i.kind === "Theme").length,
    Icons: tabFiltered.filter((i) => i.kind === "Icons").length,
    Ringtone: tabFiltered.filter((i) => i.kind === "Ringtone").length,
  };

  const q = searchQuery.trim().toLowerCase();
  const matchingItems = tabFiltered.filter((item) => {
    if (categoryTab !== "All" && item.kind !== categoryTab) return false;
    if (!q) return true;
    return (
      item.title.toLowerCase().includes(q) ||
      item.kind.toLowerCase().includes(q) ||
      (item.subtitle ?? "").toLowerCase().includes(q)
    );
  });

  const hasFilter = Boolean(q) || ownershipTab !== "all" || categoryTab !== "All";
  const hasMoreToLoad = !hasFilter && visibleCount < matchingItems.length;
  const renderedItems = hasFilter
    ? matchingItems
    : matchingItems.slice(0, visibleCount);

  const handleLoadMore = useCallback(async () => {
    if (loadingLockRef.current || !hasMoreToLoad) return;
    loadingLockRef.current = true;
    setIsLoadingMore(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      setVisibleCount((prev) =>
        Math.min(matchingItems.length, prev + PAGE_INCREMENT),
      );
    } finally {
      loadingLockRef.current = false;
      setIsLoadingMore(false);
    }
  }, [hasMoreToLoad, matchingItems.length]);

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

  const clockTime = clock?.time ?? "10:08";

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <ExploreTopBar
        viewer={viewer}
        activeNav="My Collections"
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
            My Collections
          </span>
        </nav>

        {/* Page Header + Stats Pill Summary Card */}
        <div className="v-exp-rise mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center">
          <div className="flex items-start gap-3.5">
            <span className="mt-0.5 inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-fuchsia-400/35 bg-fuchsia-500/20 text-[#e879f9] shadow-[0_0_22px_rgba(217,70,239,0.3)]">
              <Layers size={21} aria-hidden="true" />
            </span>
            <div>
              <h1 className="text-[28px] font-bold leading-tight tracking-tight text-white sm:text-[32px]">
                My Collections
              </h1>
              <p className="mt-0.5 text-[13px] text-[#9aa3c2]">
                Manage all your uploaded and purchased items in one place.
              </p>
            </div>
          </div>

          {/* Right Summary Bar */}
          <div className="v-exp-card flex flex-wrap items-stretch overflow-hidden rounded-2xl border border-purple-400/30">
            {[
              {
                label: "Wallpapers",
                count: wallpapersTotal,
                tab: "Wallpaper" as const,
                Icon: ImageIcon,
                tone: "bg-fuchsia-500/20 text-[#e879f9]",
              },
              {
                label: "Themes",
                count: themesTotal,
                tab: "Theme" as const,
                Icon: Layers,
                tone: "bg-indigo-500/20 text-[#818cf8]",
              },
              {
                label: "Icons",
                count: iconsTotal,
                tab: "Icons" as const,
                Icon: LayoutGrid,
                tone: "bg-cyan-500/20 text-[#22d3ee]",
              },
              {
                label: "Ringtones",
                count: ringtonesTotal,
                tab: "Ringtone" as const,
                Icon: Music2,
                tone: "bg-pink-500/20 text-[#f472b6]",
              },
            ].map(({ label, count, tab, Icon, tone }) => (
              <button
                key={label}
                type="button"
                onClick={() => {
                  setOwnershipTab("all");
                  setCategoryTab((prev) => (prev === tab ? "All" : tab));
                }}
                className="flex items-center gap-2.5 border-r border-white/10 px-4 py-2.5 text-left transition hover:bg-white/[0.04] active:scale-[0.98]"
              >
                <span
                  className={`grid h-8 w-8 shrink-0 place-items-center rounded-lg ${tone}`}
                >
                  <Icon size={15} aria-hidden="true" />
                </span>
                <div className="leading-tight">
                  <p className="text-sm font-bold text-white">{count}</p>
                  <p className="v-theme-meta-muted text-[10.5px] text-slate-400">
                    {label}
                  </p>
                </div>
              </button>
            ))}

            <button
              type="button"
              onClick={() => {
                setOwnershipTab("all");
                setCategoryTab("All");
              }}
              className="v-exp-flash-btn flex flex-col items-center justify-center bg-gradient-to-br from-[#6d28d9] via-[#9333ea] to-[#c026d3] px-5 py-2.5 text-white"
            >
              <span className="text-[10.5px] font-medium text-purple-100">
                Total
              </span>
              <span className="text-lg font-extrabold leading-tight">
                {items.length}
              </span>
            </button>
          </div>
        </div>

        {/* Ownership Tabs Row */}
        <div
          className="mb-3 flex flex-wrap items-center gap-2"
          role="tablist"
          aria-label="Filter collections by ownership"
        >
          {(
            [
              {
                key: "uploaded" as const,
                label: `My Uploads (${uploadsTotal})`,
                Icon: Upload,
              },
              {
                key: "purchased" as const,
                label: `My Purchases (${purchasesTotal})`,
                Icon: ShoppingCart,
              },
              {
                key: "all" as const,
                label: `All Owned Items (${items.length})`,
                Icon: Layers,
              },
            ] as const
          ).map(({ key, label, Icon }) => {
            const active = ownershipTab === key;
            return (
              <button
                key={key}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setOwnershipTab(key)}
                className={`v-exp-chip inline-flex items-center gap-2 rounded-full border px-4 py-2 text-xs font-semibold ${
                  active
                    ? "v-exp-chip--active v-exp-flash-btn"
                    : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"
                }`}
              >
                <Icon size={13} aria-hidden="true" />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Category Pills + Grid / List Switcher */}
        <div className="mb-5 flex flex-wrap items-center justify-between gap-2.5">
          <div
            className="v-exp-no-scrollbar flex items-center gap-2 overflow-x-auto pb-1"
            role="tablist"
            aria-label="Filter owned items by category"
          >
            {(
              [
                {
                  key: "All" as const,
                  label: `All (${catCounts.All})`,
                  Icon: LayoutGrid,
                },
                {
                  key: "Wallpaper" as const,
                  label: `Wallpapers (${catCounts.Wallpaper})`,
                  Icon: ImageIcon,
                },
                {
                  key: "Theme" as const,
                  label: `Themes (${catCounts.Theme})`,
                  Icon: Layers,
                },
                {
                  key: "Icons" as const,
                  label: `Icons (${catCounts.Icons})`,
                  Icon: LayoutGrid,
                },
                {
                  key: "Ringtone" as const,
                  label: `Ringtones (${catCounts.Ringtone})`,
                  Icon: Music2,
                },
              ] as const
            ).map(({ key, label, Icon }) => {
              const active = categoryTab === key;
              return (
                <button
                  key={key}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  onClick={() => setCategoryTab(key)}
                  className={`v-exp-chip inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${
                    active
                      ? "v-exp-chip--active v-exp-flash-btn"
                      : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"
                  }`}
                >
                  <Icon size={13} aria-hidden="true" />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>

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

        {/* Empty State */}
        {renderedItems.length === 0 ? (
          <div className="v-exp-card flex min-h-60 flex-col items-center justify-center rounded-3xl p-8 text-center">
            <Layers size={28} className="text-purple-400" aria-hidden="true" />
            <h2 className="mt-3 text-base font-bold text-white">
              No collection items match that filter
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Try switching ownership tabs or clearing your search query to see
              all wallpapers, themes, icons, and ringtones.
            </p>
            <button
              type="button"
              onClick={() => {
                setOwnershipTab("all");
                setCategoryTab("All");
                setSearchQuery("");
              }}
              className="v-exp-flash-btn mt-4 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2 text-xs font-semibold text-white"
            >
              Show All Owned Items
            </button>
          </div>
        ) : viewMode === "grid" ? (
          /* 5-Column Owned Items Grid */
          <div className="v-exp-rise grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-5">
            {renderedItems.map((item) => {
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
                  className="v-exp-card group relative flex flex-col justify-between overflow-visible rounded-[18px] p-3"
                >
                  {/* Top Header Row: Kind Left · Uploaded/Purchased Right */}
                  <div className="mb-2.5 flex items-center justify-between gap-2">
                    <span className="v-theme-meta-muted inline-flex items-center gap-1.5 text-[11px] font-medium text-slate-300">
                      {getKindIcon(item.kind)}
                      <span>{item.kind}</span>
                    </span>

                    {item.ownership === "uploaded" ? (
                      <span className="inline-flex items-center gap-1 rounded-full border border-emerald-300/35 bg-[#10b981]/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        <UploadCloud size={10} aria-hidden="true" />
                        <span>Uploaded</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/35 bg-[#6d28d9]/90 px-2.5 py-0.5 text-[10px] font-semibold text-white">
                        <Crown
                          size={10}
                          className="text-amber-300"
                          aria-hidden="true"
                        />
                        <span>Purchased</span>
                      </span>
                    )}
                  </div>

                  {/* Polymorphic Visual Media Area */}
                  <div className="relative">
                    {item.kind === "Wallpaper" && (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        aria-label={`Preview ${item.title}`}
                        className="relative block h-[132px] w-full overflow-hidden rounded-xl border border-white/10 text-left"
                      >
                        <Image
                          src={item.imageSrc}
                          alt={item.title}
                          fill
                          unoptimized={item.isLiveDb}
                          sizes="(max-width: 640px) 92vw, (max-width: 1024px) 44vw, 260px"
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                        />
                      </button>
                    )}

                    {item.kind === "Theme" && (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        aria-label={`Preview ${item.title}`}
                        className="block w-full text-left"
                      >
                        <CollectionThemePreview
                          item={item}
                          clockTime={clockTime}
                        />
                      </button>
                    )}

                    {item.kind === "Icons" && (
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        aria-label={`Preview ${item.title}`}
                        className="block w-full text-left"
                      >
                        <CollectionIconsPreview preset={item.iconPreset} />
                      </button>
                    )}

                    {item.kind === "Ringtone" && (
                      <CollectionRingtonePreview
                        item={item}
                        isPlaying={isPlaying}
                        onTogglePlay={() => handleTogglePlayRingtone(item)}
                      />
                    )}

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

                  {/* Bottom Title, Duration & Stats */}
                  <div className="mt-2.5">
                    <div className="flex items-center justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => setPreviewItem(item)}
                        className="truncate text-left text-[13px] font-bold text-white transition hover:text-[#e879f9]"
                      >
                        {item.title}
                      </button>
                      {item.ringtoneDuration && (
                        <span className="v-theme-meta-muted shrink-0 text-[11px] font-semibold tabular-nums text-slate-400">
                          {item.ringtoneDuration}
                        </span>
                      )}
                    </div>

                    <div className="relative mt-2 flex items-center justify-between gap-2 border-t border-white/10 pt-2">
                      <div className="flex items-center gap-3">
                        <button
                          type="button"
                          onClick={() => toggleLike(item)}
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
                          aria-label={`Actions for ${item.title}`}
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
                              <ExternalLink size={12} aria-hidden="true" />
                              <span>Preview Details</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => handleDownloadItem(item)}
                              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                            >
                              <ArrowDownToLine size={12} aria-hidden="true" />
                              <span>Download Asset</span>
                            </button>
                            <button
                              type="button"
                              onClick={() => void handleCopyShare(item)}
                              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-medium text-slate-200 hover:bg-white/10 hover:text-white"
                            >
                              <Share2 size={12} aria-hidden="true" />
                              <span>Copy Share Link</span>
                            </button>
                            <div className="my-0.5 border-t border-white/10" />
                            <button
                              type="button"
                              onClick={() => handleRemoveFromCollection(item)}
                              className="flex items-center gap-2 rounded-lg px-2.5 py-1.5 text-left text-[11px] font-semibold text-rose-300 hover:bg-rose-500/15 hover:text-rose-200"
                            >
                              <Trash2 size={12} aria-hidden="true" />
                              <span>Remove</span>
                            </button>
                          </div>
                        )}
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
            {renderedItems.map((item) => {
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
                      className="relative h-14 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10"
                    >
                      <Image
                        src={item.imageSrc}
                        alt={item.title}
                        fill
                        unoptimized={item.isLiveDb}
                        sizes="72px"
                        className="object-cover"
                      />
                    </button>

                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <p className="truncate text-sm font-bold text-white">
                          {item.title}
                        </p>
                        {item.ownership === "uploaded" ? (
                          <span className="rounded-full bg-[#10b981] px-2 py-0.5 text-[10px] font-semibold text-white">
                            Uploaded
                          </span>
                        ) : (
                          <span className="rounded-full bg-[#6d28d9] px-2 py-0.5 text-[10px] font-semibold text-white">
                            Purchased
                          </span>
                        )}
                      </div>
                      <p className="v-theme-meta-muted mt-0.5 text-xs text-slate-400">
                        {item.kind} · {item.subtitle ?? "Owned asset"}
                        {item.ringtoneDuration ? ` · ${item.ringtoneDuration}` : ""}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center gap-2">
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

                    <button
                      type="button"
                      onClick={() => handleDownloadItem(item)}
                      className="v-exp-flash-btn inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-3.5 py-1.5 text-xs font-semibold text-white"
                    >
                      <ArrowDownToLine size={13} aria-hidden="true" />
                      <span>Download</span>
                    </button>
                  </div>
                </article>
              );
            })}
          </div>
        )}

        {/* Bottom Infinite Scroll Sentinel */}
        {renderedItems.length > 0 && (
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
                <span>Loading items...</span>
              </span>
            ) : hasMoreToLoad ? (
              <span className="text-slate-400">
                Scroll down to load more items
              </span>
            ) : (
              <span className="rounded-full border border-indigo-400/20 bg-[#0b0f26]/70 px-4 py-1.5 text-slate-400">
                No more items to load
              </span>
            )}
          </div>
        )}
      </main>

      {/* Collection Item Preview Modal */}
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
          <div className="v-exp-popover-enter relative grid w-full max-w-xl gap-5 overflow-hidden rounded-3xl border border-purple-400/35 bg-[#090d22] p-5 shadow-2xl sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setPreviewItem(null)}
              aria-label="Close preview"
              className="absolute right-4 top-4 z-20 grid h-8 w-8 place-items-center rounded-full border border-white/20 bg-black/50 text-white backdrop-blur-md transition hover:bg-black/75 active:scale-90"
            >
              <X size={16} aria-hidden="true" />
            </button>

            <div className="flex items-center justify-center rounded-2xl bg-[#050816] p-4">
              {previewItem.kind === "Wallpaper" && (
                <div className="relative aspect-[16/10] w-full overflow-hidden rounded-xl border border-white/15">
                  <Image
                    src={previewItem.imageSrc}
                    alt={previewItem.title}
                    fill
                    unoptimized={previewItem.isLiveDb}
                    sizes="280px"
                    className="object-cover"
                  />
                </div>
              )}
              {previewItem.kind === "Theme" && (
                <div className="w-full">
                  <CollectionThemePreview
                    item={previewItem}
                    clockTime={clockTime}
                  />
                </div>
              )}
              {previewItem.kind === "Icons" && (
                <div className="w-full">
                  <CollectionIconsPreview preset={previewItem.iconPreset} />
                </div>
              )}
              {previewItem.kind === "Ringtone" && (
                <div className="w-full">
                  <CollectionRingtonePreview
                    item={previewItem}
                    isPlaying={playingId === previewItem.id}
                    onTogglePlay={() => handleTogglePlayRingtone(previewItem)}
                  />
                </div>
              )}
            </div>

            <div className="flex flex-col justify-between py-1">
              <div>
                <div className="flex items-center gap-2 pr-8">
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[10.5px] font-semibold ${
                      previewItem.ownership === "uploaded"
                        ? "bg-[#10b981] text-white"
                        : "bg-[#6d28d9] text-white"
                    }`}
                  >
                    {previewItem.ownership === "uploaded"
                      ? "Uploaded by you"
                      : "Purchased"}
                  </span>
                  <span className="text-xs text-slate-400">
                    {previewItem.kind}
                  </span>
                </div>

                <h3 className="mt-2.5 text-xl font-bold text-white">
                  {previewItem.title}
                </h3>
                <p className="mt-0.5 text-xs text-slate-400">
                  {previewItem.subtitle ?? "Owned asset"}
                  {previewItem.ringtoneDuration
                    ? ` · ${previewItem.ringtoneDuration}`
                    : ""}
                </p>

                <div className="mt-4 grid grid-cols-2 gap-2 text-xs">
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Likes</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {formatCompactCount(
                        previewItem.likesCount +
                          (likedIds[previewItem.id] ? 1 : 0),
                      )}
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

              <div className="mt-5 space-y-2">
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
                  >
                    <Share2 size={14} aria-hidden="true" />
                    <span>Share</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleDownloadItem(previewItem)}
                  className="v-exp-flash-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
                >
                  <ArrowDownToLine size={14} aria-hidden="true" />
                  <span>Download {previewItem.kind}</span>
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
