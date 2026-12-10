import type { PublicCategoryContentItem } from "@/lib/public-content";

export type LiveWallpaperCategoryKey =
  | "All"
  | "Nature"
  | "Sci-Fi"
  | "Fantasy"
  | "Abstract"
  | "Anime"
  | "Space"
  | "3D";

export type LiveWallpaperResolutionFilter =
  | "all"
  | "4K 60fps"
  | "4K 30fps"
  | "FHD+ 120Hz"
  | "WQHD+ AMOLED";

export type LiveWallpaperQualityFilter =
  | "all"
  | "OLED Loop"
  | "HDR10+"
  | "Gyro Parallax"
  | "Ultra Fluid";

export type LiveWallpaperDeviceFilter =
  | "all"
  | "Universal Android"
  | "Samsung One UI"
  | "Xiaomi HyperOS"
  | "Pixel Material You";

export type LiveWallpaperTierFilter = "all" | "free" | "premium";

export type LiveWallpaperAccentTone =
  | "violet"
  | "cyan"
  | "emerald"
  | "rose"
  | "indigo"
  | "amber";

export type CatalogLiveWallpaperItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  subtitle: string;
  creator: string;
  creatorSlug: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tags: readonly Exclude<LiveWallpaperCategoryKey, "All">[];
  resolution: Exclude<LiveWallpaperResolutionFilter, "all">;
  quality: Exclude<LiveWallpaperQualityFilter, "all">;
  device: Exclude<LiveWallpaperDeviceFilter, "all">;
  accentTone: LiveWallpaperAccentTone;
  fpsLabel: string;
  durationLabel: string;
  imageSrc: string;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
};

export const CURATED_LIVE_WALLPAPERS: readonly CatalogLiveWallpaperItem[] = [
  {
    id: "lw-moonlit-lake",
    isLiveDb: false,
    title: "Moonlit Lake",
    subtitle: "Nature · 4K 60fps · Ripple Loop",
    creator: "@dreamscape",
    creatorSlug: "dreamscape",
    creatorInitial: "D",
    creatorAccent: "from-sky-400 to-indigo-600",
    creatorVerified: true,
    tags: ["Nature"],
    resolution: "4K 60fps",
    quality: "OLED Loop",
    device: "Universal Android",
    accentTone: "indigo",
    fpsLabel: "60 FPS",
    durationLabel: "0:12 loop",
    imageSrc: "/images/live-wallpapers/moonlit-lake.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 12600,
    downloadsCount: 458200,
  },
  {
    id: "lw-neon-city",
    isLiveDb: false,
    title: "Neon City",
    subtitle: "Sci-Fi · 4K 60fps · Rain Reflections",
    creator: "@neonarts",
    creatorSlug: "neonarts",
    creatorInitial: "N",
    creatorAccent: "from-fuchsia-500 to-cyan-500",
    creatorVerified: true,
    tags: ["Sci-Fi", "Abstract"],
    resolution: "4K 60fps",
    quality: "HDR10+",
    device: "Samsung One UI",
    accentTone: "violet",
    fpsLabel: "60 FPS",
    durationLabel: "0:15 loop",
    imageSrc: "/images/landing/neon-city.jpg",
    isPremium: true,
    priceInr: 79,
    likesCount: 8900,
    downloadsCount: 342700,
  },
  {
    id: "lw-waterfall-paradise",
    isLiveDb: false,
    title: "Waterfall Paradise",
    subtitle: "Nature · 4K 30fps · Mist Flow",
    creator: "@naturevibes",
    creatorSlug: "naturevibes",
    creatorInitial: "N",
    creatorAccent: "from-emerald-400 to-teal-600",
    creatorVerified: true,
    tags: ["Nature"],
    resolution: "4K 30fps",
    quality: "Gyro Parallax",
    device: "Pixel Material You",
    accentTone: "emerald",
    fpsLabel: "30 FPS",
    durationLabel: "0:14 loop",
    imageSrc: "/images/live-wallpapers/waterfall-paradise.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 9100,
    downloadsCount: 275300,
  },
  {
    id: "lw-space-explorer",
    isLiveDb: false,
    title: "Space Explorer",
    subtitle: "Space · WQHD+ · Deep Cosmic",
    creator: "@spacecore",
    creatorSlug: "spacecore",
    creatorInitial: "S",
    creatorAccent: "from-indigo-400 to-cyan-500",
    creatorVerified: true,
    tags: ["Space", "Sci-Fi"],
    resolution: "WQHD+ AMOLED",
    quality: "OLED Loop",
    device: "Universal Android",
    accentTone: "cyan",
    fpsLabel: "60 FPS",
    durationLabel: "0:16 loop",
    imageSrc: "/images/live-wallpapers/space-explorer.jpg",
    isPremium: true,
    priceInr: 99,
    likesCount: 7500,
    downloadsCount: 198600,
  },
  {
    id: "lw-dragon-awakening",
    isLiveDb: false,
    title: "Dragon Awakening",
    subtitle: "Fantasy · 4K 60fps · Spark Particles",
    creator: "@fantasyworld",
    creatorSlug: "fantasyworld",
    creatorInitial: "F",
    creatorAccent: "from-blue-500 to-purple-600",
    creatorVerified: true,
    tags: ["Fantasy", "3D"],
    resolution: "4K 60fps",
    quality: "HDR10+",
    device: "Xiaomi HyperOS",
    accentTone: "amber",
    fpsLabel: "60 FPS",
    durationLabel: "0:18 loop",
    imageSrc: "/images/live-wallpapers/dragon-awakening.jpg",
    isPremium: true,
    priceInr: 89,
    likesCount: 6800,
    downloadsCount: 173900,
  },
  {
    id: "lw-anime-vibes",
    isLiveDb: false,
    title: "Anime Vibes",
    subtitle: "Anime · 120Hz · Crimson Glow",
    creator: "@animehub",
    creatorSlug: "animehub",
    creatorInitial: "A",
    creatorAccent: "from-rose-500 to-red-600",
    creatorVerified: true,
    tags: ["Anime"],
    resolution: "FHD+ 120Hz",
    quality: "Ultra Fluid",
    device: "Xiaomi HyperOS",
    accentTone: "rose",
    fpsLabel: "120 Hz",
    durationLabel: "0:10 loop",
    imageSrc: "/images/themes/anime-crimson.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 10100,
    downloadsCount: 220400,
  },
  {
    id: "lw-digital-tunnel",
    isLiveDb: false,
    title: "Digital Tunnel",
    subtitle: "Abstract · 120Hz · Infinite Warp",
    creator: "@techvibes",
    creatorSlug: "techvibes",
    creatorInitial: "T",
    creatorAccent: "from-violet-500 to-cyan-500",
    creatorVerified: true,
    tags: ["Abstract", "3D", "Sci-Fi"],
    resolution: "FHD+ 120Hz",
    quality: "Ultra Fluid",
    device: "Universal Android",
    accentTone: "violet",
    fpsLabel: "120 Hz",
    durationLabel: "0:08 loop",
    imageSrc: "/images/live-wallpapers/digital-tunnel.jpg",
    isPremium: true,
    priceInr: 69,
    likesCount: 7200,
    downloadsCount: 165800,
  },
  {
    id: "lw-aurora-dream",
    isLiveDb: false,
    title: "Aurora Dream",
    subtitle: "Space · Nature · Polar Skies",
    creator: "@galaxydream",
    creatorSlug: "galaxydream",
    creatorInitial: "G",
    creatorAccent: "from-emerald-400 to-purple-600",
    creatorVerified: true,
    tags: ["Space", "Nature"],
    resolution: "4K 60fps",
    quality: "HDR10+",
    device: "Samsung One UI",
    accentTone: "emerald",
    fpsLabel: "60 FPS",
    durationLabel: "0:15 loop",
    imageSrc: "/images/landing/aurora-peaks.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 9300,
    downloadsCount: 201500,
  },
  {
    id: "lw-ocean-life",
    isLiveDb: false,
    title: "Ocean Life",
    subtitle: "3D · WQHD+ · Deep Bioluminescence",
    creator: "@3dworld",
    creatorSlug: "3dworld",
    creatorInitial: "3",
    creatorAccent: "from-cyan-400 to-blue-600",
    creatorVerified: true,
    tags: ["3D", "Nature"],
    resolution: "WQHD+ AMOLED",
    quality: "Gyro Parallax",
    device: "Pixel Material You",
    accentTone: "cyan",
    fpsLabel: "60 FPS",
    durationLabel: "0:16 loop",
    imageSrc: "/images/live-wallpapers/ocean-life.jpg",
    isPremium: true,
    priceInr: 79,
    likesCount: 8100,
    downloadsCount: 179200,
  },
  {
    id: "lw-cherry-blossom",
    isLiveDb: false,
    title: "Cherry Blossom",
    subtitle: "Fantasy · 4K 60fps · Petal Breeze",
    creator: "@pixelcraft",
    creatorSlug: "pixelcraft",
    creatorInitial: "P",
    creatorAccent: "from-pink-400 to-fuchsia-600",
    creatorVerified: true,
    tags: ["Fantasy", "Anime", "Nature"],
    resolution: "4K 60fps",
    quality: "OLED Loop",
    device: "Universal Android",
    accentTone: "rose",
    fpsLabel: "60 FPS",
    durationLabel: "0:12 loop",
    imageSrc: "/images/live-wallpapers/cherry-blossom.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 11400,
    downloadsCount: 245700,
  },
  {
    id: "lw-orbital-horizon",
    isLiveDb: false,
    title: "Orbital Horizon",
    subtitle: "Space · 4K 60fps · Cosmic Dawn",
    creator: "@spacecore",
    creatorSlug: "spacecore",
    creatorInitial: "S",
    creatorAccent: "from-indigo-400 to-cyan-500",
    creatorVerified: true,
    tags: ["Space", "Sci-Fi"],
    resolution: "4K 60fps",
    quality: "OLED Loop",
    device: "Universal Android",
    accentTone: "indigo",
    fpsLabel: "60 FPS",
    durationLabel: "0:14 loop",
    imageSrc: "/images/live-wallpapers/hero-cosmos.jpg",
    isPremium: true,
    priceInr: 89,
    likesCount: 8400,
    downloadsCount: 194300,
  },
  {
    id: "lw-cosmic-ribbons",
    isLiveDb: false,
    title: "Cosmic Ribbons",
    subtitle: "Abstract · 120Hz · Fluid Waves",
    creator: "@neonarts",
    creatorSlug: "neonarts",
    creatorInitial: "N",
    creatorAccent: "from-fuchsia-500 to-cyan-500",
    creatorVerified: true,
    tags: ["Abstract"],
    resolution: "FHD+ 120Hz",
    quality: "Ultra Fluid",
    device: "Samsung One UI",
    accentTone: "violet",
    fpsLabel: "120 Hz",
    durationLabel: "0:10 loop",
    imageSrc: "/images/landing/cosmic-waves.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 6900,
    downloadsCount: 158400,
  },
  {
    id: "lw-cyber-hangar",
    isLiveDb: false,
    title: "Cyber Hangar",
    subtitle: "Sci-Fi · 4K 60fps · Thruster Idle",
    creator: "@techvibes",
    creatorSlug: "techvibes",
    creatorInitial: "T",
    creatorAccent: "from-violet-500 to-cyan-500",
    creatorVerified: true,
    tags: ["Sci-Fi", "3D"],
    resolution: "4K 60fps",
    quality: "HDR10+",
    device: "Xiaomi HyperOS",
    accentTone: "cyan",
    fpsLabel: "60 FPS",
    durationLabel: "0:12 loop",
    imageSrc: "/images/live-wallpapers/tile-scifi.jpg",
    isPremium: true,
    priceInr: 69,
    likesCount: 6100,
    downloadsCount: 141200,
  },
  {
    id: "lw-enchanted-keep",
    isLiveDb: false,
    title: "Enchanted Keep",
    subtitle: "Fantasy · WQHD+ · Fireflies",
    creator: "@fantasyworld",
    creatorSlug: "fantasyworld",
    creatorInitial: "F",
    creatorAccent: "from-blue-500 to-purple-600",
    creatorVerified: true,
    tags: ["Fantasy"],
    resolution: "WQHD+ AMOLED",
    quality: "Gyro Parallax",
    device: "Pixel Material You",
    accentTone: "indigo",
    fpsLabel: "60 FPS",
    durationLabel: "0:15 loop",
    imageSrc: "/images/live-wallpapers/tile-fantasy.jpg",
    isPremium: false,
    priceInr: 0,
    likesCount: 7700,
    downloadsCount: 189500,
  },
  {
    id: "lw-glass-cubes",
    isLiveDb: false,
    title: "Prism Gravity",
    subtitle: "3D · 120Hz · Zero-G Crystals",
    creator: "@3dworld",
    creatorSlug: "3dworld",
    creatorInitial: "3",
    creatorAccent: "from-cyan-400 to-blue-600",
    creatorVerified: true,
    tags: ["3D", "Abstract"],
    resolution: "FHD+ 120Hz",
    quality: "Ultra Fluid",
    device: "Universal Android",
    accentTone: "cyan",
    fpsLabel: "120 Hz",
    durationLabel: "0:11 loop",
    imageSrc: "/images/themes/glass-cubes.jpg",
    isPremium: true,
    priceInr: 59,
    likesCount: 6500,
    downloadsCount: 152800,
  },
];

export function mapPublicLiveWallpaperToCatalogItem(
  row: PublicCategoryContentItem,
): CatalogLiveWallpaperItem {
  const handle = row.creator_username?.trim()
    ? `@${row.creator_username.trim()}`
    : row.creator_display_name?.trim() || "@creator";
  const slug = row.creator_username?.trim() || row.creator_id;
  const fallbackPool = [
    "/images/live-wallpapers/moonlit-lake.jpg",
    "/images/live-wallpapers/digital-tunnel.jpg",
    "/images/live-wallpapers/cherry-blossom.jpg",
    "/images/live-wallpapers/space-explorer.jpg",
  ];
  const seed = Math.abs(
    row.id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7),
  );

  return {
    id: row.id,
    isLiveDb: true,
    title: row.title || "Community Live Loop",
    subtitle: `${row.style?.trim() || "4K 60fps"} · Community Live`,
    creator: handle,
    creatorSlug: slug,
    creatorInitial: handle.replace(/^@/, "").slice(0, 1).toUpperCase() || "V",
    creatorAccent: "from-fuchsia-500 to-purple-600",
    creatorVerified: Boolean(row.creator_verified),
    tags: ["Abstract", "Nature"],
    resolution: "4K 60fps",
    quality: "OLED Loop",
    device: "Universal Android",
    accentTone: "violet",
    fpsLabel: "60 FPS",
    durationLabel: "0:12 loop",
    imageSrc: fallbackPool[seed % fallbackPool.length],
    isPremium: !row.is_free,
    priceInr: Number(row.price_inr ?? 0),
    likesCount: Number(row.likes_count ?? 0),
    downloadsCount: Number(row.downloads_count ?? 0),
  };
}
