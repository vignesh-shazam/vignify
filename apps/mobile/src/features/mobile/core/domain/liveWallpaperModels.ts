import {
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type LiveWallpaperCategoryId =
  | "All"
  | "Nature"
  | "Sci-Fi"
  | "Fantasy"
  | "Abstract"
  | "Anime"
  | "Space"
  | "3D";

export type LiveWallpaperResolutionId =
  | "all"
  | "4K 60fps"
  | "4K 30fps"
  | "FHD+ 120Hz"
  | "WQHD+ AMOLED";

export type LiveWallpaperQualityId =
  | "all"
  | "OLED Loop"
  | "HDR10+"
  | "Gyro Parallax"
  | "Ultra Fluid";

export type LiveWallpaperDeviceId =
  | "all"
  | "Universal Android"
  | "Samsung One UI"
  | "Xiaomi HyperOS"
  | "Pixel Material You";

export type LiveWallpaperMotionStyle =
  | "ripple-ken-burns"
  | "neon-scanline"
  | "cosmic-drift"
  | "ember-particles"
  | "aurora-shimmer";

export type LiveWallpaperBatteryImpact =
  | "Low (OLED)"
  | "Balanced"
  | "High (120Hz HDR)";

export type LiveWallpaperFilterOptions = {
  category: string; // "All" | LiveWallpaperCategoryId
  resolution: LiveWallpaperResolutionId;
  qualityMode: LiveWallpaperQualityId;
  deviceCompat: LiveWallpaperDeviceId;
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type LiveWallpaperDetailRecord = DiscoveryItem & {
  creatorId?: string;
  tags: readonly Exclude<LiveWallpaperCategoryId, "All">[];
  resolutionLabel: Exclude<LiveWallpaperResolutionId, "all">;
  qualityMode: Exclude<LiveWallpaperQualityId, "all">;
  deviceCompat: Exclude<LiveWallpaperDeviceId, "all">;
  fpsTarget: number;
  loopDurationSeconds: number;
  codecLabel: string;
  containerFormat: "MP4 Loop" | "WebM Loop";
  hasAmbientAudio: boolean;
  batteryImpact: LiveWallpaperBatteryImpact;
  batteryNote: string;
  fileSizeBytes: number;
  sha256Digest: string;
  motionStyle: LiveWallpaperMotionStyle;
  videoUrl?: string;
  isOwned: boolean;
  licenseName: string;
  licenseSummary: string;
};

export type LiveWallpaperDownloadHistoryEntry = {
  id: string;
  wallpaperId: string;
  title: string;
  resolutionLabel: string;
  qualityMode: string;
  imageUrl: string;
  savedLocation: string;
  downloadedAt: string;
  isFree: boolean;
  priceInr: number;
};

export type LiveWallpaperCategoryMeta = {
  id: Exclude<LiveWallpaperCategoryId, "All">;
  name: string;
  tagline: string;
  baselineCount: number;
  imageUrl: string;
  accentGradient: string;
};

export type LiveWallpaperOemGuide = {
  id: string;
  oem: string;
  badge: string;
  limitationNote: string;
  steps: readonly string[];
};

export const LIVE_WALLPAPER_CATEGORIES: readonly LiveWallpaperCategoryMeta[] = [
  {
    id: "Nature",
    name: "Nature & Waterfalls",
    tagline: "Moonlit lakes, cascading waterfalls & serene motion loops",
    baselineCount: 540,
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    accentGradient: "linear-gradient(135deg, #059669, #0284c7)",
  },
  {
    id: "Sci-Fi",
    name: "Sci-Fi & Cyberpunk",
    tagline: "Rain-soaked neon streets, cyber rigs & holographic depth",
    baselineCount: 410,
    imageUrl: "/images/live-wallpapers/tile-scifi.jpg",
    accentGradient: "linear-gradient(135deg, #7c3aed, #06b6d4)",
  },
  {
    id: "Fantasy",
    name: "Fantasy & Magic",
    tagline: "Glowing embers, sakura petals & mythic realm landscapes",
    baselineCount: 360,
    imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
  },
  {
    id: "Space",
    name: "Deep Space & Nebula",
    tagline: "Zero-gravity orbital vistas and AMOLED black starfields",
    baselineCount: 390,
    imageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
    accentGradient: "linear-gradient(135deg, #312e81, #06b6d4)",
  },
  {
    id: "Abstract",
    name: "Abstract & Warp",
    tagline: "120Hz infinite fractal tunnels & liquid light flows",
    baselineCount: 320,
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    accentGradient: "linear-gradient(135deg, #8b5cf6, #ec4899)",
  },
  {
    id: "3D",
    name: "3D & Parallax Depth",
    tagline: "Gyroscope multi-layer marine and mythic 3D scenes",
    baselineCount: 280,
    imageUrl: "/images/live-wallpapers/ocean-life.jpg",
    accentGradient: "linear-gradient(135deg, #0ea5e9, #4f46e5)",
  },
  {
    id: "Anime",
    name: "Anime & Blossom",
    tagline: "Wind-swept cherry blossoms & vivid illustrated sky loops",
    baselineCount: 470,
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    accentGradient: "linear-gradient(135deg, #f43f5e, #c026d3)",
  },
];

export const CURATED_LIVE_WALLPAPERS: readonly LiveWallpaperDetailRecord[] = [
  {
    id: "lw-moonlit-lake",
    title: "Moonlit Lake",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.9",
    description:
      "Tranquil alpine lake shimmering beneath full moonlight with seamless 60fps OLED water ripples.",
    resolution: "4K 60fps",
    creatorHandle: "@dreamscape",
    creatorVerified: true,
    downloadsCount: 458200,
    viewsCount: 812000,
    likesCount: 12600,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T14:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #38bdf8, #4f46e5)",
    sourceTable: "curated",
    tags: ["Nature"],
    resolutionLabel: "4K 60fps",
    qualityMode: "OLED Loop",
    deviceCompat: "Universal Android",
    fpsTarget: 60,
    loopDurationSeconds: 12,
    codecLabel: "HEVC / H.265 + Keyframe JPEG",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: "Low (OLED)",
    batteryNote:
      "Deep nocturnal sky pixels draw minimal OLED power and pause automatically when screen locks.",
    fileSizeBytes: 14200000,
    sha256Digest: "sha256:4b89f20c13e7ab11c902",
    motionStyle: "ripple-ken-burns",
    isOwned: false,
    licenseName: "Standard Personal Live Wallpaper License",
    licenseSummary: "Free personal usage for Android Lock & Home screens.",
  },
  {
    id: "lw-dragon-awakening",
    title: "Dragon Awakening",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Fantasy",
    imageUrl: "/images/live-wallpapers/dragon-awakening.jpg",
    rating: "4.9",
    description:
      "Electrified sapphire & magma dragon casting animated spark particles at 60fps HDR10+.",
    resolution: "4K 60fps",
    creatorHandle: "@fantasyworld",
    creatorVerified: true,
    downloadsCount: 173900,
    viewsCount: 345000,
    likesCount: 6800,
    isFree: false,
    priceInr: 89,
    createdAt: "2026-12-14T18:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #3b82f6, #9333ea)",
    sourceTable: "curated",
    tags: ["Fantasy", "3D"],
    resolutionLabel: "4K 60fps",
    qualityMode: "HDR10+",
    deviceCompat: "Xiaomi HyperOS",
    fpsTarget: 60,
    loopDurationSeconds: 18,
    codecLabel: "HEVC HDR10+",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: true,
    batteryImpact: "Balanced",
    batteryNote:
      "Particle intensity scales to 30fps on battery-saver mode. Mute audio recommended for lock screen.",
    fileSizeBytes: 22600000,
    sha256Digest: "sha256:9f31d0c884b26e77a411",
    motionStyle: "ember-particles",
    isOwned: false,
    licenseName: "Premium Creator Live License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "lw-waterfall-paradise",
    title: "Waterfall Paradise",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    rating: "4.8",
    description:
      "Sunlight rays piercing a lush emerald waterfall canyon with gentle gyro parallax mist.",
    resolution: "4K 30fps",
    creatorHandle: "@naturevibes",
    creatorVerified: true,
    downloadsCount: 275300,
    viewsCount: 492000,
    likesCount: 9100,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T10:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #10b981, #0d9488)",
    sourceTable: "curated",
    tags: ["Nature"],
    resolutionLabel: "4K 30fps",
    qualityMode: "Gyro Parallax",
    deviceCompat: "Pixel Material You",
    fpsTarget: 30,
    loopDurationSeconds: 14,
    codecLabel: "VP9 / WebM + Keyframe",
    containerFormat: "WebM Loop",
    hasAmbientAudio: true,
    batteryImpact: "Low (OLED)",
    batteryNote:
      "30fps waterfall mist keeps GPU wake locks low even during frequent home-screen switches.",
    fileSizeBytes: 11800000,
    sha256Digest: "sha256:7c22e91f00d481aa5b03",
    motionStyle: "ripple-ken-burns",
    isOwned: false,
    licenseName: "Standard Personal Live Wallpaper License",
    licenseSummary: "Free personal usage for Android devices.",
  },
  {
    id: "lw-space-explorer",
    title: "Space Explorer",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Space",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.9",
    description:
      "Astronaut floating over an illuminated purple-gold exoplanet horizon with slow orbital drift.",
    resolution: "WQHD+ AMOLED",
    creatorHandle: "@spacecore",
    creatorVerified: true,
    downloadsCount: 198600,
    viewsCount: 388000,
    likesCount: 7500,
    isFree: false,
    priceInr: 99,
    createdAt: "2026-12-13T16:40:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #6366f1, #06b6d4)",
    sourceTable: "curated",
    tags: ["Space", "Sci-Fi"],
    resolutionLabel: "WQHD+ AMOLED",
    qualityMode: "OLED Loop",
    deviceCompat: "Universal Android",
    fpsTarget: 60,
    loopDurationSeconds: 16,
    codecLabel: "HEVC 10-bit",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: "Low (OLED)",
    batteryNote:
      "Over 65% pure-black space pixels deliver excellent AMOLED battery efficiency.",
    fileSizeBytes: 18400000,
    sha256Digest: "sha256:1a99f83c720b11d490e5",
    motionStyle: "cosmic-drift",
    isOwned: false,
    licenseName: "Premium Creator Live License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "lw-digital-tunnel",
    title: "Digital Tunnel",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Abstract",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.8",
    description:
      "High-frame-rate ultraviolet warp corridor crafted for 120Hz LTPO & AMOLED displays.",
    resolution: "FHD+ 120Hz",
    creatorHandle: "@techvibes",
    creatorVerified: true,
    downloadsCount: 165800,
    viewsCount: 324000,
    likesCount: 7200,
    isFree: false,
    priceInr: 69,
    createdAt: "2026-12-13T09:10:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #8b5cf6, #06b6d4)",
    sourceTable: "curated",
    tags: ["Abstract", "3D", "Sci-Fi"],
    resolutionLabel: "FHD+ 120Hz",
    qualityMode: "Ultra Fluid",
    deviceCompat: "Universal Android",
    fpsTarget: 120,
    loopDurationSeconds: 8,
    codecLabel: "AVC High 120Hz",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: "High (120Hz HDR)",
    batteryNote:
      "Designed for 120Hz flagships; recommend limiting playback to Home Screen if conserving battery.",
    fileSizeBytes: 19800000,
    sha256Digest: "sha256:6c41ab28f091de4410b2",
    motionStyle: "neon-scanline",
    isOwned: false,
    licenseName: "Premium Creator Live License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "lw-ocean-life",
    title: "Ocean Life",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "3D",
    imageUrl: "/images/live-wallpapers/ocean-life.jpg",
    rating: "4.8",
    description:
      "Bioluminescent abyssal jellyfish pulsing gently through crystalline cyan deep-sea currents.",
    resolution: "WQHD+ AMOLED",
    creatorHandle: "@3dworld",
    creatorVerified: true,
    downloadsCount: 179200,
    viewsCount: 342000,
    likesCount: 8100,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-12T17:50:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #2563eb)",
    sourceTable: "curated",
    tags: ["3D", "Nature"],
    resolutionLabel: "WQHD+ AMOLED",
    qualityMode: "Gyro Parallax",
    deviceCompat: "Samsung One UI",
    fpsTarget: 60,
    loopDurationSeconds: 16,
    codecLabel: "HEVC / H.265",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: "Low (OLED)",
    batteryNote:
      "Dark indigo ocean backdrop preserves battery life across AOD and lock screens.",
    fileSizeBytes: 15100000,
    sha256Digest: "sha256:2e70fa49c810bc2911ef",
    motionStyle: "aurora-shimmer",
    isOwned: false,
    licenseName: "Standard Personal Live Wallpaper License",
    licenseSummary: "Free personal usage for Android Lock & Home screens.",
  },
  {
    id: "lw-cherry-blossom",
    title: "Cherry Blossom",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Anime",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.9",
    description:
      "Twilight temple pagoda framed by drifting pink sakura petals across a starry indigo sky.",
    resolution: "4K 60fps",
    creatorHandle: "@pixelcraft",
    creatorVerified: true,
    downloadsCount: 245700,
    viewsCount: 468000,
    likesCount: 11400,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-12T08:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f472b6, #9333ea)",
    sourceTable: "curated",
    tags: ["Fantasy", "Anime", "Nature"],
    resolutionLabel: "4K 60fps",
    qualityMode: "OLED Loop",
    deviceCompat: "Universal Android",
    fpsTarget: 60,
    loopDurationSeconds: 12,
    codecLabel: "HEVC + Keyframe",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: true,
    batteryImpact: "Balanced",
    batteryNote:
      "Gentle petal particle layer pauses automatically whenever another app covers the screen.",
    fileSizeBytes: 16300000,
    sha256Digest: "sha256:88fa10d7e340bc992a17",
    motionStyle: "ember-particles",
    isOwned: false,
    licenseName: "Standard Personal Live Wallpaper License",
    licenseSummary: "Free personal usage for Android devices.",
  },
  {
    id: "lw-orbital-horizon",
    title: "Orbital Horizon",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: "Space",
    imageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
    rating: "4.9",
    description:
      "Glowing purple planetary dawn seen from an alpine lookout ridge with subtle starlight twinkle.",
    resolution: "4K 60fps",
    creatorHandle: "@spacecore",
    creatorVerified: true,
    downloadsCount: 194300,
    viewsCount: 371000,
    likesCount: 8400,
    isFree: false,
    priceInr: 79,
    createdAt: "2026-12-11T19:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #4f46e5, #06b6d4)",
    sourceTable: "curated",
    tags: ["Space", "Sci-Fi"],
    resolutionLabel: "4K 60fps",
    qualityMode: "OLED Loop",
    deviceCompat: "Universal Android",
    fpsTarget: 60,
    loopDurationSeconds: 14,
    codecLabel: "HEVC HDR10+",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: "Low (OLED)",
    batteryNote: "Optimized starfield contrast keeps power draw under 1.5% per day.",
    fileSizeBytes: 17500000,
    sha256Digest: "sha256:55c92b01aa7f3291cd88",
    motionStyle: "cosmic-drift",
    isOwned: false,
    licenseName: "Premium Creator Live License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
];

export const LIVE_WALLPAPER_OEM_GUIDES: readonly LiveWallpaperOemGuide[] = [
  {
    id: "android_live_picker",
    oem: "Android Live Wallpaper Picker",
    badge: "System Intent",
    limitationNote:
      "Android does not allow third-party apps to silently override active WallpaperService animations without user confirmation.",
    steps: [
      "Save the media/keyframe via 'Save to Pictures/Vignify' (MOB-055).",
      "Tap 'Open Android Live Wallpaper Picker' below to launch the system live wallpaper selector.",
      "Pick a downloaded video or compatible Live Loop service, choose Lock Screen or Both, and confirm Apply.",
    ],
  },
  {
    id: "samsung_oneui",
    oem: "Samsung One UI (Video Lock Screen)",
    badge: "Galaxy Native",
    limitationNote: "One UI natively supports MP4 lock-screen loops up to 15 seconds directly from Gallery.",
    steps: [
      "Download the live wallpaper into Pictures/Vignify.",
      "Open Samsung Gallery -> select the file -> tap More (3 dots) -> Set as wallpaper -> Lock screen.",
      "Use Trim if the loop exceeds 15s and tap Done.",
    ],
  },
  {
    id: "xiaomi_hyperos",
    oem: "Xiaomi HyperOS / MIUI",
    badge: "Super Wallpaper / Themes",
    limitationNote: "HyperOS supports video wallpapers via MIUI Gallery and Themes -> Live Wallpapers.",
    steps: [
      "Save the file to Pictures/Vignify.",
      "Open Xiaomi Themes -> Profile -> Wallpapers -> My Live Wallpapers -> '+' -> choose Pictures/Vignify.",
      "Select Apply -> Home Screen, Lock Screen, or Both.",
    ],
  },
  {
    id: "static_keyframe",
    oem: "Ultra-Battery Static Keyframe Apply",
    badge: "Direct APK Apply",
    limitationNote: "Applies the high-resolution keyframe instantly via WallpaperManager with zero battery overhead.",
    steps: [
      "Tap 'Apply Keyframe Directly' below to set Home, Lock, or Both screens immediately inside Vignify.",
      "Zero continuous GPU loop means zero extra battery drain.",
    ],
  },
];

export function shouldPauseLivePlayback(params: {
  isVisibleInViewport: boolean;
  isAppForeground: boolean;
  isUserPaused: boolean;
}): boolean {
  if (params.isUserPaused) return true;
  if (!params.isAppForeground) return true;
  if (!params.isVisibleInViewport) return true;
  return false;
}

export function getBatteryImpactGuidance(
  impact: LiveWallpaperBatteryImpact,
): { badgeClass: string; summary: string; tip: string } {
  switch (impact) {
    case "Low (OLED)":
      return {
        badgeClass: "bg-emerald-500/20 text-emerald-300",
        summary: "Low Battery Impact (~1–2% daily)",
        tip: "Dark OLED pixels + automatic screen-off pause preserve battery life.",
      };
    case "High (120Hz HDR)":
      return {
        badgeClass: "bg-amber-500/20 text-amber-300",
        summary: "Higher Draw at 120Hz HDR",
        tip: "Apply to Lock Screen or toggle Battery Saver auto-pause on older devices.",
      };
    default:
      return {
        badgeClass: "bg-cyan-500/20 text-cyan-200",
        summary: "Balanced Impact (~2–3% daily)",
        tip: "Automatically suspends GPU animation when covered by apps or asleep.",
      };
  }
}

export function checkLiveWallpaperCompatibility(
  item: Pick<LiveWallpaperDetailRecord, "deviceCompat" | "qualityMode" | "fpsTarget">,
  targetOem = "Universal Android",
): { compatible: boolean; badge: string; note: string } {
  const cleanTarget = targetOem.trim().toLowerCase();
  if (
    item.deviceCompat === "Universal Android" ||
    !cleanTarget ||
    cleanTarget.includes("universal")
  ) {
    return {
      compatible: true,
      badge: "Universal Support",
      note: `${item.qualityMode} (${item.fpsTarget} FPS) runs on Android 8–16 launchers.`,
    };
  }
  if (item.deviceCompat.toLowerCase().includes(cleanTarget)) {
    return {
      compatible: true,
      badge: "Tuned Match",
      note: `Specifically calibrated for ${item.deviceCompat} displays.`,
    };
  }
  return {
    compatible: false,
    badge: "Fallback Ready",
    note: `Tuned for ${item.deviceCompat}; static keyframe or MP4 picker still supported on ${targetOem}.`,
  };
}

export function evaluateLiveWallpaperEntitlement(params: {
  isFree: boolean;
  priceInr: number;
  creatorId?: string | null;
  currentUserId?: string | null;
  isOwnedOrDownloaded: boolean;
}): {
  canDownloadDirect: boolean;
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
      reason: "creator_owned",
      ctaLabel: "Download (Creator Copy)",
      explanation: "You authored this live wallpaper loop.",
    };
  }
  if (params.isFree || params.priceInr <= 0) {
    return {
      canDownloadDirect: true,
      reason: "free_content",
      ctaLabel: "Download Live Wallpaper",
      explanation: "Free animated loop + 4K keyframe ready for Android.",
    };
  }
  if (params.isOwnedOrDownloaded) {
    return {
      canDownloadDirect: true,
      reason: "purchased",
      ctaLabel: "Download Again",
      explanation: "Unlocked in your library and ready to re-download or apply.",
    };
  }
  return {
    canDownloadDirect: false,
    reason: "premium_locked",
    ctaLabel: `Unlock Live Wallpaper (₹${Math.round(params.priceInr)})`,
    explanation:
      "Premium animated drop. Paid unlock checkout launches in Payments (Phase 16).",
  };
}

export function filterAndSortLiveWallpapers(
  items: readonly LiveWallpaperDetailRecord[],
  options: LiveWallpaperFilterOptions,
): LiveWallpaperDetailRecord[] {
  const targetCat = options.category.trim().toLowerCase();
  const targetRes = options.resolution.trim().toLowerCase();
  const targetQuality = options.qualityMode.trim().toLowerCase();
  const targetDevice = options.deviceCompat.trim().toLowerCase();
  const q = (options.query ?? "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.pricing === "free" && !item.isFree) return false;
    if (options.pricing === "premium" && item.isFree) return false;

    if (targetCat && targetCat !== "all") {
      const catMatch =
        item.tags.some((t) => t.toLowerCase() === targetCat) ||
        (item.style ?? "").toLowerCase() === targetCat;
      if (!catMatch) return false;
    }

    if (targetRes && targetRes !== "all") {
      if (item.resolutionLabel.toLowerCase() !== targetRes) return false;
    }

    if (targetQuality && targetQuality !== "all") {
      if (item.qualityMode.toLowerCase() !== targetQuality) return false;
    }

    if (targetDevice && targetDevice !== "all") {
      if (
        item.deviceCompat !== "Universal Android" &&
        item.deviceCompat.toLowerCase() !== targetDevice
      ) {
        return false;
      }
    }

    if (q) {
      const fields = [
        item.title,
        item.resolutionLabel,
        item.qualityMode,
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
    .filter((item): item is LiveWallpaperDetailRecord => Boolean(item));
}
