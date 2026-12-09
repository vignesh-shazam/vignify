import type { PublicCategoryContentItem } from "@/lib/public-content";

export type IconPackCategoryKey =
  | "All"
  | "Minimal"
  | "3D"
  | "Neon"
  | "Gradient"
  | "Glass"
  | "Dark"
  | "Light"
  | "Anime";

export type IconAndroidVersionFilter =
  | "all"
  | "Android 15"
  | "Android 14"
  | "Android 13";

export type IconDeviceBrandFilter =
  | "all"
  | "Xiaomi / HyperOS"
  | "Pixel / AOSP"
  | "Samsung One UI"
  | "OnePlus / Nothing";

export type IconStyleFilter =
  | "all"
  | "Minimal · Dark"
  | "Glass · Modern"
  | "Minimal · Clean"
  | "3D · Colorful"
  | "Anime · Fan Art"
  | "Dark · Premium";

export type IconShapeFilter =
  | "all"
  | "Squircle"
  | "Rounded Square"
  | "Circle";

export type IconTierFilter = "all" | "free" | "premium";

export type IconColorTone =
  | "all"
  | "neon"
  | "glass"
  | "minimal"
  | "vivid"
  | "anime"
  | "gold";

export type IconPresetVariant =
  | "neon-line"
  | "glass-pro"
  | "minimal-white"
  | "3d-soft"
  | "anime-art"
  | "obsidian-gold"
  | "gradient-aura"
  | "daylight-pastel"
  | "cyber-grid"
  | "oneui-frost"
  | "hyperos-candy"
  | "amoled-void";

export type CatalogIconPackItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  subtitle: string;
  creator: string;
  creatorSlug: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tags: readonly Exclude<IconPackCategoryKey, "All">[];
  androidVersion: Exclude<IconAndroidVersionFilter, "all">;
  deviceBrand: Exclude<IconDeviceBrandFilter, "all">;
  iconStyle: Exclude<IconStyleFilter, "all">;
  shape: Exclude<IconShapeFilter, "all">;
  colorTone: Exclude<IconColorTone, "all">;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
  iconCountLabel: string;
  presetVariant: IconPresetVariant;
  imageSrc: string;
};

export const CURATED_ICON_PACKS: readonly CatalogIconPackItem[] = [
  {
    id: "icon-neonline",
    isLiveDb: false,
    title: "NeonLine Icons",
    subtitle: "Minimal · Dark",
    creator: "@iconcraft",
    creatorSlug: "iconcraft",
    creatorInitial: "I",
    creatorAccent: "from-cyan-400 to-fuchsia-600",
    creatorVerified: true,
    tags: ["Minimal", "Neon", "Dark"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    iconStyle: "Minimal · Dark",
    shape: "Rounded Square",
    colorTone: "neon",
    isPremium: false,
    priceInr: 0,
    likesCount: 8900,
    downloadsCount: 245100,
    iconCountLabel: "2,800+ icons",
    presetVariant: "neon-line",
    imageSrc: "/images/landing/neon-city.jpg",
  },
  {
    id: "icon-glass-pro",
    isLiveDb: false,
    title: "Glass Pro Icons",
    subtitle: "Glass · Modern",
    creator: "@pixeldesign",
    creatorSlug: "pixeldesign",
    creatorInitial: "P",
    creatorAccent: "from-sky-400 to-purple-500",
    creatorVerified: true,
    tags: ["Glass", "Gradient", "Light"],
    androidVersion: "Android 15",
    deviceBrand: "Xiaomi / HyperOS",
    iconStyle: "Glass · Modern",
    shape: "Squircle",
    colorTone: "glass",
    isPremium: true,
    priceInr: 79,
    likesCount: 6400,
    downloadsCount: 182700,
    iconCountLabel: "3,400+ icons",
    presetVariant: "glass-pro",
    imageSrc: "/images/themes/glass-pastel.jpg",
  },
  {
    id: "icon-minimal-white",
    isLiveDb: false,
    title: "Minimal White",
    subtitle: "Minimal · Clean",
    creator: "@minimalui",
    creatorSlug: "minimalui",
    creatorInitial: "M",
    creatorAccent: "from-slate-400 to-zinc-600",
    creatorVerified: true,
    tags: ["Minimal", "Dark", "Light"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    iconStyle: "Minimal · Clean",
    shape: "Squircle",
    colorTone: "minimal",
    isPremium: false,
    priceInr: 0,
    likesCount: 5100,
    downloadsCount: 309800,
    iconCountLabel: "4,100+ icons",
    presetVariant: "minimal-white",
    imageSrc: "/images/themes/pure-minimal.jpg",
  },
  {
    id: "icon-3d-soft",
    isLiveDb: false,
    title: "3D Soft Icons",
    subtitle: "3D · Colorful",
    creator: "@3dicons",
    creatorSlug: "3dicons",
    creatorInitial: "3",
    creatorAccent: "from-emerald-400 to-indigo-500",
    creatorVerified: true,
    tags: ["3D", "Gradient"],
    androidVersion: "Android 14",
    deviceBrand: "Samsung One UI",
    iconStyle: "3D · Colorful",
    shape: "Rounded Square",
    colorTone: "vivid",
    isPremium: true,
    priceInr: 99,
    likesCount: 7800,
    downloadsCount: 268400,
    iconCountLabel: "3,100+ icons",
    presetVariant: "3d-soft",
    imageSrc: "/images/landing/cosmic-waves.jpg",
  },
  {
    id: "icon-anime-icons",
    isLiveDb: false,
    title: "Anime Icons",
    subtitle: "Anime · Fan Art",
    creator: "@animeicons",
    creatorSlug: "animeicons",
    creatorInitial: "A",
    creatorAccent: "from-rose-500 to-amber-500",
    creatorVerified: true,
    tags: ["Anime", "Dark"],
    androidVersion: "Android 14",
    deviceBrand: "Xiaomi / HyperOS",
    iconStyle: "Anime · Fan Art",
    shape: "Rounded Square",
    colorTone: "anime",
    isPremium: false,
    priceInr: 0,
    likesCount: 9600,
    downloadsCount: 412900,
    iconCountLabel: "1,950+ icons",
    presetVariant: "anime-art",
    imageSrc: "/images/themes/anime-crimson.jpg",
  },
  {
    id: "icon-obsidian-gold",
    isLiveDb: false,
    title: "Obsidian Gold",
    subtitle: "Dark · Premium",
    creator: "@darkicons",
    creatorSlug: "darkicons",
    creatorInitial: "D",
    creatorAccent: "from-amber-400 to-yellow-700",
    creatorVerified: true,
    tags: ["Dark", "Minimal"],
    androidVersion: "Android 15",
    deviceBrand: "Samsung One UI",
    iconStyle: "Dark · Premium",
    shape: "Squircle",
    colorTone: "gold",
    isPremium: true,
    priceInr: 69,
    likesCount: 4300,
    downloadsCount: 198600,
    iconCountLabel: "2,600+ icons",
    presetVariant: "obsidian-gold",
    imageSrc: "/images/landing/dark-galaxy.jpg",
  },
  {
    id: "icon-gradient-aura",
    isLiveDb: false,
    title: "Gradient Aura",
    subtitle: "Gradient · Vibrant",
    creator: "@pixeldesign",
    creatorSlug: "pixeldesign",
    creatorInitial: "P",
    creatorAccent: "from-fuchsia-500 to-cyan-500",
    creatorVerified: true,
    tags: ["Gradient", "Neon"],
    androidVersion: "Android 15",
    deviceBrand: "OnePlus / Nothing",
    iconStyle: "3D · Colorful",
    shape: "Circle",
    colorTone: "neon",
    isPremium: false,
    priceInr: 0,
    likesCount: 4120,
    downloadsCount: 154300,
    iconCountLabel: "2,200+ icons",
    presetVariant: "gradient-aura",
    imageSrc: "/images/landing/hyperos-theme.jpg",
  },
  {
    id: "icon-daylight-pastel",
    isLiveDb: false,
    title: "Daylight Pastels",
    subtitle: "Light · Minimal",
    creator: "@minimalui",
    creatorSlug: "minimalui",
    creatorInitial: "M",
    creatorAccent: "from-slate-300 to-sky-400",
    creatorVerified: true,
    tags: ["Light", "Minimal"],
    androidVersion: "Android 14",
    deviceBrand: "Pixel / AOSP",
    iconStyle: "Minimal · Clean",
    shape: "Circle",
    colorTone: "glass",
    isPremium: false,
    priceInr: 0,
    likesCount: 3850,
    downloadsCount: 141800,
    iconCountLabel: "2,900+ icons",
    presetVariant: "daylight-pastel",
    imageSrc: "/images/themes/pure-minimal.jpg",
  },
  {
    id: "icon-cyber-grid",
    isLiveDb: false,
    title: "Cyber Synth Glyphs",
    subtitle: "Neon · 3D",
    creator: "@iconcraft",
    creatorSlug: "iconcraft",
    creatorInitial: "I",
    creatorAccent: "from-cyan-400 to-fuchsia-600",
    creatorVerified: true,
    tags: ["Neon", "3D", "Dark"],
    androidVersion: "Android 14",
    deviceBrand: "OnePlus / Nothing",
    iconStyle: "Minimal · Dark",
    shape: "Rounded Square",
    colorTone: "neon",
    isPremium: true,
    priceInr: 89,
    likesCount: 5240,
    downloadsCount: 162400,
    iconCountLabel: "2,100+ icons",
    presetVariant: "cyber-grid",
    imageSrc: "/images/landing/cyber-phone-art.jpg",
  },
  {
    id: "icon-oneui-frost",
    isLiveDb: false,
    title: "Crystal Frost Glass",
    subtitle: "Glass · Translucent",
    creator: "@glassify",
    creatorSlug: "glassify",
    creatorInitial: "G",
    creatorAccent: "from-cyan-400 to-purple-500",
    creatorVerified: true,
    tags: ["Glass", "Light"],
    androidVersion: "Android 15",
    deviceBrand: "Samsung One UI",
    iconStyle: "Glass · Modern",
    shape: "Squircle",
    colorTone: "glass",
    isPremium: true,
    priceInr: 59,
    likesCount: 3490,
    downloadsCount: 129500,
    iconCountLabel: "3,050+ icons",
    presetVariant: "oneui-frost",
    imageSrc: "/images/themes/glass-cubes.jpg",
  },
  {
    id: "icon-hyperos-candy",
    isLiveDb: false,
    title: "HyperOS Candy 3D",
    subtitle: "3D · Glass",
    creator: "@3dicons",
    creatorSlug: "3dicons",
    creatorInitial: "3",
    creatorAccent: "from-emerald-400 to-indigo-500",
    creatorVerified: true,
    tags: ["3D", "Glass"],
    androidVersion: "Android 13",
    deviceBrand: "Xiaomi / HyperOS",
    iconStyle: "3D · Colorful",
    shape: "Squircle",
    colorTone: "vivid",
    isPremium: false,
    priceInr: 0,
    likesCount: 4610,
    downloadsCount: 175200,
    iconCountLabel: "2,750+ icons",
    presetVariant: "hyperos-candy",
    imageSrc: "/images/landing/aurora-peaks.jpg",
  },
  {
    id: "icon-amoled-void",
    isLiveDb: false,
    title: "Void Monochrome Pro",
    subtitle: "Dark · Matte",
    creator: "@darkicons",
    creatorSlug: "darkicons",
    creatorInitial: "D",
    creatorAccent: "from-amber-400 to-yellow-700",
    creatorVerified: true,
    tags: ["Dark", "Minimal"],
    androidVersion: "Android 15",
    deviceBrand: "OnePlus / Nothing",
    iconStyle: "Dark · Premium",
    shape: "Circle",
    colorTone: "minimal",
    isPremium: true,
    priceInr: 49,
    likesCount: 3120,
    downloadsCount: 112600,
    iconCountLabel: "3,600+ icons",
    presetVariant: "amoled-void",
    imageSrc: "/images/landing/dark-setups.jpg",
  },
];

export function mapPublicIconToCatalogItem(
  item: PublicCategoryContentItem,
): CatalogIconPackItem {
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
    subtitle: item.style ? `${item.style} · Pack` : "Minimal · Dark",
    creator: creatorLabel,
    creatorSlug,
    creatorInitial: initialSource.slice(0, 1).toUpperCase() || "I",
    creatorAccent: "from-cyan-400 to-fuchsia-600",
    creatorVerified: Boolean(item.creator_verified),
    tags: isDark ? ["Dark", "Minimal"] : ["Minimal", "Glass"],
    androidVersion: "Android 15",
    deviceBrand: "Pixel / AOSP",
    iconStyle: isDark ? "Minimal · Dark" : "Glass · Modern",
    shape: "Squircle",
    colorTone: isDark ? "minimal" : "glass",
    isPremium: !item.is_free,
    priceInr: item.price_inr,
    likesCount: item.likes_count,
    downloadsCount: item.downloads_count,
    iconCountLabel: "2,000+ icons",
    presetVariant: isDark ? "obsidian-gold" : "neon-line",
    imageSrc: "/images/landing/neon-city.jpg",
  };
}
