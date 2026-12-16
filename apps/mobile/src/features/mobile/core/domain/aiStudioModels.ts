import type {
  CreatorUploadCategory,
} from "./creatorDashboardModels.ts";

export type AiCreationTypeId =
  | "wallpaper"
  | "theme"
  | "icon_pack"
  | "widget"
  | "controls"
  | "ringtone"
  | "live_wallpaper";

export type AiProviderTier =
  | "free_community"
  | "free_edge_gateway"
  | "credit_priority";

export type AiJobStatus =
  | "queued"
  | "running"
  | "processing"
  | "completed"
  | "failed"
  | "canceled";

export type AiQualityPreset = "fast" | "balanced" | "ultra";
export type AiSeedMode = "random" | "locked";

export type AiAdvancedSettings = {
  providerTier: AiProviderTier;
  qualityPreset: AiQualityPreset;
  seedMode: AiSeedMode;
  lockedSeed: number;
  guidanceScale: number;
  strictSafetyFilter: boolean;
  confirmBeforeCreditSpend: boolean;
};

export type AiCreationTypeDescriptor = {
  id: AiCreationTypeId;
  label: string;
  shortLabel: string;
  description: string;
  providerModelLabel: string;
  freeTierSupported: boolean;
  freeQuotaUnitsCost: number;
  estimatedCreditCost: number;
  supportsExactProgress: boolean;
  outputFormatLabel: string;
  aspectRatios: readonly string[];
  styles: readonly string[];
  optionLabel: string;
  options: readonly string[];
  defaultAspectRatio: string;
  defaultStyle: string;
  defaultOption: string;
  accentGradient: string;
  creatorCategory: CreatorUploadCategory;
};

export type AiDraftRequest = {
  creationType: AiCreationTypeId;
  prompt: string;
  negativePrompt: string;
  aspectRatio: string;
  stylePreset: string;
  typeSpecificOption: string;
  variationCount: number;
  parentJobId?: string;
  refineStrength?: number;
};

export type AiEditAdjustments = {
  brightnessPct: number;
  contrastPct: number;
  saturationPct: number;
  blurPx: number;
  tintHex: string;
};

export type AiGeneratedVariant = {
  id: string;
  label: string;
  previewDataUrl: string;
  seed: number;
  paletteHexes: readonly [string, string, string];
  metadataSummary: string;
  edits?: AiEditAdjustments;
};

export type AiGenerationJob = {
  id: string;
  creationType: AiCreationTypeId;
  title: string;
  prompt: string;
  negativePrompt: string;
  aspectRatio: string;
  stylePreset: string;
  typeSpecificOption: string;
  providerTier: AiProviderTier;
  providerLabel: string;
  executionMode: "server_gateway" | "local_deterministic_free_preview";
  supportsExactProgress: boolean;
  status: AiJobStatus;
  quotaUnitsCharged: number;
  creditsCharged: number;
  refunded: boolean;
  errorMessage?: string;
  createdAt: string;
  updatedAt: string;
  completedAt?: string;
  parentJobId?: string;
  variants: AiGeneratedVariant[];
  selectedVariantId?: string;
};

export type AiUsageLedgerEntry = {
  id: string;
  jobId: string;
  kind: "free_quota_debit" | "credit_debit" | "failed_job_refund" | "daily_reset" | "credit_topup";
  title: string;
  freeQuotaDelta: number;
  creditDelta: number;
  createdAt: string;
  note: string;
};

export type AiQuotaLedgerState = {
  dailyFreeLimit: number;
  freeQuotaUsedToday: number;
  freeQuotaResetDate: string;
  purchasedCreditsBalance: number;
  totalJobsSubmitted: number;
  usageHistory: AiUsageLedgerEntry[];
};

export type AiCostEstimate = {
  providerTier: AiProviderTier;
  providerLabel: string;
  estimatedUnits: number;
  usesFreeQuota: boolean;
  freeUnitsRequired: number;
  paidCreditsRequired: number;
  freeQuotaRemainingAfter: number;
  creditsRemainingAfter: number;
  hasSufficientBalance: boolean;
  blockingReason?: string;
  uncertaintyNote: string;
};

export const MIN_AI_PROMPT_LENGTH = 8;
export const MAX_AI_PROMPT_LENGTH = 240;
export const MAX_NEGATIVE_PROMPT_LENGTH = 160;
export const DAILY_FREE_AI_QUOTA_UNITS = 12;

export const DEFAULT_AI_ADVANCED_SETTINGS: AiAdvancedSettings = {
  providerTier: "free_community",
  qualityPreset: "balanced",
  seedMode: "random",
  lockedSeed: 42819,
  guidanceScale: 7.5,
  strictSafetyFilter: true,
  confirmBeforeCreditSpend: true,
};

export const DEFAULT_AI_EDIT_ADJUSTMENTS: AiEditAdjustments = {
  brightnessPct: 100,
  contrastPct: 100,
  saturationPct: 100,
  blurPx: 0,
  tintHex: "",
};

const BLOCKED_SAFETY_TERMS = [
  "nsfw",
  "nude",
  "explicit",
  "gore",
  "self-harm",
  "malware",
];

export const AI_CREATION_TYPES: readonly AiCreationTypeDescriptor[] = [
  {
    id: "wallpaper",
    label: "AI Wallpaper Generator",
    shortLabel: "Wallpaper",
    description: "Generate crisp AMOLED, minimal, sci-fi & nature backgrounds sized for Android.",
    providerModelLabel: "Vignify Free Studio Diffusion / Edge Proxy",
    freeTierSupported: true,
    freeQuotaUnitsCost: 1,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "4K Artwork / SVG Preview",
    aspectRatios: ["9:19.5 Tall", "9:16 Standard", "1:1 Square"],
    styles: ["AMOLED Neon", "Minimalist", "Cyberpunk", "Nature 4K", "Abstract Glass"],
    optionLabel: "Resolution Target",
    options: ["1440×3200 QHD+", "1080×2400 FHD+"],
    defaultAspectRatio: "9:19.5 Tall",
    defaultStyle: "AMOLED Neon",
    defaultOption: "1440×3200 QHD+",
    accentGradient: "linear-gradient(135deg, #7c3aed, #ec4899)",
    creatorCategory: "Wallpaper",
  },
  {
    id: "theme",
    label: "AI Theme Generator",
    shortLabel: "Theme",
    description: "Compose coordinated color tokens, dock styling & wallpaper pairings for Android launchers.",
    providerModelLabel: "Vignify Theme Token Synthesizer",
    freeTierSupported: true,
    freeQuotaUnitsCost: 2,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "JSON Theme Manifest + Wallpaper",
    aspectRatios: ["9:19.5 Lock+Home", "Dual Stage"],
    styles: ["Frosted Glass", "Obsidian Dark", "Material Pastel", "Cyber Grid"],
    optionLabel: "Launcher Target",
    options: ["HyperOS / MIUI", "One UI", "Material You"],
    defaultAspectRatio: "9:19.5 Lock+Home",
    defaultStyle: "Frosted Glass",
    defaultOption: "HyperOS / MIUI",
    accentGradient: "linear-gradient(135deg, #2563eb, #06b6d4)",
    creatorCategory: "Theme",
  },
  {
    id: "icon_pack",
    label: "AI Icon Pack Generator",
    shortLabel: "Icon Pack",
    description: "Design matching adaptive icon sets with custom glyph geometry and surface fills.",
    providerModelLabel: "Vignify Vector Icon Generator",
    freeTierSupported: true,
    freeQuotaUnitsCost: 2,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "Adaptive Vector Icon Set",
    aspectRatios: ["1:1 Adaptive", "Squircle Grid"],
    styles: ["3D Soft Clay", "Neon Line", "Minimal Flat", "Frosted Glass"],
    optionLabel: "Mask Geometry",
    options: ["Squircle", "Circle", "Rounded Square"],
    defaultAspectRatio: "1:1 Adaptive",
    defaultStyle: "Neon Line",
    defaultOption: "Squircle",
    accentGradient: "linear-gradient(135deg, #6d28d9, #22d3ee)",
    creatorCategory: "Icons",
  },
  {
    id: "widget",
    label: "AI Widget Generator",
    shortLabel: "Widget",
    description: "Create clock, weather, battery & music player widget layouts with live palette tuning.",
    providerModelLabel: "Vignify Widget Spec Composer",
    freeTierSupported: true,
    freeQuotaUnitsCost: 1,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "Android Widget Blueprint",
    aspectRatios: ["2×2 Compact", "4×1 Bar", "4×2 Card"],
    styles: ["Glass Blur", "AMOLED Digital", "Minimal Typo", "Anime Pop"],
    optionLabel: "Widget Category",
    options: ["Clock", "Weather", "Music Player", "Battery Ring"],
    defaultAspectRatio: "4×2 Card",
    defaultStyle: "Glass Blur",
    defaultOption: "Clock",
    accentGradient: "linear-gradient(135deg, #059669, #10b981)",
    creatorCategory: "Widget",
  },
  {
    id: "controls",
    label: "AI Controls Generator",
    shortLabel: "Controls",
    description: "Generate stylized quick-settings control panels, brightness sliders & toggle accents.",
    providerModelLabel: "Vignify Control Shade Designer",
    freeTierSupported: true,
    freeQuotaUnitsCost: 1,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "Controls Preset Manifest",
    aspectRatios: ["3-Column", "4-Column"],
    styles: ["Cyber Neon", "Hyper Glass", "Monochrome Pro", "Emerald Calm"],
    optionLabel: "Tile Shape",
    options: ["Pill", "Rounded", "Circle"],
    defaultAspectRatio: "4-Column",
    defaultStyle: "Hyper Glass",
    defaultOption: "Pill",
    accentGradient: "linear-gradient(135deg, #0284c7, #38bdf8)",
    creatorCategory: "Controls",
  },
  {
    id: "ringtone",
    label: "AI Ringtone Generator",
    shortLabel: "Ringtone",
    description: "Synthesize clean notification chimes & ambient synth loops ready for Android ringtones.",
    providerModelLabel: "Vignify Audio Chime Synthesizer",
    freeTierSupported: true,
    freeQuotaUnitsCost: 1,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "WAV Harmonic Loop",
    aspectRatios: ["8s Chime", "15s Ringtone", "30s Loop"],
    styles: ["Ambient Marimba", "Synthwave Pulse", "Lo-Fi Piano", "Soft Notification"],
    optionLabel: "Tempo / Mood",
    options: ["90 BPM Calm", "115 BPM Balanced", "130 BPM Energetic"],
    defaultAspectRatio: "15s Ringtone",
    defaultStyle: "Ambient Marimba",
    defaultOption: "115 BPM Balanced",
    accentGradient: "linear-gradient(135deg, #db2777, #f43f5e)",
    creatorCategory: "Ringtone",
  },
  {
    id: "live_wallpaper",
    label: "AI Live Wallpaper Generator",
    shortLabel: "Live Wallpaper",
    description: "Compose animated gradient & parallax scene loops with battery-aware frame targets.",
    providerModelLabel: "Vignify Motion Loop Studio",
    freeTierSupported: true,
    freeQuotaUnitsCost: 3,
    estimatedCreditCost: 0,
    supportsExactProgress: false,
    outputFormatLabel: "Animated Scene + Keyframe",
    aspectRatios: ["9:19.5 Loop", "9:16 Loop"],
    styles: ["Aurora Drift", "Cyber Tunnel", "Sakura Breeze", "Cosmic Nebula"],
    optionLabel: "Frame Target",
    options: ["30 fps Battery Saver", "60 fps Smooth"],
    defaultAspectRatio: "9:19.5 Loop",
    defaultStyle: "Aurora Drift",
    defaultOption: "60 fps Smooth",
    accentGradient: "linear-gradient(135deg, #4f46e5, #9333ea)",
    creatorCategory: "Live Wallpaper",
  },
];

export const AI_PROMPT_TEMPLATES: Record<AiCreationTypeId, readonly string[]> = {
  wallpaper: [
    "Neon cyber canyon under violet meteor shower 4K",
    "Serene twilight mountain lake with glowing aurora mist",
    "Minimalist obsidian waves with crisp cyan rim lighting",
  ],
  theme: [
    "Frosted purple glass HyperOS theme with translucent dock",
    "Monochrome obsidian dark UI with electric cyan highlights",
    "Minimal sandstone daylight aesthetic with soft indigo cards",
  ],
  icon_pack: [
    "Squircle neon gradient outline icons on dark velvet base",
    "Soft 3D frosted clay pastel icons with subtle rim glow",
    "Crisp monochrome geometric line icons for minimal setups",
  ],
  widget: [
    "Translucent dual glass digital clock widget with weather summary",
    "Minimal cosmic album art music widget with progress glow",
    "Neon circular battery indicator and quick toggle pill",
  ],
  controls: [
    "Dark frosted glass quick settings shade with violet glow pills",
    "High-contrast emerald minimalist brightness and volume controls",
    "Cyber neon tile grid with electric cyan slider accents",
  ],
  ringtone: [
    "Clean ambient marimba wake chime with warm reverb tail",
    "Uplifting synthwave retro arpeggio 15-second ringtone loop",
    "Soft glass droplet notification tone with gentle sustain",
  ],
  live_wallpaper: [
    "Glowing northern lights drifting over silent alpine lake loop",
    "Endless cyberpunk neon tunnel with smooth parallax depth",
    "Floating cherry blossom petals above twilight temple roofs",
  ],
};

export function getAiTypeDescriptor(
  typeId: AiCreationTypeId,
): AiCreationTypeDescriptor {
  return (
    AI_CREATION_TYPES.find((t) => t.id === typeId) ?? AI_CREATION_TYPES[0]
  );
}

export function validateAiStudioPrompt(params: {
  prompt: string;
  negativePrompt?: string;
  strictSafetyFilter?: boolean;
}): { valid: boolean; error?: string; cleanPrompt: string } {
  const cleanPrompt = params.prompt.trim().replace(/\s+/g, " ");
  if (cleanPrompt.length < MIN_AI_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Enter at least ${MIN_AI_PROMPT_LENGTH} characters describing your creation.`,
      cleanPrompt,
    };
  }
  if (cleanPrompt.length > MAX_AI_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Prompt cannot exceed ${MAX_AI_PROMPT_LENGTH} characters.`,
      cleanPrompt,
    };
  }
  const neg = (params.negativePrompt ?? "").trim();
  if (neg.length > MAX_NEGATIVE_PROMPT_LENGTH) {
    return {
      valid: false,
      error: `Negative prompt cannot exceed ${MAX_NEGATIVE_PROMPT_LENGTH} characters.`,
      cleanPrompt,
    };
  }
  if (params.strictSafetyFilter !== false) {
    const lower = cleanPrompt.toLowerCase();
    const matched = BLOCKED_SAFETY_TERMS.find((term) => lower.includes(term));
    if (matched) {
      return {
        valid: false,
        error: `Prompt contains blocked safety keyword "${matched}". Adjust prompt to match Vignify community guidelines.`,
        cleanPrompt,
      };
    }
  }
  return { valid: true, cleanPrompt };
}

export function validateAiAdvancedSettings(
  settings: AiAdvancedSettings,
): { valid: boolean; error?: string } {
  if (settings.guidanceScale < 3 || settings.guidanceScale > 15) {
    return {
      valid: false,
      error: "Guidance strength must stay between 3 and 15.",
    };
  }
  if (
    settings.seedMode === "locked" &&
    (!Number.isInteger(settings.lockedSeed) ||
      settings.lockedSeed < 1 ||
      settings.lockedSeed > 999999999)
  ) {
    return {
      valid: false,
      error: "Locked seed must be an integer between 1 and 999999999.",
    };
  }
  return { valid: true };
}

export function normalizeQuotaForDate(
  quota: AiQuotaLedgerState,
  todayKey: string,
): AiQuotaLedgerState {
  if (quota.freeQuotaResetDate === todayKey) {
    return quota;
  }
  const resetEntry: AiUsageLedgerEntry = {
    id: `ai-reset-${todayKey}`,
    jobId: "system-reset",
    kind: "daily_reset",
    title: "Daily Free AI Quota Reset",
    freeQuotaDelta: quota.dailyFreeLimit,
    creditDelta: 0,
    createdAt: `${todayKey}T00:00:00.000Z`,
    note: `Reset free quota to ${quota.dailyFreeLimit} units for ${todayKey}.`,
  };
  return {
    ...quota,
    freeQuotaUsedToday: 0,
    freeQuotaResetDate: todayKey,
    usageHistory: [resetEntry, ...quota.usageHistory].slice(0, 60),
  };
}

export function estimateAiGenerationCost(params: {
  creationType: AiCreationTypeId;
  settings: AiAdvancedSettings;
  quota: AiQuotaLedgerState;
  variationCount: number;
}): AiCostEstimate {
  const desc = getAiTypeDescriptor(params.creationType);
  const multiplier = params.settings.qualityPreset === "ultra" ? 2 : 1;
  const countFactor = Math.max(1, Math.min(4, Math.round(params.variationCount)));
  const estimatedUnits = desc.freeQuotaUnitsCost * multiplier + (countFactor > 2 ? 1 : 0);

  const freeRemaining = Math.max(
    0,
    params.quota.dailyFreeLimit - params.quota.freeQuotaUsedToday,
  );

  if (params.settings.providerTier === "credit_priority") {
    const creditCost = Math.max(1, estimatedUnits);
    const hasCredits = params.quota.purchasedCreditsBalance >= creditCost;
    return {
      providerTier: params.settings.providerTier,
      providerLabel: "Priority Credit Queue (Backend Required)",
      estimatedUnits,
      usesFreeQuota: false,
      freeUnitsRequired: 0,
      paidCreditsRequired: creditCost,
      freeQuotaRemainingAfter: freeRemaining,
      creditsRemainingAfter: Math.max(
        0,
        params.quota.purchasedCreditsBalance - creditCost,
      ),
      hasSufficientBalance: hasCredits,
      blockingReason: hasCredits
        ? undefined
        : `Insufficient purchased credits (${params.quota.purchasedCreditsBalance} available, ${creditCost} needed). Top up in AI Credit Wallet or switch to Free Community Tier.`,
      uncertaintyNote:
        "Actual credit settlement & storage bandwidth are reconciled by the backend after job completion. Failed jobs refund deducted credits.",
    };
  }

  const hasFreeQuota = freeRemaining >= estimatedUnits;
  return {
    providerTier: params.settings.providerTier,
    providerLabel:
      params.settings.providerTier === "free_edge_gateway"
        ? "Free Edge Proxy Adapter"
        : desc.providerModelLabel,
    estimatedUnits,
    usesFreeQuota: true,
    freeUnitsRequired: estimatedUnits,
    paidCreditsRequired: 0,
    freeQuotaRemainingAfter: Math.max(0, freeRemaining - estimatedUnits),
    creditsRemainingAfter: params.quota.purchasedCreditsBalance,
    hasSufficientBalance: hasFreeQuota,
    blockingReason: hasFreeQuota
      ? undefined
      : `Daily free quota exhausted (${freeRemaining} units left, ${estimatedUnits} required). Quota resets daily at 00:00 UTC.`,
    uncertaintyNote:
      "Free-tier execution shares queue capacity and storage limits; upstream rate limits may queue or retry requests.",
  };
}

export function validateAiRefineRequest(params: {
  parentPrompt: string;
  refineDelta: string;
  refineStrength: number;
}): { valid: boolean; error?: string; combinedPrompt: string } {
  const delta = params.refineDelta.trim();
  const base = params.parentPrompt.trim();
  const combinedPrompt = delta ? `${base}, ${delta}`.slice(0, MAX_AI_PROMPT_LENGTH) : base;

  if (params.refineStrength < 0.1 || params.refineStrength > 0.95) {
    return {
      valid: false,
      error: "Refine strength must be between 0.10 and 0.95.",
      combinedPrompt,
    };
  }
  const check = validateAiStudioPrompt({ prompt: combinedPrompt });
  if (!check.valid) {
    return { valid: false, error: check.error, combinedPrompt };
  }
  return { valid: true, combinedPrompt: check.cleanPrompt };
}
