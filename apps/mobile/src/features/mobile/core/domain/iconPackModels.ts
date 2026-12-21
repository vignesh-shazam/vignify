import {
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type IconStyleCategory =
  | "Minimal"
  | "3D"
  | "Neon"
  | "Gradient"
  | "Glass"
  | "Dark"
  | "Anime";

export type IconShapeType = "squircle" | "circle" | "rounded" | "teardrop";

export type SupportedIconLauncher =
  | "Nova Launcher"
  | "Lawnchair"
  | "Smart Launcher"
  | "Niagara Launcher"
  | "HyperOS / MIUI"
  | "One UI Theme Park";

export type IconFilterOptions = {
  style: string; // "All" or IconStyleCategory
  shape: "all" | IconShapeType;
  launcher: string; // "all" or SupportedIconLauncher
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type IconPackManifestSection = {
  kind: "Glyphs" | "Dynamic Icons" | "Masking" | "Alt Icons";
  label: string;
  detail: string;
};

export type IconSampleTile = {
  id: string;
  appName: string;
  key:
    | "phone"
    | "messages"
    | "camera"
    | "gallery"
    | "browser"
    | "music"
    | "settings"
    | "calendar"
    | "weather"
    | "clock"
    | "maps"
    | "files";
  tintHex: string;
};

export type IconPackDetailRecord = DiscoveryItem & {
  creatorId?: string;
  iconStyle: IconStyleCategory;
  shape: IconShapeType;
  iconCount: number;
  version: string;
  packageSizeBytes: number;
  sha256Digest: string;
  supportedLaunchers: SupportedIconLauncher[];
  adaptiveMaskingSupported: boolean;
  missingIconTurnaround: string;
  accentColors: [string, string, string, string];
  manifestSections: IconPackManifestSection[];
  sampleApps: string[];
  isOwned: boolean;
  licenseName: string;
  licenseSummary: string;
};

export type IconDownloadHistoryEntry = {
  id: string;
  packId: string;
  title: string;
  version: string;
  iconStyle: string;
  iconCount: number;
  imageUrl: string;
  savedLocation: string;
  downloadedAt: string;
  sha256Short: string;
  isFree: boolean;
  priceInr: number;
};

export type MissingIconRequestRecord = {
  id: string;
  packId: string;
  appName: string;
  packageName: string;
  requestedAt: string;
};

export type LauncherApplyInstruction = {
  id: SupportedIconLauncher;
  title: string;
  badge: string;
  adaptiveNote: string;
  steps: readonly string[];
};

export const ICON_SAMPLE_GRID_APPS: readonly IconSampleTile[] = [
  { id: "phone", appName: "Phone", key: "phone", tintHex: "#22c55e" },
  { id: "messages", appName: "Messages", key: "messages", tintHex: "#38bdf8" },
  { id: "camera", appName: "Camera", key: "camera", tintHex: "#f43f5e" },
  { id: "gallery", appName: "Gallery", key: "gallery", tintHex: "#a855f7" },
  { id: "browser", appName: "Browser", key: "browser", tintHex: "#0ea5e9" },
  { id: "music", appName: "Music", key: "music", tintHex: "#ec4899" },
  { id: "settings", appName: "Settings", key: "settings", tintHex: "#94a3b8" },
  { id: "calendar", appName: "Calendar", key: "calendar", tintHex: "#f97316" },
  { id: "weather", appName: "Weather", key: "weather", tintHex: "#facc15" },
  { id: "clock", appName: "Clock", key: "clock", tintHex: "#8b5cf6" },
  { id: "maps", appName: "Maps", key: "maps", tintHex: "#10b981" },
  { id: "files", appName: "Files", key: "files", tintHex: "#6366f1" },
];

export const CURATED_ICON_PACKS: readonly IconPackDetailRecord[] = [
  {
    id: "curated-icons-neonline",
    title: "NeonLine Icons",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Neon",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.9",
    description:
      "Crisp luminescent line glyphs encased in obsidian glass squircles with dynamic clock & calendar support.",
    resolution: "256x256 Vector",
    creatorHandle: "@iconcraft",
    creatorVerified: true,
    downloadsCount: 245100,
    viewsCount: 412000,
    likesCount: 8910,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T08:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #9333ea)",
    sourceTable: "curated",
    iconStyle: "Neon",
    shape: "squircle",
    iconCount: 3420,
    version: "v3.2.0",
    packageSizeBytes: 24800000,
    sha256Digest: "7e1b90...c2a1f4",
    supportedLaunchers: [
      "Nova Launcher",
      "Lawnchair",
      "Smart Launcher",
      "Niagara Launcher",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Auto-masked instantly + 7-day request queue",
    accentColors: ["#090b1d", "#22d3ee", "#9333ea", "#ec4899"],
    manifestSections: [
      { kind: "Glyphs", label: "3,420 Handcrafted Icons", detail: "192x192 & 256x256 XXHDPI" },
      { kind: "Dynamic Icons", label: "Live Calendar & Clock", detail: "Auto-updates day & hands" },
      { kind: "Masking", label: "Obsidian IconBack Shader", detail: "Automatically styles missing apps" },
      { kind: "Alt Icons", label: "180+ Folder & Drawer Glyphs", detail: "Minimal variants included" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Standard Personal Icon License",
    licenseSummary: "Free for personal Android home screen launchers.",
  },
  {
    id: "curated-icons-glass-pro",
    title: "Glass Pro Icons",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Glass",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.9",
    description:
      "Multi-layered translucent glass cards with vibrant gradient cores and soft specular rim highlights.",
    resolution: "512x512 Adaptive",
    creatorHandle: "@pixeldesign",
    creatorVerified: true,
    downloadsCount: 182700,
    viewsCount: 318000,
    likesCount: 6420,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-14T13:10:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #8b5cf6)",
    sourceTable: "curated",
    iconStyle: "Glass",
    shape: "rounded",
    iconCount: 4150,
    version: "v2.7.1",
    packageSizeBytes: 31400000,
    sha256Digest: "2a9c41...8b71d0",
    supportedLaunchers: [
      "Nova Launcher",
      "Lawnchair",
      "Smart Launcher",
      "One UI Theme Park",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Frosted adaptive mask + Priority queue",
    accentColors: ["#0d132e", "#38bdf8", "#a855f7", "#e0e7ff"],
    manifestSections: [
      { kind: "Glyphs", label: "4,150 Frosted Glass Icons", detail: "Unified glass backdrop plate" },
      { kind: "Masking", label: "Translucent Blur Fallback", detail: "Matches unmapped icons seamlessly" },
      { kind: "Dynamic Icons", label: "Weather & Calendar", detail: "Matches Material You palette" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Premium Creator Icon License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "curated-icons-minimal-white",
    title: "Minimal Monochrome",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.8",
    description:
      "Crisp alabaster & graphite glyphs built for distraction-free AMOLED setups and Niagara/Nova minimalism.",
    resolution: "Vector Adaptive",
    creatorHandle: "@minimalui",
    creatorVerified: true,
    downloadsCount: 309800,
    viewsCount: 512400,
    likesCount: 9120,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-13T10:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #334155, #6366f1)",
    sourceTable: "curated",
    iconStyle: "Minimal",
    shape: "circle",
    iconCount: 5100,
    version: "v4.0.2",
    packageSizeBytes: 19600000,
    sha256Digest: "f12d8a...74ec39",
    supportedLaunchers: [
      "Niagara Launcher",
      "Nova Launcher",
      "Lawnchair",
      "HyperOS / MIUI",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Monochrome desaturation mask",
    accentColors: ["#0b0d14", "#1f2436", "#f8fafc", "#94a3b8"],
    manifestSections: [
      { kind: "Glyphs", label: "5,100 Clean Glyphs", detail: "Highest coverage across utility apps" },
      { kind: "Masking", label: "Auto Grayscale Mask", detail: "Keeps every icon visually uniform" },
      { kind: "Alt Icons", label: "System & Banking Alts", detail: "Included in bundle" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Standard Personal Icon License",
    licenseSummary: "Free open icon pack for personal customization.",
  },
  {
    id: "curated-icons-3d-soft",
    title: "3D Clay Soft Icons",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "3D",
    imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
    rating: "4.9",
    description:
      "Tactile clay-sculpted 3D icons with studio lighting and gentle elevation shadows.",
    resolution: "512x512 HD PNG",
    creatorHandle: "@3dicons",
    creatorVerified: true,
    downloadsCount: 268400,
    viewsCount: 441000,
    likesCount: 7850,
    isFree: false,
    priceInr: 99,
    createdAt: "2026-12-12T15:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #f97316)",
    sourceTable: "curated",
    iconStyle: "3D",
    shape: "squircle",
    iconCount: 2850,
    version: "v2.3.0",
    packageSizeBytes: 42100000,
    sha256Digest: "c48b22...9d11a0",
    supportedLaunchers: [
      "Nova Launcher",
      "Smart Launcher",
      "Lawnchair",
      "One UI Theme Park",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "3D pillow frame mask",
    accentColors: ["#171226", "#f43f5e", "#38bdf8", "#facc15"],
    manifestSections: [
      { kind: "Glyphs", label: "2,850 Rendered 3D Icons", detail: "512px lossless renders" },
      { kind: "Masking", label: "Tactile Soft Bevel Back", detail: "Smooth elevation around unmapped apps" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Premium Creator Icon License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "curated-icons-obsidian-dark",
    title: "Obsidian Gold Icons",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Dark",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.8",
    description:
      "Matte carbon squircles stamped with brushed champagne gold glyphs for luxury AMOLED builds.",
    resolution: "256x256 Vector",
    creatorHandle: "@darkicons",
    creatorVerified: false,
    downloadsCount: 198600,
    viewsCount: 304200,
    likesCount: 4920,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-11T09:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #18181b, #eab308)",
    sourceTable: "curated",
    iconStyle: "Dark",
    shape: "teardrop",
    iconCount: 3100,
    version: "v1.9.4",
    packageSizeBytes: 21300000,
    sha256Digest: "a773c1...0e41b8",
    supportedLaunchers: [
      "HyperOS / MIUI",
      "Nova Launcher",
      "One UI Theme Park",
      "Lawnchair",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Carbon mask + gold tint filter",
    accentColors: ["#0a0a0c", "#1c1917", "#eab308", "#f59e0b"],
    manifestSections: [
      { kind: "Glyphs", label: "3,100 Carbon & Gold Icons", detail: "Zero eye-strain night palette" },
      { kind: "Masking", label: "Gold Tint Shader", detail: "Reskins unthemed app icons uniformly" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Standard Personal Icon License",
    licenseSummary: "Free personal usage across supported Android launchers.",
  },
  {
    id: "curated-icons-cosmic-gradient",
    title: "Cosmic Gradient Icons",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Gradient",
    imageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
    rating: "4.9",
    description:
      "Vivid nebula-toned squircle cards with luminous white symbol cutouts and dynamic clock support.",
    resolution: "512x512 Vector",
    creatorHandle: "@aurorastudio",
    creatorVerified: true,
    downloadsCount: 231400,
    viewsCount: 394000,
    likesCount: 8420,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-16T11:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #c026d3, #0ea5e9)",
    sourceTable: "curated",
    iconStyle: "Gradient",
    shape: "squircle",
    iconCount: 3840,
    version: "v3.0.1",
    packageSizeBytes: 27400000,
    sha256Digest: "91ac08...f721b9",
    supportedLaunchers: [
      "Nova Launcher",
      "Lawnchair",
      "Smart Launcher",
      "HyperOS / MIUI",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Cosmic gradient IconBack mask",
    accentColors: ["#070518", "#c026d3", "#38bdf8", "#8b5cf6"],
    manifestSections: [
      { kind: "Glyphs", label: "3,840 Cosmic Icons", detail: "Crushed violet-to-cyan cards" },
      { kind: "Dynamic Icons", label: "Live Calendar & Weather", detail: "Auto-syncs system date" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Standard Personal Icon License",
    licenseSummary: "Free for personal Android home screens.",
  },
  {
    id: "curated-icons-anime-pop",
    title: "Sakura Petal Glyphs",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Gradient",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.8",
    description:
      "Luminous blossom-bordered rounded icons crafted for pastel & soft gradient setups.",
    resolution: "512x512 HD PNG",
    creatorHandle: "@animeicons",
    creatorVerified: true,
    downloadsCount: 174900,
    viewsCount: 286000,
    likesCount: 6180,
    isFree: false,
    priceInr: 69,
    createdAt: "2026-12-17T08:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    sourceTable: "curated",
    iconStyle: "Gradient",
    shape: "rounded",
    iconCount: 2650,
    version: "v2.2.0",
    packageSizeBytes: 34200000,
    sha256Digest: "4d19ce...71aa22",
    supportedLaunchers: [
      "Nova Launcher",
      "Smart Launcher",
      "One UI Theme Park",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Blossom outline mask",
    accentColors: ["#170b21", "#f472b6", "#c084fc", "#fdf4ff"],
    manifestSections: [
      { kind: "Glyphs", label: "2,650 Gradient Blossom Icons", detail: "Crisp 512px artwork" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Premium Creator Icon License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "curated-icons-holo-grid",
    title: "Holo Grid Neon",
    category: "Icons",
    categorySlug: "icon-packs",
    style: "Neon",
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    rating: "4.9",
    description:
      "Electric teal & indigo circular HUD glyphs inspired by sci-fi holographic interfaces.",
    resolution: "256x256 Vector",
    creatorHandle: "@scifiarts",
    creatorVerified: true,
    downloadsCount: 196200,
    viewsCount: 331000,
    likesCount: 7340,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-18T09:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #4f46e5)",
    sourceTable: "curated",
    iconStyle: "Neon",
    shape: "circle",
    iconCount: 3200,
    version: "v2.8.0",
    packageSizeBytes: 22900000,
    sha256Digest: "8e44fa...12c890",
    supportedLaunchers: [
      "Nova Launcher",
      "Lawnchair",
      "Niagara Launcher",
    ],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "HUD halo ring mask",
    accentColors: ["#040a16", "#22d3ee", "#6366f1", "#e0f2fe"],
    manifestSections: [
      { kind: "Glyphs", label: "3,200 Circular HUD Icons", detail: "Vector precision at every DPI" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned: false,
    licenseName: "Standard Personal Icon License",
    licenseSummary: "Free personal usage for Android launchers.",
  },
];

export const LAUNCHER_APPLY_GUIDES: readonly LauncherApplyInstruction[] = [
  {
    id: "Nova Launcher",
    title: "Nova Launcher",
    badge: "Most Popular",
    adaptiveNote: "Supports full adaptive icon shape override and Reshape Legacy Icons.",
    steps: [
      "Download the Icon Pack manifest via MOB-037.",
      "Open Nova Settings > Look & feel > Icon style.",
      "Tap 'Icon theme', select this pack, and enable 'Autogen' / 'Adaptive Icon Shape' for missing apps.",
    ],
  },
  {
    id: "Lawnchair",
    title: "Lawnchair 14 (Pixel-Style)",
    badge: "Open Source",
    adaptiveNote: "Great Material You and custom icon back integration.",
    steps: [
      "Open Lawnchair Home Settings > General > Icon pack.",
      "Select the Vignify downloaded pack and toggle 'Themed icons / Adaptive masking'.",
      "Return Home to see drawer and dock update immediately.",
    ],
  },
  {
    id: "Smart Launcher",
    title: "Smart Launcher 6",
    badge: "Auto-Categorized",
    adaptiveNote: "Applies individual category & folder icon overrides smoothly.",
    steps: [
      "Open Smart Launcher Settings > Global appearance > Icon appearance.",
      "Pick this Icon Pack for Home Page & App Page.",
      "Enable 'Adaptive icon shape' to apply Vignify masking to unmapped icons.",
    ],
  },
  {
    id: "Niagara Launcher",
    title: "Niagara Launcher",
    badge: "Minimalist",
    adaptiveNote: "Clean vector look pairs well with Minimal & Neon packs.",
    steps: [
      "Long-press empty area > Niagara Settings > Look > Icon pack.",
      "Select the Vignify icon pack and adjust Icon Shape for unmapped apps.",
    ],
  },
  {
    id: "One UI Theme Park",
    title: "Samsung One UI (Theme Park)",
    badge: "Stock One UI",
    adaptiveNote: "No third-party launcher needed on Galaxy devices.",
    steps: [
      "Install Good Lock > Theme Park from Galaxy Store.",
      "Open Icon tab > Create New > Iconpack and select Vignify pack / colors.",
      "Tap Save & Apply to apply system-wide across One UI Home.",
    ],
  },
  {
    id: "HyperOS / MIUI",
    title: "Xiaomi HyperOS & MIUI",
    badge: "Xiaomi / POCO",
    adaptiveNote: "Supports custom themes module or Nova/Lawnchair override.",
    steps: [
      "For stock POCO/HyperOS Launcher: Settings > Home screen > Icon pack (or import via Themes App -> Customize theme -> Icons).",
      "For Pixel/AOSP launchers on Xiaomi, install Lawnchair or Nova.",
    ],
  },
];

export function formatIconCountLabel(count: number): string {
  if (!Number.isFinite(count) || count <= 0) return "500+ icons";
  return `${count.toLocaleString("en-US")}+ icons`;
}

export function getShapeBorderRadius(shape: IconShapeType): string {
  switch (shape) {
    case "circle":
      return "9999px";
    case "rounded":
      return "14px";
    case "teardrop":
      return "16px 16px 4px 16px";
    case "squircle":
    default:
      return "26%";
  }
}

export function evaluateIconPackEntitlement(params: {
  isFree: boolean;
  priceInr: number;
  creatorId?: string | null;
  currentUserId?: string | null;
  isOwnedOrDownloaded: boolean;
}): {
  canDownloadDirect: boolean;
  canApplyGuide: boolean;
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
      canDownloadDirect: true,
      canApplyGuide: true,
      reason: "creator_owned",
      ctaLabel: "Download (Creator Copy)",
      explanation: "You own this icon pack as its creator.",
    };
  }
  if (params.isFree || params.priceInr <= 0) {
    return {
      canDownloadDirect: true,
      canApplyGuide: true,
      reason: "free_content",
      ctaLabel: "Download Icon Pack",
      explanation: "Free icon pack — ready for immediate launcher export & masking.",
    };
  }
  if (params.isOwnedOrDownloaded) {
    return {
      canDownloadDirect: true,
      canApplyGuide: true,
      reason: "purchased",
      ctaLabel: "Download Pack Again",
      explanation: "Unlocked in your library for instant export.",
    };
  }
  return {
    canDownloadDirect: false,
    canApplyGuide: true,
    reason: "premium_locked",
    ctaLabel: `Unlock Icons (₹${Math.round(params.priceInr)})`,
    explanation:
      "Premium icon pack. In-app purchase unlocks in Payments (Phase 16).",
  };
}

export function validateMissingIconRequest(input: {
  appName: string;
  packageName: string;
}):
  | { valid: true; appName: string; packageName: string }
  | { valid: false; error: string } {
  const cleanName = input.appName.trim();
  const cleanPkg = input.packageName.trim();

  if (cleanName.length < 2 || cleanName.length > 60) {
    return {
      valid: false,
      error: "App name must be between 2 and 60 characters.",
    };
  }
  if (
    cleanPkg &&
    !/^[a-zA-Z0-9_]+(\.[a-zA-Z0-9_]+)+$/.test(cleanPkg)
  ) {
    return {
      valid: false,
      error: "Android package name must look like com.example.app.",
    };
  }
  return {
    valid: true,
    appName: cleanName,
    packageName:
      cleanPkg ||
      `com.requested.${cleanName.toLowerCase().replace(/[^a-z0-9]/g, "")}`,
  };
}

export function filterAndSortIconPacks(
  items: readonly IconPackDetailRecord[],
  options: IconFilterOptions,
): IconPackDetailRecord[] {
  const targetStyle = options.style.trim().toLowerCase();
  const q = (options.query ?? "").trim().toLowerCase();

  const filtered = items.filter((pack) => {
    if (options.pricing === "free" && !pack.isFree) return false;
    if (options.pricing === "premium" && pack.isFree) return false;

    if (targetStyle && targetStyle !== "all") {
      if (pack.iconStyle.toLowerCase() !== targetStyle) return false;
    }

    if (options.shape !== "all" && pack.shape !== options.shape) {
      return false;
    }

    if (options.launcher !== "all") {
      const targetL = options.launcher.toLowerCase();
      if (!pack.supportedLaunchers.some((l) => l.toLowerCase().includes(targetL))) {
        return false;
      }
    }

    if (q) {
      const fields = [
        pack.title,
        pack.iconStyle,
        pack.description ?? "",
        pack.creatorHandle,
        ...pack.supportedLaunchers,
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
    .filter((item): item is IconPackDetailRecord => Boolean(item));
}
