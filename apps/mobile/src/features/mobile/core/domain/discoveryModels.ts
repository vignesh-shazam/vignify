import type { LiveWallpaper } from "@/lib/wallpapers";

export type DiscoveryCategorySlug =
  | "all"
  | "wallpapers"
  | "themes"
  | "icon-packs"
  | "ringtones"
  | "widgets"
  | "live-wallpapers"
  | "controls"
  | "collections";

export type ConcreteCategorySlug = Exclude<DiscoveryCategorySlug, "all">;

export type DiscoverySortMode = "featured" | "trending" | "latest" | "relevant";
export type DiscoveryPricingFilter = "all" | "free" | "premium";

export type DiscoveryItem = LiveWallpaper & {
  categorySlug: ConcreteCategorySlug;
  style?: string;
  creatorHandle: string;
  creatorVerified?: boolean;
  downloadsCount: number;
  viewsCount: number;
  likesCount: number;
  isFree: boolean;
  priceInr: number;
  createdAt: string;
  isLive: boolean;
  accentGradient?: string;
  sourceTable?: "wallpapers" | "content_items" | "curated";
};

export type MobileCategorySummary = {
  slug: ConcreteCategorySlug;
  name: string;
  shortLabel: string;
  description: string;
  baselineCount: number;
  liveCount: number;
  accentGradient: string;
  iconKey:
    | "image"
    | "layers"
    | "grid"
    | "music"
    | "widgets"
    | "play"
    | "sliders"
    | "collections";
};

export type FeaturedCollectionBanner = {
  id: string;
  title: string;
  subtitle: string;
  badge: string;
  ctaLabel: string;
  categorySlug: DiscoveryCategorySlug;
  query?: string;
  gradient: string;
  previewImageUrl: string;
  itemCountLabel: string;
};

export type NotificationCategory = "releases" | "likes" | "system";
export type NotificationFilterTab = "all" | NotificationCategory;

export type MobileNotificationTarget = {
  screen:
    | "explore"
    | "trending"
    | "latest"
    | "categories"
    | "search_results"
    | "saved";
  categorySlug?: DiscoveryCategorySlug;
  itemId?: string;
  query?: string;
};

export type MobileNotificationItem = {
  id: string;
  category: NotificationCategory;
  title: string;
  body: string;
  createdAt: string;
  isRead: boolean;
  source: "remote" | "system";
  target?: MobileNotificationTarget;
};

export const DISCOVERY_PAGE_SIZE = 10;
export const MAX_RECENT_SEARCHES = 10;
export const DISCOVERY_CACHE_MAX_AGE_MS = 1000 * 60 * 30; // 30 minutes

export const MOBILE_DISCOVERY_CATEGORIES: readonly MobileCategorySummary[] = [
  {
    slug: "wallpapers",
    name: "Wallpapers",
    shortLabel: "Wallpapers",
    description: "4K, AMOLED dark, nature and abstract backgrounds.",
    baselineCount: 25600,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #7c3aed, #c026d3)",
    iconKey: "image",
  },
  {
    slug: "themes",
    name: "Themes",
    shortLabel: "Themes",
    description: "Complete HyperOS, MIUI, One UI & AOSP visual packs.",
    baselineCount: 4800,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #6366f1, #8b5cf6)",
    iconKey: "layers",
  },
  {
    slug: "icon-packs",
    name: "Icons",
    shortLabel: "Icons",
    description: "Minimal frosted, neon and adaptive icon shapes.",
    baselineCount: 12300,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #06b6d4, #6366f1)",
    iconKey: "grid",
  },
  {
    slug: "ringtones",
    name: "Ringtones",
    shortLabel: "Ringtones",
    description: "Crisp synth chimes, cinematic risers and ambient alerts.",
    baselineCount: 3200,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    iconKey: "music",
  },
  {
    slug: "widgets",
    name: "Widgets",
    shortLabel: "Widgets",
    description: "Glass clock cards, weather tiles and battery rings.",
    baselineCount: 5100,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #3b82f6)",
    iconKey: "widgets",
  },
  {
    slug: "live-wallpapers",
    name: "Live Wallpapers",
    shortLabel: "Live",
    description: "Smooth 60fps looping depth scenes and cosmic shaders.",
    baselineCount: 2200,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #9333ea, #22d3ee)",
    iconKey: "play",
  },
  {
    slug: "controls",
    name: "Controls",
    shortLabel: "Controls",
    description: "Quick-settings toggles and translucent control centers.",
    baselineCount: 1400,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #14b8a6, #6366f1)",
    iconKey: "sliders",
  },
  {
    slug: "collections",
    name: "Collections",
    shortLabel: "Collections",
    description: "Curated multi-pack creator drops ready for one-tap setup.",
    baselineCount: 950,
    liveCount: 0,
    accentGradient: "linear-gradient(135deg, #d946ef, #f97316)",
    iconKey: "collections",
  },
];

export const FEATURED_COLLECTION_BANNERS: readonly FeaturedCollectionBanner[] =
  [
    {
      id: "featured-themes-drop",
      title: "New Themes Collection",
      subtitle:
        "Premium Glass, Obsidian & HyperOS themes crafted for clean OLED contrast.",
      badge: "Featured Collection",
      ctaLabel: "Explore Themes",
      categorySlug: "themes",
      gradient: "linear-gradient(135deg, #4c1d95 0%, #9333ea 52%, #0ea5e9 100%)",
      previewImageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
      itemCountLabel: "4,800+ packs",
    },
    {
      id: "featured-amoled-walls",
      title: "Midnight 4K Wallpapers",
      subtitle:
        "Deep blacks and crisp electric accents designed to pop on AMOLED screens.",
      badge: "Editor's Pick",
      ctaLabel: "Browse 4K",
      categorySlug: "wallpapers",
      query: "AMOLED",
      gradient: "linear-gradient(135deg, #0f172a 0%, #6d28d9 55%, #db2777 100%)",
      previewImageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
      itemCountLabel: "6,240+ drops",
    },
    {
      id: "featured-live-cosmos",
      title: "Animated Cosmic Loops",
      subtitle:
        "Battery-friendly 60fps depth shaders and parallax lockscreen motion.",
      badge: "Trending Drop",
      ctaLabel: "Watch Live",
      categorySlug: "live-wallpapers",
      gradient: "linear-gradient(135deg, #1e1b4b 0%, #7c3aed 50%, #06b6d4 100%)",
      previewImageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
      itemCountLabel: "2,200+ loops",
    },
    {
      id: "featured-glass-widgets",
      title: "Translucent Setup Kit",
      subtitle:
        "Matching frosted clock widgets, rounded icons and ambient soundscapes.",
      badge: "Creator Bundle",
      ctaLabel: "View Kit",
      categorySlug: "widgets",
      gradient: "linear-gradient(135deg, #164e63 0%, #6366f1 55%, #c026d3 100%)",
      previewImageUrl: "/images/live-wallpapers/space-explorer.jpg",
      itemCountLabel: "950+ setups",
    },
  ];

export const SUGGESTED_SEARCH_KEYWORDS: readonly string[] = [
  "AMOLED",
  "Minimal",
  "Glass",
  "Nature",
  "Neon",
  "HyperOS",
  "Clock Widget",
  "Rings",
];

export const CURATED_DISCOVERY_ITEMS: readonly DiscoveryItem[] = [
  {
    id: "curated-sunset-peaks",
    title: "Sunset Peaks 4K",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
    rating: "4.9",
    description:
      "Golden hour alpine ridge graded in 4K HDR for crisp Android lock screens.",
    resolution: "2160x3840",
    creatorHandle: "@naturearts",
    creatorVerified: true,
    downloadsCount: 58200,
    viewsCount: 124500,
    likesCount: 5140,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-10T10:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f97316, #7c3aed)",
    sourceTable: "curated",
  },
  {
    id: "curated-neon-city",
    title: "Neon Cityscape",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.8",
    description:
      "Rain-soaked skyline reflections tuned for OLED battery savings and razor clarity.",
    resolution: "1440x3200",
    creatorHandle: "@pixelverse",
    creatorVerified: true,
    downloadsCount: 42100,
    viewsCount: 98400,
    likesCount: 3820,
    isFree: false,
    priceInr: 49,
    createdAt: "2026-12-12T08:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #9333ea)",
    sourceTable: "curated",
  },
  {
    id: "curated-glass-horizon-theme",
    title: "Neo Glass Horizon",
    category: "Themes",
    categorySlug: "themes",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.9",
    description:
      "Complete dark frosted MIUI & HyperOS theme with redesigned lock clock and system sheets.",
    resolution: "HyperOS / Android 15",
    creatorHandle: "@glassify",
    creatorVerified: true,
    downloadsCount: 87400,
    viewsCount: 190200,
    likesCount: 6490,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T14:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
    sourceTable: "curated",
  },
  {
    id: "curated-neonline-icons",
    title: "NeonLine Glass Icons",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "AMOLED",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.8",
    description:
      "3,400+ crisp vector glyphs framed in subtle obsidian glass squircles.",
    resolution: "256x256 Vector",
    creatorHandle: "@iconcraft",
    creatorVerified: true,
    downloadsCount: 245100,
    viewsCount: 412000,
    likesCount: 8910,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-11T09:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #9333ea)",
    sourceTable: "curated",
  },
  {
    id: "curated-night-drive-ringtone",
    title: "Cyber Beats Synth",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Dark",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.7",
    description:
      "Warm 30-second analog arpeggio loop mastered cleanly for mobile speakers.",
    resolution: "320 kbps Audio",
    creatorHandle: "@soundverse",
    downloadsCount: 112400,
    viewsCount: 210500,
    likesCount: 4980,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-13T16:45:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #6366f1)",
    sourceTable: "curated",
  },
  {
    id: "curated-glass-clock-widget",
    title: "Glass Dual Clock Widget",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.9",
    description:
      "KWGT frosted split-time & Chennai weather widget with adaptive blur.",
    resolution: "4x2 KWGT Pack",
    creatorHandle: "@widgetverse",
    creatorVerified: true,
    downloadsCount: 214700,
    viewsCount: 332100,
    likesCount: 8940,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T06:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #38bdf8, #8b5cf6)",
    sourceTable: "curated",
  },
  {
    id: "curated-moonlit-lake-live",
    title: "Moonlit Lake Ripples",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.9",
    description:
      "Tranquil twilight lake reflection with gentle drifting mist in 60fps.",
    resolution: "4K 60fps Loop",
    creatorHandle: "@dreamscape",
    creatorVerified: true,
    downloadsCount: 458200,
    viewsCount: 720000,
    likesCount: 12600,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T11:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #1d4ed8, #9333ea)",
    sourceTable: "curated",
  },
  {
    id: "curated-obsidian-controls",
    title: "Obsidian Control Sheet",
    category: "Controls",
    categorySlug: "controls",
    style: "AMOLED",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.7",
    description:
      "Minimal neon quick-settings pill layout tuned for one-handed dark mode.",
    resolution: "Android 14+",
    creatorHandle: "@systemcraft",
    downloadsCount: 69400,
    viewsCount: 118400,
    likesCount: 3410,
    isFree: false,
    priceInr: 39,
    createdAt: "2026-12-14T19:05:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #14b8a6, #6366f1)",
    sourceTable: "curated",
  },
  {
    id: "curated-aurora-setup-bundle",
    title: "Aurora Starter Bundle",
    category: "Collections",
    categorySlug: "collections",
    style: "AMOLED",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.8",
    description:
      "Curated bundle pairing Aurora Borealis 4K backdrop, Minimal White icons & clock.",
    resolution: "Full Setup Kit",
    creatorHandle: "@designhub",
    creatorVerified: true,
    downloadsCount: 94300,
    viewsCount: 158000,
    likesCount: 5720,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T17:10:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #a855f7, #ec4899)",
    sourceTable: "curated",
  },
  {
    id: "curated-celestial-dragon",
    title: "Ember Dragon Core",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Anime",
    imageUrl: "/images/live-wallpapers/dragon-awakening.jpg",
    rating: "4.9",
    description:
      "Electrified azure & magma dragon silhouette framed for tall AMOLED lock screens.",
    resolution: "2160x3840",
    creatorHandle: "@fantasyworld",
    creatorVerified: true,
    downloadsCount: 173900,
    viewsCount: 345000,
    likesCount: 6840,
    isFree: false,
    priceInr: 59,
    createdAt: "2026-12-16T11:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #3b82f6, #9333ea)",
    sourceTable: "curated",
  },
  {
    id: "curated-ocean-drift",
    title: "Abyssal Reef Glow",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/ocean-life.jpg",
    rating: "4.8",
    description:
      "Deep marine bioluminescence graded cleanly for vivid OLED home screens.",
    resolution: "1440x3200",
    creatorHandle: "@oceanverse",
    creatorVerified: true,
    downloadsCount: 141200,
    viewsCount: 268000,
    likesCount: 5490,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-16T13:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #0284c7, #22d3ee)",
    sourceTable: "curated",
  },
  {
    id: "curated-waterfall-mist",
    title: "Canyon Mist Cascade",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    rating: "4.9",
    description:
      "Sunbeams cutting through lush emerald waterfall mist in crisp 4K detail.",
    resolution: "2160x3840",
    creatorHandle: "@naturevibes",
    creatorVerified: true,
    downloadsCount: 275300,
    viewsCount: 492000,
    likesCount: 9120,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-16T15:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #10b981, #0ea5e9)",
    sourceTable: "curated",
  },
  {
    id: "curated-sakura-nebula",
    title: "Sakura Moon Sanctuary",
    category: "Wallpapers",
    categorySlug: "wallpapers",
    style: "Anime",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.9",
    description:
      "Violet blossom petals drifting under a luminous crescent moon horizon.",
    resolution: "1080x2400",
    creatorHandle: "@aurorastudio",
    creatorVerified: true,
    downloadsCount: 189400,
    viewsCount: 356000,
    likesCount: 7940,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T07:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    sourceTable: "curated",
  },
];

export const BASELINE_SYSTEM_NOTIFICATIONS: readonly Omit<
  MobileNotificationItem,
  "isRead"
>[] = [
  {
    id: "sys-notif-trending-drop",
    category: "releases",
    title: "New Glass Themes Pack Live",
    body: "Fresh Neo Glass & Obsidian setups just landed in Featured Collections.",
    createdAt: "2026-12-16T04:30:00.000Z",
    source: "system",
    target: { screen: "trending", categorySlug: "themes" },
  },
  {
    id: "sys-notif-weekend-wallpapers",
    category: "releases",
    title: "Midnight 4K Wallpaper Drop",
    body: "18 AMOLED wallpapers added to the Latest feed with offline caching.",
    createdAt: "2026-12-15T18:00:00.000Z",
    source: "system",
    target: { screen: "latest", categorySlug: "wallpapers" },
  },
  {
    id: "sys-notif-saved-sync",
    category: "likes",
    title: "Community Favorites Updated",
    body: "Your saved items stay synced across Home, Explore and Library.",
    createdAt: "2026-12-14T12:15:00.000Z",
    source: "system",
    target: { screen: "saved" },
  },
  {
    id: "sys-notif-search-offline",
    category: "system",
    title: "Offline Discovery Ready",
    body: "Recent searches and your discovery feed remain browsable offline.",
    createdAt: "2026-12-13T09:00:00.000Z",
    source: "system",
    target: { screen: "explore", categorySlug: "all" },
  },
];

export function normalizeCategorySlug(
  raw?: string | null,
): ConcreteCategorySlug {
  const value = (raw ?? "").trim().toLowerCase();
  if (!value) return "wallpapers";

  if (
    value === "themes" ||
    value === "theme"
  ) {
    return "themes";
  }
  if (
    value === "icon-packs" ||
    value === "icons" ||
    value === "icon"
  ) {
    return "icon-packs";
  }
  if (value === "ringtones" || value === "ringtone" || value === "audio") {
    return "ringtones";
  }
  if (value === "widgets" || value === "widget") {
    return "widgets";
  }
  if (
    value === "live-wallpapers" ||
    value === "live" ||
    value === "live wallpaper"
  ) {
    return "live-wallpapers";
  }
  if (value === "controls" || value === "control") {
    return "controls";
  }
  if (
    value === "collections" ||
    value === "collection" ||
    value === "setups"
  ) {
    return "collections";
  }
  return "wallpapers";
}

export function getCategoryDisplayName(slug: DiscoveryCategorySlug): string {
  if (slug === "all") return "All";
  const match = MOBILE_DISCOVERY_CATEGORIES.find((cat) => cat.slug === slug);
  return match?.name ?? "Wallpapers";
}

export function filterDiscoveryItems(
  items: readonly DiscoveryItem[],
  options: {
    category?: DiscoveryCategorySlug;
    query?: string;
    pricing?: DiscoveryPricingFilter;
  },
): DiscoveryItem[] {
  const category = options.category ?? "all";
  const pricing = options.pricing ?? "all";
  const q = (options.query ?? "").trim().toLowerCase();

  return items.filter((item) => {
    if (category !== "all" && item.categorySlug !== category) {
      return false;
    }

    if (pricing === "free" && !item.isFree) {
      return false;
    }

    if (pricing === "premium" && item.isFree) {
      return false;
    }

    if (!q) return true;

    const haystacks = [
      item.title,
      item.category,
      item.categorySlug,
      item.style ?? "",
      item.description ?? "",
      item.creatorHandle,
      item.resolution ?? "",
    ];
    return haystacks.some((field) => field.toLowerCase().includes(q));
  });
}

function getRelevanceScore(item: DiscoveryItem, q: string): number {
  if (!q) return 0;
  const title = item.title.toLowerCase();
  const category = item.category.toLowerCase();
  const style = (item.style ?? "").toLowerCase();
  const creator = item.creatorHandle.toLowerCase();

  if (title === q) return 100;
  if (title.startsWith(q)) return 80;
  if (title.includes(q)) return 60;
  if (style.includes(q) || category.includes(q)) return 40;
  if (creator.includes(q)) return 25;
  return 10;
}

export function getTrendingScore(item: DiscoveryItem): number {
  return (
    item.downloadsCount * 2 +
    item.likesCount * 3 +
    Math.round(item.viewsCount * 0.2)
  );
}

export function sortDiscoveryItems(
  items: readonly DiscoveryItem[],
  sortMode: DiscoverySortMode,
  query = "",
): DiscoveryItem[] {
  const q = query.trim().toLowerCase();
  const copy = [...items];

  copy.sort((a, b) => {
    if (sortMode === "relevant" && q) {
      const relDiff = getRelevanceScore(b, q) - getRelevanceScore(a, q);
      if (relDiff !== 0) return relDiff;
    }

    if (sortMode === "latest") {
      const dateDiff =
        Date.parse(b.createdAt || "1970-01-01") -
        Date.parse(a.createdAt || "1970-01-01");
      if (dateDiff !== 0) return dateDiff;
    }

    if (sortMode === "featured") {
      const liveDiff = Number(b.isLive) - Number(a.isLive);
      if (liveDiff !== 0) return liveDiff;
    }

    const trendDiff = getTrendingScore(b) - getTrendingScore(a);
    if (trendDiff !== 0) return trendDiff;

    return a.title.localeCompare(b.title);
  });

  return copy;
}

export function mergePaginatedDiscoveryItems(
  existing: readonly DiscoveryItem[],
  incoming: readonly DiscoveryItem[],
): DiscoveryItem[] {
  if (existing.length === 0) return [...incoming];
  const byId = new Map<string, DiscoveryItem>();
  const orderedIds: string[] = [];

  for (const item of existing) {
    byId.set(item.id, item);
    orderedIds.push(item.id);
  }

  for (const item of incoming) {
    if (!byId.has(item.id)) {
      orderedIds.push(item.id);
    }
    byId.set(item.id, item);
  }

  return orderedIds.map((id) => byId.get(id)!);
}

export function normalizeRecentSearchHistory(
  current: readonly string[],
  rawQuery: string,
  maxItems = MAX_RECENT_SEARCHES,
): string[] {
  const trimmed = rawQuery.trim().replace(/\s+/g, " ");
  if (!trimmed) return [...current];

  const deduped = current.filter(
    (entry) => entry.toLowerCase() !== trimmed.toLowerCase(),
  );
  return [trimmed, ...deduped].slice(0, Math.max(1, maxItems));
}

export function removeRecentSearchEntry(
  current: readonly string[],
  target: string,
): string[] {
  const normalizedTarget = target.trim().toLowerCase();
  return current.filter(
    (entry) => entry.trim().toLowerCase() !== normalizedTarget,
  );
}

export function computeUnreadNotificationCount(
  items: readonly MobileNotificationItem[],
): number {
  let unread = 0;
  for (const item of items) {
    if (!item.isRead) unread += 1;
  }
  return unread;
}

export function applyNotificationReadState(
  items: readonly MobileNotificationItem[],
  readIds: readonly string[],
): MobileNotificationItem[] {
  if (readIds.length === 0) return [...items];
  const readSet = new Set(readIds);
  return items.map((item) =>
    item.isRead || readSet.has(item.id)
      ? { ...item, isRead: true }
      : item,
  );
}

export function filterNotificationsByCategory(
  items: readonly MobileNotificationItem[],
  filter: NotificationFilterTab,
): MobileNotificationItem[] {
  if (filter === "all") return [...items];
  return items.filter((item) => item.category === filter);
}

export function isDiscoveryCacheFresh(
  cachedAtIso: string | null | undefined,
  maxAgeMs = DISCOVERY_CACHE_MAX_AGE_MS,
  nowMs = Date.now(),
): boolean {
  if (!cachedAtIso) return false;
  const parsed = Date.parse(cachedAtIso);
  if (Number.isNaN(parsed)) return false;
  return nowMs - parsed >= 0 && nowMs - parsed <= maxAgeMs;
}

export function formatCompactCount(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "0";
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return String(Math.round(count));
}

export function formatRelativeTimestamp(
  isoDate: string,
  nowMs = Date.now(),
): string {
  const targetMs = Date.parse(isoDate);
  if (Number.isNaN(targetMs)) return "Recently";
  const diffSec = Math.max(0, Math.floor((nowMs - targetMs) / 1000));
  if (diffSec < 60) return "Just now";
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}m ago`;
  const diffHours = Math.floor(diffMin / 60);
  if (diffHours < 24) return `${diffHours}h ago`;
  const diffDays = Math.floor(diffHours / 24);
  if (diffDays < 7) return `${diffDays}d ago`;
  return new Date(targetMs).toLocaleDateString();
}
