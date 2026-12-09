import type { PublicWallpaper } from "@/lib/public-wallpapers";

export type WallpaperTagKey =
  | "All"
  | "Nature"
  | "Abstract"
  | "Minimal"
  | "Anime"
  | "Space"
  | "City"
  | "Animals"
  | "Cars"
  | "AMOLED"
  | "Cyberpunk"
  | "3D Art";

export type ResolutionFilter = "all" | "4K UHD" | "2K QHD" | "Full HD";
export type OrientationFilter = "all" | "Portrait" | "Landscape" | "Square";
export type TypeFilter = "all" | "Static 4K" | "AMOLED" | "Live";
export type TierFilter = "all" | "free" | "premium";
export type SortOption = "trending" | "downloads" | "likes" | "latest" | "price-low";
export type ColorTone = "all" | "purple" | "cyan" | "sunset" | "emerald" | "obsidian";

export type CatalogWallpaperItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  creator: string;
  creatorSlug: string;
  creatorId?: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tag: Exclude<WallpaperTagKey, "All">;
  resolution: Exclude<ResolutionFilter, "all">;
  orientation: Exclude<OrientationFilter, "all">;
  type: Exclude<TypeFilter, "all">;
  colorTone: Exclude<ColorTone, "all">;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
  imageSrc: string;
};

export type CreatorProfileMeta = {
  slug: string;
  handle: string;
  displayName: string;
  bio: string;
  location: string;
  accent: string;
  verified: boolean;
  followersLabel: string;
};

export const CREATOR_DIRECTORY: Record<string, CreatorProfileMeta> = {
  wildlooks: {
    slug: "wildlooks",
    handle: "@wildlooks",
    displayName: "Wildlooks Studio",
    bio: "Atmospheric forests, alpine waterfalls, and lush 4K nature scenes tuned for OLED screens.",
    location: "Vancouver, Canada",
    accent: "from-emerald-400 to-teal-500",
    verified: true,
    followersLabel: "42.8K",
  },
  spaceart: {
    slug: "spaceart",
    handle: "@spaceart",
    displayName: "SpaceArt Visuals",
    bio: "Cyber skylines, AMOLED neon reflections, and deep-cosmos compositions.",
    location: "Tokyo, Japan",
    accent: "from-fuchsia-500 to-indigo-500",
    verified: true,
    followersLabel: "36.1K",
  },
  naturearts: {
    slug: "naturearts",
    handle: "@naturearts",
    displayName: "NatureArts Collective",
    bio: "Vivid twilight mountain ridges, golden hour skies, and serene ultra-HD landscapes.",
    location: "Zurich, Switzerland",
    accent: "from-orange-400 to-pink-500",
    verified: true,
    followersLabel: "51.4K",
  },
  designhub: {
    slug: "designhub",
    handle: "@designhub",
    displayName: "DesignHub Lab",
    bio: "High-contrast aurora gradients and animated live wallpapers engineered for Android.",
    location: "Reykjavik, Iceland",
    accent: "from-cyan-400 to-violet-500",
    verified: true,
    followersLabel: "29.5K",
  },
  animeworld: {
    slug: "animeworld",
    handle: "@animeworld",
    displayName: "AnimeWorld Art",
    bio: "Dreamy anime twilight horizons, cinematic silhouettes, and starry night skies.",
    location: "Kyoto, Japan",
    accent: "from-purple-500 to-rose-500",
    verified: true,
    followersLabel: "64.0K",
  },
  pixelverse: {
    slug: "pixelverse",
    handle: "@pixelverse",
    displayName: "Pixelverse Studio",
    bio: "True-black AMOLED cosmic galaxies, spiral nebulae, and glowing synthwave worlds.",
    location: "Bengaluru, India",
    accent: "from-violet-500 to-fuchsia-600",
    verified: true,
    followersLabel: "38.9K",
  },
  uiworks: {
    slug: "uiworks",
    handle: "@uiworks",
    displayName: "UIWorks",
    bio: "Smooth liquid prism glassmorphism and desktop/tablet ultra-wide backdrops.",
    location: "Berlin, Germany",
    accent: "from-pink-500 to-blue-500",
    verified: false,
    followersLabel: "19.2K",
  },
  monolith: {
    slug: "monolith",
    handle: "@monolith",
    displayName: "Monolith Minimal",
    bio: "Clean architectural geometry, obsidian textures, and distraction-free setups.",
    location: "Stockholm, Sweden",
    accent: "from-slate-400 to-violet-500",
    verified: true,
    followersLabel: "22.7K",
  },
  cyberlab: {
    slug: "cyberlab",
    handle: "@cyberlab",
    displayName: "CyberLab",
    bio: "Dark streetwear cyberpunk portraits and ultraviolet neon glow editions.",
    location: "Seoul, South Korea",
    accent: "from-fuchsia-500 to-cyan-500",
    verified: true,
    followersLabel: "27.4K",
  },
  wavecraft: {
    slug: "wavecraft",
    handle: "@wavecraft",
    displayName: "WaveCraft 3D",
    bio: "Flowing spectral ribbons and dynamic parallax 3D shader visuals.",
    location: "Austin, USA",
    accent: "from-cyan-400 to-pink-500",
    verified: false,
    followersLabel: "15.8K",
  },
  nightfall: {
    slug: "nightfall",
    handle: "@nightfall",
    displayName: "Nightfall AMOLED",
    bio: "Battery-friendly true black crescents, meteor showers, and midnight palettes.",
    location: "Osaka, Japan",
    accent: "from-indigo-400 to-purple-500",
    verified: false,
    followersLabel: "14.3K",
  },
  starlit: {
    slug: "starlit",
    handle: "@starlit",
    displayName: "Starlit Renders",
    bio: "Deep cosmic monoliths and serene minimal landscapes built for AMOLED displays.",
    location: "Toronto, Canada",
    accent: "from-violet-400 to-slate-600",
    verified: false,
    followersLabel: "11.9K",
  },
  miuithemes: {
    slug: "miuithemes",
    handle: "@miuithemes",
    displayName: "MIUI Themes Lab",
    bio: "Bold MIUI & HyperOS themes crafted with warm twilight gradients and custom icon suites.",
    location: "Singapore",
    accent: "from-amber-400 to-orange-600",
    verified: true,
    followersLabel: "78.4K",
  },
  minimalui: {
    slug: "minimalui",
    handle: "@minimalui",
    displayName: "Minimal UI Studio",
    bio: "Clean Android & Pixel themes focused on typography, daylight clarity, and balanced spacing.",
    location: "Copenhagen, Denmark",
    accent: "from-slate-400 to-zinc-600",
    verified: true,
    followersLabel: "54.2K",
  },
  glassify: {
    slug: "glassify",
    handle: "@glassify",
    displayName: "Glassify Design",
    bio: "Translucent glassmorphism icon packs, HyperOS themes, and frosted widget kits.",
    location: "Amsterdam, Netherlands",
    accent: "from-cyan-400 to-purple-500",
    verified: true,
    followersLabel: "47.6K",
  },
  animecraft: {
    slug: "animecraft",
    handle: "@animecraft",
    displayName: "AnimeCraft Studio",
    bio: "Vibrant anime Android setups, dynamic crimson lock screens, and custom themed icons.",
    location: "Osaka, Japan",
    accent: "from-rose-500 to-violet-600",
    verified: true,
    followersLabel: "89.1K",
  },
  darkmode: {
    slug: "darkmode",
    handle: "@darkmode",
    displayName: "DarkMode Collective",
    bio: "True-black AMOLED MIUI and Android themes engineered for eye comfort and battery savings.",
    location: "Berlin, Germany",
    accent: "from-indigo-500 to-purple-700",
    verified: true,
    followersLabel: "61.3K",
  },
  iconcraft: {
    slug: "iconcraft",
    handle: "@iconcraft",
    displayName: "IconCraft Lab",
    bio: "Crisp neon-line, adaptive cyber, and dark minimal icon packs engineered for Android launchers.",
    location: "Toronto, Canada",
    accent: "from-cyan-400 to-fuchsia-600",
    verified: true,
    followersLabel: "74.5K",
  },
  pixeldesign: {
    slug: "pixeldesign",
    handle: "@pixeldesign",
    displayName: "PixelDesign Studio",
    bio: "Frosted translucent Glass Pro icons, luminous gradients, and cohesive home-screen icon suites.",
    location: "San Francisco, USA",
    accent: "from-sky-400 to-purple-500",
    verified: true,
    followersLabel: "62.8K",
  },
  "3dicons": {
    slug: "3dicons",
    handle: "@3dicons",
    displayName: "3DIcons Studio",
    bio: "Tactile, glossy 3D soft candy icons crafted with studio lighting and depth highlights.",
    location: "Seoul, South Korea",
    accent: "from-emerald-400 to-indigo-500",
    verified: true,
    followersLabel: "58.9K",
  },
  animeicons: {
    slug: "animeicons",
    handle: "@animeicons",
    displayName: "AnimeIcons Guild",
    bio: "Hand-illustrated anime fan-art crests, ninja emblems, and stylized character app icon packs.",
    location: "Osaka, Japan",
    accent: "from-rose-500 to-amber-500",
    verified: true,
    followersLabel: "94.2K",
  },
  darkicons: {
    slug: "darkicons",
    handle: "@darkicons",
    displayName: "DarkIcons Luxury",
    bio: "Obsidian gold, true matte OLED, and minimalist executive icon suites for Samsung & Pixel.",
    location: "London, UK",
    accent: "from-amber-400 to-yellow-700",
    verified: true,
    followersLabel: "49.1K",
  },
};

export const CURATED_WALLPAPERS: readonly CatalogWallpaperItem[] = [
  {
    id: "wp-wildlooks-falls",
    isLiveDb: false,
    title: "Emerald Cascade",
    creator: "@wildlooks",
    creatorSlug: "wildlooks",
    creatorInitial: "W",
    creatorAccent: "from-emerald-400 to-teal-500",
    creatorVerified: true,
    tag: "Nature",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "Static 4K",
    colorTone: "emerald",
    isPremium: false,
    priceInr: 0,
    likesCount: 4200,
    downloadsCount: 128400,
    imageSrc: "/images/landing/forest-mist.jpg",
  },
  {
    id: "wp-spaceart-skyline",
    isLiveDb: false,
    title: "Neon Metropolis",
    creator: "@spaceart",
    creatorSlug: "spaceart",
    creatorInitial: "S",
    creatorAccent: "from-fuchsia-500 to-indigo-500",
    creatorVerified: true,
    tag: "City",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "AMOLED",
    colorTone: "purple",
    isPremium: true,
    priceInr: 49,
    likesCount: 3800,
    downloadsCount: 92100,
    imageSrc: "/images/landing/neon-city.jpg",
  },
  {
    id: "wp-naturearts-peaks",
    isLiveDb: false,
    title: "Sunset Peaks 4K",
    creator: "@naturearts",
    creatorSlug: "naturearts",
    creatorInitial: "N",
    creatorAccent: "from-orange-400 to-pink-500",
    creatorVerified: true,
    tag: "Nature",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "Static 4K",
    colorTone: "sunset",
    isPremium: false,
    priceInr: 0,
    likesCount: 5100,
    downloadsCount: 76300,
    imageSrc: "/images/landing/sunset-peaks.jpg",
  },
  {
    id: "wp-designhub-aurora",
    isLiveDb: false,
    title: "Polar Aurora Glow",
    creator: "@designhub",
    creatorSlug: "designhub",
    creatorInitial: "D",
    creatorAccent: "from-cyan-400 to-violet-500",
    creatorVerified: true,
    tag: "Nature",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "Live",
    colorTone: "cyan",
    isPremium: true,
    priceInr: 79,
    likesCount: 4700,
    downloadsCount: 64900,
    imageSrc: "/images/landing/aurora-peaks.jpg",
  },
  {
    id: "wp-animeworld-dusk",
    isLiveDb: false,
    title: "Horizon Breeze",
    creator: "@animeworld",
    creatorSlug: "animeworld",
    creatorInitial: "A",
    creatorAccent: "from-purple-500 to-rose-500",
    creatorVerified: true,
    tag: "Anime",
    resolution: "2K QHD",
    orientation: "Portrait",
    type: "Static 4K",
    colorTone: "sunset",
    isPremium: false,
    priceInr: 0,
    likesCount: 6900,
    downloadsCount: 58700,
    imageSrc: "/images/landing/anime-world.jpg",
  },
  {
    id: "wp-pixelverse-galaxy",
    isLiveDb: false,
    title: "Spiral Nebula",
    creator: "@pixelverse",
    creatorSlug: "pixelverse",
    creatorInitial: "P",
    creatorAccent: "from-violet-500 to-fuchsia-600",
    creatorVerified: true,
    tag: "Space",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "AMOLED",
    colorTone: "purple",
    isPremium: true,
    priceInr: 99,
    likesCount: 3400,
    downloadsCount: 42800,
    imageSrc: "/images/landing/dark-galaxy.jpg",
  },
  {
    id: "wp-abstract-fluid",
    isLiveDb: false,
    title: "Fluid Prism Waves",
    creator: "@uiworks",
    creatorSlug: "uiworks",
    creatorInitial: "U",
    creatorAccent: "from-pink-500 to-blue-500",
    creatorVerified: false,
    tag: "Abstract",
    resolution: "4K UHD",
    orientation: "Landscape",
    type: "Static 4K",
    colorTone: "purple",
    isPremium: false,
    priceInr: 0,
    likesCount: 2900,
    downloadsCount: 34200,
    imageSrc: "/images/landing/hyperos-theme.jpg",
  },
  {
    id: "wp-minimal-cube",
    isLiveDb: false,
    title: "Obsidian Crystal",
    creator: "@monolith",
    creatorSlug: "monolith",
    creatorInitial: "M",
    creatorAccent: "from-slate-400 to-violet-500",
    creatorVerified: true,
    tag: "Minimal",
    resolution: "4K UHD",
    orientation: "Square",
    type: "AMOLED",
    colorTone: "obsidian",
    isPremium: false,
    priceInr: 0,
    likesCount: 2400,
    downloadsCount: 28900,
    imageSrc: "/images/landing/dark-setups.jpg",
  },
  {
    id: "wp-cyber-hood",
    isLiveDb: false,
    title: "Phantom Neon",
    creator: "@cyberlab",
    creatorSlug: "cyberlab",
    creatorInitial: "C",
    creatorAccent: "from-fuchsia-500 to-cyan-500",
    creatorVerified: true,
    tag: "Cyberpunk",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "AMOLED",
    colorTone: "obsidian",
    isPremium: true,
    priceInr: 59,
    likesCount: 3100,
    downloadsCount: 24600,
    imageSrc: "/images/landing/cyber-phone-art.jpg",
  },
  {
    id: "wp-cosmic-waves",
    isLiveDb: false,
    title: "Spectrum Ribbon",
    creator: "@wavecraft",
    creatorSlug: "wavecraft",
    creatorInitial: "W",
    creatorAccent: "from-cyan-400 to-pink-500",
    creatorVerified: false,
    tag: "3D Art",
    resolution: "4K UHD",
    orientation: "Landscape",
    type: "Live",
    colorTone: "cyan",
    isPremium: false,
    priceInr: 0,
    likesCount: 1950,
    downloadsCount: 18500,
    imageSrc: "/images/landing/cosmic-waves.jpg",
  },
  {
    id: "wp-amoled-nightsky",
    isLiveDb: false,
    title: "Crescent Meteor",
    creator: "@nightfall",
    creatorSlug: "nightfall",
    creatorInitial: "N",
    creatorAccent: "from-indigo-400 to-purple-500",
    creatorVerified: false,
    tag: "AMOLED",
    resolution: "Full HD",
    orientation: "Portrait",
    type: "AMOLED",
    colorTone: "obsidian",
    isPremium: false,
    priceInr: 0,
    likesCount: 2100,
    downloadsCount: 15800,
    imageSrc: "/images/landing/anime-night.jpg",
  },
  {
    id: "wp-minimal-stage",
    isLiveDb: false,
    title: "Stellar Monolith",
    creator: "@starlit",
    creatorSlug: "starlit",
    creatorInitial: "S",
    creatorAccent: "from-violet-400 to-slate-600",
    creatorVerified: false,
    tag: "Minimal",
    resolution: "2K QHD",
    orientation: "Landscape",
    type: "Static 4K",
    colorTone: "obsidian",
    isPremium: false,
    priceInr: 0,
    likesCount: 1700,
    downloadsCount: 14100,
    imageSrc: "/images/landing/hero-stage.jpg",
  },
  {
    id: "wp-wildlooks-mist",
    isLiveDb: false,
    title: "Alpine Mist Ridge",
    creator: "@wildlooks",
    creatorSlug: "wildlooks",
    creatorInitial: "W",
    creatorAccent: "from-emerald-400 to-teal-500",
    creatorVerified: true,
    tag: "Nature",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "Static 4K",
    colorTone: "emerald",
    isPremium: true,
    priceInr: 39,
    likesCount: 1640,
    downloadsCount: 12900,
    imageSrc: "/images/landing/aurora-peaks.jpg",
  },
  {
    id: "wp-spaceart-drift",
    isLiveDb: false,
    title: "Cyber Drift GT",
    creator: "@spaceart",
    creatorSlug: "spaceart",
    creatorInitial: "S",
    creatorAccent: "from-fuchsia-500 to-indigo-500",
    creatorVerified: true,
    tag: "Cars",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "AMOLED",
    colorTone: "purple",
    isPremium: true,
    priceInr: 69,
    likesCount: 2380,
    downloadsCount: 11400,
    imageSrc: "/images/landing/neon-city.jpg",
  },
  {
    id: "wp-naturearts-wolf",
    isLiveDb: false,
    title: "Timberland Spirit",
    creator: "@naturearts",
    creatorSlug: "naturearts",
    creatorInitial: "N",
    creatorAccent: "from-orange-400 to-pink-500",
    creatorVerified: true,
    tag: "Animals",
    resolution: "2K QHD",
    orientation: "Portrait",
    type: "Static 4K",
    colorTone: "emerald",
    isPremium: false,
    priceInr: 0,
    likesCount: 1890,
    downloadsCount: 9800,
    imageSrc: "/images/landing/forest-mist.jpg",
  },
  {
    id: "wp-designhub-eclipse",
    isLiveDb: false,
    title: "Ultraviolet Core",
    creator: "@designhub",
    creatorSlug: "designhub",
    creatorInitial: "D",
    creatorAccent: "from-cyan-400 to-violet-500",
    creatorVerified: true,
    tag: "Space",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "Live",
    colorTone: "purple",
    isPremium: true,
    priceInr: 89,
    likesCount: 2050,
    downloadsCount: 8700,
    imageSrc: "/images/landing/dark-galaxy.jpg",
  },
  {
    id: "wp-animeworld-comet",
    isLiveDb: false,
    title: "Starfall Sanctuary",
    creator: "@animeworld",
    creatorSlug: "animeworld",
    creatorInitial: "A",
    creatorAccent: "from-purple-500 to-rose-500",
    creatorVerified: true,
    tag: "Anime",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "Static 4K",
    colorTone: "sunset",
    isPremium: false,
    priceInr: 0,
    likesCount: 2640,
    downloadsCount: 7900,
    imageSrc: "/images/landing/anime-night.jpg",
  },
  {
    id: "wp-pixelverse-synth",
    isLiveDb: false,
    title: "Velvet Horizon",
    creator: "@pixelverse",
    creatorSlug: "pixelverse",
    creatorInitial: "P",
    creatorAccent: "from-violet-500 to-fuchsia-600",
    creatorVerified: true,
    tag: "Abstract",
    resolution: "4K UHD",
    orientation: "Portrait",
    type: "AMOLED",
    colorTone: "cyan",
    isPremium: false,
    priceInr: 0,
    likesCount: 1420,
    downloadsCount: 6400,
    imageSrc: "/images/landing/cosmic-waves.jpg",
  },
];

export function mapStyleToTag(
  style: string | null,
): Exclude<WallpaperTagKey, "All"> {
  const s = (style ?? "").toLowerCase();
  if (s.includes("nature")) return "Nature";
  if (s.includes("abstract")) return "Abstract";
  if (s.includes("minimal")) return "Minimal";
  if (s.includes("anime")) return "Anime";
  if (s.includes("space")) return "Space";
  if (s.includes("city")) return "City";
  if (s.includes("animal")) return "Animals";
  if (s.includes("car")) return "Cars";
  if (s.includes("amoled") || s.includes("dark")) return "AMOLED";
  if (s.includes("cyber") || s.includes("neon")) return "Cyberpunk";
  return "Abstract";
}

function normalizeResolution(
  resolution: string | null,
): Exclude<ResolutionFilter, "all"> {
  if (!resolution) return "4K UHD";
  const r = resolution.toLowerCase();
  if (r.includes("1080") || r.includes("full")) return "Full HD";
  if (r.includes("1440") || r.includes("2k") || r.includes("qhd")) return "2K QHD";
  return "4K UHD";
}

export function formatCompactCount(value: number): string {
  if (value >= 1_000_000) {
    return `${(value / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (value >= 1_000) {
    return `${(value / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(value);
}

export function mapPublicWallpaperToCatalogItem(
  w: PublicWallpaper,
): CatalogWallpaperItem {
  const rawHandle = w.creator_username?.trim();
  const displayName = w.creator_display_name?.trim();
  const creatorLabel = rawHandle
    ? `@${rawHandle}`
    : displayName || "@creator";
  const creatorSlug = rawHandle || w.creator_id;
  const initialSource = rawHandle || displayName || w.title;

  return {
    id: w.id,
    isLiveDb: true,
    title: w.title,
    creator: creatorLabel,
    creatorSlug,
    creatorId: w.creator_id,
    creatorInitial: initialSource.slice(0, 1).toUpperCase() || "V",
    creatorAccent: "from-violet-500 to-cyan-500",
    creatorVerified: Boolean(w.creator_verified),
    tag: mapStyleToTag(w.style),
    resolution: normalizeResolution(w.resolution),
    orientation: "Portrait",
    type: w.style === "AMOLED" || w.style === "Dark" ? "AMOLED" : "Static 4K",
    colorTone: w.style === "AMOLED" || w.style === "Dark" ? "obsidian" : "purple",
    isPremium: !w.is_free,
    priceInr: w.price_inr,
    likesCount: w.likes_count,
    downloadsCount: w.downloads_count,
    imageSrc: `/api/wallpapers/${w.id}/image`,
  };
}
