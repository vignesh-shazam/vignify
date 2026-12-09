import type { PublicThemeItem } from "@/lib/public-themes";

export type ThemeTagKey =
  | "All"
  | "MIUI"
  | "HyperOS"
  | "Android"
  | "Minimal"
  | "Glass"
  | "Dark"
  | "Light"
  | "Anime"
  | "AMOLED"
  | "Material You"
  | "One UI";

export type AndroidVersionFilter =
  | "all"
  | "Android 15"
  | "Android 14"
  | "Android 13";

export type DeviceBrandFilter =
  | "all"
  | "Xiaomi / HyperOS"
  | "Pixel / AOSP"
  | "Samsung One UI"
  | "OnePlus / Nothing";

export type UiStyleFilter =
  | "all"
  | "Minimalist"
  | "Glassmorphism"
  | "AMOLED Dark"
  | "Vibrant Anime"
  | "Light Clean";

export type ThemeTierFilter = "all" | "free" | "premium";
export type ThemeSortOption = "trending" | "downloads" | "likes" | "price-low";
export type ThemeColorTone =
  | "all"
  | "sunset"
  | "purple"
  | "cyan"
  | "emerald"
  | "obsidian"
  | "light";

export type CatalogThemeItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  subtitle: string;
  creator: string;
  creatorSlug: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tags: readonly Exclude<ThemeTagKey, "All">[];
  androidVersion: Exclude<AndroidVersionFilter, "all">;
  deviceBrand: Exclude<DeviceBrandFilter, "all">;
  uiStyle: Exclude<UiStyleFilter, "all">;
  colorTone: Exclude<ThemeColorTone, "all">;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
  imageSrc: string;
  iconColors: readonly [string, string, string, string, string, string];
  dockColors: readonly [string, string, string, string];
  isLightSurface?: boolean;
};

export const CURATED_THEMES: readonly CatalogThemeItem[] = [
  {
    id: "theme-sunset-horizon",
    isLiveDb: false,
    title: "Sunset Horizon",
    subtitle: "MIUI / HyperOS Theme",
    creator: "@miuithemes",
    creatorSlug: "miuithemes",
    creatorInitial: "M",
    creatorAccent: "from-amber-400 to-orange-600",
    creatorVerified: true,
    tags: ["MIUI", "HyperOS"],
    androidVersion: "Android 14",
    deviceBrand: "Xiaomi / HyperOS",
    uiStyle: "Vibrant Anime",
    colorTone: "sunset",
    isPremium: false,
    priceInr: 0,
    likesCount: 5800,
    downloadsCount: 142600,
    imageSrc: "/images/themes/sunset-fire.jpg",
    iconColors: [
      "#f97316",
      "#fb923c",
      "#f59e0b",
      "#ea580c",
      "#facc15",
      "#dc2626",
    ],
    dockColors: ["#f97316", "#f59e0b", "#fb7185", "#0ea5e9"],
  },
  {
    id: "theme-neon-city",
    isLiveDb: false,
    title: "Neon City",
    subtitle: "Android Theme",
    creator: "@pixelverse",
    creatorSlug: "pixelverse",
    creatorInitial: "P",
    creatorAccent: "from-violet-500 to-fuchsia-600",
    creatorVerified: true,
    tags: ["Android", "Dark", "AMOLED"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    uiStyle: "AMOLED Dark",
    colorTone: "purple",
    isPremium: true,
    priceInr: 69,
    likesCount: 4100,
    downloadsCount: 98700,
    imageSrc: "/images/landing/neon-city.jpg",
    iconColors: [
      "#8b5cf6",
      "#06b6d4",
      "#d946ef",
      "#3b82f6",
      "#ec4899",
      "#6366f1",
    ],
    dockColors: ["#06b6d4", "#a855f7", "#ec4899", "#38bdf8"],
  },
  {
    id: "theme-pure-minimal",
    isLiveDb: false,
    title: "Pure Minimal",
    subtitle: "Android Theme",
    creator: "@minimalui",
    creatorSlug: "minimalui",
    creatorInitial: "M",
    creatorAccent: "from-slate-400 to-zinc-600",
    creatorVerified: true,
    tags: ["Android", "Minimal", "Light"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    uiStyle: "Minimalist",
    colorTone: "light",
    isPremium: false,
    priceInr: 0,
    likesCount: 6200,
    downloadsCount: 204100,
    imageSrc: "/images/themes/pure-minimal.jpg",
    iconColors: [
      "#64748b",
      "#475569",
      "#94a3b8",
      "#0ea5e9",
      "#10b981",
      "#334155",
    ],
    dockColors: ["#3b82f6", "#10b981", "#64748b", "#0ea5e9"],
    isLightSurface: true,
  },
  {
    id: "theme-glass-pro",
    isLiveDb: false,
    title: "Glass Pro",
    subtitle: "HyperOS Theme",
    creator: "@glassify",
    creatorSlug: "glassify",
    creatorInitial: "G",
    creatorAccent: "from-cyan-400 to-purple-500",
    creatorVerified: true,
    tags: ["HyperOS", "Glass", "Light"],
    androidVersion: "Android 15",
    deviceBrand: "Xiaomi / HyperOS",
    uiStyle: "Glassmorphism",
    colorTone: "cyan",
    isPremium: true,
    priceInr: 99,
    likesCount: 3900,
    downloadsCount: 87400,
    imageSrc: "/images/themes/glass-pastel.jpg",
    iconColors: [
      "#60a5fa",
      "#c084fc",
      "#38bdf8",
      "#f472b6",
      "#818cf8",
      "#2dd4bf",
    ],
    dockColors: ["#38bdf8", "#a78bfa", "#f472b6", "#34d399"],
    isLightSurface: true,
  },
  {
    id: "theme-anime-world",
    isLiveDb: false,
    title: "Anime World",
    subtitle: "Android Theme",
    creator: "@animecraft",
    creatorSlug: "animecraft",
    creatorInitial: "A",
    creatorAccent: "from-rose-500 to-violet-600",
    creatorVerified: true,
    tags: ["Android", "Anime", "Dark"],
    androidVersion: "Android 14",
    deviceBrand: "Samsung One UI",
    uiStyle: "Vibrant Anime",
    colorTone: "purple",
    isPremium: false,
    priceInr: 0,
    likesCount: 7600,
    downloadsCount: 268900,
    imageSrc: "/images/themes/anime-crimson.jpg",
    iconColors: [
      "#f43f5e",
      "#a855f7",
      "#fb923c",
      "#ec4899",
      "#8b5cf6",
      "#eab308",
    ],
    dockColors: ["#f43f5e", "#f97316", "#a855f7", "#38bdf8"],
  },
  {
    id: "theme-obsidian-dark",
    isLiveDb: false,
    title: "Obsidian Dark",
    subtitle: "MIUI Theme",
    creator: "@darkmode",
    creatorSlug: "darkmode",
    creatorInitial: "D",
    creatorAccent: "from-indigo-500 to-purple-700",
    creatorVerified: true,
    tags: ["MIUI", "Dark", "AMOLED"],
    androidVersion: "Android 14",
    deviceBrand: "Xiaomi / HyperOS",
    uiStyle: "AMOLED Dark",
    colorTone: "obsidian",
    isPremium: true,
    priceInr: 79,
    likesCount: 4700,
    downloadsCount: 121300,
    imageSrc: "/images/landing/dark-galaxy.jpg",
    iconColors: [
      "#7c3aed",
      "#4f46e5",
      "#9333ea",
      "#6d28d9",
      "#a855f7",
      "#3730a3",
    ],
    dockColors: ["#7c3aed", "#6366f1", "#a855f7", "#0ea5e9"],
  },
  {
    id: "theme-prism-glass",
    isLiveDb: false,
    title: "Prism Crystal UI",
    subtitle: "HyperOS Theme",
    creator: "@glassify",
    creatorSlug: "glassify",
    creatorInitial: "G",
    creatorAccent: "from-cyan-400 to-purple-500",
    creatorVerified: true,
    tags: ["HyperOS", "Glass", "Minimal"],
    androidVersion: "Android 15",
    deviceBrand: "Xiaomi / HyperOS",
    uiStyle: "Glassmorphism",
    colorTone: "cyan",
    isPremium: true,
    priceInr: 89,
    likesCount: 3400,
    downloadsCount: 74200,
    imageSrc: "/images/themes/glass-cubes.jpg",
    iconColors: [
      "#06b6d4",
      "#3b82f6",
      "#8b5cf6",
      "#22d3ee",
      "#6366f1",
      "#0ea5e9",
    ],
    dockColors: ["#06b6d4", "#3b82f6", "#8b5cf6", "#10b981"],
  },
  {
    id: "theme-pixel-you",
    isLiveDb: false,
    title: "Material Pastels",
    subtitle: "Pixel AOSP Theme",
    creator: "@minimalui",
    creatorSlug: "minimalui",
    creatorInitial: "M",
    creatorAccent: "from-slate-400 to-zinc-600",
    creatorVerified: true,
    tags: ["Android", "Material You", "Light"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    uiStyle: "Light Clean",
    colorTone: "emerald",
    isPremium: false,
    priceInr: 0,
    likesCount: 3150,
    downloadsCount: 68500,
    imageSrc: "/images/landing/forest-mist.jpg",
    iconColors: [
      "#10b981",
      "#14b8a6",
      "#059669",
      "#22c55e",
      "#0d9488",
      "#34d399",
    ],
    dockColors: ["#10b981", "#0ea5e9", "#6366f1", "#f59e0b"],
  },
  {
    id: "theme-oneui-aurora",
    isLiveDb: false,
    title: "One UI Aurora",
    subtitle: "Samsung Theme",
    creator: "@designhub",
    creatorSlug: "designhub",
    creatorInitial: "D",
    creatorAccent: "from-cyan-400 to-violet-500",
    creatorVerified: true,
    tags: ["Android", "One UI", "Dark"],
    androidVersion: "Android 14",
    deviceBrand: "Samsung One UI",
    uiStyle: "Minimalist",
    colorTone: "cyan",
    isPremium: true,
    priceInr: 59,
    likesCount: 2890,
    downloadsCount: 54100,
    imageSrc: "/images/landing/aurora-peaks.jpg",
    iconColors: [
      "#22d3ee",
      "#8b5cf6",
      "#34d399",
      "#38bdf8",
      "#6366f1",
      "#2dd4bf",
    ],
    dockColors: ["#22d3ee", "#8b5cf6", "#10b981", "#ec4899"],
  },
  {
    id: "theme-nothing-curves",
    isLiveDb: false,
    title: "Liquid Depth OS",
    subtitle: "HyperOS Theme",
    creator: "@miuithemes",
    creatorSlug: "miuithemes",
    creatorInitial: "M",
    creatorAccent: "from-amber-400 to-orange-600",
    creatorVerified: true,
    tags: ["HyperOS", "Minimal", "Glass"],
    androidVersion: "Android 15",
    deviceBrand: "OnePlus / Nothing",
    uiStyle: "Glassmorphism",
    colorTone: "purple",
    isPremium: false,
    priceInr: 0,
    likesCount: 2540,
    downloadsCount: 49300,
    imageSrc: "/images/landing/hyperos-theme.jpg",
    iconColors: [
      "#a855f7",
      "#ec4899",
      "#6366f1",
      "#3b82f6",
      "#d946ef",
      "#8b5cf6",
    ],
    dockColors: ["#a855f7", "#ec4899", "#3b82f6", "#22d3ee"],
  },
  {
    id: "theme-twilight-anime",
    isLiveDb: false,
    title: "Starfall Dusk UI",
    subtitle: "MIUI / Anime Theme",
    creator: "@animecraft",
    creatorSlug: "animecraft",
    creatorInitial: "A",
    creatorAccent: "from-rose-500 to-violet-600",
    creatorVerified: true,
    tags: ["MIUI", "Anime"],
    androidVersion: "Android 13",
    deviceBrand: "Xiaomi / HyperOS",
    uiStyle: "Vibrant Anime",
    colorTone: "sunset",
    isPremium: true,
    priceInr: 49,
    likesCount: 3680,
    downloadsCount: 62800,
    imageSrc: "/images/landing/anime-world.jpg",
    iconColors: [
      "#fb7185",
      "#f97316",
      "#a855f7",
      "#ec4899",
      "#f59e0b",
      "#8b5cf6",
    ],
    dockColors: ["#f97316", "#ec4899", "#8b5cf6", "#38bdf8"],
  },
  {
    id: "theme-midnight-setup",
    isLiveDb: false,
    title: "Void Monochrome",
    subtitle: "AMOLED Android Theme",
    creator: "@darkmode",
    creatorSlug: "darkmode",
    creatorInitial: "D",
    creatorAccent: "from-indigo-500 to-purple-700",
    creatorVerified: true,
    tags: ["Android", "Dark", "Minimal", "AMOLED"],
    androidVersion: "Android 14",
    deviceBrand: "OnePlus / Nothing",
    uiStyle: "AMOLED Dark",
    colorTone: "obsidian",
    isPremium: false,
    priceInr: 0,
    likesCount: 2210,
    downloadsCount: 41200,
    imageSrc: "/images/landing/dark-setups.jpg",
    iconColors: [
      "#64748b",
      "#475569",
      "#94a3b8",
      "#6366f1",
      "#334155",
      "#8b5cf6",
    ],
    dockColors: ["#64748b", "#6366f1", "#8b5cf6", "#22d3ee"],
  },
];

export function mapPublicThemeToCatalogItem(
  item: PublicThemeItem,
): CatalogThemeItem {
  const rawHandle = item.creator_username?.trim();
  const displayName = item.creator_display_name?.trim();
  const creatorLabel = rawHandle
    ? `@${rawHandle}`
    : displayName || "@creator";
  const creatorSlug = rawHandle || item.creator_id;
  const initialSource = rawHandle || displayName || item.title;

  const isDark = item.style === "Dark" || item.style === "AMOLED";
  return {
    id: item.id,
    isLiveDb: true,
    title: item.title,
    subtitle: item.style ? `${item.style} Theme` : "Android Theme",
    creator: creatorLabel,
    creatorSlug,
    creatorInitial: initialSource.slice(0, 1).toUpperCase() || "T",
    creatorAccent: "from-violet-500 to-fuchsia-600",
    creatorVerified: Boolean(item.creator_verified),
    tags: isDark ? ["Android", "Dark", "AMOLED"] : ["Android", "Minimal"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    uiStyle: isDark ? "AMOLED Dark" : "Minimalist",
    colorTone: isDark ? "obsidian" : "purple",
    isPremium: !item.is_free,
    priceInr: item.price_inr,
    likesCount: item.likes_count,
    downloadsCount: item.downloads_count,
    imageSrc: isDark
      ? "/images/landing/dark-galaxy.jpg"
      : "/images/landing/hyperos-theme.jpg",
    iconColors: [
      "#8b5cf6",
      "#ec4899",
      "#06b6d4",
      "#6366f1",
      "#3b82f6",
      "#a855f7",
    ],
    dockColors: ["#8b5cf6", "#ec4899", "#06b6d4", "#10b981"],
  };
}
