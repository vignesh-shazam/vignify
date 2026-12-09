"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  Camera,
  Check,
  ChevronRight,
  Crown,
  Flower2,
  Folder,
  Heart,
  Image as ImageIcon,
  LayoutGrid,
  List,
  Loader2,
  MessageSquare,
  Moon,
  Music2,
  Phone,
  Play,
  Settings,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  User,
  X,
} from "lucide-react";
import type { PublicCategoryContentItem } from "@/lib/public-content";
import {
  CURATED_ICON_PACKS,
  mapPublicIconToCatalogItem,
  type CatalogIconPackItem,
  type IconAndroidVersionFilter,
  type IconColorTone,
  type IconDeviceBrandFilter,
  type IconPackCategoryKey,
  type IconPresetVariant,
  type IconShapeFilter,
  type IconStyleFilter,
  type IconTierFilter,
} from "@/lib/icons-catalog";
import { formatCompactCount } from "@/lib/wallpapers-catalog";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";
import { ExploreTopBar, type ExploreViewer } from "../explore-client";

const COLOR_SWATCHES: readonly {
  key: IconColorTone;
  label: string;
  hex: string;
}[] = [
  {
    key: "all",
    label: "All Palettes",
    hex: "linear-gradient(135deg,#06b6d4,#ec4899)",
  },
  { key: "neon", label: "Neon Cyber", hex: "#22d3ee" },
  { key: "glass", label: "Frosted Glass", hex: "#60a5fa" },
  { key: "minimal", label: "Clean White", hex: "#e2e8f0" },
  { key: "vivid", label: "3D Candy", hex: "#10b981" },
  { key: "anime", label: "Anime Crest", hex: "#f43f5e" },
  { key: "gold", label: "Obsidian Gold", hex: "#eab308" },
];

type DayTile = {
  id: string;
  label: string;
  category: Exclude<IconPackCategoryKey, "All">;
  kind:
    | "minimal"
    | "3d"
    | "neon"
    | "gradient"
    | "dark"
    | "light"
    | "image";
  imageSrc?: string;
};

const ICONS_OF_THE_DAY_TILES: readonly DayTile[] = [
  { id: "iod-minimal", label: "Minimal", category: "Minimal", kind: "minimal" },
  { id: "iod-3d", label: "3D", category: "3D", kind: "3d" },
  { id: "iod-neon", label: "Neon", category: "Neon", kind: "neon" },
  {
    id: "iod-gradient",
    label: "Gradient",
    category: "Gradient",
    kind: "gradient",
  },
  {
    id: "iod-glass",
    label: "Glass",
    category: "Glass",
    kind: "image",
    imageSrc: "/images/themes/glass-cubes.jpg",
  },
  { id: "iod-dark", label: "Dark", category: "Dark", kind: "dark" },
  { id: "iod-light", label: "Light", category: "Light", kind: "light" },
  {
    id: "iod-anime",
    label: "Anime",
    category: "Anime",
    kind: "image",
    imageSrc: "/images/themes/anime-crimson.jpg",
  },
];

function DayTileVisual({ kind, label, imageSrc }: DayTile) {
  if (kind === "image" && imageSrc) {
    return (
      <>
        <Image
          src={imageSrc}
          alt={label}
          fill
          sizes="(max-width: 640px) 46vw, 180px"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#050716]/90 via-[#050716]/25 to-transparent"
        />
      </>
    );
  }

  if (kind === "minimal") {
    return (
      <>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#4338ca_0%,#1e1b4b_58%,#08091a_100%)]"
        />
        <svg
          width="46"
          height="46"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="relative z-10 mb-auto mt-2.5 drop-shadow-[0_6px_16px_rgba(99,102,241,0.55)] transition-transform duration-300 group-hover:scale-110"
        >
          <path d="M24 31L8 23L24 15L40 23L24 31Z" fill="#6366f1" fillOpacity="0.55" />
          <path d="M24 25L8 17L24 9L40 17L24 25Z" fill="#818cf8" fillOpacity="0.8" />
          <path d="M24 19L10 12L24 5L38 12L24 19Z" fill="#a855f7" />
        </svg>
      </>
    );
  }

  if (kind === "3d") {
    return (
      <>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#1e40af_0%,#17153b_58%,#070818_100%)]"
        />
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="relative z-10 mb-auto mt-2.5 drop-shadow-[0_0_16px_rgba(34,211,238,0.65)] transition-transform duration-300 group-hover:scale-110"
        >
          <defs>
            <linearGradient id="cube3dGrad" x1="8" y1="6" x2="40" y2="42" gradientUnits="userSpaceOnUse">
              <stop offset="0%" stopColor="#22d3ee" />
              <stop offset="55%" stopColor="#818cf8" />
              <stop offset="100%" stopColor="#ec4899" />
            </linearGradient>
          </defs>
          <path
            d="M24 5L40 14V32L24 41L8 32V14L24 5Z"
            fill="url(#cube3dGrad)"
            fillOpacity="0.28"
            stroke="url(#cube3dGrad)"
            strokeWidth="2.4"
          />
          <path d="M24 23V41M24 23L40 14M24 23L8 14" stroke="#67e8f9" strokeWidth="2" />
        </svg>
      </>
    );
  }

  if (kind === "neon") {
    return (
      <>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#701a75_0%,#2e1065_56%,#070718_100%)]"
        />
        <svg
          width="44"
          height="44"
          viewBox="0 0 48 48"
          fill="none"
          aria-hidden="true"
          className="relative z-10 mb-auto mt-2.5 drop-shadow-[0_0_18px_rgba(232,121,249,0.85)] transition-transform duration-300 group-hover:scale-110"
        >
          <path
            d="M24 8L41 37H7L24 8Z"
            stroke="#f0abfc"
            strokeWidth="2.8"
            strokeLinejoin="round"
          />
          <path
            d="M24 14L35.5 34H12.5L24 14Z"
            stroke="#e879f9"
            strokeWidth="1.2"
            strokeOpacity="0.65"
          />
        </svg>
      </>
    );
  }

  if (kind === "gradient") {
    return (
      <>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#312e81_0%,#1e1b4b_58%,#08091a_100%)]"
        />
        <div className="relative z-10 mb-auto mt-3 flex items-center justify-center transition-transform duration-300 group-hover:scale-110">
          <span
            aria-hidden="true"
            className="-mr-2.5 h-8 w-8 rounded-full bg-gradient-to-br from-fuchsia-500 to-rose-500 shadow-[0_0_18px_rgba(236,72,153,0.6)]"
          />
          <span
            aria-hidden="true"
            className="h-8 w-8 rounded-full bg-gradient-to-br from-cyan-400 to-indigo-600 opacity-85 shadow-[0_0_18px_rgba(59,130,246,0.55)] mix-blend-screen"
          />
        </div>
      </>
    );
  }

  if (kind === "dark") {
    return (
      <>
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-[radial-gradient(circle_at_50%_38%,#4c1d95_0%,#1e1042_58%,#070718_100%)]"
        />
        <div className="relative z-10 mb-auto mt-3 text-[#d8b4fe] drop-shadow-[0_0_18px_rgba(192,132,252,0.55)] transition-transform duration-300 group-hover:scale-110">
          <Moon size={36} fill="currentColor" aria-hidden="true" />
        </div>
      </>
    );
  }

  return (
    <>
      <div
        aria-hidden="true"
        className="absolute inset-0 bg-gradient-to-b from-[#d8e0eb] via-[#e2e8f0] to-[#94a3b8]"
      />
      <div className="relative z-10 mb-auto mt-3 text-amber-400 drop-shadow-[0_0_20px_rgba(251,191,36,0.75)] transition-transform duration-300 group-hover:rotate-12 group-hover:scale-110">
        <Sun size={36} fill="currentColor" aria-hidden="true" />
      </div>
    </>
  );
}

function AnimeCrestGlyph({ index }: { index: number }) {
  switch (index) {
    case 0:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M12 3L14.5 8L19 6L16.5 11L20 14L14 14.5L12 19L10 14.5L4 14L7.5 11L5 6L9.5 8L12 3Z" fill="#1e293b" stroke="#facc15" strokeWidth="1.4" />
          <circle cx="12" cy="14" r="3.5" fill="#fb923c" />
        </svg>
      );
    case 1:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <ellipse cx="12" cy="15" rx="8.5" ry="3" fill="#facc15" />
          <path d="M7 14C7 9.5 9.2 7 12 7C14.8 7 17 9.5 17 14H7Z" fill="#fde047" />
          <rect x="7" y="12.2" width="10" height="2" fill="#ef4444" />
        </svg>
      );
    case 2:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill="#dc2626" stroke="#7f1d1d" strokeWidth="1.5" />
          <circle cx="12" cy="12" r="4.2" stroke="#111827" strokeWidth="1.3" />
          <circle cx="12" cy="12" r="1.6" fill="#111827" />
        </svg>
      );
    case 3:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M16 14C16 16.5 14 18 11.5 18C8.5 18 6.5 15.5 6.5 12.5C6.5 9 9.5 7 12.5 7C14.8 7 16.5 8.6 16.5 10.5C16.5 12.4 14.9 13.5 13 13.5C11.4 13.5 10.5 12.5 10.5 11.3" stroke="#34d399" strokeWidth="2.1" strokeLinecap="round" />
        </svg>
      );
    case 4:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M6 8L9 5L12 7L15 5L18 8V14C18 17.5 15 20 12 20C9 20 6 17.5 6 14V8Z" fill="#f8fafc" />
          <path d="M8.5 12H10.5M13.5 12H15.5M10 15.5L12 17L14 15.5" stroke="#dc2626" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      );
    case 5:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M12 4C14.8 7.5 17 10.2 17 13.5C17 16.8 14.8 19.5 12 19.5C9.2 19.5 7 16.8 7 13.5C7 11.3 8.1 9.5 9.5 8.1L10.3 11C11.5 9.3 12 6.8 12 4Z" fill="#fb923c" stroke="#facc15" strokeWidth="1.2" />
        </svg>
      );
    case 6:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <circle cx="12" cy="12" r="7.5" fill="#f8fafc" stroke="#1e293b" strokeWidth="1.5" />
          <path d="M4.5 12A7.5 7.5 0 0 1 19.5 12H4.5Z" fill="#ef4444" />
          <line x1="4.5" y1="12" x2="19.5" y2="12" stroke="#111827" strokeWidth="1.8" />
          <circle cx="12" cy="12" r="2.2" fill="#f8fafc" stroke="#111827" strokeWidth="1.4" />
        </svg>
      );
    case 7:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M7 16.5C5.2 16.5 4 15.1 4 13.5C4 12 5.1 10.8 6.6 10.6C7.3 8.5 9.3 7 11.6 7C14.4 7 16.6 9 16.9 11.7C18.6 11.9 20 13.2 20 14.9C20 16.6 18.6 16.5 17 16.5H7Z" fill="#e11d48" stroke="#fecdd3" strokeWidth="1.1" />
        </svg>
      );
    default:
      return (
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M5 7L11 10V18L6 14L5 7Z" fill="#f8fafc" />
          <path d="M19 7L13 10V18L18 14L19 7Z" fill="#38bdf8" />
        </svg>
      );
  }
}

const APP_SLOT_ICONS = [
  Phone,
  User,
  MessageSquare,
  ImageIcon,
  Camera,
  Settings,
  Play,
  Music2,
  Folder,
] as const;

const CANDY_3D_BG = [
  "from-emerald-400 to-green-600",
  "from-sky-400 to-blue-600",
  "from-amber-400 to-orange-500",
  "from-cyan-400 to-indigo-500",
  "from-fuchsia-400 to-pink-600",
  "from-violet-400 to-purple-700",
  "from-rose-500 to-red-600",
  "from-purple-500 to-fuchsia-600",
  "from-blue-500 to-indigo-700",
] as const;

const NEON_TILE_STYLES = [
  "border-cyan-400/55 text-cyan-300 shadow-[inset_0_0_12px_rgba(34,211,238,0.22)]",
  "border-violet-400/55 text-violet-300 shadow-[inset_0_0_12px_rgba(167,139,250,0.22)]",
  "border-fuchsia-400/55 text-fuchsia-300 shadow-[inset_0_0_12px_rgba(232,121,249,0.22)]",
  "border-purple-400/55 text-purple-300 shadow-[inset_0_0_12px_rgba(192,132,252,0.22)]",
  "border-sky-400/55 text-sky-300 shadow-[inset_0_0_12px_rgba(56,189,248,0.22)]",
  "border-indigo-400/55 text-indigo-300 shadow-[inset_0_0_12px_rgba(129,140,248,0.22)]",
  "border-cyan-400/55 text-cyan-300 shadow-[inset_0_0_12px_rgba(34,211,238,0.22)]",
  "border-blue-400/55 text-blue-300 shadow-[inset_0_0_12px_rgba(96,165,250,0.22)]",
  "border-violet-400/55 text-violet-300 shadow-[inset_0_0_12px_rgba(167,139,250,0.22)]",
] as const;

const GLASS_TILE_BG = [
  "from-sky-400/55 to-blue-600/45",
  "from-indigo-400/55 to-violet-600/45",
  "from-cyan-400/55 to-sky-600/45",
  "from-pink-400/55 to-purple-600/45",
  "from-blue-400/55 to-indigo-600/45",
  "from-purple-400/55 to-fuchsia-600/45",
  "from-fuchsia-400/55 to-rose-500/45",
  "from-violet-400/55 to-blue-600/45",
  "from-sky-400/55 to-indigo-600/45",
] as const;

function getTileShapeClass(shape: IconPackShapeOverride | Exclude<IconShapeFilter, "all">) {
  if (shape === "Circle") return "rounded-full";
  if (shape === "Squircle") return "rounded-[10px]";
  return "rounded-lg";
}

type IconPackShapeOverride = "Squircle" | "Rounded Square" | "Circle";

function IconPack3x3Grid({
  presetVariant,
  shape,
  size = "card",
}: {
  presetVariant: IconPresetVariant;
  shape: IconPackShapeOverride;
  size?: "card" | "modal";
}) {
  const isModal = size === "modal";
  const shapeClass = getTileShapeClass(shape);

  return (
    <div
      className={`relative rounded-2xl border border-white/10 bg-[#070a1c]/90 shadow-inner ${
        isModal ? "p-4" : "p-2"
      }`}
    >
      <div className={`grid grid-cols-3 ${isModal ? "gap-3" : "gap-1.5"}`}>
        {APP_SLOT_ICONS.map((SlotIcon, idx) => {
          const iconPx = isModal ? 22 : 14;

          if (presetVariant === "anime-art") {
            return (
              <div
                key={idx}
                className={`grid aspect-square place-items-center border border-white/10 bg-[#121426] shadow-sm transition-transform duration-300 group-hover:scale-105 ${shapeClass}`}
              >
                <AnimeCrestGlyph index={idx} />
              </div>
            );
          }

          if (presetVariant === "3d-soft" || presetVariant === "hyperos-candy") {
            const bgGrad = CANDY_3D_BG[idx % CANDY_3D_BG.length];
            return (
              <div
                key={idx}
                className={`grid aspect-square place-items-center bg-gradient-to-br text-white shadow-[inset_0_2px_3px_rgba(255,255,255,0.42),0_4px_10px_rgba(0,0,0,0.45)] transition-transform duration-300 group-hover:scale-105 ${bgGrad} ${shapeClass}`}
              >
                <SlotIcon size={iconPx} strokeWidth={2.2} aria-hidden="true" />
              </div>
            );
          }

          if (
            presetVariant === "glass-pro" ||
            presetVariant === "oneui-frost" ||
            presetVariant === "gradient-aura"
          ) {
            const glassGrad = GLASS_TILE_BG[idx % GLASS_TILE_BG.length];
            const EffectiveIcon = idx === 3 ? Flower2 : SlotIcon;
            return (
              <div
                key={idx}
                className={`grid aspect-square place-items-center border border-white/35 bg-gradient-to-br text-white backdrop-blur-md shadow-[inset_0_1px_2px_rgba(255,255,255,0.5),0_4px_10px_rgba(15,23,42,0.45)] transition-transform duration-300 group-hover:scale-105 ${glassGrad} ${shapeClass}`}
              >
                <EffectiveIcon size={iconPx} strokeWidth={2} aria-hidden="true" />
              </div>
            );
          }

          if (presetVariant === "obsidian-gold") {
            return (
              <div
                key={idx}
                className={`grid aspect-square place-items-center border border-amber-400/35 bg-gradient-to-b from-[#1a1a28] to-[#0c0d16] text-amber-300 shadow-[inset_0_1px_1px_rgba(250,204,21,0.22)] transition-transform duration-300 group-hover:scale-105 ${shapeClass}`}
              >
                <SlotIcon size={iconPx} strokeWidth={2} aria-hidden="true" />
              </div>
            );
          }

          if (
            presetVariant === "minimal-white" ||
            presetVariant === "daylight-pastel" ||
            presetVariant === "amoled-void"
          ) {
            const isLightTiles = presetVariant === "daylight-pastel";
            return (
              <div
                key={idx}
                className={`grid aspect-square place-items-center border transition-transform duration-300 group-hover:scale-105 ${
                  isLightTiles
                    ? "border-slate-300/60 bg-slate-100 text-slate-800"
                    : "border-white/15 bg-[#15182b] text-white"
                } ${shapeClass}`}
              >
                <SlotIcon size={iconPx} strokeWidth={2.1} aria-hidden="true" />
              </div>
            );
          }

          // neon-line & cyber-grid default
          const neonStyle = NEON_TILE_STYLES[idx % NEON_TILE_STYLES.length];
          return (
            <div
              key={idx}
              className={`grid aspect-square place-items-center border bg-[#0d112b] transition-transform duration-300 group-hover:scale-105 ${neonStyle} ${shapeClass}`}
            >
              <SlotIcon size={iconPx} strokeWidth={1.9} aria-hidden="true" />
            </div>
          );
        })}
      </div>
    </div>
  );
}

const INITIAL_BATCH = 6;
const SCROLL_BATCH_SIZE = 6;

export function IconsCatalogClient({
  viewer,
  initialLiveIcons,
  pageTitle = "Icons",
  pageDescription = "Customize your device with stunning icon packs for any style.",
  activeNav = "Icons",
}: {
  viewer: ExploreViewer;
  initialLiveIcons: PublicCategoryContentItem[];
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
}) {
  const [searchQuery, setSearchQuery] = useState("");
  const [showFiltersDrawer, setShowFiltersDrawer] = useState(false);

  const [selectedCategory, setSelectedCategory] =
    useState<IconPackCategoryKey>("All");
  const [androidVersion, setAndroidVersion] =
    useState<IconAndroidVersionFilter>("all");
  const [deviceBrand, setDeviceBrand] = useState<IconDeviceBrandFilter>("all");
  const [iconStyle, setIconStyle] = useState<IconStyleFilter>("all");
  const [shapeFilter, setShapeFilter] = useState<IconShapeFilter>("all");
  const [tierFilter, setTierFilter] = useState<IconTierFilter>("all");
  const [colorTone, setColorTone] = useState<IconColorTone>("all");
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");

  const [visibleCuratedCount, setVisibleCuratedCount] = useState(
    Math.min(INITIAL_BATCH, CURATED_ICON_PACKS.length),
  );
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>(
    {},
  );
  const fxSeqRef = useRef(0);

  const [toastMsg, setToastMsg] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CatalogIconPackItem | null>(
    null,
  );
  const [modalShapeOverride, setModalShapeOverride] =
    useState<IconPackShapeOverride | null>(null);

  const sentinelRef = useRef<HTMLDivElement>(null);
  const loadingLockRef = useRef(false);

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

  function toggleLike(item: CatalogIconPackItem) {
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

  function handleOpenPreview(item: CatalogIconPackItem) {
    setModalShapeOverride(null);
    setPreviewItem(item);
  }

  function handleApplyPack(item: CatalogIconPackItem) {
    pushToast(
      item.isPremium
        ? `Previewing ${item.title} (${item.iconCountLabel})`
        : `Ready to apply ${item.title} (${item.iconCountLabel})`,
    );
  }

  async function handleCopyShare(item: CatalogIconPackItem) {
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
    setAndroidVersion("all");
    setDeviceBrand("all");
    setIconStyle("all");
    setShapeFilter("all");
    setTierFilter("all");
    setColorTone("all");
  }

  const liveMapped = useMemo(
    () => initialLiveIcons.map(mapPublicIconToCatalogItem),
    [initialLiveIcons],
  );

  // Seamless dual-half marquee for Icons of the Day
  const iconsOfDayHalves = useMemo(
    () => [ICONS_OF_THE_DAY_TILES, ICONS_OF_THE_DAY_TILES] as const,
    [],
  );

  const q = searchQuery.trim().toLowerCase();
  const hasAnyFilter =
    Boolean(q) ||
    selectedCategory !== "All" ||
    androidVersion !== "all" ||
    deviceBrand !== "all" ||
    iconStyle !== "all" ||
    shapeFilter !== "all" ||
    tierFilter !== "all" ||
    colorTone !== "all";

  const hasMoreToLoad =
    !hasAnyFilter && visibleCuratedCount < CURATED_ICON_PACKS.length;

  const handleLoadMore = useCallback(async () => {
    if (loadingLockRef.current || !hasMoreToLoad) return;
    loadingLockRef.current = true;
    setIsLoadingMore(true);

    try {
      await new Promise((resolve) => window.setTimeout(resolve, 420));
      setVisibleCuratedCount((prev) =>
        Math.min(CURATED_ICON_PACKS.length, prev + SCROLL_BATCH_SIZE),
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
    ? [...liveMapped, ...CURATED_ICON_PACKS]
    : [...liveMapped, ...CURATED_ICON_PACKS.slice(0, visibleCuratedCount)];

  const filteredItems = activePool.filter((item) => {
    if (selectedCategory !== "All" && !item.tags.includes(selectedCategory))
      return false;
    if (androidVersion !== "all" && item.androidVersion !== androidVersion)
      return false;
    if (deviceBrand !== "all" && item.deviceBrand !== deviceBrand) return false;
    if (iconStyle !== "all" && item.iconStyle !== iconStyle) return false;
    if (shapeFilter !== "all" && item.shape !== shapeFilter) return false;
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
            <LayoutGrid size={21} aria-hidden="true" />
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

        {/* Icons of the Day — Seamless Auto-Scrolling Style Strip */}
        <section className="v-exp-rise mb-6" aria-label="Icons of the Day">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold text-white">
              <span className="inline-flex h-5 w-5 items-center justify-center rounded-md border border-purple-400/45 bg-purple-500/20 text-[#e879f9]">
                <Star size={12} fill="currentColor" aria-hidden="true" />
              </span>
              <span>Icons of the Day</span>
            </h2>
          </div>

          <div className="v-wotd-marquee-viewport">
            <div className="v-wotd-marquee-track">
              {iconsOfDayHalves.map((half, halfIdx) => (
                <div
                  key={halfIdx}
                  aria-hidden={halfIdx === 1}
                  className="flex shrink-0 gap-3 pr-3"
                >
                  {half.map((tile) => {
                    const isSelected = selectedCategory === tile.category;
                    const isLightTile = tile.kind === "light";
                    return (
                      <button
                        key={`${tile.id}-${halfIdx}`}
                        type="button"
                        tabIndex={halfIdx === 1 ? -1 : 0}
                        onClick={() =>
                          setSelectedCategory((prev) =>
                            prev === tile.category ? "All" : tile.category,
                          )
                        }
                        className={`v-exp-card group relative flex h-[108px] w-[154px] shrink-0 flex-col items-center justify-end overflow-hidden rounded-2xl p-2.5 text-center ${
                          isSelected
                            ? "ring-2 ring-[#e879f9] ring-offset-2 ring-offset-[#050514]"
                            : ""
                        }`}
                      >
                        <DayTileVisual {...tile} />
                        <span
                          className={`v-exp-overlay-text relative z-10 text-[12px] font-semibold tracking-tight ${
                            isLightTile ? "!text-slate-900" : "text-white"
                          }`}
                        >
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

        {/* Filter Bar Row Matching Icons Mockup */}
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
                {colorTone !== "all" && (
                  <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/25 px-1 text-[10px] font-bold">
                    1
                  </span>
                )}
              </button>

              <select
                value={selectedCategory}
                aria-label="Filter by icon category"
                onChange={(e) =>
                  setSelectedCategory(e.target.value as IconPackCategoryKey)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="All">Category: All</option>
                <option value="Minimal">Minimal</option>
                <option value="3D">3D</option>
                <option value="Neon">Neon</option>
                <option value="Gradient">Gradient</option>
                <option value="Glass">Glass</option>
                <option value="Dark">Dark</option>
                <option value="Light">Light</option>
                <option value="Anime">Anime</option>
              </select>

              <select
                value={androidVersion}
                aria-label="Filter by Android version"
                onChange={(e) =>
                  setAndroidVersion(e.target.value as IconAndroidVersionFilter)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Android Version</option>
                <option value="Android 15">Android 15</option>
                <option value="Android 14">Android 14</option>
                <option value="Android 13">Android 13</option>
              </select>

              <select
                value={deviceBrand}
                aria-label="Filter by device or brand"
                onChange={(e) =>
                  setDeviceBrand(e.target.value as IconDeviceBrandFilter)
                }
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Device/Brand</option>
                <option value="Xiaomi / HyperOS">Xiaomi / HyperOS</option>
                <option value="Pixel / AOSP">Pixel / AOSP</option>
                <option value="Samsung One UI">Samsung One UI</option>
                <option value="OnePlus / Nothing">OnePlus / Nothing</option>
              </select>

              <select
                value={iconStyle}
                aria-label="Filter by icon style"
                onChange={(e) => setIconStyle(e.target.value as IconStyleFilter)}
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Icon Style</option>
                <option value="Minimal · Dark">Minimal · Dark</option>
                <option value="Glass · Modern">Glass · Modern</option>
                <option value="Minimal · Clean">Minimal · Clean</option>
                <option value="3D · Colorful">3D · Colorful</option>
                <option value="Anime · Fan Art">Anime · Fan Art</option>
                <option value="Dark · Premium">Dark · Premium</option>
              </select>

              <select
                value={shapeFilter}
                aria-label="Filter by icon shape"
                onChange={(e) => setShapeFilter(e.target.value as IconShapeFilter)}
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Shape</option>
                <option value="Squircle">Squircle</option>
                <option value="Rounded Square">Rounded Square</option>
                <option value="Circle">Circle</option>
              </select>

              <select
                value={tierFilter}
                aria-label="Filter by free or premium type"
                onChange={(e) => setTierFilter(e.target.value as IconTierFilter)}
                className="v-exp-select h-9 rounded-full border px-3.5 text-xs font-medium"
              >
                <option value="all">Type: Free &amp; Premium</option>
                <option value="free">Free Only (₹0)</option>
                <option value="premium">Premium Only</option>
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
                  Icon Color Palette:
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
                {filteredItems.length === 1 ? "icon pack" : "icon packs"}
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

        {/* Icon Packs Grid / List */}
        {filteredItems.length === 0 ? (
          <div className="v-exp-card flex min-h-60 flex-col items-center justify-center rounded-3xl p-8 text-center">
            <Sparkles
              size={28}
              className="text-purple-400"
              aria-hidden="true"
            />
            <h2 className="mt-3 text-base font-bold text-white">
              No icon packs match those filters
            </h2>
            <p className="mt-1 max-w-md text-xs text-slate-400">
              Try clearing a category, shape, device, or style filter to explore
              more icon packs.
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
          /* 6-Column 3x3 Icon Pack Cards */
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
                  {/* Top Row: Creator (Left) · Free/Premium (Right) */}
                  <div className="relative z-10 mb-2 flex items-center justify-between gap-1.5">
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

                  {/* Interactive 3x3 Icon Pack Showcase */}
                  <button
                    type="button"
                    onClick={() => handleOpenPreview(item)}
                    aria-label={`Preview ${item.title} by ${item.creator}`}
                    className="relative z-10 w-full cursor-pointer text-left focus:outline-none"
                  >
                    <IconPack3x3Grid
                      presetVariant={item.presetVariant}
                      shape={item.shape}
                    />
                  </button>

                  {/* Center Heart (Like) / Broken Heart Sand-Drop (Unlike) */}
                  {activeCenterFx && (
                    <div
                      key={activeCenterFx.seq}
                      aria-hidden="true"
                      className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center"
                    >
                      <CenterLikeHeartBurst mode={activeCenterFx.mode} />
                    </div>
                  )}

                  {/* Bottom Title, Subtitle, Price & Stats */}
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
                      onClick={() => handleOpenPreview(item)}
                      aria-label={`Preview ${item.title}`}
                      className="relative h-14 w-14 shrink-0 overflow-hidden rounded-xl"
                    >
                      <Image
                        src={item.imageSrc}
                        alt={item.title}
                        fill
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
                        · {item.subtitle} · {item.shape} · {item.iconCountLabel}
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
                <span>Loading icon packs...</span>
              </span>
            ) : hasMoreToLoad ? (
              <span className="text-slate-400">
                Scroll down to load more icon packs
              </span>
            ) : (
              <span className="rounded-full border border-indigo-400/20 bg-[#0b0f26]/70 px-4 py-1.5 text-slate-400">
                No more icon packs to load
              </span>
            )}
          </div>
        )}
      </main>

      {/* Interactive Icon Pack Preview Modal */}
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

            {/* Left Visual: Enlarged Interactive 3x3 Preview + Shape Switcher */}
            <div className="flex flex-col items-center justify-center rounded-2xl bg-[#050816] p-4">
              <div className="w-56">
                <IconPack3x3Grid
                  presetVariant={previewItem.presetVariant}
                  shape={modalShapeOverride ?? previewItem.shape}
                  size="modal"
                />
              </div>

              <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
                {(["Squircle", "Rounded Square", "Circle"] as const).map(
                  (shapeOpt) => {
                    const active =
                      (modalShapeOverride ?? previewItem.shape) === shapeOpt;
                    return (
                      <button
                        key={shapeOpt}
                        type="button"
                        onClick={() => setModalShapeOverride(shapeOpt)}
                        className={`rounded-full border px-2.5 py-1 text-[10.5px] font-semibold transition active:scale-95 ${
                          active
                            ? "border-purple-400 bg-purple-600/35 text-white"
                            : "border-white/10 bg-white/[0.04] text-slate-300 hover:border-white/25"
                        }`}
                      >
                        {shapeOpt}
                      </button>
                    );
                  },
                )}
              </div>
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
                      : "Free Icon Pack"}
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
                    <p className="text-[10.5px] text-slate-400">Included</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.iconCountLabel}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Shape</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {modalShapeOverride ?? previewItem.shape}
                    </p>
                  </div>
                  <div className="rounded-xl border border-white/10 bg-white/[0.04] p-2.5">
                    <p className="text-[10.5px] text-slate-400">Android</p>
                    <p className="mt-0.5 font-semibold text-white">
                      {previewItem.androidVersion}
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
                    aria-label="Share icon pack"
                  >
                    <Share2 size={14} aria-hidden="true" />
                    <span>Share</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => handleApplyPack(previewItem)}
                  className="v-exp-flash-btn inline-flex w-full items-center justify-center gap-2 rounded-full bg-gradient-to-r from-[#8b31f7] to-[#e522de] px-4 py-2.5 text-xs font-semibold text-white shadow-lg"
                >
                  <ArrowDownToLine size={14} aria-hidden="true" />
                  <span>
                    {previewItem.isPremium
                      ? `Get Icon Pack (₹${previewItem.priceInr})`
                      : "Apply Free Icon Pack"}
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
