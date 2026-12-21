import type { VignitiThemeV1 } from "../../themes/types.ts";
import {
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type ThemeDeviceBrandFilter =
  | "all"
  | "xiaomi"
  | "samsung"
  | "pixel"
  | "oneplus";

export type ThemeFilterOptions = {
  platform: string; // "All" | "MIUI / HyperOS" | "Android / AOSP" | "Minimal" | "Glass" | "Dark" | "Light" | "Anime"
  androidVersion: string; // "all" | "15" | "14" | "13" | "12"
  brand: ThemeDeviceBrandFilter;
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type ThemeCategoryCollection = {
  id: string;
  name: string;
  tagline: string;
  baselineCount: number;
  accentGradient: string;
  palettePreview: readonly [string, string, string, string];
};

export type ThemeManifestAssetItem = {
  kind:
    | "Wallpaper Pack"
    | "Lock Screen Layout"
    | "Icons"
    | "System Palette"
    | "Widgets";
  label: string;
  detail: string;
};

export type ThemeDetailRecord = DiscoveryItem & {
  creatorId?: string;
  version: string;
  minAndroidVersion: string;
  supportedLaunchers: string[];
  supportedBrands: ThemeDeviceBrandFilter[];
  paletteColors: [string, string, string, string];
  packageSizeBytes: number;
  sha256Digest: string;
  includedAssets: ThemeManifestAssetItem[];
  screenshots: { id: string; label: string; imageUrl: string }[];
  bundledManifestPath?: string;
  themeJson?: VignitiThemeV1;
  isOwned: boolean;
  licenseName: string;
  licenseSummary: string;
};

export type ThemeEntitlementResult = {
  canDownloadDirect: boolean;
  canApplyDirect: boolean;
  reason: "free_content" | "creator_owned" | "purchased" | "premium_locked";
  ctaLabel: string;
  explanation: string;
};

export type ThemeDownloadHistoryEntry = {
  id: string;
  themeId: string;
  title: string;
  version: string;
  platformStyle: string;
  imageUrl: string;
  savedLocation: string;
  downloadedAt: string;
  sha256Short: string;
  isFree: boolean;
  priceInr: number;
};

export type ThemeLauncherGuide = {
  id: string;
  title: string;
  badge: string;
  compatibilityNote: string;
  steps: readonly string[];
};

export const THEME_CATEGORY_COLLECTIONS: readonly ThemeCategoryCollection[] = [
  {
    id: "MIUI / HyperOS",
    name: "MIUI / HyperOS",
    tagline: "Redmi, POCO & Xiaomi depth locks and control pills",
    baselineCount: 1640,
    accentGradient: "linear-gradient(135deg, #ea580c, #9333ea)",
    palettePreview: ["#12091d", "#2a1444", "#f97316", "#c084fc"],
  },
  {
    id: "Android / AOSP",
    name: "Android / AOSP",
    tagline: "Clean Material You & Pixel Launcher dynamic colors",
    baselineCount: 1210,
    accentGradient: "linear-gradient(135deg, #10b981, #0ea5e9)",
    palettePreview: ["#071815", "#123029", "#34d399", "#38bdf8"],
  },
  {
    id: "Minimal",
    name: "Minimal",
    tagline: "Low-noise typography, thin borders & monochrome icons",
    baselineCount: 980,
    accentGradient: "linear-gradient(135deg, #4338ca, #8b5cf6)",
    palettePreview: ["#090b16", "#16192e", "#818cf8", "#e2e8f0"],
  },
  {
    id: "Glass",
    name: "Glass & Frost",
    tagline: "Translucent panels with vivid neon depth highlights",
    baselineCount: 740,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #a855f7)",
    palettePreview: ["#07091e", "#1c2254", "#c084fc", "#22d3ee"],
  },
  {
    id: "Dark",
    name: "AMOLED Dark",
    tagline: "Battery-friendly obsidian surfaces for OLED displays",
    baselineCount: 1520,
    accentGradient: "linear-gradient(135deg, #0f172a, #7c3aed)",
    palettePreview: ["#05050a", "#11121e", "#a855f7", "#ec4899"],
  },
  {
    id: "Anime",
    name: "Anime & Cyberpunk",
    tagline: "Vibrant illustrated lock clocks and Neon City palettes",
    baselineCount: 690,
    accentGradient: "linear-gradient(135deg, #db2777, #6366f1)",
    palettePreview: ["#050510", "#170e3b", "#c060ff", "#00f0ff"],
  },
];

const NEON_CITY_MANIFEST: VignitiThemeV1 = {
  schema: "vigniti-theme-v1",
  name: "Neon City",
  description: "Vibrant cyberpunk neons against a deep midnight backdrop.",
  author: "Vignify Studio",
  previewUrl: "/images/live-wallpapers/digital-tunnel.jpg",
  tags: ["Neon", "Dark", "Cyberpunk", "AMOLED"],
  colors: {
    bg: "#050510",
    surface: "rgba(10, 8, 35, 0.88)",
    surfaceRaised: "rgba(18, 14, 55, 0.92)",
    text: "#f0eeff",
    muted: "#8880cc",
    border: "rgba(160, 80, 255, 0.22)",
    accent: "#c060ff",
    accentStrong: "#9030e0",
    cyan: "#00f0ff",
    navBg: "rgba(4, 4, 18, 0.97)",
    headerBg: "rgba(5, 5, 16, 0.90)",
    searchBg: "rgba(12, 10, 40, 0.85)",
  },
  background:
    "radial-gradient(ellipse at 15% 10%, rgba(120,0,255,0.25) 0%, transparent 45%), #050510",
  backdropFilter: "blur(16px) saturate(180%)",
  heroGradient: ["#6000cc", "#c000ff", "#0088ff"],
};

const OCEAN_BLUE_MANIFEST: VignitiThemeV1 = {
  schema: "vigniti-theme-v1",
  name: "Ocean Blue",
  description: "Deep ocean blues and aqua highlights for calm clarity.",
  author: "Vignify Studio",
  previewUrl: "/images/live-wallpapers/moonlit-lake.jpg",
  tags: ["Minimal", "Glass", "Blue", "AOSP"],
  colors: {
    bg: "#020d1a",
    surface: "rgba(5, 25, 55, 0.85)",
    surfaceRaised: "rgba(8, 35, 75, 0.90)",
    text: "#d8eeff",
    muted: "#6098cc",
    border: "rgba(40, 140, 220, 0.20)",
    accent: "#20aaff",
    accentStrong: "#0077dd",
    cyan: "#00e5cc",
    navBg: "rgba(2, 10, 22, 0.97)",
    headerBg: "rgba(2, 12, 26, 0.90)",
    searchBg: "rgba(5, 20, 50, 0.82)",
  },
  background:
    "radial-gradient(ellipse at 50% 0%, rgba(0,80,180,0.35) 0%, transparent 55%), #020d1a",
  heroGradient: ["#003880", "#0066cc", "#00aadd"],
};

const NATURAL_FOREST_MANIFEST: VignitiThemeV1 = {
  schema: "vigniti-theme-v1",
  name: "Natural Forest",
  description: "Earthy greens and emerald highlights inspired by mountain forests.",
  author: "Vignify Studio",
  previewUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
  tags: ["Nature", "Minimal", "MIUI", "Organic"],
  colors: {
    bg: "#0a1208",
    surface: "rgba(30, 48, 20, 0.85)",
    surfaceRaised: "rgba(45, 70, 30, 0.90)",
    text: "#e8f0d8",
    muted: "#8fab78",
    border: "rgba(140, 200, 80, 0.18)",
    accent: "#7ec850",
    accentStrong: "#5aad28",
    cyan: "#64d8a0",
    navBg: "rgba(8, 18, 6, 0.95)",
    headerBg: "rgba(10, 18, 8, 0.88)",
    searchBg: "rgba(20, 38, 14, 0.80)",
  },
  background:
    "radial-gradient(ellipse at 20% 0%, rgba(40,90,20,0.45) 0%, transparent 55%), #0a1208",
  heroGradient: ["#2d6a1a", "#1a8a40", "#0a5a30"],
};

export const CURATED_THEME_CATALOG: readonly ThemeDetailRecord[] = [
  {
    id: "curated-theme-neon-city",
    title: "Neon City",
    category: "Themes",
    categorySlug: "themes",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.9",
    description:
      "Cyberpunk midnight UI suite with glowing violet accent tokens, translucent control cards, and matching lock clock.",
    resolution: "HyperOS / Android 14+",
    creatorHandle: "@pixelverse",
    creatorVerified: true,
    downloadsCount: 98700,
    viewsCount: 214000,
    likesCount: 6410,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T09:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #6000cc, #0088ff)",
    sourceTable: "curated",
    version: "v2.1.0",
    minAndroidVersion: "Android 12+",
    supportedLaunchers: ["Vignify Live Shell", "HyperOS", "Nova Launcher", "Lawnchair"],
    supportedBrands: ["xiaomi", "samsung", "pixel", "oneplus"],
    paletteColors: ["#050510", "#170e3b", "#c060ff", "#00f0ff"],
    packageSizeBytes: 18400000,
    sha256Digest: "8f4b2c...9e71a4",
    bundledManifestPath: "/themes/neon-city.json",
    themeJson: NEON_CITY_MANIFEST,
    includedAssets: [
      { kind: "System Palette", label: "Vigniti Theme JSON v1", detail: "12 adaptive color tokens + backdrop blur" },
      { kind: "Wallpaper Pack", label: "2 Matching 4K Backdrops", detail: "Home & Lock skyline variants" },
      { kind: "Lock Screen Layout", label: "Depth Neon Clock", detail: "Supports AOD / Lock display" },
      { kind: "Icons", label: "NeonLine Glyph Set", detail: "Adaptive round & squircle masks" },
    ],
    screenshots: [
      { id: "home", label: "Home Screen", imageUrl: "/images/live-wallpapers/digital-tunnel.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/tile-scifi.jpg" },
      { id: "controls", label: "Quick Controls", imageUrl: "/images/vignify/auth-crystal-bg.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and compatible Android launchers.",
  },
  {
    id: "curated-theme-ocean-blue",
    title: "Ocean Glass Pro",
    category: "Themes",
    categorySlug: "themes",
    style: "Glass",
    imageUrl: "/images/live-wallpapers/ocean-life.jpg",
    rating: "4.9",
    description:
      "Frosted aqua & cobalt interface tuned for clean glass contrast, custom notification cards, and calm daylight legibility.",
    resolution: "Android 13+",
    creatorHandle: "@glassify",
    creatorVerified: true,
    downloadsCount: 87400,
    viewsCount: 190200,
    likesCount: 5890,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T14:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #003880, #00aadd)",
    sourceTable: "curated",
    version: "v1.8.2",
    minAndroidVersion: "Android 13+",
    supportedLaunchers: ["Vignify Live Shell", "Pixel / AOSP", "One UI Good Lock", "Smart Launcher"],
    supportedBrands: ["pixel", "samsung", "oneplus"],
    paletteColors: ["#020d1a", "#08234b", "#20aaff", "#00e5cc"],
    packageSizeBytes: 14200000,
    sha256Digest: "3d91a0...44bc82",
    bundledManifestPath: "/themes/ocean-blue.json",
    themeJson: OCEAN_BLUE_MANIFEST,
    includedAssets: [
      { kind: "System Palette", label: "Ocean Frost Manifest", detail: "Aqua blur color tokens & card glow" },
      { kind: "Widgets", label: "Glass Split Weather Card", detail: "Dual city time + condition tint" },
      { kind: "Wallpaper Pack", label: "Minimal Coastline 4K", detail: "Optimized for parallax scroll" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/ocean-life.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/moonlit-lake.jpg" },
      { id: "widgets", label: "Widget Stack", imageUrl: "/images/live-wallpapers/hero-cosmos.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and Android home setups.",
  },
  {
    id: "curated-theme-natural-forest",
    title: "Natural Forest UI",
    category: "Themes",
    categorySlug: "themes",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    rating: "4.8",
    description:
      "Organic emerald & sage theme with eye-comfort low-glare cards, MIUI/HyperOS lock widgets, and nature icons.",
    resolution: "MIUI 14 / HyperOS",
    creatorHandle: "@miuithemes",
    creatorVerified: true,
    downloadsCount: 142600,
    viewsCount: 284000,
    likesCount: 7240,
    isFree: false,
    priceInr: 69,
    createdAt: "2026-12-13T11:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #2d6a1a, #0a5a30)",
    sourceTable: "curated",
    version: "v2.0.4",
    minAndroidVersion: "Android 12+",
    supportedLaunchers: ["Vignify Live Shell", "Xiaomi MIUI / HyperOS", "Nova Launcher"],
    supportedBrands: ["xiaomi", "oneplus", "pixel"],
    paletteColors: ["#0a1208", "#1e3014", "#7ec850", "#64d8a0"],
    packageSizeBytes: 22600000,
    sha256Digest: "91ac05...6f12e8",
    bundledManifestPath: "/themes/natural-forest.json",
    themeJson: NATURAL_FOREST_MANIFEST,
    includedAssets: [
      { kind: "System Palette", label: "Forest Green JSON v1", detail: "Eye-comfort low-glare tokens" },
      { kind: "Lock Screen Layout", label: "Emerald Horizon Lock", detail: "MIUI depth layer compatible" },
      { kind: "Icons", label: "780 Leaf-Shaped Glyphs", detail: "Custom calendar & weather icons" },
      { kind: "Widgets", label: "Minimal Clock & Battery", detail: "Clean 4x2 frosted frame" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/waterfall-paradise.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/moonlit-lake.jpg" },
      { id: "icons", label: "Icons Pack", imageUrl: "/images/live-wallpapers/cherry-blossom.jpg" },
    ],
    isOwned: false,
    licenseName: "Premium Creator Theme License",
    licenseSummary: "Requires paid unlock in Payments (Phase 16) for package export.",
  },
  {
    id: "curated-theme-obsidian-pro",
    title: "Obsidian Dark Kit",
    category: "Themes",
    categorySlug: "themes",
    style: "MIUI / HyperOS",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.9",
    description:
      "Pure #04050d AMOLED system theme with razor-sharp lavender toggles and high-contrast monochrome widgets.",
    resolution: "HyperOS / One UI",
    creatorHandle: "@darkmode",
    creatorVerified: true,
    downloadsCount: 121300,
    viewsCount: 256000,
    likesCount: 6180,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-12T16:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #111827, #7c3aed)",
    sourceTable: "curated",
    version: "v1.5.0",
    minAndroidVersion: "Android 14+",
    supportedLaunchers: ["HyperOS", "Samsung Theme Park", "Nova Launcher"],
    supportedBrands: ["xiaomi", "samsung"],
    paletteColors: ["#04050d", "#15172c", "#9333ea", "#22d3ee"],
    packageSizeBytes: 24900000,
    sha256Digest: "52fa18...b109c3",
    includedAssets: [
      { kind: "Wallpaper Pack", label: "AMOLED Geometry Pack", detail: "3 true-black wallpapers" },
      { kind: "Icons", label: "1,200 Obsidian Glyphs", detail: "Includes dynamic clock & Play Store" },
      { kind: "Lock Screen Layout", label: "Always-On Depth UI", detail: "Optimized for 120Hz OLED" },
    ],
    screenshots: [
      { id: "home", label: "Home Screen", imageUrl: "/images/vignify/auth-crystal-bg.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/vignify/splash-cosmos-bg.jpg" },
    ],
    isOwned: false,
    licenseName: "Premium Creator Theme License",
    licenseSummary: "Requires paid unlock in Payments (Phase 16) for package export.",
  },
  {
    id: "curated-theme-sakura-light",
    title: "Sakura Horizon Light",
    category: "Themes",
    categorySlug: "themes",
    style: "Light",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.9",
    description:
      "Luminous cherry-blossom & lavender daylight UI suite with frosted white lock clock widgets and airy glass cards.",
    resolution: "Android 13+ · Light",
    creatorHandle: "@aurorastudio",
    creatorVerified: true,
    downloadsCount: 164500,
    viewsCount: 318000,
    likesCount: 7850,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-16T10:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    sourceTable: "curated",
    version: "v2.3.0",
    minAndroidVersion: "Android 12+",
    supportedLaunchers: ["Vignify Live Shell", "Pixel / AOSP", "One UI Good Lock", "HyperOS"],
    supportedBrands: ["pixel", "samsung", "xiaomi", "oneplus"],
    paletteColors: ["#fdf4ff", "#fae8ff", "#ec4899", "#8b5cf6"],
    packageSizeBytes: 16900000,
    sha256Digest: "4a8e21...c80b12",
    includedAssets: [
      { kind: "System Palette", label: "Sakura Frost Tokens", detail: "Pastel light & blossom pink accents" },
      { kind: "Lock Screen Layout", label: "Stacked Serif Lock Clock", detail: "AOD & Lock display tuned" },
      { kind: "Wallpaper Pack", label: "Cherry Blossom 4K", detail: "Matched home & lock variants" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/cherry-blossom.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/moonlit-lake.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and Android launchers.",
  },
  {
    id: "curated-theme-celestial-colorful",
    title: "Celestial Citadel UI",
    category: "Themes",
    categorySlug: "themes",
    style: "Colorful",
    imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
    rating: "4.9",
    description:
      "Multi-tone fantasy nebula theme blending golden sunset highlights, violet glass toggles, and luminous depth locks.",
    resolution: "HyperOS / Android 14+",
    creatorHandle: "@dreamcraft",
    creatorVerified: true,
    downloadsCount: 205400,
    viewsCount: 392000,
    likesCount: 9120,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T08:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f59e0b, #7c3aed)",
    sourceTable: "curated",
    version: "v3.1.0",
    minAndroidVersion: "Android 12+",
    supportedLaunchers: ["Vignify Live Shell", "HyperOS", "Nova Launcher", "One UI Good Lock"],
    supportedBrands: ["xiaomi", "samsung", "pixel", "oneplus"],
    paletteColors: ["#12092a", "#f59e0b", "#c084fc", "#38bdf8"],
    packageSizeBytes: 21200000,
    sha256Digest: "6d21f0...e93a77",
    includedAssets: [
      { kind: "System Palette", label: "Prism Nebula v1", detail: "Warm gold & cosmic purple shades" },
      { kind: "Lock Screen Layout", label: "Layered Horizon Clock", detail: "Dynamic depth cutout" },
      { kind: "Icons", label: "960 Vivid Gloss Icons", detail: "Adaptive squircle mask" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/tile-fantasy.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/hero-cosmos.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and Android launchers.",
  },
  {
    id: "curated-theme-cyber-aurora",
    title: "Cyber Aurora UI",
    category: "Themes",
    categorySlug: "themes",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.9",
    description:
      "Electric cyan & ultraviolet cyber interface with neon quick toggles and OLED dock framing.",
    resolution: "HyperOS / Android 15+",
    creatorHandle: "@scifiarts",
    creatorVerified: true,
    downloadsCount: 158900,
    viewsCount: 298000,
    likesCount: 7420,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T14:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #06b6d4, #7c3aed)",
    sourceTable: "curated",
    version: "v2.0.1",
    minAndroidVersion: "Android 13+",
    supportedLaunchers: ["Vignify Live Shell", "HyperOS", "Nova Launcher"],
    supportedBrands: ["xiaomi", "pixel", "oneplus"],
    paletteColors: ["#050816", "#0f172a", "#22d3ee", "#a855f7"],
    packageSizeBytes: 17800000,
    sha256Digest: "9b12e4...a201f9",
    includedAssets: [
      { kind: "System Palette", label: "Aurora Matrix Tokens", detail: "Neon cyan & obsidian controls" },
      { kind: "Wallpaper Pack", label: "Holo Outpost 4K", detail: "Crisp OLED lock & home pairs" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/tile-scifi.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/space-explorer.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and Android launchers.",
  },
  {
    id: "curated-theme-crimson-pulse",
    title: "Crimson Dragon UI",
    category: "Themes",
    categorySlug: "themes",
    style: "Colorful",
    imageUrl: "/images/live-wallpapers/dragon-awakening.jpg",
    rating: "4.9",
    description:
      "Bold sapphire-and-ember fantasy theme featuring glowing lock clock widgets and adaptive icon rims.",
    resolution: "HyperOS / One UI",
    creatorHandle: "@fantasyworld",
    creatorVerified: true,
    downloadsCount: 176200,
    viewsCount: 334000,
    likesCount: 8140,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-17T18:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f43f5e, #6366f1)",
    sourceTable: "curated",
    version: "v2.5.0",
    minAndroidVersion: "Android 13+",
    supportedLaunchers: ["HyperOS", "Samsung Theme Park", "Nova Launcher"],
    supportedBrands: ["xiaomi", "samsung", "pixel"],
    paletteColors: ["#090512", "#1e1b4b", "#f43f5e", "#38bdf8"],
    packageSizeBytes: 23400000,
    sha256Digest: "7a41b0...d812e3",
    includedAssets: [
      { kind: "System Palette", label: "Ember Sapphire Tokens", detail: "High-contrast AMOLED shade" },
      { kind: "Lock Screen Layout", label: "Dragon Crest Lock Clock", detail: "Depth-layered numerals" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/dragon-awakening.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/live-wallpapers/hero-cosmos.jpg" },
    ],
    isOwned: false,
    licenseName: "Premium Creator Theme License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "curated-theme-astral-voyager",
    title: "Astral Voyager Glass",
    category: "Themes",
    categorySlug: "themes",
    style: "Glass",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.8",
    description:
      "Deep cosmos glassmorphism suite with translucent weather widgets and starlight notification pills.",
    resolution: "Android 14+ · Glass",
    creatorHandle: "@spaceart",
    creatorVerified: true,
    downloadsCount: 148400,
    viewsCount: 279000,
    likesCount: 6910,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-18T07:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #4f46e5, #0ea5e9)",
    sourceTable: "curated",
    version: "v1.9.0",
    minAndroidVersion: "Android 12+",
    supportedLaunchers: ["Vignify Live Shell", "Pixel / AOSP", "Lawnchair"],
    supportedBrands: ["pixel", "oneplus", "xiaomi", "samsung"],
    paletteColors: ["#040615", "#13193d", "#818cf8", "#38bdf8"],
    packageSizeBytes: 19200000,
    sha256Digest: "5c20d8...99e1a4",
    includedAssets: [
      { kind: "System Palette", label: "Voyager Glass Tokens", detail: "Blurred frosted dock & cards" },
      { kind: "Widgets", label: "Split Starlight Clock", detail: "Matched 4x2 home widget" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/live-wallpapers/space-explorer.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/vignify/splash-cosmos-bg.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and Android launchers.",
  },
  {
    id: "curated-theme-cosmic-lotus",
    title: "Cosmic Lotus Studio",
    category: "Themes",
    categorySlug: "themes",
    style: "Android / AOSP",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.9",
    description:
      "Refined crystal orchid AOSP Material You theme with glowing lavender tiles and ultra-clean lock typography.",
    resolution: "Android 14+ · AOSP",
    creatorHandle: "@vignify",
    creatorVerified: true,
    downloadsCount: 192800,
    viewsCount: 361000,
    likesCount: 8740,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-18T10:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #c026d3, #6366f1)",
    sourceTable: "curated",
    version: "v3.0.0",
    minAndroidVersion: "Android 13+",
    supportedLaunchers: ["Vignify Live Shell", "Pixel / AOSP", "One UI Good Lock"],
    supportedBrands: ["pixel", "samsung", "oneplus", "xiaomi"],
    paletteColors: ["#070414", "#1d1042", "#e879f9", "#22d3ee"],
    packageSizeBytes: 20500000,
    sha256Digest: "1e90f3...44ab71",
    includedAssets: [
      { kind: "System Palette", label: "Crystal Lotus Palette", detail: "Material You dynamic tokens" },
      { kind: "Wallpaper Pack", label: "Prism Lotus 4K", detail: "Home & AOD depth edition" },
    ],
    screenshots: [
      { id: "home", label: "Home Setup", imageUrl: "/images/vignify/auth-crystal-bg.jpg" },
      { id: "lock", label: "Lock Screen", imageUrl: "/images/vignify/splash-cosmos-bg.jpg" },
    ],
    isOwned: false,
    licenseName: "Standard Personal Theme License",
    licenseSummary: "Free personal usage inside Vignify shell and Android launchers.",
  },
];

export const THEME_LAUNCHER_GUIDES: readonly ThemeLauncherGuide[] = [
  {
    id: "vignify-shell",
    title: "Vignify In-App Live Theme (Instant)",
    badge: "One-Tap Active",
    compatibilityNote: "Works on all Android 7+ devices and mobile preview — applies immediately to the Vignify interface.",
    steps: [
      "Verify the theme includes a Vigniti Theme JSON v1 manifest badge.",
      "Tap 'Apply Inside Vignify' below to inject every accent, glass, surface, and navigation color token immediately.",
      "Your active theme persists across app restarts and can be reverted anytime.",
    ],
  },
  {
    id: "hyperos-miui",
    title: "Xiaomi MIUI 14 & HyperOS",
    badge: "System Theme",
    compatibilityNote: "Xiaomi / Redmi / POCO devices require Xiaomi's official Themes manager for full system icon & lock imports.",
    steps: [
      "Tap 'Download Package' on Screen MOB-031 to save the theme bundle locally.",
      "Apply bundled wallpaper assets cleanly to Home & Lock screen via Wallpapers Apply (MOB-026).",
      "In Settings > Themes, select matching custom icon & lock style components downloaded from Vignify.",
    ],
  },
  {
    id: "nova-lawnchair",
    title: "Nova / Lawnchair / Third-Party Launchers",
    badge: "Rootless Setup",
    compatibilityNote: "Best way to customize every Android brand (Pixel, Nothing, Motorola, OnePlus, Samsung) without root.",
    steps: [
      "Download the theme package so color tokens, wallpapers, and icon names stay in your Download History.",
      "Set the companion 4K wallpaper via Vignify's Apply Wallpaper tool.",
      "In Nova Settings > Look & Feel or Lawnchair Theme, select the matching rounded icon pack and accent hex values from the manifest.",
    ],
  },
  {
    id: "samsung-goodlock",
    title: "Samsung One UI (Good Lock Theme Park)",
    badge: "One UI",
    compatibilityNote: "Recommended for Galaxy devices running Android 13-16 with Theme Park.",
    steps: [
      "Open Good Lock > Theme Park > Create New Theme.",
      "Use the theme's 4 copied palette hex codes (`bg`, `surface`, `accent`, `cyan`) from Theme Preview.",
      "Apply the companion wallpaper and save your One UI theme profile.",
    ],
  },
];

export function formatPackageSize(bytes?: number | null): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
    return "15.2 MB";
  }
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function extractMinimumAndroidMajor(minAndroidVersion?: string): number {
  if (!minAndroidVersion) return 12;
  const match = minAndroidVersion.match(/(\d{1,2})/);
  if (!match) return 12;
  const parsed = Number.parseInt(match[1], 10);
  return Number.isFinite(parsed) ? parsed : 12;
}

export function isAndroidVersionCompatible(
  minAndroidVersion: string,
  targetAndroidVersion: number,
): boolean {
  if (!Number.isFinite(targetAndroidVersion) || targetAndroidVersion <= 0) {
    return true;
  }
  return targetAndroidVersion >= extractMinimumAndroidMajor(minAndroidVersion);
}

export function verifyManifestIntegrity(themeJson?: VignitiThemeV1 | null): {
  valid: boolean;
  reason?: string;
} {
  if (!themeJson) {
    return {
      valid: false,
      reason: "No live Vigniti JSON v1 manifest attached to this theme package.",
    };
  }
  if (themeJson.schema !== "vigniti-theme-v1") {
    return { valid: false, reason: "Unsupported theme schema version." };
  }
  if (!themeJson.name?.trim()) {
    return { valid: false, reason: "Theme manifest is missing a name." };
  }
  const c = themeJson.colors;
  if (!c || !c.bg || !c.surface || !c.text || !c.accent) {
    return { valid: false, reason: "Required color tokens are incomplete." };
  }
  return { valid: true };
}

export function evaluateThemeEntitlement(params: {
  isFree: boolean;
  priceInr: number;
  creatorId?: string | null;
  currentUserId?: string | null;
  isOwnedOrDownloaded: boolean;
}): ThemeEntitlementResult {
  if (
    params.creatorId &&
    params.currentUserId &&
    params.creatorId === params.currentUserId
  ) {
    return {
      canDownloadDirect: true,
      canApplyDirect: true,
      reason: "creator_owned",
      ctaLabel: "Download (Creator Copy)",
      explanation: "You created this theme and own full export rights.",
    };
  }

  if (params.isFree || params.priceInr <= 0) {
    return {
      canDownloadDirect: true,
      canApplyDirect: true,
      reason: "free_content",
      ctaLabel: "Download Theme Package",
      explanation: "Free theme package with full integrity check and live shell support.",
    };
  }

  if (params.isOwnedOrDownloaded) {
    return {
      canDownloadDirect: true,
      canApplyDirect: true,
      reason: "purchased",
      ctaLabel: "Download Package Again",
      explanation: "Unlocked in your account and ready for package download or apply.",
    };
  }

  return {
    canDownloadDirect: false,
    canApplyDirect: false,
    reason: "premium_locked",
    ctaLabel: `Unlock Theme (₹${Math.round(params.priceInr)})`,
    explanation:
      "Premium creator theme pack. Checkout and UPI/wallet unlock launches in Payments (Phase 16).",
  };
}

export function filterAndSortThemes(
  items: readonly ThemeDetailRecord[],
  options: ThemeFilterOptions,
): ThemeDetailRecord[] {
  const targetPlatform = options.platform.trim().toLowerCase();
  const queryText = (options.query ?? "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.pricing === "free" && !item.isFree) return false;
    if (options.pricing === "premium" && item.isFree) return false;

    if (targetPlatform && targetPlatform !== "all") {
      const styleLower = (item.style ?? "").toLowerCase();
      const launcherMatch = item.supportedLaunchers.some((l) =>
        l.toLowerCase().includes(targetPlatform),
      );
      const resMatch = (item.resolution ?? "").toLowerCase().includes(targetPlatform);
      const tagMatch = item.themeJson?.tags?.some((t) =>
        t.toLowerCase().includes(targetPlatform),
      );
      if (styleLower !== targetPlatform && !launcherMatch && !resMatch && !tagMatch) {
        return false;
      }
    }

    if (options.brand !== "all") {
      if (!item.supportedBrands.includes(options.brand)) {
        return false;
      }
    }

    if (options.androidVersion !== "all") {
      const targetNum = Number.parseInt(options.androidVersion, 10);
      if (!isAndroidVersionCompatible(item.minAndroidVersion, targetNum)) {
        return false;
      }
    }

    if (queryText) {
      const matchFields = [
        item.title,
        item.description ?? "",
        item.style ?? "",
        item.creatorHandle,
        item.version,
        ...(item.supportedLaunchers ?? []),
      ];
      if (!matchFields.some((val) => val.toLowerCase().includes(queryText))) {
        return false;
      }
    }

    return true;
  });

  const sortedIds = sortDiscoveryItems(
    filtered,
    options.sort,
    options.query ?? "",
  ).map((x) => x.id);

  const byId = new Map(filtered.map((item) => [item.id, item]));
  return sortedIds
    .map((id) => byId.get(id))
    .filter((item): item is ThemeDetailRecord => Boolean(item));
}
