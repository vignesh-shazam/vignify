"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  BatteryCharging,
  Bluetooth,
  CalendarDays,
  Check,
  ChevronRight,
  Clock3,
  Crown,
  Flashlight,
  Heart,
  Layers,
  LayoutGrid,
  List,
  Loader2,
  MoreHorizontal,
  Music2,
  Pause,
  Plane,
  Play,
  Share2,
  SkipBack,
  SkipForward,
  SlidersHorizontal,
  Sparkles,
  Star,
  Sun,
  ToggleRight,
  User,
  Wifi,
  X,
  Zap,
} from "lucide-react";
import type { PublicCategoryContentItem } from "@/lib/public-content";
import {
  CURATED_WIDGETS,
  mapPublicWidgetToCatalogItem,
  type CatalogWidgetItem,
  type WidgetAccentColor,
  type WidgetAndroidFilter,
  type WidgetCategoryKey,
  type WidgetSizeFilter,
  type WidgetStyleFilter,
  type WidgetTierFilter,
} from "@/lib/widgets-catalog";
import { startRingtoneSynthPreview } from "@/lib/ringtone-audio";
import { formatCompactCount } from "@/lib/wallpapers-catalog";
import {
  CenterLikeHeartBurst,
  type CenterHeartEffect,
} from "@/components/CenterLikeHeartBurst";
import { ExploreTopBar, type ExploreViewer } from "../explore-client";

type DayWidgetCategoryTile = {
  id: string;
  label: Exclude<WidgetCategoryKey, "All" | "Fitness">;
  kind:
    | "clock"
    | "weather"
    | "calendar"
    | "music"
    | "system"
    | "battery"
    | "minimal"
    | "custom";
};

const WIDGETS_OF_DAY_TILES: readonly DayWidgetCategoryTile[] = [
  { id: "wod-clock", label: "Clock", kind: "clock" },
  { id: "wod-weather", label: "Weather", kind: "weather" },
  { id: "wod-calendar", label: "Calendar", kind: "calendar" },
  { id: "wod-music", label: "Music", kind: "music" },
  { id: "wod-system", label: "System", kind: "system" },
  { id: "wod-battery", label: "Battery", kind: "battery" },
  { id: "wod-minimal", label: "Minimal", kind: "minimal" },
  { id: "wod-custom", label: "Custom", kind: "custom" },
];

const CATEGORY_OPTIONS: readonly WidgetCategoryKey[] = [
  "All",
  "Clock",
  "Weather",
  "Calendar",
  "Music",
  "System",
  "Battery",
  "Minimal",
  "Custom",
  "Fitness",
];

const STYLE_OPTIONS: readonly {
  value: WidgetStyleFilter;
  label: string;
}[] = [
  { value: "all", label: "Style: Any" },
  { value: "Glass", label: "Style: Glass" },
  { value: "Minimal", label: "Style: Minimal" },
  { value: "Dynamic", label: "Style: Dynamic" },
  { value: "Neon", label: "Style: Neon" },
  { value: "Clean", label: "Style: Clean" },
  { value: "Anime", label: "Style: Anime" },
  { value: "Nature", label: "Style: Nature" },
];

const SIZE_OPTIONS: readonly {
  value: WidgetSizeFilter;
  label: string;
}[] = [
  { value: "all", label: "Size: Any" },
  { value: "2x2", label: "Size: 2×2" },
  { value: "4x1", label: "Size: 4×1" },
  { value: "4x2", label: "Size: 4×2" },
  { value: "4x3", label: "Size: 4×3" },
  { value: "4x4", label: "Size: 4×4" },
];

const TIER_OPTIONS: readonly {
  value: WidgetTierFilter;
  label: string;
}[] = [
  { value: "all", label: "Type: Free & Premium" },
  { value: "free", label: "Type: Free Only" },
  { value: "premium", label: "Type: Premium Only" },
];

const ANDROID_OPTIONS: readonly {
  value: WidgetAndroidFilter;
  label: string;
}[] = [
  { value: "all", label: "Android Version: Any" },
  { value: "Android 16", label: "Android 16" },
  { value: "Android 15", label: "Android 15" },
  { value: "Android 14", label: "Android 14" },
  { value: "HyperOS", label: "HyperOS" },
  { value: "One UI 7", label: "One UI 7" },
];

const ACCENT_CHIPS: readonly {
  value: "all" | WidgetAccentColor;
  label: string;
  swatchClass: string;
}[] = [
  {
    value: "all",
    label: "All Palettes",
    swatchClass:
      "bg-gradient-to-br from-fuchsia-500 via-cyan-400 to-emerald-400",
  },
  { value: "violet", label: "Violet Glass", swatchClass: "bg-violet-500" },
  { value: "cyan", label: "Cyan", swatchClass: "bg-cyan-400" },
  { value: "indigo", label: "Indigo", swatchClass: "bg-indigo-400" },
  { value: "purple", label: "Purple", swatchClass: "bg-purple-500" },
  { value: "emerald", label: "Emerald", swatchClass: "bg-emerald-400" },
  { value: "rose", label: "Crimson", swatchClass: "bg-rose-500" },
  { value: "sky", label: "Electric Blue", swatchClass: "bg-sky-400" },
  { value: "teal", label: "Alpine Teal", swatchClass: "bg-teal-400" },
];

const CALENDAR_CELLS = [
  { day: 30, muted: true },
  { day: 1, muted: false },
  { day: 2, muted: false },
  { day: 3, muted: false },
  { day: 4, muted: false },
  { day: 5, muted: false },
  { day: 6, muted: false },
  { day: 7, muted: false },
  { day: 8, muted: false },
  { day: 9, muted: false, active: true },
  { day: 10, muted: false },
  { day: 11, muted: false },
  { day: 12, muted: false },
  { day: 13, muted: false },
  { day: 14, muted: false },
  { day: 15, muted: false },
  { day: 16, muted: false },
  { day: 17, muted: false },
  { day: 18, muted: false },
  { day: 19, muted: false },
  { day: 20, muted: false },
] as const;

type QuickControlState = {
  wifi: boolean;
  bluetooth: boolean;
  torch: boolean;
  airplane: boolean;
};

const PAGE_SIZE = 10;

function WidgetHeaderEmblem() {
  return (
    <svg
      width="24"
      height="24"
      viewBox="0 0 24 24"
      fill="none"
      aria-hidden="true"
      className="text-[#e879f9] drop-shadow-[0_0_10px_rgba(232,121,249,0.7)]"
    >
      <rect
        x="3"
        y="3"
        width="8"
        height="8"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="13"
        y="3"
        width="8"
        height="8"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="3"
        y="13"
        width="8"
        height="8"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="2"
      />
      <rect
        x="13"
        y="13"
        width="8"
        height="8"
        rx="2.2"
        stroke="currentColor"
        strokeWidth="2"
      />
    </svg>
  );
}

function DayTileVisual({ kind }: { kind: DayWidgetCategoryTile["kind"] }) {
  switch (kind) {
    case "clock":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(168,85,247,0.42),rgba(16,10,38,0.94)_74%)]">
          <div className="grid h-12 w-12 place-items-center rounded-full border-2 border-[#e879f9]/85 bg-purple-950/75 text-[#f0abfc] shadow-[0_0_24px_rgba(217,70,239,0.55)]">
            <Clock3 size={24} />
          </div>
        </div>
      );
    case "weather":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(56,189,248,0.38),rgba(10,18,46,0.95)_74%)]">
          <div className="relative flex h-12 w-14 items-center justify-center">
            <span className="absolute right-1.5 top-0.5 h-6 w-6 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-400 shadow-[0_0_16px_rgba(250,204,21,0.75)]" />
            <svg
              width="42"
              height="28"
              viewBox="0 0 42 28"
              fill="none"
              aria-hidden="true"
              className="relative z-10 mt-2 drop-shadow-[0_4px_10px_rgba(56,189,248,0.4)]"
            >
              <path
                d="M12.5 24h18.2a6.3 6.3 0 0 0 .8-12.55A8.8 8.8 0 0 0 14.3 9.7 7.15 7.15 0 0 0 12.5 24Z"
                fill="url(#wodCloud)"
              />
              <defs>
                <linearGradient id="wodCloud" x1="8" y1="6" x2="34" y2="26">
                  <stop stopColor="#FFFFFF" />
                  <stop offset="1" stopColor="#BAE6FD" />
                </linearGradient>
              </defs>
            </svg>
          </div>
        </div>
      );
    case "calendar":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(236,72,153,0.38),rgba(20,10,36,0.95)_74%)]">
          <div className="w-11 overflow-hidden rounded-xl border border-pink-300/35 bg-white text-center shadow-[0_0_22px_rgba(236,72,153,0.5)]">
            <div className="h-3.5 bg-gradient-to-r from-rose-500 to-pink-500" />
            <div className="py-1 text-sm font-extrabold leading-none text-slate-900">
              31
            </div>
          </div>
        </div>
      );
    case "music":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(139,92,246,0.44),rgba(14,10,38,0.95)_74%)]">
          <div className="grid h-12 w-12 place-items-center rounded-2xl bg-gradient-to-br from-fuchsia-500/30 to-indigo-500/30 text-[#c084fc] shadow-[0_0_24px_rgba(168,85,247,0.5)]">
            <Music2 size={26} />
          </div>
        </div>
      );
    case "system":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(59,130,246,0.4),rgba(9,16,44,0.95)_74%)]">
          <div className="flex flex-col gap-1.5">
            <span className="flex h-4.5 w-10 items-center justify-end rounded-full bg-gradient-to-r from-cyan-400 to-blue-500 p-0.5 shadow-[0_0_16px_rgba(56,189,248,0.6)]">
              <span className="h-3.5 w-3.5 rounded-full bg-white" />
            </span>
            <span className="flex h-4.5 w-10 items-center justify-start rounded-full border border-sky-400/50 bg-sky-950/90 p-0.5">
              <span className="h-3.5 w-3.5 rounded-full bg-sky-300" />
            </span>
          </div>
        </div>
      );
    case "battery":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(34,197,94,0.36),rgba(8,22,22,0.95)_74%)]">
          <div className="grid h-12 w-14 place-items-center text-[#4ade80] drop-shadow-[0_0_18px_rgba(74,222,128,0.75)]">
            <BatteryCharging size={32} />
          </div>
        </div>
      );
    case "minimal":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(129,140,248,0.38),rgba(13,12,38,0.95)_74%)]">
          <div className="grid h-12 w-12 place-items-center text-[#a78bfa] drop-shadow-[0_0_18px_rgba(167,139,250,0.7)]">
            <Layers size={28} />
          </div>
        </div>
      );
    case "custom":
      return (
        <div className="relative grid h-full w-full place-items-center bg-[radial-gradient(circle_at_50%_40%,rgba(251,146,60,0.36),rgba(26,12,18,0.95)_74%)]">
          <div className="grid h-12 w-12 place-items-center text-[#fb923c] drop-shadow-[0_0_18px_rgba(251,146,60,0.7)]">
            <LayoutGrid size={27} />
          </div>
        </div>
      );
  }
}

function WidgetArtPreview({
  item,
  size = "card",
  isMusicPlaying,
  onToggleMusic,
  controls,
  onToggleControl,
  liveClockStr,
  liveHourStr,
  liveMinuteStr,
  liveAmPm,
  liveDateLabel,
  useLiveTime,
}: {
  item: CatalogWidgetItem;
  size?: "card" | "list" | "modal";
  isMusicPlaying: boolean;
  onToggleMusic: (item: CatalogWidgetItem) => void;
  controls: QuickControlState;
  onToggleControl: (key: keyof QuickControlState) => void;
  liveClockStr: string;
  liveHourStr: string;
  liveMinuteStr: string;
  liveAmPm: string;
  liveDateLabel: string;
  useLiveTime: boolean;
}) {
  const isModal = size === "modal";
  const isList = size === "list";

  const clockHours = useLiveTime ? liveHourStr : "10";
  const clockMins = useLiveTime ? liveMinuteStr : "08";
  const clockFull = useLiveTime ? liveClockStr : "10:08";
  const dateText = useLiveTime ? liveDateLabel : "Tue, Dec 09";

  switch (item.previewKind) {
    case "glass-clock":
      return (
        <div className="relative h-full w-full overflow-hidden rounded-[13px]">
          <Image
            src={item.imageSrc || "/images/landing/sunset-peaks.jpg"}
            alt={item.title}
            fill
            sizes={isModal ? "460px" : "280px"}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-b from-[#1e103c]/40 via-[#1b0e36]/35 to-[#090517]/70" />
          <div className="relative z-10 flex h-full flex-col items-center justify-center p-2.5">
            <div className="flex w-full max-w-[92%] items-center justify-center gap-2">
              <div className="relative flex flex-1 flex-col items-center rounded-xl border border-white/25 bg-white/[0.14] px-2 py-2 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
                <span className="self-start text-[7px] font-bold uppercase tracking-wider text-purple-100/80">
                  {useLiveTime ? liveAmPm : "AM"}
                </span>
                <span
                  className={`v-exp-overlay-text font-extrabold leading-none tracking-tight text-white tabular-nums ${
                    isModal ? "text-4xl" : isList ? "text-xl" : "text-[26px]"
                  }`}
                >
                  {clockHours}
                </span>
                <span className="mt-1 text-[7.5px] font-medium text-purple-100/80">
                  {dateText}
                </span>
              </div>
              <div className="relative flex flex-1 flex-col items-center rounded-xl border border-white/25 bg-white/[0.14] px-2 py-2 backdrop-blur-md shadow-[0_6px_18px_rgba(0,0,0,0.28)]">
                <span className="self-end text-[7px] font-bold uppercase tracking-wider text-purple-100/80">
                  PM
                </span>
                <span
                  className={`v-exp-overlay-text font-extrabold leading-none tracking-tight text-white tabular-nums ${
                    isModal ? "text-4xl" : isList ? "text-xl" : "text-[26px]"
                  }`}
                >
                  {clockMins}
                </span>
                <span className="mt-1 text-[7.5px] font-medium text-purple-100/80">
                  {dateText}
                </span>
              </div>
            </div>
            {!isList && (
              <span className="v-exp-overlay-text mt-1.5 text-[9px] font-medium text-purple-100/85">
                {dateText}
              </span>
            )}
          </div>
        </div>
      );

    case "weather-pro":
    case "aurora-weather": {
      const isAurora = item.previewKind === "aurora-weather";
      return (
        <div
          className={`relative flex h-full w-full items-center justify-between overflow-hidden rounded-[13px] border p-3.5 ${
            isAurora
              ? "border-cyan-300/35 bg-gradient-to-br from-[#0f294a]/90 via-[#154c6e]/80 to-[#091b2e]/95"
              : "border-cyan-300/35 bg-gradient-to-br from-[#1f4d78]/85 via-[#135470]/80 to-[#0a2136]/95"
          }`}
        >
          {isAurora && item.imageSrc && (
            <Image
              src={item.imageSrc}
              alt={item.title}
              fill
              sizes="280px"
              className="object-cover opacity-35"
            />
          )}
          <div className="pointer-events-none absolute -bottom-5 left-0 right-0 h-10 rounded-[100%] bg-cyan-400/20 blur-md" />
          <div className="relative z-10 flex items-center gap-3">
            <div className="relative grid h-12 w-14 shrink-0 place-items-center">
              <span className="absolute right-0.5 top-0 h-7 w-7 rounded-full bg-gradient-to-br from-yellow-200 via-amber-400 to-orange-400 shadow-[0_0_20px_rgba(250,204,21,0.85)]" />
              <svg
                width={isModal ? 64 : 48}
                height={isModal ? 42 : 32}
                viewBox="0 0 42 28"
                fill="none"
                aria-hidden="true"
                className="relative z-10 mt-2.5 drop-shadow-[0_6px_14px_rgba(14,165,233,0.45)]"
              >
                <path
                  d="M12.5 24h18.2a6.3 6.3 0 0 0 .8-12.55A8.8 8.8 0 0 0 14.3 9.7 7.15 7.15 0 0 0 12.5 24Z"
                  fill="url(#cardCloud)"
                />
                <defs>
                  <linearGradient id="cardCloud" x1="8" y1="6" x2="34" y2="26">
                    <stop stopColor="#FFFFFF" />
                    <stop offset="1" stopColor="#BAE6FD" />
                  </linearGradient>
                </defs>
              </svg>
            </div>
            <div>
              <p
                className={`v-exp-overlay-text font-extrabold leading-none text-white tabular-nums ${
                  isModal ? "text-4xl" : isList ? "text-xl" : "text-[26px]"
                }`}
              >
                {isAurora ? "14°C" : "28°C"}
              </p>
              <p className="v-exp-overlay-text mt-1 text-[10.5px] font-medium text-cyan-100/90">
                {isAurora ? "Clear Aurora" : "Partly Cloudy"}
              </p>
              <p className="v-exp-overlay-text text-[9.5px] text-cyan-200/75">
                {isAurora ? "Reykjavik" : "Chennai"}
              </p>
            </div>
          </div>
          {isModal && (
            <Sun
              size={22}
              className="relative z-10 text-amber-300/80"
              aria-hidden="true"
            />
          )}
        </div>
      );
    }

    case "minimal-calendar":
    case "cyber-grid-agenda": {
      const isCyber = item.previewKind === "cyber-grid-agenda";
      return (
        <div
          className={`flex h-full w-full flex-col justify-center rounded-[13px] border px-3 py-2 ${
            isCyber
              ? "border-indigo-400/35 bg-gradient-to-br from-[#12163b]/95 to-[#090c24]/95"
              : "border-white/12 bg-[#0c1026]/95"
          }`}
        >
          <div className="mb-1 flex items-center justify-between">
            <span className="v-exp-overlay-text inline-flex items-center gap-1 text-[9px] font-extrabold tracking-widest text-slate-200">
              <CalendarDays size={10} className="text-[#c084fc]" aria-hidden="true" />
              DEC 2026
            </span>
            {isCyber && (
              <span className="rounded bg-indigo-500/25 px-1.5 py-0.5 text-[7.5px] font-bold text-indigo-200">
                SYNC
              </span>
            )}
          </div>
          <div className="grid grid-cols-7 gap-y-0.5 text-center font-mono text-[8px]">
            {["S", "M", "T", "W", "T", "F", "S"].map((d, idx) => (
              <span
                key={`${d}-${idx}`}
                className={`font-bold ${
                  idx === 0 || idx === 6 ? "text-[#c084fc]" : "text-slate-400"
                }`}
              >
                {d}
              </span>
            ))}
            {CALENDAR_CELLS.map((cell, idx) => (
              <span
                key={idx}
                className={`mx-auto grid h-4 w-4 place-items-center rounded-full text-[8.5px] tabular-nums ${
                  "active" in cell && cell.active
                    ? "bg-gradient-to-br from-[#a855f7] to-[#ec4899] font-bold text-white shadow-[0_0_10px_rgba(217,70,239,0.7)]"
                    : cell.muted
                      ? "text-slate-600"
                      : "text-slate-200"
                }`}
              >
                {cell.day}
              </span>
            ))}
          </div>
        </div>
      );
    }

    case "music-player":
    case "lofi-tape-player": {
      const isTape = item.previewKind === "lofi-tape-player";
      return (
        <div className="relative flex h-full w-full items-center gap-2.5 overflow-hidden rounded-[13px] border border-fuchsia-400/25 bg-gradient-to-br from-[#27104c]/95 via-[#190c35]/95 to-[#100622]/95 p-2.5">
          <div
            className={`relative shrink-0 overflow-hidden rounded-xl border border-white/20 shadow-[0_6px_18px_rgba(168,85,247,0.35)] ${
              isModal ? "h-24 w-24" : isList ? "h-12 w-12" : "h-16 w-16"
            }`}
          >
            <Image
              src={item.imageSrc || "/images/landing/dark-galaxy.jpg"}
              alt={item.title}
              fill
              sizes="120px"
              className="object-cover"
            />
          </div>
          <div className="min-w-0 flex-1">
            <p className="v-exp-overlay-text text-[8.5px] font-semibold uppercase tracking-wider text-purple-300/80">
              {isMusicPlaying ? "Playing Now" : "Now Playing"}
            </p>
            <p className="v-exp-overlay-text truncate text-[12px] font-bold text-white">
              {isTape ? "Midnight LoFi" : "Dreamscape"}
            </p>
            <div className="mt-1.5 h-1 w-full overflow-hidden rounded-full bg-white/15">
              <div
                className={`h-full rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899] transition-all duration-500 ${
                  isMusicPlaying ? "w-3/4 animate-pulse" : "w-2/5"
                }`}
              />
            </div>
            <div className="mt-2 flex items-center justify-center gap-2.5 text-purple-200">
              <SkipBack size={12} className="opacity-75" aria-hidden="true" />
              <button
                type="button"
                aria-label={
                  isMusicPlaying ? `Pause ${item.title}` : `Play ${item.title}`
                }
                onClick={(e) => {
                  e.stopPropagation();
                  onToggleMusic(item);
                }}
                className="v-exp-flash-btn grid h-6.5 w-6.5 place-items-center rounded-full bg-white text-[#2e1065] shadow-[0_0_14px_rgba(232,121,249,0.6)] transition hover:scale-110 active:scale-95"
              >
                {isMusicPlaying ? (
                  <Pause size={11} className="fill-current" />
                ) : (
                  <Play size={11} className="translate-x-[0.5px] fill-current" />
                )}
              </button>
              <SkipForward size={12} className="opacity-75" aria-hidden="true" />
            </div>
          </div>
        </div>
      );
    }

    case "battery-ring":
    case "solar-charge-ring": {
      const pct = item.previewKind === "solar-charge-ring" ? 92 : 78;
      const radius = 32;
      const circumference = 2 * Math.PI * radius;
      const dashOffset = circumference * (1 - pct / 100);
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-emerald-400/20 bg-gradient-to-br from-[#0b191d]/95 via-[#09121a]/95 to-[#061113]/95">
          <div className="relative grid place-items-center">
            <svg
              width={isModal ? 128 : 88}
              height={isModal ? 128 : 88}
              viewBox="0 0 80 80"
              aria-hidden="true"
              className="-rotate-90"
            >
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="rgba(34,197,94,0.16)"
                strokeWidth="7"
              />
              <circle
                cx="40"
                cy="40"
                r={radius}
                fill="none"
                stroke="#22c55e"
                strokeWidth="7"
                strokeLinecap="round"
                strokeDasharray={circumference}
                strokeDashoffset={dashOffset}
                className="transition-all duration-700 drop-shadow-[0_0_8px_rgba(34,197,94,0.8)]"
              />
            </svg>
            <div className="absolute inset-0 flex flex-col items-center justify-center">
              <Zap
                size={isModal ? 18 : 13}
                className="fill-[#4ade80] text-[#4ade80]"
                aria-hidden="true"
              />
              <span
                className={`v-exp-overlay-text mt-0.5 font-extrabold text-white tabular-nums ${
                  isModal ? "text-xl" : "text-sm"
                }`}
              >
                {pct}%
              </span>
            </div>
          </div>
        </div>
      );
    }

    case "anime-clock":
      return (
        <div className="relative flex h-full w-full items-center justify-end overflow-hidden rounded-[13px] border border-rose-400/30 bg-gradient-to-r from-[#1c0922] via-[#531747] to-[#831843]">
          <div className="relative h-full w-[48%] shrink-0 overflow-hidden">
            <Image
              src={item.imageSrc || "/images/themes/anime-crimson.jpg"}
              alt={item.title}
              fill
              sizes="180px"
              className="object-cover object-[28%_40%]"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-transparent to-[#5c1646]" />
          </div>
          <div className="relative z-10 flex flex-1 flex-col items-end justify-center pr-3 text-right">
            <span
              className={`v-exp-overlay-text font-extrabold leading-none tracking-tight text-white tabular-nums ${
                isModal ? "text-4xl" : isList ? "text-xl" : "text-[26px]"
              }`}
            >
              {clockFull}
            </span>
            <span className="v-exp-overlay-text mt-1 text-[9.5px] font-medium text-rose-100/90">
              {dateText}
            </span>
          </div>
        </div>
      );

    case "quick-controls":
    case "hyper-control-pill": {
      const tileSize = isModal ? "h-12 w-12 rounded-2xl" : "h-9 w-9 rounded-xl";
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-cyan-400/20 bg-gradient-to-br from-[#0e152e]/95 to-[#090d1f]/95 px-2.5">
          <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.04] p-2 backdrop-blur-md">
            <button
              type="button"
              aria-label="Toggle Wi-Fi control"
              onClick={(e) => {
                e.stopPropagation();
                onToggleControl("wifi");
              }}
              className={`grid ${tileSize} place-items-center border transition active:scale-90 ${
                controls.wifi
                  ? "border-cyan-300/60 bg-gradient-to-br from-cyan-400 to-sky-600 text-white shadow-[0_0_14px_rgba(34,211,238,0.6)]"
                  : "border-white/15 bg-white/[0.06] text-slate-400"
              }`}
            >
              <Wifi size={isModal ? 20 : 15} />
            </button>
            <button
              type="button"
              aria-label="Toggle Bluetooth control"
              onClick={(e) => {
                e.stopPropagation();
                onToggleControl("bluetooth");
              }}
              className={`grid ${tileSize} place-items-center border transition active:scale-90 ${
                controls.bluetooth
                  ? "border-blue-300/60 bg-gradient-to-br from-blue-500 to-indigo-600 text-white shadow-[0_0_14px_rgba(59,130,246,0.6)]"
                  : "border-white/15 bg-white/[0.06] text-slate-400"
              }`}
            >
              <Bluetooth size={isModal ? 20 : 15} />
            </button>
            <button
              type="button"
              aria-label="Toggle Flashlight control"
              onClick={(e) => {
                e.stopPropagation();
                onToggleControl("torch");
              }}
              className={`grid ${tileSize} place-items-center border transition active:scale-90 ${
                controls.torch
                  ? "border-amber-300/60 bg-gradient-to-br from-amber-400 to-orange-500 text-white shadow-[0_0_14px_rgba(251,191,36,0.6)]"
                  : "border-white/15 bg-white/[0.06] text-sky-200"
              }`}
            >
              <Flashlight size={isModal ? 20 : 15} />
            </button>
            <button
              type="button"
              aria-label="Toggle Airplane control"
              onClick={(e) => {
                e.stopPropagation();
                onToggleControl("airplane");
              }}
              className={`grid ${tileSize} place-items-center border transition active:scale-90 ${
                controls.airplane
                  ? "border-purple-300/60 bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-[0_0_14px_rgba(168,85,247,0.6)]"
                  : "border-white/15 bg-white/[0.06] text-indigo-200"
              }`}
            >
              <Plane size={isModal ? 20 : 15} />
            </button>
          </div>
        </div>
      );
    }

    case "nature-clock":
      return (
        <div className="relative flex h-full w-full items-center justify-end overflow-hidden rounded-[13px] border border-cyan-400/25">
          <Image
            src={item.imageSrc || "/images/landing/forest-mist.jpg"}
            alt={item.title}
            fill
            sizes={isModal ? "460px" : "280px"}
            className="object-cover"
          />
          <div className="absolute inset-0 bg-gradient-to-r from-[#071e38]/40 via-[#0e3f5c]/55 to-[#08223d]/85" />
          <span
            aria-hidden="true"
            className="absolute left-5 top-4 h-3.5 w-3.5 rounded-full bg-cyan-100 shadow-[0_0_14px_rgba(165,243,252,0.95)]"
          />
          <div className="relative z-10 flex flex-col items-end pr-3.5 text-right">
            <span
              className={`v-exp-overlay-text font-extrabold leading-none tracking-tight text-white tabular-nums ${
                isModal ? "text-4xl" : isList ? "text-xl" : "text-[26px]"
              }`}
            >
              {clockFull}
            </span>
            <span className="v-exp-overlay-text mt-1 text-[9.5px] font-medium text-cyan-100/90">
              {dateText}
            </span>
          </div>
        </div>
      );

    case "fitness-steps":
      return (
        <div className="relative flex h-full w-full items-center justify-between gap-2 overflow-hidden rounded-[13px] border border-purple-400/25 bg-gradient-to-br from-[#17123d]/95 via-[#131036]/95 to-[#0b0924]/95 px-3.5">
          <div className="relative grid h-12 w-12 shrink-0 place-items-center rounded-full border-[3.5px] border-[#a855f7] bg-purple-950/50 shadow-[0_0_18px_rgba(168,85,247,0.45)]">
            <svg
              width="22"
              height="22"
              viewBox="0 0 24 24"
              fill="none"
              aria-hidden="true"
              className="text-white"
            >
              <circle cx="14" cy="4.5" r="2" fill="currentColor" />
              <path
                d="M11 8.5 8 12l3 1.5-1.5 5M14.5 9l3 2.5-2.5 2m-4-5 3.5.5 1 4.5 3.5 1.5"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>
          </div>
          <div className="text-right">
            <p
              className={`v-exp-overlay-text font-extrabold leading-none text-white tabular-nums ${
                isModal ? "text-3xl" : isList ? "text-lg" : "text-[22px]"
              }`}
            >
              7,842
            </p>
            <p className="v-exp-overlay-text mt-1 text-[10px] font-medium text-purple-200/80">
              Steps
            </p>
          </div>
        </div>
      );

    case "glass-dual-clock":
      return (
        <div className="relative flex h-full w-full items-center justify-center gap-2 overflow-hidden rounded-[13px] border border-fuchsia-400/35 bg-gradient-to-br from-[#231044]/95 via-[#190c33]/95 to-[#0d0821]/95 p-2.5">
          <div className="flex h-full flex-[0.88] flex-col items-center justify-center rounded-xl border border-white/20 bg-white/[0.08] px-2 backdrop-blur-md">
            <span className="v-exp-overlay-text text-[11px] font-bold tracking-wide text-purple-100">
              {useLiveTime ? liveDateLabel.split(", ")[1]?.toUpperCase() || "DEC 09" : "DEC 09"}
            </span>
            <span className="mt-0.5 text-[9.5px] font-medium text-purple-200/75">
              {useLiveTime ? liveDateLabel.split(", ")[0] || "Tue" : "Tue"}
            </span>
          </div>
          <div className="flex h-full flex-[1.15] flex-col items-center justify-center rounded-xl border border-fuchsia-300/35 bg-white/[0.11] px-2 backdrop-blur-md shadow-[0_0_20px_rgba(168,85,247,0.28)]">
            <span
              className={`v-exp-overlay-text font-extrabold leading-none text-white tabular-nums ${
                isModal ? "text-3xl" : isList ? "text-lg" : "text-[22px]"
              }`}
            >
              {clockFull}
            </span>
            <div className="mt-1 flex items-center gap-2 text-[8px] font-semibold uppercase tracking-wider text-purple-200/75">
              <span className={liveAmPm === "AM" || !useLiveTime ? "text-white" : ""}>
                AM
              </span>
              <span className={liveAmPm === "PM" && useLiveTime ? "text-white" : ""}>
                PM
              </span>
            </div>
          </div>
        </div>
      );
  }
}

type WidgetsCatalogClientProps = {
  viewer: ExploreViewer;
  initialLiveWidgets: PublicCategoryContentItem[];
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
};

export function WidgetsCatalogClient({
  viewer,
  initialLiveWidgets,
  pageTitle = "Widgets",
  pageDescription = "Add beautiful and useful widgets to your home screen.",
  activeNav = "Widgets",
}: WidgetsCatalogClientProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategory, setSelectedCategory] =
    useState<WidgetCategoryKey>("All");
  const [styleFilter, setStyleFilter] = useState<WidgetStyleFilter>("all");
  const [sizeFilter, setSizeFilter] = useState<WidgetSizeFilter>("all");
  const [tierFilter, setTierFilter] = useState<WidgetTierFilter>("all");
  const [androidFilter, setAndroidFilter] =
    useState<WidgetAndroidFilter>("all");
  const [accentFilter, setAccentFilter] = useState<"all" | WidgetAccentColor>(
    "all",
  );
  const [filterDrawerOpen, setFilterDrawerOpen] = useState(false);
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const [isLoadingMore, setIsLoadingMore] = useState(false);

  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});
  const [burstId, setBurstId] = useState<string | null>(null);
  const [centerFx, setCenterFx] = useState<Record<string, CenterHeartEffect>>(
    {},
  );
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [previewItem, setPreviewItem] = useState<CatalogWidgetItem | null>(
    null,
  );
  const [useLiveTime, setUseLiveTime] = useState(false);
  const [liveClock, setLiveClock] = useState({
    full: "10:08",
    hours: "10",
    mins: "08",
    ampm: "AM",
    date: "Tue, Dec 09",
  });

  const [playingMusicId, setPlayingMusicId] = useState<string | null>(null);
  const audioStopRef = useRef<(() => void) | null>(null);

  const [controlsState, setControlsState] = useState<QuickControlState>({
    wifi: true,
    bluetooth: true,
    torch: false,
    airplane: false,
  });

  const [toastMsg, setToastMsg] = useState<string | null>(null);

  const fxSeqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const updateClock = () => {
      const now = new Date();
      const hrs24 = now.getHours();
      const hrs12 = hrs24 % 12 || 12;
      const mins = String(now.getMinutes()).padStart(2, "0");
      const hours = String(hrs12).padStart(2, "0");
      const ampm = hrs24 >= 12 ? "PM" : "AM";
      const dateStr = now.toLocaleDateString("en-US", {
        weekday: "short",
        month: "short",
        day: "2-digit",
      });
      setLiveClock({
        full: `${hours}:${mins}`,
        hours,
        mins,
        ampm,
        date: dateStr,
      });
    };
    updateClock();
    const timer = window.setInterval(updateClock, 30000);
    return () => window.clearInterval(timer);
  }, []);

  useEffect(() => {
    const closeMenu = () => setOpenMenuId(null);
    window.addEventListener("click", closeMenu);
    return () => window.removeEventListener("click", closeMenu);
  }, []);

  useEffect(() => {
    return () => {
      if (audioStopRef.current) {
        audioStopRef.current();
        audioStopRef.current = null;
      }
    };
  }, []);

  function pushToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => {
      setToastMsg((prev) => (prev === msg ? null : prev));
    }, 2400);
  }

  function stopMusicAudio() {
    if (audioStopRef.current) {
      audioStopRef.current();
      audioStopRef.current = null;
    }
    setPlayingMusicId(null);
  }

  function handleToggleMusic(item: CatalogWidgetItem) {
    if (playingMusicId === item.id) {
      stopMusicAudio();
      return;
    }
    stopMusicAudio();
    setPlayingMusicId(item.id);
    audioStopRef.current = startRingtoneSynthPreview("lofi", () => {
      setPlayingMusicId((prev) => (prev === item.id ? null : prev));
      audioStopRef.current = null;
    });
  }

  function handleToggleControl(key: keyof QuickControlState) {
    setControlsState((prev) => {
      const nextVal = !prev[key];
      const labels: Record<keyof QuickControlState, string> = {
        wifi: "Wi-Fi",
        bluetooth: "Bluetooth",
        torch: "Flashlight",
        airplane: "Airplane Mode",
      };
      pushToast(`${labels[key]} ${nextVal ? "Enabled" : "Disabled"}`);
      return { ...prev, [key]: nextVal };
    });
  }

  function toggleLike(item: CatalogWidgetItem) {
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

  function handleSaveWidget(item: CatalogWidgetItem) {
    setOpenMenuId(null);
    pushToast(
      item.isPremium
        ? `Preview preset saved for ${item.title} (${item.size})`
        : `Saved ${item.title} (${item.size} · ${item.style})`,
    );
  }

  async function handleCopyShare(item: CatalogWidgetItem) {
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
    setStyleFilter("all");
    setSizeFilter("all");
    setTierFilter("all");
    setAndroidFilter("all");
    setAccentFilter("all");
  }

  const liveMapped = useMemo(
    () => initialLiveWidgets.map(mapPublicWidgetToCatalogItem),
    [initialLiveWidgets],
  );

  const q = searchQuery.trim().toLowerCase();
  const hasAnyFilter =
    Boolean(q) ||
    selectedCategory !== "All" ||
    styleFilter !== "all" ||
    sizeFilter !== "all" ||
    tierFilter !== "all" ||
    androidFilter !== "all" ||
    accentFilter !== "all";

  const activeFilterCount =
    (selectedCategory !== "All" ? 1 : 0) +
    (styleFilter !== "all" ? 1 : 0) +
    (sizeFilter !== "all" ? 1 : 0) +
    (tierFilter !== "all" ? 1 : 0) +
    (androidFilter !== "all" ? 1 : 0) +
    (accentFilter !== "all" ? 1 : 0);

  const combinedWidgets = useMemo(
    () => [...liveMapped, ...CURATED_WIDGETS],
    [liveMapped],
  );

  const filteredWidgets = useMemo(() => {
    return combinedWidgets.filter((item) => {
      if (
        selectedCategory !== "All" &&
        !item.tags.includes(selectedCategory)
      ) {
        return false;
      }
      if (styleFilter !== "all" && item.style !== styleFilter) return false;
      if (sizeFilter !== "all" && item.size !== sizeFilter) return false;
      if (tierFilter === "free" && item.isPremium) return false;
      if (tierFilter === "premium" && !item.isPremium) return false;
      if (androidFilter !== "all" && item.androidVersion !== androidFilter) {
        return false;
      }
      if (accentFilter !== "all" && item.accentColor !== accentFilter) {
        return false;
      }
      if (q) {
        const hay =
          `${item.title} ${item.subtitle} ${item.creator} ${item.style} ${item.size} ${item.androidVersion} ${item.tags.join(" ")}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [
    combinedWidgets,
    selectedCategory,
    styleFilter,
    sizeFilter,
    tierFilter,
    androidFilter,
    accentFilter,
    q,
  ]);

  const effectiveVisibleCount = Math.min(visibleCount, filteredWidgets.length);
  const visibleWidgets = useMemo(
    () => filteredWidgets.slice(0, effectiveVisibleCount),
    [filteredWidgets, effectiveVisibleCount],
  );
  const hasMoreToShow = visibleWidgets.length < filteredWidgets.length;

  const loadMoreWidgets = useCallback(() => {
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
          loadMoreWidgets();
        }
      },
      { rootMargin: "180px 0px" },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMoreToShow, loadMoreWidgets]);

  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <ExploreTopBar
        viewer={viewer}
        activeNav={activeNav}
        searchQuery={searchQuery}
        onSearchChange={(val) => {
          setSearchQuery(val);
          setVisibleCount(PAGE_SIZE);
        }}
      />

      <main className="mx-auto w-full max-w-[1440px] flex-1 px-4 pb-16 pt-4 sm:px-7">
        {/* Breadcrumb */}
        <nav
          aria-label="Breadcrumb"
          className="mb-3 flex items-center gap-1.5 text-xs text-slate-400"
        >
          <Link
            href="/explore"
            className="v-exp-breadcrumb-link transition hover:text-white"
          >
            Explore
          </Link>
          <ChevronRight size={13} aria-hidden="true" />
          <span className="v-exp-breadcrumb-current font-semibold text-white">
            Widgets
          </span>
        </nav>

        {/* Page Title & Subtitle */}
        <header className="v-exp-rise mb-6 flex items-start gap-3.5">
          <div className="mt-0.5 grid h-11 w-11 shrink-0 place-items-center rounded-2xl border border-fuchsia-400/30 bg-fuchsia-500/15 shadow-[0_0_24px_rgba(217,70,239,0.28)]">
            <WidgetHeaderEmblem />
          </div>
          <div>
            <h1 className="text-2xl font-extrabold tracking-tight text-white sm:text-[32px]">
              {pageTitle}
            </h1>
            <p className="mt-1 text-sm text-slate-300/80">{pageDescription}</p>
          </div>
        </header>

        {/* Widgets of the Day — Single Horizontal Row */}
        <section
          aria-label="Widgets of the Day"
          className="v-exp-rise v-exp-d1 mb-6"
        >
          <h2 className="mb-3 flex items-center gap-2 text-base font-bold text-white sm:text-[17px]">
            <span className="grid h-6 w-6 place-items-center rounded-lg border border-fuchsia-400/40 bg-fuchsia-500/15 text-[#e879f9]">
              <Star size={14} aria-hidden="true" />
            </span>
            <span>Widgets of the Day</span>
          </h2>

          <div className="grid grid-flow-col auto-cols-[minmax(136px,1fr)] gap-3 overflow-x-auto py-1 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
            {WIDGETS_OF_DAY_TILES.map((tile) => {
              const isSelected = selectedCategory === tile.label;
              return (
                <button
                  key={tile.id}
                  type="button"
                  onClick={() => {
                    setSelectedCategory((prev) =>
                      prev === tile.label ? "All" : tile.label,
                    );
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`v-exp-card v-exp-flash-btn group relative flex h-[106px] w-full flex-col items-center justify-end overflow-hidden rounded-[18px] text-center transition ${
                    isSelected
                      ? "border-[#e879f9]/80 shadow-[0_0_26px_rgba(217,70,239,0.45)]"
                      : ""
                  }`}
                >
                  <div className="absolute inset-0">
                    <DayTileVisual kind={tile.kind} />
                  </div>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 h-11 bg-gradient-to-t from-[#050614]/90 to-transparent" />
                  <span className="v-exp-overlay-text relative z-10 pb-2 text-[12.5px] font-semibold tracking-wide text-white">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
        </section>

        {/* Filter Toolbar (No Sort Dropdown) */}
        <section
          aria-label="Widget filters"
          className="v-exp-rise v-exp-d2 mb-6 rounded-2xl border border-purple-400/20 bg-[#0d1026]/85 p-2 shadow-[0_14px_38px_rgba(5,4,18,0.65)] backdrop-blur-xl"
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
                  setSelectedCategory(e.target.value as WidgetCategoryKey);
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
                aria-label="Filter by widget style"
                value={styleFilter}
                onChange={(e) => {
                  setStyleFilter(e.target.value as WidgetStyleFilter);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {STYLE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by widget size"
                value={sizeFilter}
                onChange={(e) => {
                  setSizeFilter(e.target.value as WidgetSizeFilter);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {SIZE_OPTIONS.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              <select
                aria-label="Filter by free or premium"
                value={tierFilter}
                onChange={(e) => {
                  setTierFilter(e.target.value as WidgetTierFilter);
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

              <select
                aria-label="Filter by Android version"
                value={androidFilter}
                onChange={(e) => {
                  setAndroidFilter(e.target.value as WidgetAndroidFilter);
                  setVisibleCount(PAGE_SIZE);
                }}
                className="v-exp-select rounded-xl border border-white/15 bg-[#121633] px-3 py-2 text-xs font-medium text-slate-200 outline-none transition hover:border-purple-400/45 focus:border-[#c084fc]"
              >
                {ANDROID_OPTIONS.map((opt) => (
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
                  Widget Palette & Category Filter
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

        {/* Empty State */}
        {visibleWidgets.length === 0 ? (
          <div className="v-exp-card flex flex-col items-center justify-center rounded-[22px] px-6 py-16 text-center">
            <ToggleRight
              size={34}
              className="mb-3 text-[#c084fc]"
              aria-hidden="true"
            />
            <p className="text-base font-bold text-white">
              No widgets match your active filters
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Try clearing one of the style, size, or Android filters.
            </p>
            <button
              type="button"
              onClick={resetAllFilters}
              className="v-exp-flash-btn mt-4 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] px-5 py-2 text-xs font-semibold text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]"
            >
              Show All Widgets
            </button>
          </div>
        ) : viewMode === "grid" ? (
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5">
            {visibleWidgets.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              const isBursting = burstId === item.id;
              const activeCenterFx = centerFx[item.id];
              const isMenuOpen = openMenuId === item.id;

              return (
                <article
                  key={item.id}
                  onClick={() => setPreviewItem(item)}
                  className="v-exp-card group relative flex cursor-pointer flex-col overflow-visible rounded-[18px] p-3 transition hover:border-purple-400/45"
                >
                  {/* Top Meta Row: Creator left, Free/Premium right */}
                  <div className="mb-2 flex items-center justify-between gap-2">
                    <Link
                      href={`/creators/${encodeURIComponent(item.creatorSlug)}`}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex min-w-0 items-center gap-1.5 text-[11.5px] font-medium text-slate-200 transition hover:text-[#e879f9]"
                    >
                      <span
                        className={`grid h-5 w-5 shrink-0 place-items-center rounded-full bg-gradient-to-br text-[9.5px] font-bold text-white ${item.creatorAccent}`}
                      >
                        {item.creatorInitial}
                      </span>
                      <span className="truncate">{item.creator}</span>
                    </Link>

                    {item.isPremium ? (
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2.5 py-0.5 text-[10px] font-semibold text-purple-100">
                        <Crown
                          size={10}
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

                  {/* Interactive Widget Preview Area + Center Heart / Sand Burst */}
                  <div className="relative h-[138px] w-full overflow-hidden rounded-[13px] transition-transform duration-300 group-hover:scale-[1.015] sm:h-[144px]">
                    <WidgetArtPreview
                      item={item}
                      size="card"
                      isMusicPlaying={playingMusicId === item.id}
                      onToggleMusic={handleToggleMusic}
                      controls={controlsState}
                      onToggleControl={handleToggleControl}
                      liveClockStr={liveClock.full}
                      liveHourStr={liveClock.hours}
                      liveMinuteStr={liveClock.mins}
                      liveAmPm={liveClock.ampm}
                      liveDateLabel={liveClock.date}
                      useLiveTime={useLiveTime}
                    />
                    {activeCenterFx && (
                      <CenterLikeHeartBurst
                        key={`${item.id}-${activeCenterFx.seq}`}
                        mode={activeCenterFx.mode}
                      />
                    )}
                  </div>

                  {/* Widget Title & Tag Subtitle */}
                  <div className="mt-2.5 min-w-0">
                    <p className="truncate text-[13.5px] font-bold text-white">
                      {item.title}
                    </p>
                    <p className="mt-0.5 truncate text-[11px] text-slate-400">
                      {item.subtitle}
                    </p>
                  </div>

                  {/* Footer: Like Count, Display-only Downloads, Overflow Menu */}
                  <div className="mt-2.5 flex items-center justify-between border-t border-white/10 pt-2 text-[11.5px] text-slate-300">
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

                      {/* Display-only Download Count (not a button) */}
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
                        className="grid h-6 w-7 place-items-center rounded-lg text-slate-400 transition hover:bg-white/10 hover:text-white"
                      >
                        <MoreHorizontal size={15} />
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
                            <Sparkles size={13} className="text-[#c084fc]" />
                            <span>Preview Widget</span>
                          </button>
                          <button
                            type="button"
                            onClick={() => handleSaveWidget(item)}
                            className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-slate-200 transition hover:bg-purple-500/20 hover:text-white"
                          >
                            <ArrowDownToLine
                              size={13}
                              className="text-cyan-400"
                            />
                            <span>Save Preset</span>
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
            {visibleWidgets.map((item) => {
              const liked = Boolean(likedIds[item.id]);
              return (
                <article
                  key={item.id}
                  onClick={() => setPreviewItem(item)}
                  className="v-exp-card flex cursor-pointer flex-wrap items-center justify-between gap-4 rounded-[18px] p-3.5 transition hover:border-purple-400/45"
                >
                  <div className="flex min-w-0 flex-1 items-center gap-3.5">
                    <div className="relative h-20 w-36 shrink-0 overflow-hidden rounded-xl">
                      <WidgetArtPreview
                        item={item}
                        size="list"
                        isMusicPlaying={playingMusicId === item.id}
                        onToggleMusic={handleToggleMusic}
                        controls={controlsState}
                        onToggleControl={handleToggleControl}
                        liveClockStr={liveClock.full}
                        liveHourStr={liveClock.hours}
                        liveMinuteStr={liveClock.mins}
                        liveAmPm={liveClock.ampm}
                        liveDateLabel={liveClock.date}
                        useLiveTime={useLiveTime}
                      />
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
                        {item.subtitle} · {item.size} · {item.androidVersion}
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
              <span>Loading widgets...</span>
            </span>
          ) : hasMoreToShow ? (
            <button
              type="button"
              onClick={loadMoreWidgets}
              className="rounded-full border border-white/15 bg-white/[0.04] px-4 py-2 text-slate-300 transition hover:border-purple-400/45 hover:text-white"
            >
              Scroll down to load more widgets
            </button>
          ) : (
            visibleWidgets.length > 0 && (
              <span className="inline-flex items-center gap-1.5 rounded-full border border-white/10 bg-white/[0.03] px-4 py-1.5 text-slate-400">
                <Check size={13} className="text-emerald-400" />
                <span>No more widgets to load</span>
              </span>
            )
          )}
        </div>
      </main>

      {/* Interactive Widget Preview Modal */}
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
            className="v-exp-card w-full max-w-lg rounded-[24px] border border-purple-400/35 bg-[#0c0e22]/95 p-5 shadow-[0_24px_70px_rgba(0,0,0,0.75)]"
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
                  {previewItem.subtitle} · {previewItem.size} ·{" "}
                  {previewItem.androidVersion}
                </p>
              </div>
              <button
                type="button"
                aria-label="Close widget preview"
                onClick={() => setPreviewItem(null)}
                className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/5 text-slate-300 transition hover:bg-white/15 hover:text-white"
              >
                <X size={16} />
              </button>
            </div>

            <div className="relative mb-4 h-56 w-full overflow-hidden rounded-2xl border border-white/15">
              <WidgetArtPreview
                item={previewItem}
                size="modal"
                isMusicPlaying={playingMusicId === previewItem.id}
                onToggleMusic={handleToggleMusic}
                controls={controlsState}
                onToggleControl={handleToggleControl}
                liveClockStr={liveClock.full}
                liveHourStr={liveClock.hours}
                liveMinuteStr={liveClock.mins}
                liveAmPm={liveClock.ampm}
                liveDateLabel={liveClock.date}
                useLiveTime={useLiveTime}
              />
            </div>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-3.5 py-2.5 text-xs text-slate-300">
              <span>{previewItem.compatNote}</span>
              <button
                type="button"
                onClick={() => setUseLiveTime((prev) => !prev)}
                className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/20 px-2.5 py-1 text-[11px] font-semibold text-purple-200 transition hover:bg-purple-500/30"
              >
                <Clock3 size={12} />
                <span>{useLiveTime ? "Showing Live Time" : "Show Live Time"}</span>
              </button>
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
                  onClick={() => handleSaveWidget(previewItem)}
                  className="v-exp-flash-btn inline-flex items-center gap-1.5 rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] px-4 py-2 text-xs font-bold text-white shadow-[0_0_20px_rgba(168,85,247,0.45)]"
                >
                  <ArrowDownToLine size={13} />
                  <span>
                    {previewItem.isPremium
                      ? `Get Preset · ₹${previewItem.priceInr}`
                      : "Apply Widget Preset"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Toast Feedback */}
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
