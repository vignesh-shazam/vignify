import type { PublicCategoryContentItem } from "@/lib/public-content";

export type WidgetCategoryKey =
  | "All"
  | "Clock"
  | "Weather"
  | "Calendar"
  | "Music"
  | "System"
  | "Battery"
  | "Minimal"
  | "Custom"
  | "Fitness";

export type WidgetStyleFilter =
  | "all"
  | "Glass"
  | "Minimal"
  | "Dynamic"
  | "Neon"
  | "Clean"
  | "Anime"
  | "Nature";

export type WidgetSizeFilter = "all" | "2x2" | "4x1" | "4x2" | "4x3" | "4x4";

export type WidgetTierFilter = "all" | "free" | "premium";

export type WidgetAndroidFilter =
  | "all"
  | "Android 16"
  | "Android 15"
  | "Android 14"
  | "HyperOS"
  | "One UI 7";

export type WidgetAccentColor =
  | "violet"
  | "cyan"
  | "indigo"
  | "purple"
  | "emerald"
  | "rose"
  | "sky"
  | "teal";

export type WidgetPreviewKind =
  | "glass-clock"
  | "weather-pro"
  | "minimal-calendar"
  | "music-player"
  | "battery-ring"
  | "anime-clock"
  | "quick-controls"
  | "nature-clock"
  | "fitness-steps"
  | "glass-dual-clock"
  | "hyper-control-pill"
  | "aurora-weather"
  | "lofi-tape-player"
  | "solar-charge-ring"
  | "cyber-grid-agenda";

export type CatalogWidgetItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  subtitle: string;
  creator: string;
  creatorSlug: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tags: readonly Exclude<WidgetCategoryKey, "All">[];
  style: Exclude<WidgetStyleFilter, "all">;
  size: Exclude<WidgetSizeFilter, "all">;
  androidVersion: Exclude<WidgetAndroidFilter, "all">;
  previewKind: WidgetPreviewKind;
  accentColor: WidgetAccentColor;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
  compatNote: string;
  imageSrc?: string;
};

export const CURATED_WIDGETS: readonly CatalogWidgetItem[] = [
  {
    id: "wdg-glass-clock",
    isLiveDb: false,
    title: "Glass Clock Widget",
    subtitle: "Clock · Glass · Minimal",
    creator: "@widgetverse",
    creatorSlug: "widgetverse",
    creatorInitial: "W",
    creatorAccent: "from-violet-500 to-fuchsia-600",
    creatorVerified: true,
    tags: ["Clock", "Minimal", "Custom"],
    style: "Glass",
    size: "4x2",
    androidVersion: "Android 15",
    previewKind: "glass-clock",
    accentColor: "violet",
    isPremium: false,
    priceInr: 0,
    likesCount: 8900,
    downloadsCount: 214700,
    compatNote: "KWGT + One UI / HyperOS home screens",
    imageSrc: "/images/landing/sunset-peaks.jpg",
  },
  {
    id: "wdg-weather-pro",
    isLiveDb: false,
    title: "Weather Pro",
    subtitle: "Weather · Dynamic · HyperOS",
    creator: "@pixelwidgets",
    creatorSlug: "pixelwidgets",
    creatorInitial: "P",
    creatorAccent: "from-cyan-400 to-blue-600",
    creatorVerified: true,
    tags: ["Weather"],
    style: "Dynamic",
    size: "4x2",
    androidVersion: "HyperOS",
    previewKind: "weather-pro",
    accentColor: "cyan",
    isPremium: true,
    priceInr: 69,
    likesCount: 6400,
    downloadsCount: 182300,
    compatNote: "Live local weather sync + animated sky shader",
  },
  {
    id: "wdg-minimal-calendar",
    isLiveDb: false,
    title: "Minimal Calendar",
    subtitle: "Calendar · Clean · Modern",
    creator: "@minimalui",
    creatorSlug: "minimalui",
    creatorInitial: "M",
    creatorAccent: "from-indigo-400 to-violet-600",
    creatorVerified: true,
    tags: ["Calendar", "Minimal"],
    style: "Clean",
    size: "4x3",
    androidVersion: "Android 15",
    previewKind: "minimal-calendar",
    accentColor: "indigo",
    isPremium: false,
    priceInr: 0,
    likesCount: 5100,
    downloadsCount: 128600,
    compatNote: "Month grid view with Material You date accents",
  },
  {
    id: "wdg-music-player",
    isLiveDb: false,
    title: "Music Player Widget",
    subtitle: "Music · Glass · Animated",
    creator: "@musicwidgets",
    creatorSlug: "musicwidgets",
    creatorInitial: "M",
    creatorAccent: "from-fuchsia-500 to-purple-600",
    creatorVerified: true,
    tags: ["Music"],
    style: "Glass",
    size: "4x2",
    androidVersion: "Android 16",
    previewKind: "music-player",
    accentColor: "purple",
    isPremium: true,
    priceInr: 59,
    likesCount: 9700,
    downloadsCount: 306200,
    compatNote: "Universal Spotify, YT Music & local player controls",
    imageSrc: "/images/landing/dark-galaxy.jpg",
  },
  {
    id: "wdg-battery-ring",
    isLiveDb: false,
    title: "Battery Ring",
    subtitle: "Battery · Circular · Modern",
    creator: "@systemcraft",
    creatorSlug: "systemcraft",
    creatorInitial: "S",
    creatorAccent: "from-emerald-400 to-teal-600",
    creatorVerified: true,
    tags: ["Battery", "System", "Minimal"],
    style: "Minimal",
    size: "2x2",
    androidVersion: "Android 14",
    previewKind: "battery-ring",
    accentColor: "emerald",
    isPremium: false,
    priceInr: 0,
    likesCount: 7200,
    downloadsCount: 198400,
    compatNote: "Real-time fast-charge percentage & voltage ring",
  },
  {
    id: "wdg-anime-clock",
    isLiveDb: false,
    title: "Anime Clock Widget",
    subtitle: "Anime · Clock · Dynamic",
    creator: "@animewidgets",
    creatorSlug: "animewidgets",
    creatorInitial: "A",
    creatorAccent: "from-rose-500 to-purple-600",
    creatorVerified: true,
    tags: ["Clock", "Custom"],
    style: "Anime",
    size: "4x2",
    androidVersion: "Android 16",
    previewKind: "anime-clock",
    accentColor: "rose",
    isPremium: true,
    priceInr: 79,
    likesCount: 12600,
    downloadsCount: 421500,
    compatNote: "Dynamic anime artwork split clock for 4×2 & 4×3",
    imageSrc: "/images/themes/anime-crimson.jpg",
  },
  {
    id: "wdg-quick-controls",
    isLiveDb: false,
    title: "Quick Controls",
    subtitle: "System · Utility · Neon",
    creator: "@neonwidgets",
    creatorSlug: "neonwidgets",
    creatorInitial: "N",
    creatorAccent: "from-sky-400 to-indigo-600",
    creatorVerified: true,
    tags: ["System", "Custom"],
    style: "Neon",
    size: "4x1",
    androidVersion: "HyperOS",
    previewKind: "quick-controls",
    accentColor: "sky",
    isPremium: false,
    priceInr: 0,
    likesCount: 6800,
    downloadsCount: 162900,
    compatNote: "One-tap Wi-Fi, Bluetooth, Torch & Airplane toggles",
  },
  {
    id: "wdg-nature-clock",
    isLiveDb: false,
    title: "Nature Clock",
    subtitle: "Clock · Nature · Live",
    creator: "@natureui",
    creatorSlug: "natureui",
    creatorInitial: "N",
    creatorAccent: "from-cyan-500 to-teal-600",
    creatorVerified: true,
    tags: ["Clock"],
    style: "Nature",
    size: "4x2",
    androidVersion: "Android 15",
    previewKind: "nature-clock",
    accentColor: "teal",
    isPremium: true,
    priceInr: 49,
    likesCount: 7900,
    downloadsCount: 220700,
    compatNote: "Moonlit alpine parallax sky synced to local time",
    imageSrc: "/images/landing/forest-mist.jpg",
  },
  {
    id: "wdg-fitness-steps",
    isLiveDb: false,
    title: "Fitness Widget",
    subtitle: "Health · Steps · Minimal",
    creator: "@customhub",
    creatorSlug: "customhub",
    creatorInitial: "C",
    creatorAccent: "from-purple-500 to-indigo-600",
    creatorVerified: false,
    tags: ["Fitness", "Minimal", "Custom"],
    style: "Minimal",
    size: "4x2",
    androidVersion: "One UI 7",
    previewKind: "fitness-steps",
    accentColor: "purple",
    isPremium: false,
    priceInr: 0,
    likesCount: 5400,
    downloadsCount: 147800,
    compatNote: "Health Connect step ring & daily goal tracker",
  },
  {
    id: "wdg-glass-dual-clock",
    isLiveDb: false,
    title: "Glass Dual Clock",
    subtitle: "Clock · Glass · Custom",
    creator: "@smartwidgets",
    creatorSlug: "smartwidgets",
    creatorInitial: "S",
    creatorAccent: "from-fuchsia-500 to-violet-600",
    creatorVerified: true,
    tags: ["Clock", "Custom"],
    style: "Glass",
    size: "4x2",
    androidVersion: "One UI 7",
    previewKind: "glass-dual-clock",
    accentColor: "violet",
    isPremium: true,
    priceInr: 89,
    likesCount: 11200,
    downloadsCount: 389100,
    compatNote: "Dual-card frosted blur clock with timezone & AM/PM",
  },
  {
    id: "wdg-hyper-control-pill",
    isLiveDb: false,
    title: "HyperOS Control Pill",
    subtitle: "System · Glass · Utility",
    creator: "@systemcraft",
    creatorSlug: "systemcraft",
    creatorInitial: "S",
    creatorAccent: "from-emerald-400 to-teal-600",
    creatorVerified: true,
    tags: ["System", "Custom"],
    style: "Glass",
    size: "4x1",
    androidVersion: "HyperOS",
    previewKind: "hyper-control-pill",
    accentColor: "sky",
    isPremium: false,
    priceInr: 0,
    likesCount: 4700,
    downloadsCount: 119400,
    compatNote: "Compact HyperOS pill strip for brightness & DND",
  },
  {
    id: "wdg-aurora-weather",
    isLiveDb: false,
    title: "Aurora Weather Card",
    subtitle: "Weather · Nature · Glass",
    creator: "@natureui",
    creatorSlug: "natureui",
    creatorInitial: "N",
    creatorAccent: "from-cyan-500 to-teal-600",
    creatorVerified: true,
    tags: ["Weather"],
    style: "Nature",
    size: "4x2",
    androidVersion: "Android 16",
    previewKind: "aurora-weather",
    accentColor: "cyan",
    isPremium: false,
    priceInr: 0,
    likesCount: 5900,
    downloadsCount: 175200,
    compatNote: "3-day UV, wind & mountain aurora card",
    imageSrc: "/images/landing/aurora-peaks.jpg",
  },
  {
    id: "wdg-lofi-tape-player",
    isLiveDb: false,
    title: "LoFi Tape Player",
    subtitle: "Music · Neon · Animated",
    creator: "@musicwidgets",
    creatorSlug: "musicwidgets",
    creatorInitial: "M",
    creatorAccent: "from-fuchsia-500 to-purple-600",
    creatorVerified: true,
    tags: ["Music", "Custom"],
    style: "Neon",
    size: "4x2",
    androidVersion: "Android 15",
    previewKind: "lofi-tape-player",
    accentColor: "rose",
    isPremium: true,
    priceInr: 69,
    likesCount: 8300,
    downloadsCount: 244800,
    compatNote: "Cassette deck motion + beat progress bar",
    imageSrc: "/images/landing/cosmic-waves.jpg",
  },
  {
    id: "wdg-solar-charge-ring",
    isLiveDb: false,
    title: "Solar Charge Ring",
    subtitle: "Battery · Neon · Dynamic",
    creator: "@neonwidgets",
    creatorSlug: "neonwidgets",
    creatorInitial: "N",
    creatorAccent: "from-sky-400 to-indigo-600",
    creatorVerified: true,
    tags: ["Battery", "System"],
    style: "Neon",
    size: "2x2",
    androidVersion: "Android 14",
    previewKind: "solar-charge-ring",
    accentColor: "emerald",
    isPremium: false,
    priceInr: 0,
    likesCount: 6100,
    downloadsCount: 164500,
    compatNote: "Animated neon power arc with estimated ETA",
  },
  {
    id: "wdg-cyber-grid-agenda",
    isLiveDb: false,
    title: "Cyber Grid Agenda",
    subtitle: "Calendar · Dynamic · Glass",
    creator: "@smartwidgets",
    creatorSlug: "smartwidgets",
    creatorInitial: "S",
    creatorAccent: "from-fuchsia-500 to-violet-600",
    creatorVerified: true,
    tags: ["Calendar", "Custom"],
    style: "Dynamic",
    size: "4x3",
    androidVersion: "Android 16",
    previewKind: "cyber-grid-agenda",
    accentColor: "indigo",
    isPremium: true,
    priceInr: 59,
    likesCount: 7400,
    downloadsCount: 205900,
    compatNote: "Google Calendar agenda + frosted monthly matrix",
  },
];

export function mapPublicWidgetToCatalogItem(
  row: PublicCategoryContentItem,
): CatalogWidgetItem {
  const handle = row.creator_username?.trim()
    ? `@${row.creator_username.trim()}`
    : row.creator_display_name?.trim() || "@creator";
  const slug = row.creator_username?.trim() || row.creator_id;
  const rawStyle = row.style?.trim() || "Glass";
  const style: Exclude<WidgetStyleFilter, "all"> =
    rawStyle === "Minimal" ||
    rawStyle === "Dynamic" ||
    rawStyle === "Neon" ||
    rawStyle === "Clean" ||
    rawStyle === "Anime" ||
    rawStyle === "Nature"
      ? rawStyle
      : "Glass";

  const rawSize = row.resolution?.trim() || "4x2";
  const size: Exclude<WidgetSizeFilter, "all"> =
    rawSize === "2x2" ||
    rawSize === "4x1" ||
    rawSize === "4x3" ||
    rawSize === "4x4"
      ? rawSize
      : "4x2";

  const previewPool: readonly WidgetPreviewKind[] = [
    "glass-clock",
    "weather-pro",
    "minimal-calendar",
    "music-player",
    "battery-ring",
    "quick-controls",
  ];
  const seed = Math.abs(
    row.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7),
  );

  return {
    id: row.id,
    isLiveDb: true,
    title: row.title || "Community Widget",
    subtitle: `${style} · ${size} · Community`,
    creator: handle,
    creatorSlug: slug,
    creatorInitial: handle.replace(/^@/, "").slice(0, 1).toUpperCase() || "V",
    creatorAccent: "from-violet-500 to-fuchsia-600",
    creatorVerified: Boolean(row.creator_verified),
    tags: ["Custom", "Minimal"],
    style,
    size,
    androidVersion: "Android 15",
    previewKind: previewPool[seed % previewPool.length],
    accentColor: "violet",
    isPremium: !row.is_free,
    priceInr: Number(row.price_inr ?? 0),
    likesCount: Number(row.likes_count ?? 0),
    downloadsCount: Number(row.downloads_count ?? 0),
    compatNote: "Community KWGT / Vignify widget preset",
  };
}
