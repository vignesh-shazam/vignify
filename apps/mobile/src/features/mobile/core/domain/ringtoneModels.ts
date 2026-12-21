import {
  sortDiscoveryItems,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "./discoveryModels.ts";

export type RingtoneCategoryId =
  | "All"
  | "Music"
  | "BGM"
  | "Cinematic"
  | "Notification"
  | "Nature"
  | "Anime"
  | "Funny";

export type RingtoneDurationBucket = "all" | "short" | "medium";

export type RingtoneFilterOptions = {
  category: string; // "All" or RingtoneCategoryId
  durationBucket: RingtoneDurationBucket; // short <= 15s, medium > 15s
  mood: string; // "all" | "Energetic" | "Calm" | "Epic" | "Playful"
  pricing: DiscoveryPricingFilter;
  sort: DiscoverySortMode;
  query?: string;
};

export type RingtoneCategoryMeta = {
  id: Exclude<RingtoneCategoryId, "All">;
  name: string;
  tagline: string;
  baselineCount: number;
  accentGradient: string;
};

export type RingtoneDetailRecord = DiscoveryItem & {
  creatorId?: string;
  ringtoneCategory: Exclude<RingtoneCategoryId, "All">;
  mood: string;
  durationSeconds: number;
  formatLabel: string; // "WAV PCM" | "MP3"
  bitrateKbps: number;
  sampleRateHz: number;
  fileSizeBytes: number;
  audioUrl?: string;
  synthPreset: {
    baseFreqHz: number;
    chordFreqsHz: readonly [number, number, number];
    tempoBpm: number;
  };
  waveformPeaks: readonly number[];
  isOwned: boolean;
  licenseName: string;
  licenseSummary: string;
};

export type RingtoneDownloadHistoryEntry = {
  id: string;
  ringtoneId: string;
  title: string;
  ringtoneCategory: string;
  durationSeconds: number;
  formatLabel: string;
  imageUrl: string;
  savedLocation: string;
  downloadedAt: string;
  isFree: boolean;
  priceInr: number;
};

export type SetRingtoneTarget = "ringtone" | "notification" | "alarm";

export type RingtoneOemGuide = {
  id: string;
  oem: string;
  badge: string;
  permissionNote: string;
  steps: readonly string[];
};

export const RINGTONE_CATEGORIES: readonly RingtoneCategoryMeta[] = [
  {
    id: "BGM",
    name: "BGM & Electronic",
    tagline: "Punchy synth drops and ambient bass grooves",
    baselineCount: 840,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
  },
  {
    id: "Music",
    name: "Lo-Fi & Acoustic",
    tagline: "Warm keys, chilled guitar chords and melodies",
    baselineCount: 720,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #6366f1)",
  },
  {
    id: "Cinematic",
    name: "Cinematic Risers",
    tagline: "Dramatic orchestral swells and trailer hits",
    baselineCount: 410,
    accentGradient: "linear-gradient(135deg, #f59e0b, #db2777)",
  },
  {
    id: "Notification",
    name: "Alerts & Chimes",
    tagline: "Crisp 1-5s minimal crystal pings for messages",
    baselineCount: 680,
    accentGradient: "linear-gradient(135deg, #10b981, #06b6d4)",
  },
  {
    id: "Nature",
    name: "Nature Ambience",
    tagline: "Forest rain chimes, ocean mist and wind bells",
    baselineCount: 390,
    accentGradient: "linear-gradient(135deg, #059669, #3b82f6)",
  },
  {
    id: "Anime",
    name: "Anime & Synth",
    tagline: "Arcade melodies and expressive notification chimes",
    baselineCount: 460,
    accentGradient: "linear-gradient(135deg, #9333ea, #f43f5e)",
  },
];

export const CURATED_RINGTONES: readonly RingtoneDetailRecord[] = [
  {
    id: "curated-ring-cyber-beats",
    title: "Cyber Beats Synth",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.9",
    description:
      "Futuristic neon arpeggio ringtone mastered with warm stereo synth harmonics and punchy transients.",
    resolution: "320 kbps · 0:30",
    creatorHandle: "@soundverse",
    creatorVerified: true,
    downloadsCount: 312400,
    viewsCount: 540200,
    likesCount: 9820,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-15T10:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #ec4899, #6366f1)",
    sourceTable: "curated",
    ringtoneCategory: "BGM",
    mood: "Energetic",
    durationSeconds: 30,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 1240000,
    synthPreset: {
      baseFreqHz: 220,
      chordFreqsHz: [220, 277.18, 329.63],
      tempoBpm: 124,
    },
    waveformPeaks: [
      28, 45, 72, 60, 88, 95, 70, 52, 84, 92, 68, 44, 76, 90, 62, 48, 82, 94,
      64, 38,
    ],
    isOwned: false,
    licenseName: "Personal Ringtone License",
    licenseSummary: "Free for personal phone calls, alarms, and notifications.",
  },
  {
    id: "curated-ring-chill-vibes",
    title: "Chill Vibes Lo-Fi",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Minimal",
    imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    rating: "4.9",
    description:
      "Relaxing electric piano chord loop crafted for low-stress incoming call alerts.",
    resolution: "320 kbps · 0:24",
    creatorHandle: "@chillvibes",
    creatorVerified: true,
    downloadsCount: 482100,
    viewsCount: 790400,
    likesCount: 12400,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-14T15:30:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #0ea5e9, #38bdf8)",
    sourceTable: "curated",
    ringtoneCategory: "Music",
    mood: "Calm",
    durationSeconds: 24,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 980000,
    synthPreset: {
      baseFreqHz: 261.63,
      chordFreqsHz: [261.63, 329.63, 392],
      tempoBpm: 86,
    },
    waveformPeaks: [
      32, 48, 56, 42, 64, 70, 52, 44, 58, 66, 50, 38, 60, 68, 48, 34, 54, 62,
      46, 30,
    ],
    isOwned: false,
    licenseName: "Personal Ringtone License",
    licenseSummary: "Free for personal Android device ringtones and alarms.",
  },
  {
    id: "curated-ring-cinematic-rise",
    title: "Epic Cinematic Rise",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/dragon-awakening.jpg",
    rating: "4.8",
    description:
      "Dramatic brass & sub-bass buildup that rises smoothly for unmistakable ring volume.",
    resolution: "Lossless · 0:28",
    creatorHandle: "@tonecraft",
    creatorVerified: true,
    downloadsCount: 218700,
    viewsCount: 380200,
    likesCount: 6410,
    isFree: false,
    priceInr: 49,
    createdAt: "2026-12-13T12:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #f59e0b, #7c3aed)",
    sourceTable: "curated",
    ringtoneCategory: "Cinematic",
    mood: "Epic",
    durationSeconds: 28,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 1420000,
    synthPreset: {
      baseFreqHz: 146.83,
      chordFreqsHz: [146.83, 220, 293.66],
      tempoBpm: 96,
    },
    waveformPeaks: [
      18, 24, 30, 38, 46, 54, 64, 72, 80, 92, 96, 86, 78, 88, 94, 82, 70, 60,
      48, 32,
    ],
    isOwned: false,
    licenseName: "Premium Audio License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "curated-ring-minimal-pulse",
    title: "Notification Crystal Ping",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Minimal",
    imageUrl: "/images/vignify/auth-crystal-bg.jpg",
    rating: "4.8",
    description:
      "Crisp 8-second harmonic bell notification alert engineered to cut cleanly through street noise.",
    resolution: "320 kbps · 0:08",
    creatorHandle: "@alertspro",
    creatorVerified: true,
    downloadsCount: 205700,
    viewsCount: 312000,
    likesCount: 6810,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-12T08:45:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #10b981, #22d3ee)",
    sourceTable: "curated",
    ringtoneCategory: "Notification",
    mood: "Calm",
    durationSeconds: 8,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 340000,
    synthPreset: {
      baseFreqHz: 523.25,
      chordFreqsHz: [523.25, 659.25, 783.99],
      tempoBpm: 112,
    },
    waveformPeaks: [
      75, 92, 64, 42, 26, 78, 88, 56, 36, 20, 70, 84, 52, 30, 18, 64, 76, 44,
      24, 14,
    ],
    isOwned: false,
    licenseName: "Personal Ringtone License",
    licenseSummary: "Free for personal message alerts and notifications.",
  },
  {
    id: "curated-ring-anime-alert",
    title: "Anime Star Chime",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Anime",
    imageUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    rating: "4.7",
    description:
      "Sparkling 12-second arcade synth motif for notifications, alarms, and caller tones.",
    resolution: "320 kbps · 0:12",
    creatorHandle: "@animetones",
    creatorVerified: false,
    downloadsCount: 198300,
    viewsCount: 295400,
    likesCount: 7600,
    isFree: false,
    priceInr: 39,
    createdAt: "2026-12-11T17:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #9333ea, #ec4899)",
    sourceTable: "curated",
    ringtoneCategory: "Anime",
    mood: "Playful",
    durationSeconds: 12,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 510000,
    synthPreset: {
      baseFreqHz: 440,
      chordFreqsHz: [440, 554.37, 659.25],
      tempoBpm: 138,
    },
    waveformPeaks: [
      60, 82, 95, 70, 54, 88, 92, 66, 48, 80, 90, 62, 44, 74, 86, 58, 42, 68,
      50, 34,
    ],
    isOwned: false,
    licenseName: "Premium Audio License",
    licenseSummary: "Requires checkout unlock in Payments (Phase 16).",
  },
  {
    id: "curated-ring-aurora-breeze",
    title: "Aurora Borealis Chime",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Nature",
    imageUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    rating: "4.9",
    description:
      "Serene crystalline harp & soft pad swells crafted for gentle wake-up alarms and calls.",
    resolution: "320 kbps · 0:26",
    creatorHandle: "@naturevibes",
    creatorVerified: true,
    downloadsCount: 249100,
    viewsCount: 418000,
    likesCount: 8420,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-16T10:20:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #10b981, #38bdf8)",
    sourceTable: "curated",
    ringtoneCategory: "Nature",
    mood: "Calm",
    durationSeconds: 26,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 1120000,
    synthPreset: {
      baseFreqHz: 293.66,
      chordFreqsHz: [293.66, 369.99, 440],
      tempoBpm: 92,
    },
    waveformPeaks: [
      22, 34, 48, 62, 54, 40, 58, 72, 60, 44, 56, 68, 52, 38, 50, 64, 46, 34,
      28, 20,
    ],
    isOwned: false,
    licenseName: "Personal Ringtone License",
    licenseSummary: "Free for personal Android calls and wake alarms.",
  },
  {
    id: "curated-ring-space-odyssey",
    title: "Starlight Impulse",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Dark",
    imageUrl: "/images/live-wallpapers/space-explorer.jpg",
    rating: "4.8",
    description:
      "Deep cosmic analog plucks with subtle delay echoes for clean modern ring alerts.",
    resolution: "320 kbps · 0:22",
    creatorHandle: "@spaceart",
    creatorVerified: true,
    downloadsCount: 184600,
    viewsCount: 312000,
    likesCount: 6150,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-17T09:00:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #6366f1, #a855f7)",
    sourceTable: "curated",
    ringtoneCategory: "BGM",
    mood: "Energetic",
    durationSeconds: 22,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 940000,
    synthPreset: {
      baseFreqHz: 246.94,
      chordFreqsHz: [246.94, 311.13, 369.99],
      tempoBpm: 118,
    },
    waveformPeaks: [
      30, 52, 74, 62, 48, 70, 86, 64, 50, 68, 82, 58, 44, 62, 76, 52, 40, 56,
      42, 26,
    ],
    isOwned: false,
    licenseName: "Personal Ringtone License",
    licenseSummary: "Free for personal phone calls and notifications.",
  },
  {
    id: "curated-ring-bubble-pop",
    title: "Cosmic Drop Alert",
    category: "Ringtones",
    categorySlug: "ringtones",
    style: "Minimal",
    imageUrl: "/images/vignify/splash-cosmos-bg.jpg",
    rating: "4.8",
    description:
      "Playful short bubbly chime engineered for messaging & notification badges.",
    resolution: "320 kbps · 0:06",
    creatorHandle: "@alertspro",
    creatorVerified: true,
    downloadsCount: 171200,
    viewsCount: 289000,
    likesCount: 5490,
    isFree: true,
    priceInr: 0,
    createdAt: "2026-12-18T08:15:00.000Z",
    isLive: false,
    accentGradient: "linear-gradient(135deg, #22d3ee, #c026d3)",
    sourceTable: "curated",
    ringtoneCategory: "Funny",
    mood: "Playful",
    durationSeconds: 6,
    formatLabel: "WAV PCM",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: 280000,
    synthPreset: {
      baseFreqHz: 587.33,
      chordFreqsHz: [587.33, 739.99, 880],
      tempoBpm: 132,
    },
    waveformPeaks: [
      68, 88, 52, 34, 72, 92, 56, 30, 64, 80, 48, 26, 58, 74, 42, 22, 50, 62,
      36, 18,
    ],
    isOwned: false,
    licenseName: "Personal Ringtone License",
    licenseSummary: "Free for personal phone notifications.",
  },
];

export const RINGTONE_SET_GUIDES: readonly RingtoneOemGuide[] = [
  {
    id: "stock",
    oem: "Stock Android & Pixel (Android 13-16)",
    badge: "System Sound Picker",
    permissionNote: "Android requires Settings > Sound to choose downloaded user tones safely without broad WRITE_SETTINGS access.",
    steps: [
      "Download the audio track via MOB-043 so it saves into Music / Downloads.",
      "Open Android Settings > Sound & vibration > Phone ringtone (or Notification / Alarm).",
      "Tap 'My Sounds' -> '+' and select the downloaded Vignify track.",
    ],
  },
  {
    id: "miui",
    oem: "Xiaomi MIUI & HyperOS",
    badge: "Xiaomi / POCO",
    permissionNote: "MIUI/HyperOS sets custom tones through Themes or System File Picker.",
    steps: [
      "Download the ringtone via MOB-043.",
      "Open Settings > Sound & vibration > Ringtone > Choose local ringtone.",
      "Select Audio / Files and pick your downloaded Vignify file, then tap OK to apply to SIM 1 or SIM 2.",
    ],
  },
  {
    id: "oneui",
    oem: "Samsung One UI",
    badge: "Galaxy Sound",
    permissionNote: "Supports quick assignment directly from Samsung Sound Picker.",
    steps: [
      "Download the audio file via MOB-043.",
      "Go to Settings > Sounds and vibration > Ringtone (or Notification sound).",
      "Tap the '+' button in the top right corner and choose the Vignify track.",
    ],
  },
];

export function formatAudioDuration(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const rounded = Math.round(seconds);
  const mins = Math.floor(rounded / 60);
  const secs = rounded % 60;
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function evaluateRingtoneEntitlement(params: {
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
      explanation: "You uploaded this audio track.",
    };
  }
  if (params.isFree || params.priceInr <= 0) {
    return {
      canDownloadDirect: true,
      reason: "free_content",
      ctaLabel: "Download Ringtone",
      explanation: "Free audio track ready for ringtone, alarm, or notification use.",
    };
  }
  if (params.isOwnedOrDownloaded) {
    return {
      canDownloadDirect: true,
      reason: "purchased",
      ctaLabel: "Download Track Again",
      explanation: "Unlocked in your library and ready to re-export.",
    };
  }
  return {
    canDownloadDirect: false,
    reason: "premium_locked",
    ctaLabel: `Unlock Audio (₹${Math.round(params.priceInr)})`,
    explanation:
      "Premium audio drop. Paid unlock checkout launches in Payments (Phase 16).",
  };
}

export function filterAndSortRingtones(
  items: readonly RingtoneDetailRecord[],
  options: RingtoneFilterOptions,
): RingtoneDetailRecord[] {
  const targetCat = options.category.trim().toLowerCase();
  const targetMood = options.mood.trim().toLowerCase();
  const q = (options.query ?? "").trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.pricing === "free" && !item.isFree) return false;
    if (options.pricing === "premium" && item.isFree) return false;

    if (targetCat && targetCat !== "all") {
      if (item.ringtoneCategory.toLowerCase() !== targetCat) return false;
    }

    if (options.durationBucket === "short" && item.durationSeconds > 15) {
      return false;
    }
    if (options.durationBucket === "medium" && item.durationSeconds <= 15) {
      return false;
    }

    if (targetMood && targetMood !== "all") {
      if (item.mood.toLowerCase() !== targetMood) return false;
    }

    if (q) {
      const fields = [
        item.title,
        item.ringtoneCategory,
        item.mood,
        item.description ?? "",
        item.creatorHandle,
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
    .filter((item): item is RingtoneDetailRecord => Boolean(item));
}

/**
 * Generates a deterministic playable 16-bit mono PCM WAV buffer for audio preview
 * and offline ringtone export without requiring external CDN audio assets.
 */
export function buildSynthesizedWavBytes(params: {
  chordFreqsHz: readonly [number, number, number];
  tempoBpm: number;
  previewSeconds?: number;
  sampleRateHz?: number;
}): Uint8Array {
  const sampleRate = Math.max(8000, Math.min(44100, params.sampleRateHz ?? 22050));
  const durationSec = Math.max(2, Math.min(30, params.previewSeconds ?? 6));
  const numSamples = Math.floor(sampleRate * durationSec);
  const dataBytes = numSamples * 2;
  const buffer = new ArrayBuffer(44 + dataBytes);
  const view = new DataView(buffer);

  const writeAscii = (offset: number, str: string) => {
    for (let i = 0; i < str.length; i += 1) {
      view.setUint8(offset + i, str.charCodeAt(i));
    }
  };

  writeAscii(0, "RIFF");
  view.setUint32(4, 36 + dataBytes, true);
  writeAscii(8, "WAVE");
  writeAscii(12, "fmt ");
  view.setUint32(16, 16, true); // PCM chunk size
  view.setUint16(20, 1, true); // PCM format
  view.setUint16(22, 1, true); // mono
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * 2, true); // byte rate
  view.setUint16(32, 2, true); // block align
  view.setUint16(34, 16, true); // bits per sample
  writeAscii(36, "data");
  view.setUint32(40, dataBytes, true);

  const beatDuration = 60 / Math.max(60, params.tempoBpm);
  const [f1, f2, f3] = params.chordFreqsHz;

  for (let i = 0; i < numSamples; i += 1) {
    const t = i / sampleRate;
    const stepPos = (t % beatDuration) / beatDuration;
    const noteIndex = Math.floor(t / beatDuration) % 3;
    const leadFreq = noteIndex === 0 ? f1 : noteIndex === 1 ? f2 : f3;
    const envelope =
      stepPos < 0.08
        ? stepPos / 0.08
        : Math.max(0.15, 1 - (stepPos - 0.08) * 0.75);
    const fadeOut =
      t > durationSec - 0.35 ? Math.max(0, (durationSec - t) / 0.35) : 1;

    const signal =
      (0.55 * Math.sin(2 * Math.PI * leadFreq * t) +
        0.25 * Math.sin(2 * Math.PI * f1 * 0.5 * t) +
        0.15 * Math.sin(2 * Math.PI * leadFreq * 2 * t)) *
      envelope *
      fadeOut *
      0.45;

    const pcm = Math.max(-32767, Math.min(32767, Math.round(signal * 32767)));
    view.setInt16(44 + i * 2, pcm, true);
  }

  return new Uint8Array(buffer);
}
