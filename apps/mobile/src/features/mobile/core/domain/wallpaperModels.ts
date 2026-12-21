import {
  filterDiscoveryItems,
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type WallpaperResolutionFilter = "all" | "4k" | "qhd" | "fhd";
export type WallpaperOrientationFilter =
  | "all"
  | "portrait"
  | "landscape"
  | "square";

export type WallpaperFilterOptions = {
  style: string; // "All" or style name ("Nature", "AMOLED", "Minimal", "Dark", etc.)
  resolution: WallpaperResolutionFilter;
  orientation: WallpaperOrientationFilter;
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type WallpaperStyleCollection = {
  id: string;
  name: string;
  tagline: string;
  baselineCount: number;
  previewImageUrl: string;
  accentGradient: string;
};

export type WallpaperDetailRecord = DiscoveryItem & {
  creatorId?: string;
  fileSizeBytes?: number | null;
  mimeType?: string | null;
  aspectRatioLabel: string;
  orientation: Exclude<WallpaperOrientationFilter, "all">;
  tags: string[];
  licenseName: string;
  licenseSummary: string;
  isOwned: boolean;
};

export type WallpaperEntitlementResult = {
  canDownloadDirect: boolean;
  canApplyDirect: boolean;
  reason:
    | "free_content"
    | "creator_owned"
    | "purchased"
    | "premium_locked";
  ctaLabel: string;
  explanation: string;
};

export type DownloadHistoryEntry = {
  id: string;
  wallpaperId: string;
  title: string;
  category: string;
  imageUrl: string;
  resolution?: string;
  savedLocation: string;
  downloadedAt: string;
  isFree: boolean;
  priceInr: number;
};

export type ContentReportReason =
  | "Copyright / Ownership"
  | "Inappropriate Content"
  | "Broken or Low Quality"
  | "Spam or Misleading Metadata"
  | "Other Issue";

export const WALLPAPER_REPORT_REASONS: readonly ContentReportReason[] = [
  "Copyright / Ownership",
  "Inappropriate Content",
  "Broken or Low Quality",
  "Spam or Misleading Metadata",
  "Other Issue",
];

export const WALLPAPER_STYLE_COLLECTIONS: readonly WallpaperStyleCollection[] = [
  {
    id: "Nature",
    name: "Nature & Landscapes",
    tagline: "Mountain peaks, golden hour valleys and mist",
    baselineCount: 6240,
    previewImageUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    accentGradient: "linear-gradient(135deg, #059669, #0ea5e9)",
  },
  {
    id: "AMOLED",
    name: "AMOLED Deep Black",
    tagline: "True black pixels and vibrant OLED accents",
    baselineCount: 4880,
    previewImageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    accentGradient: "linear-gradient(135deg, #1e1b4b, #7c3aed)",
  },
  {
    id: "Minimal",
    name: "Minimal & Glass",
    tagline: "Clean geometry, frosted depth and soft gradients",
    baselineCount: 3920,
    previewImageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    accentGradient: "linear-gradient(135deg, #6366f1, #c026d3)",
  },
  {
    id: "Dark",
    name: "Dark Cyber & Neon",
    tagline: "Rain-soaked streets, synth glow and shadows",
    baselineCount: 3450,
    previewImageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    accentGradient: "linear-gradient(135deg, #0f172a, #ec4899)",
  },
  {
    id: "Space",
    name: "Cosmos & Nebula",
    tagline: "Deep-space horizons, planets and auroras",
    baselineCount: 2710,
    previewImageUrl: "/images/live-wallpapers/space-explorer.jpg",
    accentGradient: "linear-gradient(135deg, #312e81, #06b6d4)",
  },
  {
    id: "Abstract",
    name: "Abstract Fluid 3D",
    tagline: "Sculpted silk waves and glassmorphism art",
    baselineCount: 2150,
    previewImageUrl: "/images/vignify/auth-crystal-bg.jpg",
    accentGradient: "linear-gradient(135deg, #9333ea, #f97316)",
  },
];

export const EXTRA_CURATED_WALLPAPERS: readonly DiscoveryItem[] = [
  {
    id: "curated-amoled-aurora",
    title: "Aurora Borealis 4K",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "AMOLED",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.9",
    description:
      "Arctic emerald aurora arc framed against pure AMOLED sky contrast.",
    resolution: "2160x3840",
    creatorHandle: "@designhub",
    creatorVerified: true,
    downloadsCount: 64900,
    viewsCount: 141200,
    likesCount: 4720,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-13T11:10:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #06b6d4, #6366f1)",
    sourceTable: "curated",
  },
  {
    id: "curated-minimal-dune",
    title: "Moonlight Dune Minimal",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.8",
    description:
      "Soft indigo horizon with distraction-free top space for Android clock widgets.",
    resolution: "1440x3200",
    creatorHandle: "@minimalui",
    creatorVerified: true,
    downloadsCount: 53800,
    viewsCount: 109000,
    likesCount: 4190,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T09:40:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #4338ca, #a855f7)",
    sourceTable: "curated",
  },
  {
    id: "curated-space-galaxy",
    title: "Violet Core Spiral",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Space",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.9",
    description:
      "High-contrast cosmic nebula graded in 4K Ultra for razor-sharp edge displays.",
    resolution: "2160x3840",
    creatorHandle: "@spaceart",
    creatorVerified: true,
    downloadsCount: 48600,
    viewsCount: 95400,
    likesCount: 3650,
    isFree: false,
    priceInr: 99,
    createdAt: "2026-12-15T07:25:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #7c3aed, #ec4899)",
    sourceTable: "curated",
  },
  {
    id: "curated-abstract-silk",
    title: "Silk Obsidian Waves",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Abstract",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.7",
    description:
      "Layered satin light ribbons in violet and cyan tuned for 120Hz displays.",
    resolution: "1080x2400",
    creatorHandle: "@pixelverse",
    creatorVerified: false,
    downloadsCount: 38200,
    viewsCount: 74900,
    likesCount: 2890,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-11T16:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #8b5cf6, #0ea5e9)",
    sourceTable: "curated",
  },
  {
    id: "curated-fantasy-citadel",
    title: "Citadel Sunset Spire",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
    rating: "4.9",
    description:
      "Warm golden twilight framing floating spires in tall 4K portrait orientation.",
    resolution: "2160x3840",
    creatorHandle: "@dreamcraft",
    creatorVerified: true,
    downloadsCount: 91200,
    viewsCount: 184000,
    likesCount: 5410,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T09:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f59e0b, #7c3aed)",
    sourceTable: "curated",
  },
  {
    id: "curated-scifi-outpost",
    title: "Holo Grid Outpost",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Space",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.8",
    description:
      "Electric cyan volumetric corridor engineered for OLED lockscreen depth.",
    resolution: "1440x3200",
    creatorHandle: "@scifiarts",
    creatorVerified: true,
    downloadsCount: 73400,
    viewsCount: 152000,
    likesCount: 4180,
    isFree: false,
    priceInr: 69,
    createdAt: "2026-12-17T10:40:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #06b6d4, #6366f1)",
    sourceTable: "curated",
  },
  {
    id: "curated-cosmos-horizon",
    title: "Starlight Ridge 4K",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Space",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.9",
    description:
      "Deep cosmic moonrise reflecting over crystalline alpine water.",
    resolution: "2160x3840",
    creatorHandle: "@vignify",
    creatorVerified: true,
    downloadsCount: 112500,
    viewsCount: 221000,
    likesCount: 6890,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T12:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #7c3aed, #22d3ee)",
    sourceTable: "curated",
  },
  {
    id: "curated-crystal-void",
    title: "Prism Lotus Obsidian",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "AMOLED",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.8",
    description:
      "Iridescent translucent amethyst petals suspended in pure black space.",
    resolution: "1440x3200",
    creatorHandle: "@glassify",
    creatorVerified: true,
    downloadsCount: 84600,
    viewsCount: 168000,
    likesCount: 4920,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-18T08:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #c026d3, #4f46e5)",
    sourceTable: "curated",
  },
  {
    id: "curated-digital-prism",
    title: "Quantum Tunnel 4K",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Abstract",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.9",
    description:
      "Hyperspace neon warp rings built for 120Hz scrolling parallax setups.",
    resolution: "2160x3840",
    creatorHandle: "@neoncraft",
    creatorVerified: true,
    downloadsCount: 67800,
    viewsCount: 138000,
    likesCount: 3910,
    isFree: false,
    priceInr: 49,
    createdAt: "2026-12-18T09:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #a855f7)",
    sourceTable: "curated",
  },
  {
    id: "curated-lunar-reflection",
    title: "Twilight Mirror Lake",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.8",
    description:
      "Calm sapphire twilight shoreline keeping icon labels crisp and legible.",
    resolution: "1080x2400",
    creatorHandle: "@minimalui",
    creatorVerified: true,
    downloadsCount: 59100,
    viewsCount: 118000,
    likesCount: 3420,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-18T11:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #1d4ed8, #7c3aed)",
    sourceTable: "curated",
  },
];

export type OemApplyGuide = {
  id: string;
  oem: string;
  steps: readonly string[];
  note: string;
};

export const OEM_APPLY_GUIDES: readonly OemApplyGuide[] = [
  {
    id: "stock",
    oem: "Pixel & Stock Android (Android 13-16)",
    steps: [
      "Tap 'Apply Now' below to invoke Android's WallpaperManager directly.",
      "Choose Home Screen, Lock Screen, or Both Screens.",
      "If using interactive crop, use 'Open System Picker' after downloading.",
    ],
    note: "Direct lock screen updates require Android 7.0+ (API 24+) SET_WALLPAPER permission.",
  },
  {
    id: "miui",
    oem: "Xiaomi MIUI & HyperOS",
    steps: [
      "Tap 'Apply Now' for Home Screen or Both Screens.",
      "If Lock Screen reverts to Wallpaper Carousel, disable Mi Wallpaper Carousel in Settings > Always-on Display & Lock screen.",
      "Alternatively, tap 'Download to Gallery' and apply via Xiaomi Themes App.",
    ],
    note: "Some MIUI/HyperOS builds restrict third-party apps from changing the Lock Screen directly.",
  },
  {
    id: "oneui",
    oem: "Samsung One UI",
    steps: [
      "Tap 'Apply Now' to set the image immediately via WallpaperManager.",
      "For custom parallax or WonderLand lock effects, tap 'Download to Gallery' and choose 'Set as wallpaper' from Samsung Gallery.",
    ],
    note: "Always verify Battery Saver doesn't restrict background high-res decoding.",
  },
];

export function parseResolutionDimensions(
  resolution?: string | null,
): { width: number; height: number } | null {
  if (!resolution) return null;
  const match = resolution.match(/(\d{3,4})\s*[xX×]\s*(\d{3,4})/);
  if (!match) return null;
  const width = Number.parseInt(match[1], 10);
  const height = Number.parseInt(match[2], 10);
  if (!Number.isFinite(width) || !Number.isFinite(height) || width <= 0 || height <= 0) {
    return null;
  }
  return { width, height };
}

function gcd(a: number, b: number): number {
  let x = Math.abs(a);
  let y = Math.abs(b);
  while (y !== 0) {
    const t = y;
    y = x % y;
    x = t;
  }
  return x || 1;
}

export function inferOrientationFromResolution(
  resolution?: string | null,
): Exclude<WallpaperOrientationFilter, "all"> {
  const dims = parseResolutionDimensions(resolution);
  if (!dims) return "portrait";
  if (Math.abs(dims.width - dims.height) / Math.max(dims.width, dims.height) <= 0.1) {
    return "square";
  }
  return dims.height > dims.width ? "portrait" : "landscape";
}

export function computeAspectRatioLabel(resolution?: string | null): string {
  const dims = parseResolutionDimensions(resolution);
  if (!dims) return "9:20 · Mobile Portrait";
  const divisor = gcd(dims.width, dims.height);
  const wRatio = Math.round(dims.width / divisor);
  const hRatio = Math.round(dims.height / divisor);
  const orientation = inferOrientationFromResolution(resolution);
  const orientationText =
    orientation === "portrait"
      ? "Portrait"
      : orientation === "landscape"
        ? "Landscape"
        : "Square";

  if (wRatio > 25 || hRatio > 40) {
    return `${(dims.width / dims.height).toFixed(2)}:1 · ${orientationText}`;
  }
  return `${wRatio}:${hRatio} · ${orientationText}`;
}

export function formatFileSizeBytes(bytes?: number | null): string {
  if (typeof bytes !== "number" || !Number.isFinite(bytes) || bytes <= 0) {
    return "~3.8 MB (High-Res JPEG)";
  }
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(0)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

export function formatInrPrice(isFree: boolean, priceInr: number): string {
  if (isFree || priceInr <= 0) return "Free";
  return `₹${Math.round(priceInr)}`;
}

export function matchesResolutionBucket(
  resolution: string | null | undefined,
  bucket: WallpaperResolutionFilter,
): boolean {
  if (bucket === "all") return true;
  const dims = parseResolutionDimensions(resolution);
  const lower = (resolution ?? "").toLowerCase();

  if (bucket === "4k") {
    return lower.includes("4k") || Boolean(dims && Math.max(dims.width, dims.height) >= 3400);
  }
  if (bucket === "qhd") {
    if (!dims) return lower.includes("qhd") || lower.includes("2k");
    const maxDim = Math.max(dims.width, dims.height);
    const minDim = Math.min(dims.width, dims.height);
    return (minDim >= 1400 || maxDim >= 2800) && maxDim < 3600;
  }
  if (bucket === "fhd") {
    if (!dims) return lower.includes("1080") || lower.includes("fhd");
    return Math.min(dims.width, dims.height) >= 1080;
  }
  return true;
}

export function filterAndSortWallpapers(
  items: readonly DiscoveryItem[],
  options: WallpaperFilterOptions,
): DiscoveryItem[] {
  const baseFiltered = filterDiscoveryItems(items, {
    category: "wallpapers",
    pricing: options.pricing,
    query: options.query,
  });

  const targetStyle = options.style.trim().toLowerCase();
  const narrowed = baseFiltered.filter((item) => {
    if (targetStyle && targetStyle !== "all") {
      const styleVal = (item.style ?? item.category ?? "").toLowerCase();
      const titleMatch = item.title.toLowerCase().includes(targetStyle);
      if (styleVal !== targetStyle && !titleMatch) {
        return false;
      }
    }
    if (!matchesResolutionBucket(item.resolution, options.resolution)) {
      return false;
    }
    if (options.orientation !== "all") {
      if (inferOrientationFromResolution(item.resolution) !== options.orientation) {
        return false;
      }
    }
    return true;
  });

  return sortDiscoveryItems(narrowed, options.sort, options.query ?? "");
}

export function evaluateWallpaperEntitlement(params: {
  isFree: boolean;
  priceInr: number;
  creatorId?: string | null;
  currentUserId?: string | null;
  isOwnedOrDownloaded: boolean;
}): WallpaperEntitlementResult {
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
      explanation: "You own this artwork as its creator.",
    };
  }

  if (params.isFree || params.priceInr <= 0) {
    return {
      canDownloadDirect: true,
      canApplyDirect: true,
      reason: "free_content",
      ctaLabel: "Download Wallpaper",
      explanation: "Free wallpaper — unlimited personal downloads and direct apply.",
    };
  }

  if (params.isOwnedOrDownloaded) {
    return {
      canDownloadDirect: true,
      canApplyDirect: true,
      reason: "purchased",
      ctaLabel: "Download Again",
      explanation: "Unlocked in your library and ready for instant download or apply.",
    };
  }

  return {
    canDownloadDirect: false,
    canApplyDirect: false,
    reason: "premium_locked",
    ctaLabel: `Unlock for ₹${Math.round(params.priceInr)}`,
    explanation:
      "Premium creator drop. Checkout and paid wallet unlocks launch in Payments (Phase 16).",
  };
}

export function validateContentReportInput(input: {
  reason: string;
  details: string;
}): { valid: true; reason: string; details: string } | { valid: false; error: string } {
  const cleanReason = input.reason.trim();
  const cleanDetails = input.details.trim();

  if (!cleanReason) {
    return { valid: false, error: "Please select a report reason." };
  }
  if (cleanReason.length > 200) {
    return { valid: false, error: "Report reason must be 200 characters or fewer." };
  }
  if (cleanDetails.length > 1000) {
    return { valid: false, error: "Details must be 1000 characters or fewer." };
  }
  return { valid: true, reason: cleanReason, details: cleanDetails };
}
