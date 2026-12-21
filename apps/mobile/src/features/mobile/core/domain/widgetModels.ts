import {
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type WidgetCategoryId =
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

export type WidgetStyleId =
  | "all"
  | "Glass"
  | "Minimal"
  | "Dynamic"
  | "Neon"
  | "Clean"
  | "Anime"
  | "Nature";

export type WidgetSizeId = "2x2" | "4x1" | "4x2" | "4x3" | "4x4";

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

export type WidgetAccentPalette =
  | "violet"
  | "cyan"
  | "indigo"
  | "purple"
  | "emerald"
  | "rose"
  | "sky"
  | "teal";

export const WIDGET_ACCENT_HEX: Record<WidgetAccentPalette, string> = {
  violet: "#8b5cf6",
  cyan: "#22d3ee",
  indigo: "#818cf8",
  purple: "#a855f7",
  emerald: "#34d399",
  rose: "#fb7185",
  sky: "#38bdf8",
  teal: "#2dd4bf",
};

export type WidgetFilterOptions = {
  category: string; // "All" | WidgetCategoryId
  style: WidgetStyleId;
  size: "all" | WidgetSizeId;
  androidCompat: string; // "all" | "Android 16" | "Android 15" | "Android 14" | "HyperOS" | "One UI 7"
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type WidgetCustomizationConfig = {
  widgetId: string;
  size: WidgetSizeId;
  accent: WidgetAccentPalette;
  timeFormat: "12h" | "24h";
  temperatureUnit: "C" | "F";
  glassOpacityPercent: number;
  cornerRadiusPx: number;
  showSecondsOrSubtitle: boolean;
  customLabel: string;
  updatedAt: string;
};

export type WidgetDetailRecord = DiscoveryItem & {
  creatorId?: string;
  tags: readonly Exclude<WidgetCategoryId, "All">[];
  widgetStyle: Exclude<WidgetStyleId, "all">;
  defaultSize: WidgetSizeId;
  supportedSizes: readonly WidgetSizeId[];
  androidCompat: string;
  previewKind: WidgetPreviewKind;
  defaultAccent: WidgetAccentPalette;
  compatNote: string;
  kwgtCompatible: boolean;
  nativePinSupported: boolean;
  version: string;
  fileSizeBytes: number;
  sha256Digest: string;
  isOwned: boolean;
  licenseName: string;
  licenseSummary: string;
};

export type WidgetExportHistoryEntry = {
  id: string;
  widgetId: string;
  title: string;
  widgetStyle: string;
  size: WidgetSizeId;
  accent: WidgetAccentPalette;
  imageUrl: string;
  savedLocation: string;
  exportedAt: string;
  isFree: boolean;
  priceInr: number;
};

export type WidgetCategoryMeta = {
  id: Exclude<WidgetCategoryId, "All">;
  name: string;
  tagline: string;
  baselineCount: number;
  accentGradient: string;
};

export type WidgetOemGuide = {
  id: string;
  title: string;
  badge: string;
  notes: string;
  steps: readonly string[];
};

export const WIDGET_CATEGORIES: readonly WidgetCategoryMeta[] = [
  {
    id: "Clock",
    name: "Clocks & Time",
    tagline: "Dual blur clocks, split typography & anime timepieces",
    baselineCount: 1640,
    accentGradient: "linear-gradient(135deg, #6366f1, #a855f7)",
  },
  {
    id: "Weather",
    name: "Weather Cards",
    tagline: "Live local forecasts, sky shaders & UV outlook cards",
    baselineCount: 920,
    accentGradient: "linear-gradient(135deg, #06b6d4, #2563eb)",
  },
  {
    id: "Calendar",
    name: "Calendar & Agenda",
    tagline: "Month grids, cyber agendas & Material You schedules",
    baselineCount: 740,
    accentGradient: "linear-gradient(135deg, #8b5cf6, #ec4899)",
  },
  {
    id: "Music",
    name: "Music Players",
    tagline: "Universal media controls, frosted album cards & tape decks",
    baselineCount: 830,
    accentGradient: "linear-gradient(135deg, #d946ef, #7c3aed)",
  },
  {
    id: "System",
    name: "System & Toggles",
    tagline: "One-tap Wi-Fi, Bluetooth, torch & brightness pills",
    baselineCount: 680,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
  },
  {
    id: "Battery",
    name: "Battery Rings",
    tagline: "Circular voltage arcs, charging status & wattage bars",
    baselineCount: 510,
    accentGradient: "linear-gradient(135deg, #10b981, #0d9488)",
  },
  {
    id: "Minimal",
    name: "Minimal Layouts",
    tagline: "Low-clutter AMOLED widgets with crisp typographic balance",
    baselineCount: 1120,
    accentGradient: "linear-gradient(135deg, #334155, #6366f1)",
  },
  {
    id: "Custom",
    name: "Custom & KWGT",
    tagline: "Configurable presets built for KWGT & launcher grids",
    baselineCount: 1380,
    accentGradient: "linear-gradient(135deg, #f43f5e, #8b5cf6)",
  },
];

export const CURATED_WIDGET_ITEMS: readonly WidgetDetailRecord[] = [
  {
    id: "wdg-glass-clock",
    title: "Glass Clock Widget",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Glass",
    imageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
    rating: "4.9",
    description:
      "Frosted glass dual-panel digital clock engineered for high readability over colorful AMOLED wallpapers.",
    resolution: "4x2 · Glass",
    creatorHandle: "@widgetverse",
    creatorVerified: true,
    downloadsCount: 214700,
    viewsCount: 412000,
    likesCount: 8900,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T12:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #7c3aed, #c026d3)",
    sourceTable: "curated",
    tags: ["Clock", "Minimal", "Custom"],
    widgetStyle: "Glass",
    defaultSize: "4x2",
    supportedSizes: ["4x2", "4x1", "2x2"],
    androidCompat: "Android 15+",
    previewKind: "glass-clock",
    defaultAccent: "violet",
    compatNote: "KWGT + Native Vignify Pin + One UI / HyperOS home screens",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v2.4.0",
    fileSizeBytes: 642000,
    sha256Digest: "sha256:8e41c7b90f2a31e4d9a6",
    isOwned: false,
    licenseName: "Standard Personal Widget License",
    licenseSummary: "Free personal usage for Android home screens and KWGT.",
  },
  {
    id: "wdg-weather-pro",
    title: "Weather Pro",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Dynamic",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.8",
    description:
      "Dynamic local sky shader weather card displaying live temperature, condition icon, and humidity summary.",
    resolution: "4x2 · Dynamic",
    creatorHandle: "@pixelwidgets",
    creatorVerified: true,
    downloadsCount: 182300,
    viewsCount: 356900,
    likesCount: 6400,
    isFree: false,
    priceInr: 69,
    createdAt: "2026-12-14T16:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #06b6d4, #2563eb)",
    sourceTable: "curated",
    tags: ["Weather"],
    widgetStyle: "Dynamic",
    defaultSize: "4x2",
    supportedSizes: ["4x2", "4x3", "2x2"],
    androidCompat: "HyperOS / Android 14+",
    previewKind: "weather-pro",
    defaultAccent: "cyan",
    compatNote: "Live local weather sync + animated sky gradient shader",
    kwgtCompatible: true,
    nativePinSupported: false,
    version: "v3.1.2",
    fileSizeBytes: 1120000,
    sha256Digest: "sha256:9c0b5524de33f18a0c7d",
    isOwned: false,
    licenseName: "Premium Creator Widget License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "wdg-minimal-calendar",
    title: "Minimal Calendar",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Clean",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.8",
    description:
      "Ultra-clean month matrix widget highlighting today and weekend columns with subtle lavender contrast.",
    resolution: "4x3 · Clean",
    creatorHandle: "@minimalui",
    creatorVerified: true,
    downloadsCount: 128600,
    viewsCount: 248000,
    likesCount: 5100,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T09:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #6366f1, #7c3aed)",
    sourceTable: "curated",
    tags: ["Calendar", "Minimal"],
    widgetStyle: "Clean",
    defaultSize: "4x3",
    supportedSizes: ["4x3", "4x4", "2x2"],
    androidCompat: "Android 14+",
    previewKind: "minimal-calendar",
    defaultAccent: "indigo",
    compatNote: "Month grid view with Material You date accents",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v1.9.0",
    fileSizeBytes: 384000,
    sha256Digest: "sha256:3a91c0d822a7ef91bc14",
    isOwned: false,
    licenseName: "Standard Personal Widget License",
    licenseSummary: "Free personal usage for Android launchers.",
  },
  {
    id: "wdg-music-player",
    title: "Music Player Widget",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Glass",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.9",
    description:
      "Frosted translucent media deck with album artwork, active track title, and tactile transport buttons.",
    resolution: "4x2 · Glass",
    creatorHandle: "@musicwidgets",
    creatorVerified: true,
    downloadsCount: 306200,
    viewsCount: 620400,
    likesCount: 9700,
    isFree: false,
    priceInr: 59,
    createdAt: "2026-12-13T19:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #d946ef, #7c3aed)",
    sourceTable: "curated",
    tags: ["Music"],
    widgetStyle: "Glass",
    defaultSize: "4x2",
    supportedSizes: ["4x2", "4x1"],
    androidCompat: "Android 15+ / 16",
    previewKind: "music-player",
    defaultAccent: "purple",
    compatNote: "Universal Spotify, YT Music & local player controls (KWGT)",
    kwgtCompatible: true,
    nativePinSupported: false,
    version: "v2.8.1",
    fileSizeBytes: 980000,
    sha256Digest: "sha256:6b2e91f0a871bc44d319",
    isOwned: false,
    licenseName: "Premium Creator Widget License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "wdg-battery-ring",
    title: "Battery Ring",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Minimal",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.7",
    description:
      "Crisp 2x2 glowing emerald arc gauge displaying exact battery percentage and charge status on dark grids.",
    resolution: "2x2 · Minimal",
    creatorHandle: "@systemcraft",
    creatorVerified: true,
    downloadsCount: 198400,
    viewsCount: 391000,
    likesCount: 7200,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-13T11:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #10b981, #0d9488)",
    sourceTable: "curated",
    tags: ["Battery", "System", "Minimal"],
    widgetStyle: "Minimal",
    defaultSize: "2x2",
    supportedSizes: ["2x2", "4x1"],
    androidCompat: "Android 14+",
    previewKind: "battery-ring",
    defaultAccent: "emerald",
    compatNote: "Real-time fast-charge percentage & voltage ring",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v1.6.4",
    fileSizeBytes: 410000,
    sha256Digest: "sha256:1d7a49cb310e84f022aa",
    isOwned: false,
    licenseName: "Standard Personal Widget License",
    licenseSummary: "Free personal usage for Android home screens.",
  },
  {
    id: "wdg-anime-clock",
    title: "Anime Clock Widget",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Anime",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.9",
    description:
      "Split-art crimson anime clock with high-contrast digital numerals and custom tagline badge.",
    resolution: "4x2 · Anime",
    creatorHandle: "@animewidgets",
    creatorVerified: true,
    downloadsCount: 421500,
    viewsCount: 785000,
    likesCount: 12600,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-12T20:10:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f43f5e, #7c3aed)",
    sourceTable: "curated",
    tags: ["Clock", "Custom"],
    widgetStyle: "Anime",
    defaultSize: "4x2",
    supportedSizes: ["4x2", "4x3"],
    androidCompat: "Android 15+ / 16",
    previewKind: "anime-clock",
    defaultAccent: "rose",
    compatNote: "Dynamic anime artwork split clock for 4x2 & 4x3",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v3.0.0",
    fileSizeBytes: 1840000,
    sha256Digest: "sha256:f21c88b031ad991e7741",
    isOwned: false,
    licenseName: "Premium Creator Widget License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "wdg-quick-controls",
    title: "Quick Controls",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Neon",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.8",
    description:
      "Compact 4x1 neon control strip with quick hardware tile previews for Wi-Fi, Bluetooth, Torch, and Flight Mode.",
    resolution: "4x1 · Neon",
    creatorHandle: "@neonwidgets",
    creatorVerified: true,
    downloadsCount: 162900,
    viewsCount: 304000,
    likesCount: 6800,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-12T08:40:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #38bdf8, #4f46e5)",
    sourceTable: "curated",
    tags: ["System", "Custom"],
    widgetStyle: "Neon",
    defaultSize: "4x1",
    supportedSizes: ["4x1", "4x2"],
    androidCompat: "HyperOS / Android 14+",
    previewKind: "quick-controls",
    defaultAccent: "sky",
    compatNote: "One-tap Wi-Fi, Bluetooth, Torch & Airplane shortcuts",
    kwgtCompatible: true,
    nativePinSupported: false,
    version: "v2.1.0",
    fileSizeBytes: 512000,
    sha256Digest: "sha256:7f551290bd83ea4201c8",
    isOwned: false,
    licenseName: "Standard Personal Widget License",
    licenseSummary: "Free personal usage for Android launchers and KWGT.",
  },
  {
    id: "wdg-fitness-steps",
    title: "Fitness Step Counter",
    category: "Widgets",
    categorySlug: "widgets",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    rating: "4.7",
    description:
      "Clean Health Connect companion layout tracking step ring completion against your daily movement goal.",
    resolution: "4x2 · Minimal",
    creatorHandle: "@customhub",
    creatorVerified: false,
    downloadsCount: 147800,
    viewsCount: 274000,
    likesCount: 5400,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-11T15:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #a855f7, #4f46e5)",
    sourceTable: "curated",
    tags: ["Fitness", "Minimal", "Custom"],
    widgetStyle: "Minimal",
    defaultSize: "4x2",
    supportedSizes: ["4x2", "2x2"],
    androidCompat: "One UI 7 / Android 14+",
    previewKind: "fitness-steps",
    defaultAccent: "purple",
    compatNote: "Health Connect step ring & daily goal tracker",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v1.4.2",
    fileSizeBytes: 465000,
    sha256Digest: "sha256:4a908d72fe12cd9b5412",
    isOwned: false,
    licenseName: "Standard Personal Widget License",
    licenseSummary: "Free personal usage on compatible Android launchers.",
  },
];

export const WIDGET_OEM_GUIDES: readonly WidgetOemGuide[] = [
  {
    id: "pin_direct",
    title: "Direct Pin (Vignify Widget Host)",
    badge: "Android 8+",
    notes: "Supported for Clock, Calendar & Minimal Vignify widgets on launchers allowing app-pinning.",
    steps: [
      "Customize your time format, accent color, and label in Widget Customization (MOB-049).",
      "Tap 'Pin Live Widget to Home' below inside the Vignify Android APK.",
      "Approve the Android system confirmation sheet ('Add automatically' or drag onto your home grid).",
    ],
  },
  {
    id: "pixel_aosp",
    title: "Stock Android / Pixel Launcher",
    badge: "Android 14–16",
    notes: "Manual picker always works even if direct app-pinning is turned off.",
    steps: [
      "Long-press any empty space on your home screen and select 'Widgets'.",
      "Scroll to 'Vignify' and expand the Vignify Glass Clock & Status widget.",
      "Drag the widget onto an empty 4x2 or 4x1 slot; your saved MOB-049 configuration applies automatically.",
    ],
  },
  {
    id: "hyperos",
    title: "Xiaomi HyperOS / MIUI",
    badge: "Xiaomi / POCO",
    notes: "HyperOS supports resizing Vignify widgets to 4x1, 4x2, or 2x2 cleanly.",
    steps: [
      "Pinch inward with two fingers on the HyperOS home screen and tap 'Widgets'.",
      "Choose 'Android widgets' -> 'Vignify' if HyperOS opens App Vault first.",
      "Place the widget and long-press edges to resize cleanly.",
    ],
  },
  {
    id: "oneui",
    title: "Samsung One UI",
    badge: "Galaxy",
    notes: "Compatible with One UI Home & Good Lock Home Up grid resizing.",
    steps: [
      "Pinch the Galaxy Home Screen and tap 'Widgets'.",
      "Select 'Vignify', tap 'Add', and allow background widget refresh if battery optimization prompts appear.",
      "Return to Vignify anytime to swap accent palette or label without removing the widget.",
    ],
  },
  {
    id: "kwgt",
    title: "KWGT Custom Widget Maker",
    badge: "Pro Presets",
    notes: "Export `.vignify-widget.json` manifests for Weather Pro, Music Player, and Quick Controls.",
    steps: [
      "Tap 'Export Widget Preset (.vignify-widget.json)' on this screen.",
      "Add a blank 4x2 KWGT widget onto your home screen and tap it to open KWGT.",
      "Import the Vignify preset JSON and press the Save disk icon at top right.",
    ],
  },
];

export function createDefaultWidgetConfig(
  widget: Pick<WidgetDetailRecord, "id" | "defaultSize" | "defaultAccent" | "title">,
): WidgetCustomizationConfig {
  return {
    widgetId: widget.id,
    size: widget.defaultSize,
    accent: widget.defaultAccent,
    timeFormat: "12h",
    temperatureUnit: "C",
    glassOpacityPercent: 84,
    cornerRadiusPx: 20,
    showSecondsOrSubtitle: true,
    customLabel: widget.title.slice(0, 24),
    updatedAt: new Date().toISOString(),
  };
}

export function validateWidgetConfig(
  config: WidgetCustomizationConfig,
): { valid: boolean; error?: string; normalized: WidgetCustomizationConfig } {
  const validSizes: readonly WidgetSizeId[] = ["2x2", "4x1", "4x2", "4x3", "4x4"];
  if (!validSizes.includes(config.size)) {
    return { valid: false, error: "Unsupported widget grid size.", normalized: config };
  }

  const label = config.customLabel.trim();
  if (label.length > 32) {
    return {
      valid: false,
      error: "Custom label must be 32 characters or fewer.",
      normalized: config,
    };
  }

  const opacity = Math.round(
    Math.max(15, Math.min(100, Number.isFinite(config.glassOpacityPercent) ? config.glassOpacityPercent : 84)),
  );
  const radius = Math.round(
    Math.max(8, Math.min(32, Number.isFinite(config.cornerRadiusPx) ? config.cornerRadiusPx : 20)),
  );

  return {
    valid: true,
    normalized: {
      ...config,
      glassOpacityPercent: opacity,
      cornerRadiusPx: radius,
      customLabel: label,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function evaluateWidgetEntitlement(params: {
  isFree: boolean;
  priceInr: number;
  creatorId?: string | null;
  currentUserId?: string | null;
  isOwnedOrExported: boolean;
}): {
  canExportDirect: boolean;
  reason: "free_content" | "creator_owned" | "purchased" | "premium_locked";
  ctaLabel: string;
  explanation: string;
} {
  if (
    params.creatorId &&
    params.currentUserId &&
    params.creatorId === params.currentUserId
  ) {
    return {
      canExportDirect: true,
      reason: "creator_owned",
      ctaLabel: "Apply & Export (Creator)",
      explanation: "You authored this widget configuration.",
    };
  }
  if (params.isFree || params.priceInr <= 0) {
    return {
      canExportDirect: true,
      reason: "free_content",
      ctaLabel: "Pin / Export Widget",
      explanation: "Free widget template ready for Android home screens or KWGT.",
    };
  }
  if (params.isOwnedOrExported) {
    return {
      canExportDirect: true,
      reason: "purchased",
      ctaLabel: "Pin / Export Again",
      explanation: "Unlocked in your library with saved customization support.",
    };
  }
  return {
    canExportDirect: false,
    reason: "premium_locked",
    ctaLabel: `Unlock Widget (₹${Math.round(params.priceInr)})`,
    explanation:
      "Premium widget drop. Paid unlock checkout launches in Payments (Phase 16).",
  };
}

export function checkWidgetLauncherCompatibility(
  compatString: string,
  targetLauncherOrOs = "Android",
): {
  compatible: boolean;
  badge: string;
  detail: string;
} {
  const cleanCompat = compatString.trim() || "Android 14+";
  const target = targetLauncherOrOs.trim().toLowerCase();

  if (target.includes("kwgt") || target.includes("android") || !target) {
    return {
      compatible: true,
      badge: "Compatible",
      detail: `Verified for ${cleanCompat} and standard launcher widget grids.`,
    };
  }
  if (
    cleanCompat.toLowerCase().includes(target) ||
    cleanCompat.toLowerCase().includes("android")
  ) {
    return {
      compatible: true,
      badge: "Supported",
      detail: `${targetLauncherOrOs} matches ${cleanCompat} layout sizing.`,
    };
  }
  return {
    compatible: false,
    badge: "Check KWGT",
    detail: `Built primarily for ${cleanCompat}; use KWGT import for custom grid snapping.`,
  };
}

export function filterAndSortWidgets(
  items: readonly WidgetDetailRecord[],
  options: WidgetFilterOptions,
): WidgetDetailRecord[] {
  const targetCat = options.category.trim().toLowerCase();
  const targetStyle = options.style.trim().toLowerCase();
  const targetSize = options.size.trim().toLowerCase();
  const targetAndroid = options.androidCompat.trim().toLowerCase();
  const q = (options.query ?? "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.pricing === "free" && !item.isFree) return false;
    if (options.pricing === "premium" && item.isFree) return false;

    if (targetCat && targetCat !== "all") {
      const catMatch =
        item.tags.some((tag) => tag.toLowerCase() === targetCat) ||
        item.widgetStyle.toLowerCase() === targetCat;
      if (!catMatch) return false;
    }

    if (targetStyle && targetStyle !== "all") {
      if (item.widgetStyle.toLowerCase() !== targetStyle) return false;
    }

    if (targetSize && targetSize !== "all") {
      const matchesSize =
        item.defaultSize.toLowerCase() === targetSize ||
        item.supportedSizes.some((s) => s.toLowerCase() === targetSize);
      if (!matchesSize) return false;
    }

    if (targetAndroid && targetAndroid !== "all") {
      if (
        !item.androidCompat.toLowerCase().includes(targetAndroid) &&
        !item.compatNote.toLowerCase().includes(targetAndroid)
      ) {
        return false;
      }
    }

    if (q) {
      const fields = [
        item.title,
        item.widgetStyle,
        item.description ?? "",
        item.creatorHandle,
        item.compatNote,
        ...item.tags,
      ];
      if (!fields.some((f) => f.toLowerCase().includes(q))) {
        return false;
      }
    }

    return true;
  });

  const sortedIds = sortDiscoveryItems(filtered, options.sort, q).map(
    (x) => x.id,
  );
  const byId = new Map(filtered.map((item) => [item.id, item]));
  return sortedIds
    .map((id) => byId.get(id))
    .filter((item): item is WidgetDetailRecord => Boolean(item));
}

export function buildWidgetPresetExportJson(
  widget: WidgetDetailRecord,
  config: WidgetCustomizationConfig,
  userId?: string | null,
): string {
  return JSON.stringify(
    {
      schema: "vignify.widget.preset.v1",
      exportedAt: new Date().toISOString(),
      exportedBy: userId ?? "guest",
      widget: {
        id: widget.id,
        title: widget.title,
        creator: widget.creatorHandle,
        previewKind: widget.previewKind,
        style: widget.widgetStyle,
        version: widget.version,
        sha256: widget.sha256Digest,
      },
      configuration: config,
    },
    null,
    2,
  );
}
