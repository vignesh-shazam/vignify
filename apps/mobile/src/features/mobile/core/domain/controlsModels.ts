import {
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type ControlCategoryId =
  | "All"
  | "System"
  | "Media"
  | "Brightness"
  | "Volume"
  | "Quick Toggles"
  | "Neon"
  | "Glassmorphism"
  | "Minimal";

export type ControlStyleId =
  | "all"
  | "Glass"
  | "Neon"
  | "Modern"
  | "Minimal"
  | "Colorful"
  | "Dark";

export type ControlShapeId = "Rounded" | "Pill" | "Square" | "Circle";

export type ControlDeviceTargetId =
  | "all"
  | "Xiaomi"
  | "Samsung"
  | "OnePlus"
  | "Stock Android";

export type ControlAccentColorId =
  | "Blue"
  | "Purple"
  | "Green"
  | "Orange"
  | "Pink"
  | "White"
  | "Multicolor";

export type ControlPreviewKind =
  | "neon-control-panel"
  | "glass-control-center"
  | "circle-controls"
  | "elegant-controls"
  | "modern-sliders"
  | "glass-icons-controls"
  | "neon-sliders"
  | "ios-style-controls"
  | "colorful-toggles"
  | "dark-controls-pack";

export type ControlPrivilegeRequirement =
  | "overlay_only"
  | "accessibility_helper"
  | "systemui_oem";

export const AVAILABLE_CONTROL_TILES = [
  "Wi-Fi",
  "Bluetooth",
  "Torch",
  "DND",
  "Auto-Rotate",
  "Airplane",
  "Battery Saver",
  "Hotspot",
] as const;

export type ControlPackConfig = {
  packId: string;
  shape: ControlShapeId;
  accentHex: string;
  blurIntensityPercent: number;
  tileColumns: 3 | 4;
  showMediaCard: boolean;
  showBrightnessSlider: boolean;
  showVolumeSlider: boolean;
  enabledTiles: readonly string[];
  updatedAt: string;
};

export type ControlFilterOptions = {
  category: string; // "All" | ControlCategoryId
  style: ControlStyleId;
  shape: "all" | ControlShapeId;
  deviceTarget: ControlDeviceTargetId;
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type ControlPackDetailRecord = DiscoveryItem & {
  creatorId?: string;
  tags: readonly Exclude<ControlCategoryId, "All">[];
  controlStyle: Exclude<ControlStyleId, "all">;
  defaultShape: ControlShapeId;
  accentLabel: ControlAccentColorId;
  defaultAccentHex: string;
  deviceTarget: Exclude<ControlDeviceTargetId, "all">;
  minAndroidVersion: number;
  supportedAndroidRange: string;
  previewKind: ControlPreviewKind;
  privilegeLevel: ControlPrivilegeRequirement;
  requiredPermissions: readonly string[];
  systemLimitationNote: string;
  version: string;
  fileSizeBytes: number;
  sha256Digest: string;
  isOwned: boolean;
  licenseName: string;
  licenseSummary: string;
};

export type ControlCategoryMeta = {
  id: Exclude<ControlCategoryId, "All">;
  name: string;
  tagline: string;
  baselineCount: number;
  accentGradient: string;
};

export type ControlOemGuide = {
  id: string;
  oem: string;
  badge: string;
  limitationNote: string;
  steps: readonly string[];
};

export const CONTROL_CATEGORIES: readonly ControlCategoryMeta[] = [
  {
    id: "System",
    name: "System Panels",
    tagline: "Full quick-settings layouts for toggles & hardware cards",
    baselineCount: 420,
    accentGradient: "linear-gradient(135deg, #2563eb, #7c3aed)",
  },
  {
    id: "Glassmorphism",
    name: "Frosted Glass",
    tagline: "High-blur translucent control cards with subtle highlights",
    baselineCount: 310,
    accentGradient: "linear-gradient(135deg, #9333ea, #22d3ee)",
  },
  {
    id: "Neon",
    name: "Neon & Glow",
    tagline: "High-contrast AMOLED neon sliders and luminous tiles",
    baselineCount: 290,
    accentGradient: "linear-gradient(135deg, #06b6d4, #ec4899)",
  },
  {
    id: "Quick Toggles",
    name: "Quick Toggles",
    tagline: "Circular, pill & squircle shortcuts for daily radio toggles",
    baselineCount: 380,
    accentGradient: "linear-gradient(135deg, #4f46e5, #0ea5e9)",
  },
  {
    id: "Brightness",
    name: "Brightness Sliders",
    tagline: "Thick vertical & horizontal thumb sliders with haptic feel",
    baselineCount: 195,
    accentGradient: "linear-gradient(135deg, #f59e0b, #7c3aed)",
  },
  {
    id: "Volume",
    name: "Volume Sliders",
    tagline: "Multi-stream ring, alarm & media volume bars",
    baselineCount: 215,
    accentGradient: "linear-gradient(135deg, #10b981, #3b82f6)",
  },
  {
    id: "Media",
    name: "Media Cards",
    tagline: "Compact quick-shade playback controls & output switchers",
    baselineCount: 260,
    accentGradient: "linear-gradient(135deg, #ec4899, #6366f1)",
  },
  {
    id: "Minimal",
    name: "Minimal Shade",
    tagline: "Clean borderless monochrome and Material You shade kits",
    baselineCount: 340,
    accentGradient: "linear-gradient(135deg, #334155, #64748b)",
  },
];

export const CURATED_CONTROL_PACKS: readonly ControlPackDetailRecord[] = [
  {
    id: "ctrl-neon-control-panel",
    title: "Neon Control Panel",
    category: "Controls",
    categorySlug: "controls",
    style: "Neon",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.9",
    description:
      "Electric cyan & purple translucent quick-settings shade tuned for HyperOS and MIUI Control Center themes.",
    resolution: "Android 13+ · Neon",
    creatorHandle: "@neoncraft",
    creatorVerified: false,
    downloadsCount: 218700,
    viewsCount: 410000,
    likesCount: 9100,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T11:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #6366f1)",
    sourceTable: "curated",
    tags: ["System", "Glassmorphism", "Neon"],
    controlStyle: "Neon",
    defaultShape: "Rounded",
    accentLabel: "Blue",
    defaultAccentHex: "#22d3ee",
    deviceTarget: "Xiaomi",
    minAndroidVersion: 12,
    supportedAndroidRange: "Android 12–16 (HyperOS / MIUI / Helper)",
    previewKind: "neon-control-panel",
    privilegeLevel: "accessibility_helper",
    requiredPermissions: [
      "Display Over Other Apps (Overlay)",
      "Modify System Settings (Brightness slider)",
    ],
    systemLimitationNote:
      "Android restricts unprivileged apps from modifying Airplane Mode or Mobile Data directly without system signatures; those tiles safely open system panels.",
    version: "v2.2.0",
    fileSizeBytes: 1450000,
    sha256Digest: "sha256:c112a9b4081fd921",
    isOwned: false,
    licenseName: "Standard Personal Control License",
    licenseSummary: "Free personal customization & preset export.",
  },
  {
    id: "ctrl-glass-control-center",
    title: "Glass Control Center",
    category: "Controls",
    categorySlug: "controls",
    style: "Glass",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.9",
    description:
      "Frosted blur modular cards with floating media capsule and responsive 4-column toggle layout.",
    resolution: "Android 13+ · Glass",
    creatorHandle: "@uiworld",
    creatorVerified: true,
    downloadsCount: 194300,
    viewsCount: 378000,
    likesCount: 7600,
    isFree: false,
    priceInr: 49,
    createdAt: "2026-12-14T15:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #c084fc, #4f46e5)",
    sourceTable: "curated",
    tags: ["Glassmorphism", "System", "Media"],
    controlStyle: "Glass",
    defaultShape: "Rounded",
    accentLabel: "Purple",
    defaultAccentHex: "#c084fc",
    deviceTarget: "Stock Android",
    minAndroidVersion: 12,
    supportedAndroidRange: "Android 12–16 (Pixel / AOSP / Overlay)",
    previewKind: "glass-control-center",
    privilegeLevel: "overlay_only",
    requiredPermissions: ["Display Over Other Apps (Optional Edge Trigger)"],
    systemLimitationNote:
      "Replaces notification shade visuals via edge swipe overlay or exports tokens for compatible theming apps; never requires root.",
    version: "v3.0.1",
    fileSizeBytes: 1890000,
    sha256Digest: "sha256:a77c091ef32bd44a",
    isOwned: false,
    licenseName: "Premium Creator Control License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "ctrl-circle-controls",
    title: "Circle Controls",
    category: "Controls",
    categorySlug: "controls",
    style: "Neon",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.8",
    description:
      "Circular glowing quick tiles paired with neon volume & display bars for clean AMOLED aesthetics.",
    resolution: "Android 11+ · Circle",
    creatorHandle: "@designhub",
    creatorVerified: false,
    downloadsCount: 203100,
    viewsCount: 389000,
    likesCount: 8400,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T08:45:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #06b6d4, #2563eb)",
    sourceTable: "curated",
    tags: ["System", "Neon", "Quick Toggles"],
    controlStyle: "Neon",
    defaultShape: "Circle",
    accentLabel: "Blue",
    defaultAccentHex: "#38bdf8",
    deviceTarget: "Stock Android",
    minAndroidVersion: 11,
    supportedAndroidRange: "Android 11–16",
    previewKind: "circle-controls",
    privilegeLevel: "overlay_only",
    requiredPermissions: ["Display Over Other Apps (Optional)"],
    systemLimitationNote:
      "Direct hardware toggles on Android 12+ route Wi-Fi and Internet taps through the native Android Internet Settings Panel.",
    version: "v1.8.0",
    fileSizeBytes: 980000,
    sha256Digest: "sha256:9f00cd2177be4519",
    isOwned: false,
    licenseName: "Standard Personal Control License",
    licenseSummary: "Free personal usage for Android devices.",
  },
  {
    id: "ctrl-elegant-controls",
    title: "Elegant One UI Pack",
    category: "Controls",
    categorySlug: "controls",
    style: "Minimal",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.9",
    description:
      "Refined Samsung Good Lock QuickStar & Theme Park palette built for One UI quick panel grids.",
    resolution: "One UI 6/7 · Minimal",
    creatorHandle: "@pixelpro",
    creatorVerified: true,
    downloadsCount: 172500,
    viewsCount: 325000,
    likesCount: 6900,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-13T17:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #a855f7, #6366f1)",
    sourceTable: "curated",
    tags: ["System", "Minimal"],
    controlStyle: "Minimal",
    defaultShape: "Rounded",
    accentLabel: "Purple",
    defaultAccentHex: "#a855f7",
    deviceTarget: "Samsung",
    minAndroidVersion: 13,
    supportedAndroidRange: "Android 13–16 (Samsung One UI 6 / 7)",
    previewKind: "elegant-controls",
    privilegeLevel: "systemui_oem",
    requiredPermissions: ["Samsung Good Lock / Theme Park (System Palette)"],
    systemLimitationNote:
      "Full Samsung Quick Panel recoloring uses Samsung's official Theme Park module rather than root overlays.",
    version: "v2.5.0",
    fileSizeBytes: 2150000,
    sha256Digest: "sha256:44e8ba12ff9013bc",
    isOwned: false,
    licenseName: "Premium Creator Control License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "ctrl-modern-sliders",
    title: "Modern Sliders",
    category: "Controls",
    categorySlug: "controls",
    style: "Modern",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.8",
    description:
      "Oversized tactile pill sliders separating Media Volume, Ring Volume, and Adaptive Brightness cleanly.",
    resolution: "Android 12+ · Pill",
    creatorHandle: "@themeverse",
    creatorVerified: false,
    downloadsCount: 180700,
    viewsCount: 342000,
    likesCount: 7200,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-12T14:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #10b981)",
    sourceTable: "curated",
    tags: ["Brightness", "Volume", "System"],
    controlStyle: "Modern",
    defaultShape: "Pill",
    accentLabel: "Blue",
    defaultAccentHex: "#22d3ee",
    deviceTarget: "OnePlus",
    minAndroidVersion: 12,
    supportedAndroidRange: "Android 12–16 (OxygenOS / Stock Android)",
    previewKind: "modern-sliders",
    privilegeLevel: "accessibility_helper",
    requiredPermissions: ["Notification & Volume Panel Shortcut Permission"],
    systemLimitationNote:
      "System volume & brightness adjustments launch standard Android Settings Panels when WRITE_SETTINGS is not granted.",
    version: "v1.6.2",
    fileSizeBytes: 1120000,
    sha256Digest: "sha256:33d9fe0198ab11f0",
    isOwned: false,
    licenseName: "Standard Personal Control License",
    licenseSummary: "Free personal usage for Android sliders & themes.",
  },
  {
    id: "ctrl-dark-controls-pack",
    title: "Dark HyperOS Pack",
    category: "Controls",
    categorySlug: "controls",
    style: "Dark",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.8",
    description:
      "Pure AMOLED obsidian quick tiles designed specifically to match HyperOS split control shade styling.",
    resolution: "HyperOS · Dark",
    creatorHandle: "@vignifycreator",
    creatorVerified: true,
    downloadsCount: 171100,
    viewsCount: 318000,
    likesCount: 6700,
    isFree: false,
    priceInr: 89,
    createdAt: "2026-12-11T19:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #4f46e5, #0f172a)",
    sourceTable: "curated",
    tags: ["System", "Quick Toggles", "Minimal"],
    controlStyle: "Dark",
    defaultShape: "Square",
    accentLabel: "Purple",
    defaultAccentHex: "#818cf8",
    deviceTarget: "Xiaomi",
    minAndroidVersion: 13,
    supportedAndroidRange: "Android 13–16 (Xiaomi HyperOS / MIUI 14)",
    previewKind: "dark-controls-pack",
    privilegeLevel: "systemui_oem",
    requiredPermissions: ["MIUI Themes / Status Bar Apply Support"],
    systemLimitationNote:
      "SystemUI shade icons require applying via Xiaomi Themes -> Customize Theme -> Status Bar (root-free).",
    version: "v2.0.4",
    fileSizeBytes: 2450000,
    sha256Digest: "sha256:7b10cc4512ed99a3",
    isOwned: false,
    licenseName: "Premium Creator Control License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "ctrl-prism-media-deck",
    title: "Prism Media Deck",
    category: "Controls",
    categorySlug: "controls",
    style: "Glass",
    imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
    rating: "4.9",
    description:
      "Wide translucent playback capsule paired with blurred cosmic volume bars and Bluetooth quick switcher.",
    resolution: "Android 14+ · Pill",
    creatorHandle: "@glassify",
    creatorVerified: true,
    downloadsCount: 165200,
    viewsCount: 298000,
    likesCount: 6410,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-16T09:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #c026d3, #4f46e5)",
    sourceTable: "curated",
    tags: ["Media", "Glassmorphism", "Volume"],
    controlStyle: "Glass",
    defaultShape: "Pill",
    accentLabel: "Purple",
    defaultAccentHex: "#d946ef",
    deviceTarget: "Stock Android",
    minAndroidVersion: 13,
    supportedAndroidRange: "Android 13–16",
    previewKind: "glass-control-center",
    privilegeLevel: "overlay_only",
    requiredPermissions: ["Display Over Other Apps (Optional)"],
    systemLimitationNote:
      "Integrates media controls via Notification Listener session API cleanly without root.",
    version: "v2.1.0",
    fileSizeBytes: 1320000,
    sha256Digest: "sha256:9c82ef11ab4209cd",
    isOwned: false,
    licenseName: "Standard Personal Control License",
    licenseSummary: "Free personal usage for Android media shades.",
  },
  {
    id: "ctrl-sakura-pastel-toggles",
    title: "Sakura Pastel Toggles",
    category: "Controls",
    categorySlug: "controls",
    style: "Colorful",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.8",
    description:
      "Soft violet & rose gradient quick tiles paired with smooth pill brightness sliders.",
    resolution: "Android 12+ · Rounded",
    creatorHandle: "@aurorastudio",
    creatorVerified: true,
    downloadsCount: 149800,
    viewsCount: 264000,
    likesCount: 5980,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T08:40:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    sourceTable: "curated",
    tags: ["Brightness", "Quick Toggles", "System"],
    controlStyle: "Colorful",
    defaultShape: "Rounded",
    accentLabel: "Purple",
    defaultAccentHex: "#ec4899",
    deviceTarget: "OnePlus",
    minAndroidVersion: 12,
    supportedAndroidRange: "Android 12–16",
    previewKind: "modern-sliders",
    privilegeLevel: "overlay_only",
    requiredPermissions: ["Display Over Other Apps (Optional)"],
    systemLimitationNote:
      "Hardware toggles launch Android Settings Panels directly when system permissions are unavailable.",
    version: "v1.7.0",
    fileSizeBytes: 1180000,
    sha256Digest: "sha256:3b19da72ff8012bc",
    isOwned: false,
    licenseName: "Standard Personal Control License",
    licenseSummary: "Free personal usage across Android launchers and overlay shades.",
  },
];

export const CONTROL_OEM_GUIDES: readonly ControlOemGuide[] = [
  {
    id: "stock_android",
    oem: "Stock Android / Pixel (Safe Mode)",
    badge: "No Root",
    limitationNote:
      "Google Play policy prohibits standard apps from replacing SystemUI Quick Settings directly without OEM hooks or Accessibility helper apps.",
    steps: [
      "Customize your shape, blur opacity, and active tiles in Control Customization (MOB-061).",
      "Use 'Open Android System Panel' below to access official system Wi-Fi, Volume, and Display controls.",
      "Optionally import the exported `.vignify-controls.json` manifest into compatible quick-panel companion apps.",
    ],
  },
  {
    id: "hyperos",
    oem: "Xiaomi HyperOS / MIUI Control Center",
    badge: "SystemUI Native",
    limitationNote: "Xiaomi officially themes Status Bar & Control Center via MIUI Themes modules.",
    steps: [
      "Export your Vignify Control Pack configuration JSON/package.",
      "Open Settings -> Notifications & Control Center -> Control Center Style -> select New Version.",
      "Use Themes -> My Account -> Customize Theme -> Status Bar to apply compatible HyperOS packs cleanly.",
    ],
  },
  {
    id: "oneui",
    oem: "Samsung One UI (Good Lock QuickStar)",
    badge: "Galaxy Module",
    limitationNote: "Uses Samsung's official Good Lock QuickStar & Theme Park modules — completely safe and reversible.",
    steps: [
      "Install Good Lock -> QuickStar or Theme Park from Galaxy Store.",
      "Open Theme Park -> Quick Panel -> Create New and match the accent hex copied from Vignify (MOB-061).",
      "Tap Apply to skin Samsung's quick panel without extra background battery draw.",
    ],
  },
];

export function createDefaultControlConfig(
  pack: Pick<ControlPackDetailRecord, "id" | "defaultShape" | "defaultAccentHex">,
): ControlPackConfig {
  return {
    packId: pack.id,
    shape: pack.defaultShape,
    accentHex: pack.defaultAccentHex,
    blurIntensityPercent: 78,
    tileColumns: 4,
    showMediaCard: true,
    showBrightnessSlider: true,
    showVolumeSlider: true,
    enabledTiles: ["Wi-Fi", "Bluetooth", "Torch", "DND"],
    updatedAt: new Date().toISOString(),
  };
}

export function validateControlConfig(
  config: ControlPackConfig,
): { valid: boolean; error?: string; normalized: ControlPackConfig } {
  const validShapes: readonly ControlShapeId[] = [
    "Rounded",
    "Pill",
    "Square",
    "Circle",
  ];
  if (!validShapes.includes(config.shape)) {
    return { valid: false, error: "Unsupported tile shape.", normalized: config };
  }

  const hex = config.accentHex.trim();
  if (!/^#[0-9a-fA-F]{6}$/.test(hex)) {
    return {
      valid: false,
      error: "Accent color must be a valid 6-digit hex code (#RRGGBB).",
      normalized: config,
    };
  }

  const uniqueTiles = Array.from(new Set(config.enabledTiles)).filter((t) =>
    t.trim().length > 0,
  );
  if (uniqueTiles.length < 2 || uniqueTiles.length > 8) {
    return {
      valid: false,
      error: "Select between 2 and 8 quick control tiles.",
      normalized: config,
    };
  }

  const blur = Math.round(
    Math.max(
      20,
      Math.min(
        100,
        Number.isFinite(config.blurIntensityPercent)
          ? config.blurIntensityPercent
          : 78,
      ),
    ),
  );
  const cols: 3 | 4 = config.tileColumns === 3 ? 3 : 4;

  return {
    valid: true,
    normalized: {
      ...config,
      accentHex: hex.toLowerCase(),
      blurIntensityPercent: blur,
      tileColumns: cols,
      enabledTiles: uniqueTiles,
      updatedAt: new Date().toISOString(),
    },
  };
}

export function checkControlCompatibility(
  pack: Pick<
    ControlPackDetailRecord,
    "minAndroidVersion" | "deviceTarget" | "privilegeLevel"
  >,
  deviceAndroidVersion = 15,
  deviceOem = "Stock Android",
): {
  compatible: boolean;
  requiresPrivilegedNotice: boolean;
  badge: string;
  note: string;
} {
  if (deviceAndroidVersion < pack.minAndroidVersion) {
    return {
      compatible: false,
      requiresPrivilegedNotice: true,
      badge: `Needs Android ${pack.minAndroidVersion}+`,
      note: `Pack targets Android ${pack.minAndroidVersion}+; current device runs Android ${deviceAndroidVersion}.`,
    };
  }

  const oemMatch =
    pack.deviceTarget === "Stock Android" ||
    pack.deviceTarget.toLowerCase().includes(deviceOem.trim().toLowerCase());
  const requiresPrivilegedNotice = pack.privilegeLevel !== "overlay_only";

  return {
    compatible: oemMatch,
    requiresPrivilegedNotice,
    badge: oemMatch ? "Compatible" : `${pack.deviceTarget} Recommended`,
    note: requiresPrivilegedNotice
      ? `Safe overlay/export works everywhere; full SystemUI Quick Settings theming uses ${pack.deviceTarget} native theme modules or helper permissions.`
      : "Compatible with Android overlay/preset workflows without root.",
  };
}

export function evaluateControlEntitlement(params: {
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
      ctaLabel: "Apply / Export (Creator)",
      explanation: "You authored this control center preset.",
    };
  }
  if (params.isFree || params.priceInr <= 0) {
    return {
      canExportDirect: true,
      reason: "free_content",
      ctaLabel: "Export & Apply Preset",
      explanation: "Free control pack configuration ready for Android setup.",
    };
  }
  if (params.isOwnedOrExported) {
    return {
      canExportDirect: true,
      reason: "purchased",
      ctaLabel: "Export Again",
      explanation: "Unlocked in your library with full configuration access.",
    };
  }
  return {
    canExportDirect: false,
    reason: "premium_locked",
    ctaLabel: `Unlock Pack (₹${Math.round(params.priceInr)})`,
    explanation:
      "Premium control pack. Paid unlock checkout launches in Payments (Phase 16).",
  };
}

export function filterAndSortControlPacks(
  items: readonly ControlPackDetailRecord[],
  options: ControlFilterOptions,
): ControlPackDetailRecord[] {
  const targetCat = options.category.trim().toLowerCase();
  const targetStyle = options.style.trim().toLowerCase();
  const targetShape = options.shape.trim().toLowerCase();
  const targetDevice = options.deviceTarget.trim().toLowerCase();
  const q = (options.query ?? "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.pricing === "free" && !item.isFree) return false;
    if (options.pricing === "premium" && item.isFree) return false;

    if (targetCat && targetCat !== "all") {
      const catMatch =
        item.tags.some((tag) => tag.toLowerCase() === targetCat) ||
        item.controlStyle.toLowerCase() === targetCat;
      if (!catMatch) return false;
    }

    if (targetStyle && targetStyle !== "all") {
      if (item.controlStyle.toLowerCase() !== targetStyle) return false;
    }

    if (targetShape && targetShape !== "all") {
      if (item.defaultShape.toLowerCase() !== targetShape) return false;
    }

    if (targetDevice && targetDevice !== "all") {
      if (item.deviceTarget.toLowerCase() !== targetDevice) return false;
    }

    if (q) {
      const fields = [
        item.title,
        item.controlStyle,
        item.deviceTarget,
        item.description ?? "",
        item.creatorHandle,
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
    .filter((item): item is ControlPackDetailRecord => Boolean(item));
}

export function buildControlPresetManifestJson(
  pack: ControlPackDetailRecord,
  config: ControlPackConfig,
  userId?: string | null,
): string {
  return JSON.stringify(
    {
      schema: "vignify.controls.preset.v1",
      exportedAt: new Date().toISOString(),
      exportedBy: userId ?? "guest",
      pack: {
        id: pack.id,
        title: pack.title,
        style: pack.controlStyle,
        deviceTarget: pack.deviceTarget,
        minAndroidVersion: pack.minAndroidVersion,
        privilegeLevel: pack.privilegeLevel,
        version: pack.version,
        sha256: pack.sha256Digest,
      },
      configuration: config,
    },
    null,
    2,
  );
}
