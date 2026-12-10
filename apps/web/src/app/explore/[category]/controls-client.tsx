"use client";

import {
  useCallback,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowDownToLine,
  Bluetooth,
  Check,
  ChevronDown,
  ChevronRight,
  Crown,
  Flashlight,
  Heart,
  LayoutGrid,
  List,
  Loader2,
  MoreHorizontal,
  Plane,
  Plus,
  Share2,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Wifi,
  X,
  Volume2,
} from "lucide-react";
import {
  CURATED_CONTROLS,
  formatCompactCountControls,
  type CatalogControlItem,
  type ControlsCategoryKey,
  type ControlsColorFilter,
  type ControlsDeviceFilter,
  type ControlsShapeFilter,
  type ControlsStyleFilter,
  type ControlsTierFilter,
} from "@/lib/controls-catalog";
import { CenterLikeHeartBurst } from "@/components/CenterLikeHeartBurst";
import {
  ExploreTopBar,
  type ExploreViewer,
} from "../explore-client";

export type CenterHeartEffect = {
  mode: "like" | "unlike";
  seq: number;
};

/* ─────────────────────────────────────── */
/*  Constants                              */
/* ─────────────────────────────────────── */

type DayTileKind = Exclude<ControlsCategoryKey, "All">;

const DAY_TILES: readonly { id: string; label: DayTileKind; kind: DayTileKind }[] = [
  { id: "tile-system",     label: "System",        kind: "System" },
  { id: "tile-media",      label: "Media",         kind: "Media" },
  { id: "tile-brightness", label: "Brightness",    kind: "Brightness" },
  { id: "tile-volume",     label: "Volume",        kind: "Volume" },
  { id: "tile-quick",      label: "Quick Toggles", kind: "Quick Toggles" },
  { id: "tile-neon",       label: "Neon",          kind: "Neon" },
  { id: "tile-glass",      label: "Glassmorphism", kind: "Glassmorphism" },
  { id: "tile-minimal",    label: "Minimal",       kind: "Minimal" },
];

/* Controls of the Day items — no longer used in marquee (tiles are category-driven now) */

const CATEGORY_OPTIONS: readonly ControlsCategoryKey[] = [
  "All", "System", "Media", "Brightness", "Volume",
  "Quick Toggles", "Neon", "Glassmorphism", "Minimal",
];

const STYLE_OPTIONS: readonly { value: ControlsStyleFilter; label: string }[] = [
  { value: "all",      label: "Style: Any" },
  { value: "Glass",    label: "Style: Glass" },
  { value: "Neon",     label: "Style: Neon" },
  { value: "Modern",   label: "Style: Modern" },
  { value: "Minimal",  label: "Style: Minimal" },
  { value: "Colorful", label: "Style: Colorful" },
  { value: "Dark",     label: "Style: Dark" },
];

const SHAPE_OPTIONS: readonly { value: ControlsShapeFilter; label: string }[] = [
  { value: "all",     label: "Shape: Any" },
  { value: "Rounded", label: "Shape: Rounded" },
  { value: "Pill",    label: "Shape: Pill" },
  { value: "Square",  label: "Shape: Square" },
  { value: "Circle",  label: "Shape: Circle" },
];

const COLOR_OPTIONS: readonly { value: ControlsColorFilter; label: string }[] = [
  { value: "all",        label: "Color: Any" },
  { value: "Blue",       label: "Color: Blue" },
  { value: "Purple",     label: "Color: Purple" },
  { value: "Green",      label: "Color: Green" },
  { value: "Orange",     label: "Color: Orange" },
  { value: "Pink",       label: "Color: Pink" },
  { value: "White",      label: "Color: White" },
  { value: "Multicolor", label: "Color: Multicolor" },
];

const DEVICE_OPTIONS: readonly { value: ControlsDeviceFilter; label: string }[] = [
  { value: "all",           label: "Device: Any" },
  { value: "Xiaomi",        label: "Device: Xiaomi" },
  { value: "Samsung",       label: "Device: Samsung" },
  { value: "OnePlus",       label: "Device: OnePlus" },
  { value: "Stock Android", label: "Device: Stock" },
  { value: "iOS Style",     label: "Device: iOS Style" },
];

const INITIAL_BATCH = 10;
const SCROLL_BATCH  = 10;

/* ─────────────────────────────────────── */
/*  "Controls of the Day" tile visual art  */
/* ─────────────────────────────────────── */

/* ─────────────────────────────────────── */
/*  Control card preview art               */
/* ─────────────────────────────────────── */

type QuickToggleState = {
  wifi: boolean;
  bluetooth: boolean;
  airplane: boolean;
  torch: boolean;
};

function ControlArtPreview({
  item,
  size = "card",
  toggleState,
  onToggle,
}: {
  item: CatalogControlItem;
  size?: "card" | "modal";
  toggleState: QuickToggleState;
  onToggle: (key: keyof QuickToggleState) => void;
}) {
  const isModal = size === "modal";
  const tileBase = isModal ? "h-14 w-14 rounded-2xl" : "h-11 w-11 rounded-xl";
  const iconSize = isModal ? 22 : 18;

  switch (item.previewKind) {
    case "neon-control-panel":
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-cyan-400/20 bg-gradient-to-br from-[#06152e]/95 to-[#02070f]/95 px-3">
          <div className="flex items-center gap-2 rounded-2xl border border-white/10 bg-white/[0.03] p-2.5 backdrop-blur-sm">
            {[
              { key: "wifi"      as const, Icon: Wifi,       onColor: "from-cyan-400 to-sky-600",     onGlow: "rgba(34,211,238,0.7)",   offColor: "border-cyan-400/20 text-cyan-300/50" },
              { key: "bluetooth" as const, Icon: Bluetooth,  onColor: "from-blue-500 to-indigo-600",  onGlow: "rgba(59,130,246,0.7)",   offColor: "border-blue-400/20 text-blue-300/50" },
              { key: "airplane"  as const, Icon: Plane,      onColor: "from-purple-500 to-fuchsia-600",onGlow: "rgba(168,85,247,0.7)",  offColor: "border-purple-400/20 text-purple-300/50" },
              { key: "torch"     as const, Icon: Flashlight, onColor: "from-amber-400 to-orange-500", onGlow: "rgba(251,191,36,0.7)",   offColor: "border-amber-400/20 text-amber-300/50" },
            ].map(({ key, Icon, onColor, onGlow, offColor }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className={`grid ${tileBase} place-items-center border transition-all duration-200 active:scale-90 ${on ? `border-transparent bg-gradient-to-br ${onColor} text-white` : `bg-transparent ${offColor}`}`}
                  style={on ? { boxShadow: `0 0 16px ${onGlow}` } : undefined}>
                  <Icon size={iconSize}/>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "glass-control-center":
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-white/15 bg-gradient-to-br from-[#0d1340]/90 to-[#060a1a]/95">
          <div className="flex items-center gap-2 rounded-2xl border border-white/18 bg-white/[0.1] px-3 py-2.5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.18),0_12px_32px_rgba(0,0,0,0.5)]">
            {[
              { key: "wifi"      as const, Icon: Wifi },
              { key: "bluetooth" as const, Icon: Bluetooth },
              { key: "airplane"  as const, Icon: Plane },
              { key: "torch"     as const, Icon: Flashlight },
            ].map(({ key, Icon }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className={`grid ${tileBase} place-items-center rounded-xl border backdrop-blur-sm transition-all duration-200 active:scale-90 ${on ? "border-white/40 bg-white/30 text-white shadow-[0_0_12px_rgba(255,255,255,0.2)]" : "border-white/15 bg-white/[0.07] text-white/55 hover:bg-white/15"}`}>
                  <Icon size={iconSize}/>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "circle-controls":
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-cyan-400/15 bg-gradient-to-br from-[#021020]/95 to-[#010508]/95 px-2">
          <div className="flex items-center gap-3">
            {[
              { key: "wifi"      as const, Icon: Wifi,       gradFrom: "#00c6ff", gradTo: "#0072ff" },
              { key: "bluetooth" as const, Icon: Bluetooth,  gradFrom: "#7f00ff", gradTo: "#e100ff" },
              { key: "airplane"  as const, Icon: Plane,      gradFrom: "#11998e", gradTo: "#38ef7d" },
              { key: "torch"     as const, Icon: Flashlight, gradFrom: "#f7971e", gradTo: "#ffd200" },
            ].map(({ key, Icon, gradFrom, gradTo }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className={`${isModal ? "h-14 w-14" : "h-11 w-11"} grid place-items-center rounded-full border-2 transition-all duration-200 active:scale-90`}
                  style={on
                    ? { background: `linear-gradient(135deg,${gradFrom},${gradTo})`, borderColor: "rgba(255,255,255,0.3)", boxShadow: `0 0 20px ${gradFrom}80` }
                    : { background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.12)", color: "rgba(255,255,255,0.4)" }}>
                  <Icon size={iconSize} style={on ? { color: "#fff" } : undefined}/>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "elegant-controls":
      return (
        <div className="relative flex h-full w-full flex-col items-center justify-center gap-2.5 overflow-hidden rounded-[13px] border border-purple-400/15 bg-gradient-to-br from-[#0a0616]/95 to-[#06030f]/95 px-4">
          <div className="flex w-full items-center gap-2">
            <Volume2 size={12} className="shrink-0 text-purple-300/60" aria-hidden="true"/>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[62%] rounded-full bg-gradient-to-r from-[#a855f7] to-[#ec4899]"/>
            </div>
            <Plus size={12} className="shrink-0 text-purple-300/60" aria-hidden="true"/>
          </div>
          <div className="flex w-full items-center gap-2">
            <Sun size={12} className="shrink-0 text-amber-300/60" aria-hidden="true"/>
            <div className="relative h-1.5 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[75%] rounded-full bg-gradient-to-r from-amber-400 to-orange-500"/>
            </div>
            <Plus size={12} className="shrink-0 text-amber-300/60" aria-hidden="true"/>
          </div>
          <div className="flex items-center gap-1.5">
            {[
              { key: "wifi"      as const, Icon: Wifi,      activeClass: "bg-gradient-to-br from-cyan-400 to-sky-600 shadow-[0_0_10px_rgba(34,211,238,0.5)]" },
              { key: "bluetooth" as const, Icon: Bluetooth, activeClass: "bg-gradient-to-br from-blue-500 to-indigo-600 shadow-[0_0_10px_rgba(59,130,246,0.5)]" },
              { key: "airplane"  as const, Icon: Plane,     activeClass: "bg-gradient-to-br from-purple-500 to-fuchsia-600 shadow-[0_0_10px_rgba(168,85,247,0.5)]" },
            ].map(({ key, Icon, activeClass }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className={`${isModal ? "h-11 w-11 rounded-xl" : "h-9 w-9 rounded-lg"} grid place-items-center border transition-all duration-200 active:scale-90 ${on ? `border-transparent ${activeClass} text-white` : "border-white/12 bg-white/[0.04] text-white/40"}`}>
                  <Icon size={isModal ? 18 : 14}/>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "modern-sliders":
      return (
        <div className="relative flex h-full w-full flex-col items-start justify-center gap-2 overflow-hidden rounded-[13px] border border-sky-400/20 bg-gradient-to-br from-[#071828]/95 to-[#030b14]/95 px-4">
          <div className="flex w-full items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-amber-500/20 text-amber-300">
              <Sun size={14} aria-hidden="true"/>
            </span>
            <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[72%] rounded-full bg-gradient-to-r from-sky-400 to-blue-500 shadow-[0_0_8px_rgba(56,189,248,0.6)]"/>
              <span className="absolute right-[28%] top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-white bg-sky-500 shadow-[0_0_10px_rgba(56,189,248,0.8)]"/>
            </div>
            <Plus size={14} className="shrink-0 text-sky-300/50" aria-hidden="true"/>
          </div>
          <div className="flex w-full items-center gap-2">
            <span className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-indigo-500/20 text-indigo-300">
              <Volume2 size={14} aria-hidden="true"/>
            </span>
            <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-white/10">
              <div className="h-full w-[55%] rounded-full bg-gradient-to-r from-indigo-400 to-purple-500 shadow-[0_0_8px_rgba(99,102,241,0.6)]"/>
              <span className="absolute right-[45%] top-1/2 h-4 w-4 -translate-y-1/2 translate-x-1/2 rounded-full border-2 border-white bg-indigo-500 shadow-[0_0_10px_rgba(99,102,241,0.8)]"/>
            </div>
            <Plus size={14} className="shrink-0 text-indigo-300/50" aria-hidden="true"/>
          </div>
        </div>
      );

    case "glass-icons-controls":
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-indigo-400/15 bg-gradient-to-br from-[#08102a]/95 to-[#040816]/95">
          <div className="flex items-center gap-2 rounded-2xl border border-white/15 bg-white/[0.08] p-2.5 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.14)]">
            {[
              { key: "wifi"      as const, Icon: Wifi,       label: "Wi-Fi" },
              { key: "bluetooth" as const, Icon: Bluetooth,  label: "BT" },
              { key: "torch"     as const, Icon: Flashlight, label: "Torch" },
              { key: "airplane"  as const, Icon: Plane,      label: "Flight" },
            ].map(({ key, Icon, label }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className={`flex flex-col items-center gap-1 transition-all duration-200 active:scale-90 ${isModal ? "w-16" : "w-12"}`}>
                  <span className={`grid ${isModal ? "h-12 w-12 rounded-2xl" : "h-9 w-9 rounded-xl"} place-items-center border backdrop-blur-sm transition-all ${on ? "border-indigo-300/60 bg-indigo-500/50 text-white shadow-[0_0_14px_rgba(99,102,241,0.6)]" : "border-white/15 bg-white/[0.07] text-white/50"}`}>
                    <Icon size={isModal ? 20 : 15}/>
                  </span>
                  <span className="text-[8px] font-medium text-white/40">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "neon-sliders":
      return (
        <div className="relative flex h-full w-full items-center justify-center gap-4 overflow-hidden rounded-[13px] border border-cyan-400/15 bg-gradient-to-br from-[#021420]/95 to-[#010812]/95 px-4">
          {[
            { label: "Vol",    pct: 65, from: "#00c6ff", to: "#0072ff", glow: "rgba(0,114,255,0.6)" },
            { label: "Bright", pct: 80, from: "#f9a8d4", to: "#ec4899", glow: "rgba(236,72,153,0.6)" },
          ].map(({ label, pct, from, to, glow }, i) => (
            <div key={i} className="flex flex-col items-center gap-1.5">
              <span className="text-[8px] font-bold tracking-wider uppercase text-white/40">{label}</span>
              <div className={`relative overflow-hidden rounded-full bg-white/10 ${isModal ? "h-28 w-4" : "h-20 w-3"}`}>
                <div className="absolute bottom-0 left-0 right-0 rounded-full"
                  style={{ height: `${pct}%`, background: `linear-gradient(to top, ${from}, ${to})`, boxShadow: `0 0 10px ${glow}` }}/>
              </div>
              <span className="text-[8px] font-bold text-white/50">{pct}%</span>
            </div>
          ))}
        </div>
      );

    case "ios-style-controls":
      return (
        <div className="relative flex h-full w-full items-center justify-center gap-2 overflow-hidden rounded-[13px] border border-white/10 bg-[#1c1c1e]/95 px-3">
          <div className="grid grid-cols-2 gap-1.5">
            {[
              { key: "wifi"      as const, Icon: Wifi,       label: "Wi-Fi",      onBg: "bg-[#30d158]" },
              { key: "bluetooth" as const, Icon: Bluetooth,  label: "Bluetooth",  onBg: "bg-[#1281fa]" },
              { key: "airplane"  as const, Icon: Plane,      label: "Airplane",   onBg: "bg-[#ff9f0a]" },
              { key: "torch"     as const, Icon: Flashlight, label: "Flashlight", onBg: "bg-[#636366]" },
            ].map(({ key, Icon, label, onBg }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className={`flex ${isModal ? "h-16 w-16" : "h-12 w-12"} flex-col items-center justify-center gap-0.5 rounded-2xl border transition-all duration-200 active:scale-90 ${on ? `${onBg} border-transparent text-white` : "border-white/10 bg-[#2c2c2e] text-white/70 hover:bg-[#3a3a3c]"}`}>
                  <Icon size={isModal ? 20 : 15}/>
                  <span className="text-[6px] font-semibold leading-none">{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "colorful-toggles":
      return (
        <div className="relative flex h-full w-full items-center justify-center overflow-hidden rounded-[13px] border border-indigo-400/10 bg-gradient-to-br from-[#06091c]/95 to-[#030610]/95 px-2">
          <div className="grid grid-cols-3 gap-1.5 p-1">
            {[
              { key: "wifi"      as const, Icon: Wifi,       from: "#00c6ff", to: "#0072ff", label: "WiFi" },
              { key: "bluetooth" as const, Icon: Bluetooth,  from: "#f7971e", to: "#ffd200", label: "BT" },
              { key: "torch"     as const, Icon: Flashlight, from: "#21d4fd", to: "#b721ff", label: "Torch" },
              { key: "airplane"  as const, Icon: Plane,      from: "#f093fb", to: "#f5576c", label: "Plane" },
              { dummy: true,                                  from: "#4facfe", to: "#00f2fe", label: "GPS" },
              { dummy: true,                                  from: "#43e97b", to: "#38f9d7", label: "NFC" },
            ].map((item, i) => {
              const on = "key" in item ? toggleState[item.key as keyof QuickToggleState] : i % 2 === 0;
              const Icon = "Icon" in item ? item.Icon : null;
              return (
                <button key={i} type="button"
                  aria-label={"label" in item ? item.label : "Toggle"}
                  onClick={(e) => { e.stopPropagation(); if ("key" in item) onToggle(item.key as keyof QuickToggleState); }}
                  className={`${isModal ? "h-14 w-14 rounded-2xl" : "h-10 w-10 rounded-xl"} flex flex-col items-center justify-center gap-0.5 border transition-all duration-200 active:scale-90`}
                  style={on
                    ? { background: `linear-gradient(135deg,${item.from},${item.to})`, borderColor: "rgba(255,255,255,0.25)", boxShadow: `0 0 14px ${item.from}80` }
                    : { background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)" }}>
                  {Icon && <Icon size={isModal ? 18 : 14} style={on ? { color: "#fff" } : undefined}/>}
                  {!Icon && <span className="block h-2 w-2 rounded-full" style={on ? { background: "#fff" } : { background: "rgba(255,255,255,0.3)" }}/>}
                  <span className="text-[6px] font-bold" style={on ? { color: "#fff" } : {}}>{item.label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "dark-controls-pack":
    default:
      return (
        <div className="relative flex h-full w-full flex-col items-start justify-center gap-1.5 overflow-hidden rounded-[13px] border border-purple-400/15 bg-gradient-to-br from-[#07040f]/95 to-[#040208]/95 px-3">
          <div className="flex w-full items-center justify-around">
            {[
              { key: "wifi"      as const, Icon: Wifi,       color: "#c084fc", label: "Wi-Fi" },
              { key: "bluetooth" as const, Icon: Bluetooth,  color: "#818cf8", label: "BT" },
              { key: "torch"     as const, Icon: Flashlight, color: "#fbbf24", label: "Torch" },
              { key: "airplane"  as const, Icon: Plane,      color: "#34d399", label: "Flight" },
            ].map(({ key, Icon, color, label }) => {
              const on = toggleState[key];
              return (
                <button key={key} type="button" aria-label={`Toggle ${key}`}
                  onClick={(e) => { e.stopPropagation(); onToggle(key); }}
                  className="flex flex-col items-center gap-1 active:scale-90 transition-transform">
                  <span className={`grid ${isModal ? "h-12 w-12 rounded-2xl" : "h-9 w-9 rounded-xl"} place-items-center border transition-all duration-200`}
                    style={on
                      ? { background: `${color}22`, borderColor: `${color}55`, color, boxShadow: `0 0 12px ${color}50` }
                      : { background: "rgba(255,255,255,0.04)", borderColor: "rgba(255,255,255,0.1)", color: "rgba(255,255,255,0.3)" }}>
                    <Icon size={isModal ? 18 : 14}/>
                  </span>
                  <span className="text-[7px] font-medium" style={{ color: on ? color : "rgba(255,255,255,0.3)" }}>{label}</span>
                </button>
              );
            })}
          </div>
          <div className="w-full space-y-1 mt-1">
            <div className="flex items-center gap-1.5">
              <Sun size={9} className="shrink-0 text-amber-300/50" aria-hidden="true"/>
              <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[70%] rounded-full bg-gradient-to-r from-[#c084fc] to-[#818cf8]"/>
              </div>
            </div>
            <div className="flex items-center gap-1.5">
              <Volume2 size={9} className="shrink-0 text-purple-300/50" aria-hidden="true"/>
              <div className="relative h-1 flex-1 overflow-hidden rounded-full bg-white/10">
                <div className="h-full w-[50%] rounded-full bg-gradient-to-r from-[#818cf8] to-[#c084fc]"/>
              </div>
            </div>
          </div>
        </div>
      );
  }
}

/* ─────────────────────────────────────── */
/*  Controls of the Day — category tiles   */
/*  Each tile matches the reference image  */
/* ─────────────────────────────────────── */

/** Exact background gradients + icons matching the reference screenshot */
const COTD_TILE_DEFS: Record<DayTileKind, {
  bg: string;           /* CSS background value */
  glow: string;         /* radial glow overlay color */
  iconBg: string;       /* icon container bg */
  iconColor: string;    /* icon / SVG color */
  renderIcon: () => React.ReactNode;
}> = {
  System: {
    bg: "linear-gradient(135deg,#1a0a3e 0%,#2d0d6e 45%,#1a0a3e 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(100,60,255,0.55),transparent 70%)",
    iconBg: "bg-[#2a1060]/80",
    iconColor: "text-[#60a5fa]",
    renderIcon: () => (
      /* Gear / settings cog */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_10px_rgba(96,165,250,0.9)]">
        <path d="M12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6Z" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M19.4 15a1.65 1.65 0 0 0 .33 1.82l.06.06a2 2 0 0 1-2.83 2.83l-.06-.06a1.65 1.65 0 0 0-1.82-.33 1.65 1.65 0 0 0-1 1.51V21a2 2 0 0 1-4 0v-.09A1.65 1.65 0 0 0 9 19.4a1.65 1.65 0 0 0-1.82.33l-.06.06a2 2 0 0 1-2.83-2.83l.06-.06A1.65 1.65 0 0 0 4.68 15a1.65 1.65 0 0 0-1.51-1H3a2 2 0 0 1 0-4h.09A1.65 1.65 0 0 0 4.6 9a1.65 1.65 0 0 0-.33-1.82l-.06-.06a2 2 0 0 1 2.83-2.83l.06.06A1.65 1.65 0 0 0 9 4.68a1.65 1.65 0 0 0 1-1.51V3a2 2 0 0 1 4 0v.09a1.65 1.65 0 0 0 1 1.51 1.65 1.65 0 0 0 1.82-.33l.06-.06a2 2 0 0 1 2.83 2.83l-.06.06A1.65 1.65 0 0 0 19.4 9a1.65 1.65 0 0 0 1.51 1H21a2 2 0 0 1 0 4h-.09a1.65 1.65 0 0 0-1.51 1Z" stroke="currentColor" strokeWidth="1.8"/>
      </svg>
    ),
  },
  Media: {
    bg: "linear-gradient(135deg,#1e0a3c 0%,#3d1070 45%,#1e0a3c 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(168,85,247,0.55),transparent 70%)",
    iconBg: "bg-[#3d1070]/80",
    iconColor: "text-[#e879f9]",
    renderIcon: () => (
      /* Play circle */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_10px_rgba(232,121,249,0.9)]">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeWidth="1.8"/>
        <path d="M10 8.5l6 3.5-6 3.5V8.5Z" fill="currentColor"/>
      </svg>
    ),
  },
  Brightness: {
    bg: "linear-gradient(135deg,#2a1200 0%,#7c3800 50%,#2a1200 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(251,146,60,0.65),transparent 70%)",
    iconBg: "bg-[#7c3800]/80",
    iconColor: "text-[#fbbf24]",
    renderIcon: () => (
      /* Sun */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_12px_rgba(251,191,36,1)]">
        <circle cx="12" cy="12" r="4" fill="currentColor"/>
        <path d="M12 2v2M12 20v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M2 12h2M20 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
      </svg>
    ),
  },
  Volume: {
    bg: "linear-gradient(135deg,#001a1a 0%,#004d4d 50%,#001a1a 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(20,184,166,0.6),transparent 70%)",
    iconBg: "bg-[#004d4d]/80",
    iconColor: "text-[#2dd4bf]",
    renderIcon: () => (
      /* Volume / speaker waves */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_10px_rgba(45,212,191,0.9)]">
        <polygon points="11,5 6,9 2,9 2,15 6,15 11,19" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M15.54 8.46a5 5 0 0 1 0 7.07M19.07 4.93a10 10 0 0 1 0 14.14" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
  "Quick Toggles": {
    bg: "linear-gradient(135deg,#001a08 0%,#003d1a 50%,#001a08 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(34,197,94,0.55),transparent 70%)",
    iconBg: "bg-[#003d1a]/80",
    iconColor: "text-[#4ade80]",
    renderIcon: () => (
      /* 2x2 grid of rounded squares */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_10px_rgba(74,222,128,0.9)]">
        <rect x="3" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
        <rect x="14" y="3" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
        <rect x="3" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
        <rect x="14" y="14" width="7" height="7" rx="1.5" stroke="currentColor" strokeWidth="1.8"/>
      </svg>
    ),
  },
  Neon: {
    bg: "linear-gradient(135deg,#1a0028 0%,#4a006a 50%,#1a0028 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(217,70,239,0.65),transparent 70%)",
    iconBg: "bg-[#4a006a]/80",
    iconColor: "text-[#f0abfc]",
    renderIcon: () => (
      /* Star / sparkle */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_12px_rgba(240,171,252,1)]">
        <path d="M12 2l2.4 7.4H22l-6.2 4.5 2.4 7.4L12 17l-6.2 4.3 2.4-7.4L2 9.4h7.6L12 2Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
      </svg>
    ),
  },
  Glassmorphism: {
    bg: "linear-gradient(135deg,#001030 0%,#002060 50%,#001030 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(56,189,248,0.55),transparent 70%)",
    iconBg: "bg-[#002060]/80",
    iconColor: "text-[#7dd3fc]",
    renderIcon: () => (
      /* Stacked layers */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_10px_rgba(125,211,252,0.9)]">
        <path d="M12 2L2 7l10 5 10-5-10-5Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M2 12l10 5 10-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
        <path d="M2 17l10 5 10-5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round"/>
      </svg>
    ),
  },
  Minimal: {
    bg: "linear-gradient(135deg,#001a08 0%,#003320 50%,#001a08 100%)",
    glow: "radial-gradient(ellipse 80% 60% at 50% 110%,rgba(34,197,94,0.5),transparent 70%)",
    iconBg: "bg-[#003320]/80",
    iconColor: "text-[#86efac]",
    renderIcon: () => (
      /* Leaf */
      <svg width="36" height="36" viewBox="0 0 24 24" fill="none" aria-hidden="true" className="drop-shadow-[0_0_10px_rgba(134,239,172,0.9)]">
        <path d="M17 8C8 10 5.9 16.17 3.82 19.34A1 1 0 0 0 4.72 21C15.56 21 20.4 12.6 20.86 10.21A1 1 0 0 0 20 9.07c-.95-.25-1.98-.38-3-.38Z" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round"/>
        <path d="M3.82 19.34C3.82 19.34 7.5 15 12 13" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"/>
      </svg>
    ),
  },
};

function DayTileCard({
  kind,
  isActive,
  onClick,
  tabIndex,
}: {
  kind: DayTileKind;
  isActive: boolean;
  onClick: () => void;
  tabIndex: number;
}) {
  const def = COTD_TILE_DEFS[kind];
  return (
    <button
      type="button"
      tabIndex={tabIndex}
      onClick={onClick}
      aria-pressed={isActive}
      aria-label={`Filter by ${kind}`}
      className={`ctrl-day-tile group relative shrink-0 overflow-hidden rounded-[18px] transition-all duration-200 active:scale-[0.94] ${
        isActive ? "ring-2 ring-fuchsia-400/80 ring-offset-2 ring-offset-[#07071a]" : ""
      }`}
      style={{ width: 132, height: 108, background: def.bg }}
    >
      {/* Glow layer at bottom */}
      <div className="pointer-events-none absolute inset-0" style={{ background: def.glow }} aria-hidden="true"/>

      {/* Flash sweep on hover */}
      <div className="v-exp-flash-btn pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-300" aria-hidden="true">
        <div className="absolute inset-0 bg-gradient-to-br from-white/10 to-transparent"/>
      </div>

      {/* Centered icon */}
      <div className={`absolute inset-0 flex flex-col items-center justify-center gap-2`}>
        <span className={`flex h-14 w-14 items-center justify-center rounded-2xl ${def.iconBg} ${def.iconColor} border border-white/10 shadow-[0_4px_16px_rgba(0,0,0,0.4)]`}>
          {def.renderIcon()}
        </span>
      </div>

      {/* Label at bottom */}
      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 via-black/20 to-transparent pb-2 pt-6 text-center">
        <span className="text-[12px] font-semibold text-white drop-shadow-[0_1px_4px_rgba(0,0,0,0.9)]">
          {kind}
        </span>
      </div>

      {/* Active highlight border */}
      {isActive && (
        <div className="pointer-events-none absolute inset-0 rounded-[18px] border-2 border-fuchsia-400/70" aria-hidden="true"/>
      )}
    </button>
  );
}

/* ─────────────────────────────────────── */
/*  Controls of the Day — marquee tile     */
/* ─────────────────────────────────────── */
/*  Main Catalog Component                 */
/* ─────────────────────────────────────── */

export function ControlsCatalogClient({
  viewer,
  pageTitle = "Controls",
  pageDescription = "Enhance your device with beautiful and functional control styles.",
  activeNav = "Controls",
}: {
  viewer: ExploreViewer;
  pageTitle?: string;
  pageDescription?: string;
  activeNav?: string;
}) {
  /* ── filter state ── */
  const [searchQuery,    setSearchQuery]    = useState("");
  const [selectedCategory, setSelectedCategory] = useState<ControlsCategoryKey>("All");
  const [styleFilter,    setStyleFilter]    = useState<ControlsStyleFilter>("all");
  const [shapeFilter,    setShapeFilter]    = useState<ControlsShapeFilter>("all");
  const [colorFilter,    setColorFilter]    = useState<ControlsColorFilter>("all");
  const [deviceFilter,   setDeviceFilter]   = useState<ControlsDeviceFilter>("all");
  const [tierFilter,     setTierFilter]     = useState<ControlsTierFilter>("all");
  const [showFilters,    setShowFilters]    = useState(false);
  const [viewMode,       setViewMode]       = useState<"grid" | "list">("grid");

  /* ── pagination ── */
  const [visibleCount,   setVisibleCount]   = useState(INITIAL_BATCH);
  const [isLoadingMore,  setIsLoadingMore]  = useState(false);
  const [allLoaded,      setAllLoaded]      = useState(false);
  const sentinelRef    = useRef<HTMLDivElement>(null);
  const loadingLockRef = useRef(false);

  /* ── interaction state ── */
  const [likedIds,   setLikedIds]   = useState<Record<string, boolean>>({});
  const [burstId,    setBurstId]    = useState<string | null>(null);
  const [centerFx,   setCenterFx]   = useState<Record<string, CenterHeartEffect>>({});
  const fxSeqRef = useRef(0);
  const [toastMsg,   setToastMsg]   = useState<string | null>(null);
  const [previewItem,setPreviewItem]= useState<CatalogControlItem | null>(null);
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);

  const [toggleStates, setToggleStates] = useState<Record<string, QuickToggleState>>({});

  function getToggleState(id: string): QuickToggleState {
    return toggleStates[id] ?? { wifi: true, bluetooth: true, airplane: false, torch: false };
  }

  function handleToggle(itemId: string, key: keyof QuickToggleState) {
    setToggleStates((prev) => {
      const cur = prev[itemId] ?? { wifi: true, bluetooth: true, airplane: false, torch: false };
      return { ...prev, [itemId]: { ...cur, [key]: !cur[key] } };
    });
  }

  /* ── computed ── */
  const q = searchQuery.trim().toLowerCase();
  const activeFilterCount =
    (styleFilter  !== "all" ? 1 : 0) +
    (shapeFilter  !== "all" ? 1 : 0) +
    (colorFilter  !== "all" ? 1 : 0) +
    (deviceFilter !== "all" ? 1 : 0) +
    (tierFilter   !== "all" ? 1 : 0);
  const hasAnyFilter = Boolean(q) || selectedCategory !== "All" || activeFilterCount > 0;
  const hasMoreToLoad = !hasAnyFilter && visibleCount < CURATED_CONTROLS.length && !allLoaded;

  const filteredItems = useMemo(() => {
    const pool = hasAnyFilter
      ? CURATED_CONTROLS
      : CURATED_CONTROLS.slice(0, visibleCount);

    return pool.filter((item) => {
      if (selectedCategory !== "All" && !item.tags.includes(selectedCategory)) return false;
      if (styleFilter  !== "all" && item.style       !== styleFilter)  return false;
      if (shapeFilter  !== "all" && item.shape        !== shapeFilter)  return false;
      if (colorFilter  !== "all" && item.accentColor  !== colorFilter)  return false;
      if (deviceFilter !== "all" && item.deviceTarget !== deviceFilter) return false;
      if (tierFilter === "free"    && item.isPremium)  return false;
      if (tierFilter === "premium" && !item.isPremium) return false;
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.subtitle.toLowerCase().includes(q) ||
        item.creator.toLowerCase().includes(q) ||
        item.tags.some((t) => t.toLowerCase().includes(q))
      );
    });
  }, [q, selectedCategory, styleFilter, shapeFilter, colorFilter, deviceFilter, tierFilter, visibleCount, hasAnyFilter]);

  /* ── lazy load on scroll ── */
  const handleLoadMore = useCallback(async () => {
    if (loadingLockRef.current || !hasMoreToLoad) return;
    loadingLockRef.current = true;
    setIsLoadingMore(true);
    await new Promise((r) => window.setTimeout(r, 700));
    setVisibleCount((prev) => {
      const next = Math.min(CURATED_CONTROLS.length, prev + SCROLL_BATCH);
      if (next >= CURATED_CONTROLS.length) setAllLoaded(true);
      return next;
    });
    loadingLockRef.current = false;
    setIsLoadingMore(false);
  }, [hasMoreToLoad]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node) return;
    const obs = new IntersectionObserver(
      (entries) => { if (entries.some((e) => e.isIntersecting)) void handleLoadMore(); },
      { rootMargin: "160px 0px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [handleLoadMore]);

  /* ── keyboard close ── */
  useEffect(() => {
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") { setPreviewItem(null); setOpenMenuId(null); }
    }
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, []);

  /* ── like helpers ── */
  function pushToast(msg: string) {
    setToastMsg(msg);
    window.setTimeout(() => setToastMsg((p) => (p === msg ? null : p)), 2400);
  }

  function toggleLike(item: CatalogControlItem) {
    const next = !likedIds[item.id];
    const mode: "like" | "unlike" = next ? "like" : "unlike";
    const seq = ++fxSeqRef.current;
    setLikedIds((p) => ({ ...p, [item.id]: next }));
    setBurstId(item.id);
    setCenterFx((p) => ({ ...p, [item.id]: { mode, seq } }));
    window.setTimeout(() => setBurstId((p) => (p === item.id ? null : p)), 420);
    window.setTimeout(() => {
      setCenterFx((p) => {
        if (p[item.id]?.seq !== seq) return p;
        const c = { ...p }; delete c[item.id]; return c;
      });
    }, 920);
  }

  function resetFilters() {
    setSearchQuery(""); setSelectedCategory("All");
    setStyleFilter("all"); setShapeFilter("all");
    setColorFilter("all"); setDeviceFilter("all"); setTierFilter("all");
  }

  /* ─────────────────────────── RENDER ─────────────────────────── */
  return (
    <div className="flex min-w-0 flex-1 flex-col">
      <ExploreTopBar
        viewer={viewer}
        activeNav={activeNav}
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
      />

      <main className="w-full flex-1">

        {/* ═══════════════════════════════════════════════════════════
            FULL-BLEED HEADER — purple gradient bg, breadcrumb,
            Controls title/desc, tagline text, phone mockup image
            Matches the reference screenshot exactly
        ════════════════════════════════════════════════════════════ */}
        <div
          className="relative overflow-hidden"
          style={{
            background:
              "linear-gradient(135deg,#0d0030 0%,#1a0050 20%,#3d008a 45%,#5500aa 60%,#2a0070 80%,#0d0030 100%)",
          }}
        >
          {/* Animated purple radial glows */}
          <div className="pointer-events-none absolute inset-0" aria-hidden="true">
            {/* Large glow — right side where phone sits */}
            <div className="absolute right-0 top-0 h-full w-1/2"
              style={{ background: "radial-gradient(ellipse 90% 110% at 85% 50%,rgba(130,0,255,0.55) 0%,rgba(100,0,200,0.25) 50%,transparent 75%)" }}/>
            {/* Pink sweep bottom-left */}
            <div className="absolute bottom-0 left-0 h-2/3 w-1/2"
              style={{ background: "radial-gradient(ellipse 60% 60% at 20% 100%,rgba(236,72,153,0.25) 0%,transparent 70%)" }}/>
            {/* Bright core center-right */}
            <div className="v-exp-banner__wave-glow absolute right-1/4 top-1/2 h-80 w-80 -translate-y-1/2 rounded-full blur-3xl"
              style={{ background: "radial-gradient(circle,rgba(160,60,255,0.6) 0%,rgba(100,0,255,0.3) 50%,transparent 70%)" }}/>
            {/* Subtle pink-magenta on far right */}
            <div className="absolute right-16 top-1/4 h-48 w-48 rounded-full blur-2xl"
              style={{ background: "radial-gradient(circle,rgba(255,60,200,0.35) 0%,transparent 70%)" }}/>
          </div>

          {/* Flash sweep */}
          <div className="v-exp-banner__sweep" aria-hidden="true"/>

          <div className="mx-auto flex w-full max-w-[1380px] flex-col px-4 pb-6 pt-5 sm:px-7">
            {/* Breadcrumb */}
            <nav className="mb-4 flex items-center gap-1.5 text-xs text-purple-200/60" aria-label="Breadcrumb">
              <Link href="/explore" className="transition hover:text-white active:scale-95">Explore</Link>
              <ChevronRight size={13} aria-hidden="true"/>
              <span className="font-semibold text-white/90">{pageTitle}</span>
            </nav>

            {/* Title row + tagline + phone */}
            <div className="relative flex items-start justify-between gap-4">
              {/* Left: icon + title + description */}
              <div className="flex items-start gap-3.5">
                <span className="mt-1 inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-purple-300/30 bg-purple-500/30 text-[#c084fc] shadow-[0_0_18px_rgba(168,85,247,0.4)] backdrop-blur-sm">
                  <SlidersHorizontal size={19} aria-hidden="true"/>
                </span>
                <div>
                  <h1 className="text-[28px] font-bold leading-tight tracking-tight text-white sm:text-[34px]">
                    {pageTitle}
                  </h1>
                  <p className="mt-1 text-[13px] text-purple-100/70">{pageDescription}</p>
                </div>
              </div>

              {/* Center: tagline */}
              <div className="relative z-10 hidden flex-col items-start justify-center sm:flex" style={{ position: "absolute", left: "50%", top: "50%", transform: "translateY(-50%)" }}>
                <p className="text-[20px] font-bold leading-snug text-white drop-shadow-[0_0_20px_rgba(200,100,255,0.8)] sm:text-[22px]">
                  Smart Controls.
                </p>
                <p className="text-[20px] font-bold italic leading-snug text-purple-200 drop-shadow-[0_0_16px_rgba(200,100,255,0.6)] sm:text-[22px]">
                  Smarter Experience.
                </p>
              </div>

              {/* Right: phone mockup */}
              <div className="relative hidden shrink-0 sm:block" style={{ width: 220, height: 160 }}>
                {/* Phone image — tilted, glowing */}
                <div
                  className="v-exp-phone-float-3 absolute right-0 top-1/2 -translate-y-1/2 overflow-hidden rounded-[20px] border border-white/20 shadow-[0_0_60px_rgba(130,0,255,0.6),0_14px_40px_rgba(0,0,0,0.5)]"
                  style={{ width: 150, height: 148, transform: "translateY(-50%) rotate(-6deg) perspective(600px) rotateY(-8deg)" }}
                >
                  <Image
                    src="/images/controls/hero-controls.jpg"
                    alt="Control center mockup"
                    fill
                    sizes="150px"
                    className="object-cover"
                    priority
                  />
                  <div className="absolute inset-0" style={{ background: "linear-gradient(135deg,rgba(80,0,180,0.3),rgba(0,0,0,0.2))" }} aria-hidden="true"/>
                </div>

                {/* Floating Wi-Fi icon */}
                <span className="v-exp-phone-float-1 absolute left-0 top-3 grid h-9 w-9 place-items-center rounded-xl border border-cyan-400/40 bg-[#06152e]/90 text-cyan-400 shadow-[0_0_14px_rgba(34,211,238,0.5)] backdrop-blur-md" aria-hidden="true">
                  <Wifi size={16}/>
                </span>
                {/* Floating Bluetooth icon */}
                <span className="v-exp-phone-float-2 absolute left-4 bottom-4 grid h-8 w-8 place-items-center rounded-xl border border-blue-400/40 bg-[#0a0030]/90 text-blue-400 shadow-[0_0_12px_rgba(96,165,250,0.5)] backdrop-blur-md" aria-hidden="true">
                  <Bluetooth size={15}/>
                </span>
                {/* Floating Sun icon */}
                <span className="v-exp-phone-float-4 absolute right-2 bottom-6 grid h-8 w-8 place-items-center rounded-xl border border-amber-400/40 bg-[#1a0640]/90 text-amber-400 shadow-[0_0_12px_rgba(251,191,36,0.5)] backdrop-blur-md" aria-hidden="true">
                  <Sun size={15}/>
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* ── Below-header content ── */}
        <div className="mx-auto w-full max-w-[1380px] flex-1 px-4 pb-14 pt-5 sm:px-7">

        {/* ── Controls of the Day ── */}
        <section className="v-exp-rise mb-5" aria-label="Controls of the Day">
          <div className="mb-3 flex flex-wrap items-center justify-between gap-2">
            <h2 className="inline-flex items-center gap-2 text-[15px] font-semibold text-white">
              <Sparkles size={16} className="v-exp-sparkle-twinkle text-fuchsia-400" aria-hidden="true"/>
              <span>Controls of the Day</span>
            </h2>
            <span className="text-[11px] font-medium text-slate-400">Top downloaded · Free &amp; Premium</span>
          </div>

          {/* Seamless infinite marquee */}
          <div className="v-wotd-marquee-viewport">
            <div className="v-wotd-marquee-track">
              {/* First set */}
              {DAY_TILES.map((tile) => (
                <DayTileCard
                  key={tile.id}
                  kind={tile.kind}
                  isActive={selectedCategory === tile.kind}
                  tabIndex={0}
                  onClick={() => setSelectedCategory(selectedCategory === tile.kind ? "All" : tile.kind)}
                />
              ))}
              {/* Duplicate for seamless loop */}
              {DAY_TILES.map((tile) => (
                <DayTileCard
                  key={`${tile.id}-dup`}
                  kind={tile.kind}
                  isActive={selectedCategory === tile.kind}
                  tabIndex={-1}
                  onClick={() => setSelectedCategory(selectedCategory === tile.kind ? "All" : tile.kind)}
                />
              ))}
            </div>
          </div>
        </section>

        {/* ── Filter bar — exact reference layout ── */}
        <div className="mb-5 space-y-3">
          <div className="flex flex-wrap items-center gap-2">

            {/* Pink "Filters" pill — primary action */}
            <button
              type="button"
              onClick={() => setShowFilters((p) => !p)}
              aria-expanded={showFilters}
              className={`v-exp-flash-btn inline-flex shrink-0 items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold text-white transition ${
                showFilters || activeFilterCount > 0
                  ? "bg-gradient-to-r from-[#c026d3] to-[#9333ea] shadow-[0_0_18px_rgba(192,38,211,0.5)]"
                  : "bg-gradient-to-r from-[#a21caf] to-[#7e22ce] shadow-[0_0_14px_rgba(162,28,175,0.4)] hover:shadow-[0_0_20px_rgba(192,38,211,0.5)]"
              }`}
            >
              <SlidersHorizontal size={13} aria-hidden="true"/>
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="grid h-4 min-w-4 place-items-center rounded-full bg-white/25 px-1 text-[10px] font-bold">
                  {activeFilterCount}
                </span>
              )}
            </button>

            {/* Category dropdown */}
            <div className="relative">
              <select value={selectedCategory} onChange={(e) => setSelectedCategory(e.target.value as ControlsCategoryKey)}
                className="v-exp-select cursor-pointer appearance-none rounded-full border px-3.5 py-1.5 pr-7 text-xs font-semibold" aria-label="Category">
                {CATEGORY_OPTIONS.map((o) => <option key={o} value={o}>Category: {o}</option>)}
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true"/>
            </div>

            {/* Style dropdown */}
            <div className="relative">
              <select value={styleFilter} onChange={(e) => setStyleFilter(e.target.value as ControlsStyleFilter)}
                className="v-exp-select cursor-pointer appearance-none rounded-full border px-3.5 py-1.5 pr-7 text-xs font-semibold" aria-label="Style">
                {STYLE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true"/>
            </div>

            {/* Shape dropdown */}
            <div className="relative">
              <select value={shapeFilter} onChange={(e) => setShapeFilter(e.target.value as ControlsShapeFilter)}
                className="v-exp-select cursor-pointer appearance-none rounded-full border px-3.5 py-1.5 pr-7 text-xs font-semibold" aria-label="Shape">
                {SHAPE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true"/>
            </div>

            {/* Color dropdown */}
            <div className="relative">
              <select value={colorFilter} onChange={(e) => setColorFilter(e.target.value as ControlsColorFilter)}
                className="v-exp-select cursor-pointer appearance-none rounded-full border px-3.5 py-1.5 pr-7 text-xs font-semibold" aria-label="Color">
                {COLOR_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true"/>
            </div>

            {/* Device dropdown */}
            <div className="relative">
              <select value={deviceFilter} onChange={(e) => setDeviceFilter(e.target.value as ControlsDeviceFilter)}
                className="v-exp-select cursor-pointer appearance-none rounded-full border px-3.5 py-1.5 pr-7 text-xs font-semibold" aria-label="Device">
                {DEVICE_OPTIONS.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
              </select>
              <ChevronDown size={12} className="pointer-events-none absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400" aria-hidden="true"/>
            </div>

            {/* Grid / List toggle — pushed to the right */}
            <div className="ml-auto flex items-center gap-1 rounded-xl border border-indigo-400/20 bg-[#0c1026]/90 p-1">
              <button type="button" onClick={() => setViewMode("grid")} aria-label="Grid view" aria-pressed={viewMode === "grid"}
                className={`grid h-7 w-7 place-items-center rounded-lg transition active:scale-90 ${viewMode === "grid" ? "bg-gradient-to-r from-[#8b2cf5] to-[#dd23df] text-white shadow-[0_0_14px_rgba(192,38,211,0.45)]" : "text-slate-400 hover:text-white"}`}>
                <LayoutGrid size={15} aria-hidden="true"/>
              </button>
              <button type="button" onClick={() => setViewMode("list")} aria-label="List view" aria-pressed={viewMode === "list"}
                className={`grid h-7 w-7 place-items-center rounded-lg transition active:scale-90 ${viewMode === "list" ? "bg-gradient-to-r from-[#8b2cf5] to-[#dd23df] text-white shadow-[0_0_14px_rgba(192,38,211,0.45)]" : "text-slate-400 hover:text-white"}`}>
                <List size={15} aria-hidden="true"/>
              </button>
            </div>
          </div>

          {/* ── All filter options inside the Filter Options panel ── */}
          {showFilters && (
            <div className="v-exp-popover-enter space-y-4 rounded-2xl border border-purple-400/25 bg-[#0a0d22]/94 p-5 shadow-[0_14px_40px_rgba(5,6,20,0.65)]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="text-[13px] font-semibold text-white">Filter Options</span>
                {(hasAnyFilter) && (
                  <button type="button" onClick={resetFilters}
                    className="v-exp-chip inline-flex items-center gap-1 rounded-full border border-rose-400/40 bg-rose-500/15 px-2.5 py-1 text-[11px] font-semibold text-rose-300 hover:bg-rose-500/25 active:scale-95">
                    <X size={11} aria-hidden="true"/> Reset All
                  </button>
                )}
              </div>

              {/* Tier */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Tier</p>
                <div className="flex flex-wrap gap-2">
                  {(["all","free","premium"] as ControlsTierFilter[]).map((tier) => (
                    <button key={tier} type="button" onClick={() => setTierFilter(tier)}
                      className={`v-exp-chip inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-xs font-semibold capitalize ${tierFilter === tier ? "v-exp-chip--active v-exp-flash-btn" : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"}`}>
                      {tier === "premium" && <Crown size={12} className="text-amber-400" aria-hidden="true"/>}
                      {tier === "all" ? "Free & Premium" : tier.charAt(0).toUpperCase() + tier.slice(1)}
                    </button>
                  ))}
                </div>
              </div>

              {/* Style */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Style</p>
                <div className="flex flex-wrap gap-2">
                  {STYLE_OPTIONS.map((o) => (
                    <button key={o.value} type="button" onClick={() => setStyleFilter(o.value)}
                      className={`v-exp-chip inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold ${styleFilter === o.value ? "v-exp-chip--active v-exp-flash-btn" : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"}`}>
                      {o.label.replace("Style: ","")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Shape */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Shape</p>
                <div className="flex flex-wrap gap-2">
                  {SHAPE_OPTIONS.map((o) => (
                    <button key={o.value} type="button" onClick={() => setShapeFilter(o.value)}
                      className={`v-exp-chip inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold ${shapeFilter === o.value ? "v-exp-chip--active v-exp-flash-btn" : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"}`}>
                      {o.label.replace("Shape: ","")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Color */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Color</p>
                <div className="flex flex-wrap gap-2">
                  {COLOR_OPTIONS.map((o) => (
                    <button key={o.value} type="button" onClick={() => setColorFilter(o.value)}
                      className={`v-exp-chip inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold ${colorFilter === o.value ? "v-exp-chip--active v-exp-flash-btn" : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"}`}>
                      {o.label.replace("Color: ","")}
                    </button>
                  ))}
                </div>
              </div>

              {/* Device */}
              <div>
                <p className="mb-2 text-[11px] font-semibold uppercase tracking-wider text-slate-400">Device</p>
                <div className="flex flex-wrap gap-2">
                  {DEVICE_OPTIONS.map((o) => (
                    <button key={o.value} type="button" onClick={() => setDeviceFilter(o.value)}
                      className={`v-exp-chip inline-flex shrink-0 items-center rounded-full border px-3.5 py-1.5 text-xs font-semibold ${deviceFilter === o.value ? "v-exp-chip--active v-exp-flash-btn" : "border-indigo-400/20 bg-[#0d1128]/90 text-slate-300 hover:border-purple-400/50 hover:text-white"}`}>
                      {o.label.replace("Device: ","")}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>

        {/* ── Card grid / list ── */}
        {filteredItems.length === 0 ? (
          <div className="rounded-2xl border border-dashed border-purple-400/20 bg-[#0a0d22]/60 px-6 py-16 text-center">
            <SlidersHorizontal size={32} className="mx-auto text-purple-400/40" aria-hidden="true"/>
            <h2 className="mt-4 text-base font-semibold text-white">No controls found</h2>
            <p className="mt-2 text-sm text-slate-400">
              {q ? "Try a different search term." : "Adjust your filters to see more results."}
            </p>
            <button type="button" onClick={resetFilters}
              className="mt-5 inline-flex items-center gap-1.5 rounded-xl border border-purple-400/30 px-4 py-2 text-xs font-semibold text-purple-300 transition hover:bg-purple-500/15 active:scale-95">
              Clear filters
            </button>
          </div>
        ) : (
          <>
            <div
              className={viewMode === "grid"
                ? "grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-3 2xl:grid-cols-4"
                : "flex flex-col gap-4"}
              aria-label="Control packs"
            >
              {filteredItems.map((item) => (
                <ControlCard
                  key={item.id}
                  item={item}
                  viewMode={viewMode}
                  liked={!!likedIds[item.id]}
                  burstId={burstId}
                  centerFx={centerFx[item.id]}
                  menuOpen={openMenuId === item.id}
                  toggleState={getToggleState(item.id)}
                  onLike={() => toggleLike(item)}
                  onPreview={() => setPreviewItem(item)}
                  onMenuToggle={() => setOpenMenuId((p) => (p === item.id ? null : item.id))}
                  onMenuClose={() => setOpenMenuId(null)}
                  onToggle={(key) => handleToggle(item.id, key)}
                  onDownload={() => pushToast(`Downloading ${item.title}…`)}
                  onShare={async () => {
                    try { await navigator.clipboard.writeText(window.location.href); pushToast("Link copied!"); }
                    catch { pushToast("Ready to share"); }
                  }}
                />
              ))}
            </div>

            {/* ── Scroll sentinel + loading / end-of-list messages ── */}
            <div ref={sentinelRef} className="mt-10 flex flex-col items-center gap-3 pb-4">
              {isLoadingMore && (
                <div className="v-exp-rise flex items-center gap-3 rounded-2xl border border-purple-400/20 bg-[#0a0d22]/80 px-6 py-3.5 text-sm font-semibold text-purple-200 shadow-[0_8px_28px_rgba(5,6,20,0.5)] backdrop-blur-md">
                  <Loader2 size={18} className="animate-spin text-fuchsia-400" aria-hidden="true"/>
                  Loading Controls…
                </div>
              )}

              {!isLoadingMore && allLoaded && !hasAnyFilter && (
                <div className="v-exp-rise flex items-center gap-2.5 rounded-2xl border border-white/8 bg-[#0a0d22]/70 px-6 py-3.5 text-sm text-slate-400 backdrop-blur-md">
                  <Check size={16} className="text-emerald-400" aria-hidden="true"/>
                  No more Controls to load
                </div>
              )}
            </div>
          </>
        )}
        </div>{/* end below-header content div */}
      </main>

      {/* ── Detail modal ── */}
      {previewItem && (
        <div
          role="dialog" aria-modal="true" aria-label={`${previewItem.title} detail`}
          className="fixed inset-0 z-50 flex items-center justify-center p-4 backdrop-blur-sm"
          style={{ background: "rgba(2,3,14,0.82)" }}
          onClick={() => setPreviewItem(null)}
        >
          <div
            className="v-exp-popover-enter w-full max-w-md overflow-hidden rounded-3xl border border-purple-400/30 bg-[#07071e]/96 shadow-[0_32px_80px_rgba(0,0,0,0.8)] backdrop-blur-xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="relative h-56 w-full overflow-hidden rounded-t-3xl bg-[#0a0d26]">
              <ControlArtPreview
                item={previewItem} size="modal"
                toggleState={getToggleState(previewItem.id)}
                onToggle={(key) => handleToggle(previewItem.id, key)}
              />
              <button type="button" onClick={() => setPreviewItem(null)} aria-label="Close preview"
                className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-black/50 text-white backdrop-blur-md transition hover:bg-white/15 active:scale-90">
                <X size={16}/>
              </button>
              {previewItem.isPremium ? (
                <span className="absolute left-3 top-3 inline-flex items-center gap-1 rounded-full border border-purple-300/40 bg-[#3c1568]/90 px-2.5 py-1 text-[11px] font-semibold text-purple-100 backdrop-blur-md">
                  <Crown size={10} className="text-amber-400" aria-hidden="true"/> Premium
                </span>
              ) : (
                <span className="absolute left-3 top-3 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2.5 py-1 text-[11px] font-semibold text-white backdrop-blur-md">Free</span>
              )}
            </div>

            <div className="p-5">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h2 className="text-lg font-bold text-white">{previewItem.title}</h2>
                  <p className="mt-0.5 text-xs text-slate-400">{previewItem.subtitle}</p>
                </div>
                <button type="button" onClick={() => toggleLike(previewItem)} aria-label={likedIds[previewItem.id] ? "Unlike" : "Like"}
                  className={`v-exp-chip grid h-9 w-9 place-items-center rounded-full border transition active:scale-90 ${likedIds[previewItem.id] ? "border-rose-400/60 bg-rose-500/20 text-rose-300" : "border-white/15 bg-white/5 text-slate-400 hover:border-rose-400/40 hover:text-rose-300"}`}>
                  <Heart size={16} fill={likedIds[previewItem.id] ? "currentColor" : "none"}/>
                </button>
              </div>

              <div className="mt-4 flex items-center gap-3">
                <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border text-sm font-bold"
                  style={{ background: `${previewItem.creatorAccent}22`, borderColor: `${previewItem.creatorAccent}55`, color: previewItem.creatorAccent }}>
                  {previewItem.creatorInitial}
                </span>
                <div>
                  <p className="text-xs font-semibold text-white">{previewItem.creator}</p>
                  <p className="text-[11px] text-slate-400">{previewItem.subtitle}</p>
                </div>
              </div>

              <div className="mt-4 flex items-center gap-3 text-xs text-slate-400">
                <span className="flex items-center gap-1"><Heart size={13} className="text-rose-400" aria-hidden="true"/>{formatCompactCountControls(previewItem.likesCount)}</span>
                <span className="flex items-center gap-1"><ArrowDownToLine size={13} className="text-sky-400" aria-hidden="true"/>{formatCompactCountControls(previewItem.downloadsCount)}</span>
                <span className="ml-auto font-bold text-white">{previewItem.isPremium ? `₹${previewItem.priceInr}` : "Free"}</span>
              </div>

              <button type="button"
                className="v-exp-flash-btn mt-5 w-full rounded-2xl bg-gradient-to-r from-[#8b2cf5] to-[#e522de] py-3 text-sm font-bold text-white shadow-[0_6px_22px_rgba(217,70,239,0.45)] transition active:scale-[0.98]"
                onClick={() => { pushToast(`${previewItem.isPremium ? "Purchasing" : "Applying"} ${previewItem.title}…`); setPreviewItem(null); }}>
                {previewItem.isPremium ? `Buy · ₹${previewItem.priceInr}` : "Apply Free"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Toast */}
      {toastMsg && (
        <div role="status" aria-live="polite"
          className="v-exp-popover-enter fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 rounded-2xl border border-purple-400/30 bg-[#0b0f28]/92 px-5 py-3 text-sm font-semibold text-white shadow-2xl backdrop-blur-xl">
          {toastMsg}
        </div>
      )}
    </div>
  );
}

/* ─────────────────────────────────────── */
/*  Individual Control Card               */
/* ─────────────────────────────────────── */

function ControlCard({
  item, viewMode, liked, burstId, centerFx, menuOpen,
  toggleState, onLike, onPreview, onMenuToggle, onMenuClose,
  onToggle, onDownload, onShare,
}: {
  item: CatalogControlItem;
  viewMode: "grid" | "list";
  liked: boolean;
  burstId: string | null;
  centerFx?: CenterHeartEffect;
  menuOpen: boolean;
  toggleState: QuickToggleState;
  onLike: () => void;
  onPreview: () => void;
  onMenuToggle: () => void;
  onMenuClose: () => void;
  onToggle: (key: keyof QuickToggleState) => void;
  onDownload: () => void;
  onShare: () => void;
}) {
  const menuRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!menuOpen) return;
    function outside(e: MouseEvent) {
      if (menuRef.current && !menuRef.current.contains(e.target as Node)) onMenuClose();
    }
    document.addEventListener("mousedown", outside);
    return () => document.removeEventListener("mousedown", outside);
  }, [menuOpen, onMenuClose]);

  /* ── List row ── */
  if (viewMode === "list") {
    return (
      <article className="v-exp-card group flex items-center gap-4 overflow-hidden rounded-2xl px-4 py-3 transition">
        <div className="relative h-[72px] w-28 shrink-0 overflow-hidden rounded-xl">
          <ControlArtPreview item={item} size="card" toggleState={toggleState} onToggle={onToggle}/>
        </div>

        <div className="min-w-0 flex-1">
          <div className="flex items-center gap-2 text-[11px] text-slate-400">
            <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full text-[9px] font-bold"
              style={{ background: `${item.creatorAccent}22`, color: item.creatorAccent }}>
              {item.creatorInitial}
            </span>
            <span className="truncate">{item.creator}</span>
            {item.isPremium ? (
              <span className="inline-flex shrink-0 items-center gap-0.5 rounded-full border border-purple-300/35 bg-[#3c1568]/90 px-2 py-0.5 text-[9.5px] font-semibold text-purple-100">
                <Crown size={8} className="text-amber-400" aria-hidden="true"/> Premium
              </span>
            ) : (
              <span className="shrink-0 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[9.5px] font-semibold text-white">Free</span>
            )}
          </div>
          <p className="mt-1 truncate text-[13px] font-semibold text-white">{item.title}</p>
          <p className="text-[11px] text-slate-400">{item.subtitle}</p>
        </div>

        <div className="hidden shrink-0 flex-col items-end gap-1 text-[11px] text-slate-400 sm:flex">
          <span className="flex items-center gap-1"><Heart size={11} className="text-rose-400" aria-hidden="true"/>{formatCompactCountControls(item.likesCount)}</span>
          <span className="flex items-center gap-1"><ArrowDownToLine size={11} className="text-sky-400" aria-hidden="true"/>{formatCompactCountControls(item.downloadsCount)}</span>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button type="button" onClick={onLike} aria-label={liked ? "Unlike" : "Like"}
            className={`v-exp-chip grid h-8 w-8 place-items-center rounded-full border transition active:scale-90 ${liked ? "border-rose-400/60 bg-rose-500/20 text-rose-300" : "border-white/12 bg-transparent text-slate-400 hover:text-rose-300"}`}>
            <Heart size={14} fill={liked ? "currentColor" : "none"} className={burstId === item.id ? "v-exp-heart-pop" : ""}/>
          </button>
          <button type="button" onClick={onPreview} aria-label={`Preview ${item.title}`}
            className="v-exp-chip v-exp-flash-btn inline-flex items-center gap-1.5 rounded-full border border-purple-400/40 bg-purple-600/25 px-3 py-1.5 text-xs font-semibold text-white shadow-[0_0_12px_rgba(168,85,247,0.25)] transition hover:border-purple-400/70">
            <Check size={12} aria-hidden="true"/> Apply
          </button>
        </div>
      </article>
    );
  }

  /* ── Grid card ── */
  return (
    <article className="v-exp-card group relative overflow-hidden rounded-2xl transition">
      {/* Art zone */}
      <div className="relative h-[168px] w-full overflow-hidden">
        <ControlArtPreview item={item} size="card" toggleState={toggleState} onToggle={onToggle}/>

        {/* ── CENTER HEART ANIMATION (like = fill, unlike = broken+sand) ── */}
        {centerFx && (
          <div className="pointer-events-none absolute inset-0 z-20 flex items-center justify-center">
            <CenterLikeHeartBurst mode={centerFx.mode}/>
          </div>
        )}

        {/* Click = preview, double-click = like */}
        <button
          type="button"
          onDoubleClick={onLike}
          onClick={onPreview}
          aria-label={`Preview ${item.title}`}
          className="absolute inset-0 h-full w-full"
        />

        {/* Top bar: creator + tier */}
        <div className="pointer-events-none absolute left-0 right-0 top-0 z-10 flex items-center justify-between gap-1.5 p-2.5">
          <Link href={`/creators/${item.creatorSlug}`} onClick={(e) => e.stopPropagation()}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full bg-black/60 px-2.5 py-1 text-[10px] font-semibold text-white backdrop-blur-md transition hover:bg-purple-600/85 active:scale-95">
            <span className="grid h-4 w-4 shrink-0 place-items-center rounded-full text-[8px] font-bold"
              style={{ background: `${item.creatorAccent}30`, color: item.creatorAccent }}>
              {item.creatorInitial}
            </span>
            <span className="max-w-[80px] truncate">{item.creator}</span>
          </Link>

          {item.isPremium ? (
            <span className="pointer-events-none shrink-0 inline-flex items-center gap-1 rounded-full border border-purple-300/40 bg-[#3c1568]/90 px-2 py-0.5 text-[10px] font-semibold text-purple-100 backdrop-blur-md">
              <Crown size={9} className="text-amber-400" aria-hidden="true"/> Premium
            </span>
          ) : (
            <span className="pointer-events-none shrink-0 rounded-full border border-teal-300/30 bg-[#0d9488]/90 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">Free</span>
          )}
        </div>
      </div>

      {/* Card info */}
      <div className="px-3 pb-3 pt-2.5">
        <p className="truncate text-[13px] font-semibold text-white">{item.title}</p>
        <p className="mt-0.5 text-[11px] text-slate-400">{item.subtitle}</p>

        <div className="mt-2.5 flex items-center gap-3">
          {/* Like button */}
          <button type="button" onClick={onLike} aria-label={liked ? "Unlike" : "Like"}
            className={`group/like inline-flex items-center gap-1 text-[11px] transition active:scale-90 ${liked ? "text-rose-400" : "text-slate-400 hover:text-rose-300"}`}>
            <Heart size={12} fill={liked ? "currentColor" : "none"}
              className={burstId === item.id ? "v-exp-heart-pop" : "transition-transform group-hover/like:scale-110"}
              aria-hidden="true"/>
            <span>{formatCompactCountControls(item.likesCount)}</span>
          </button>

          {/* Download count */}
          <button type="button" onClick={onDownload} aria-label={`Download ${item.title}`}
            className="inline-flex items-center gap-1 text-[11px] text-slate-400 transition hover:text-sky-300 active:scale-90">
            <ArrowDownToLine size={12} aria-hidden="true"/>
            <span>{formatCompactCountControls(item.downloadsCount)}</span>
          </button>

          {/* Three-dot menu */}
          <div className="relative ml-auto" ref={menuRef}>
            <button type="button" onClick={onMenuToggle} aria-label="More options" aria-haspopup="true" aria-expanded={menuOpen}
              className="grid h-7 w-7 place-items-center rounded-full border border-transparent text-slate-400 transition hover:border-white/15 hover:bg-white/8 hover:text-white active:scale-90">
              <MoreHorizontal size={15} aria-hidden="true"/>
            </button>
            {menuOpen && (
              <div className="v-exp-popover-enter absolute right-0 top-full z-30 mt-1.5 w-40 overflow-hidden rounded-xl border border-indigo-400/30 bg-[#0b1028]/96 py-1 shadow-2xl backdrop-blur-xl">
                <button type="button" onClick={() => { onDownload(); onMenuClose(); }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10 hover:text-white active:scale-[0.98]">
                  <ArrowDownToLine size={13} className="text-sky-400" aria-hidden="true"/> Download
                </button>
                <button type="button" onClick={() => { void onShare(); onMenuClose(); }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10 hover:text-white active:scale-[0.98]">
                  <Share2 size={13} className="text-purple-400" aria-hidden="true"/> Share
                </button>
                <button type="button" onClick={() => { onLike(); onMenuClose(); }}
                  className="flex w-full items-center gap-2.5 px-3 py-2 text-xs text-slate-200 transition hover:bg-white/10 hover:text-white active:scale-[0.98]">
                  <Heart size={13} className="text-rose-400" aria-hidden="true"/> {liked ? "Unlike" : "Like"}
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </article>
  );
}
