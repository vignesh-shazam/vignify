export type OnboardingCategoryKey =
  | "All"
  | "Wallpapers"
  | "Themes"
  | "Icons"
  | "Ringtones"
  | "Widgets";

export type OnboardingDiscoverItem = {
  id: string;
  title: string;
  category: Exclude<OnboardingCategoryKey, "All">;
  creator: string;
  accentGradient: string;
  priceLabel: string;
  isPremium: boolean;
  rating: string;
};

export type OnboardingAestheticId =
  | "amoled-neon"
  | "minimal-clean"
  | "glass-pro"
  | "nature-calm";

export type OnboardingAestheticPreset = {
  id: OnboardingAestheticId;
  name: string;
  tagline: string;
  preferredTheme: "dark" | "light" | "glass";
  previewGradient: string;
  accentHex: string;
};

export type OnboardingAiAssetType =
  | "Wallpaper"
  | "Theme"
  | "Icon Pack"
  | "Ringtone";

export const MIN_AI_ONBOARDING_PROMPT = 8;
export const MAX_AI_ONBOARDING_PROMPT = 240;

export const ONBOARDING_CATEGORIES: readonly OnboardingCategoryKey[] = [
  "All",
  "Wallpapers",
  "Themes",
  "Icons",
  "Ringtones",
  "Widgets",
];

export const ONBOARDING_DISCOVER_ITEMS: readonly OnboardingDiscoverItem[] = [
  {
    id: "ob-disc-neon-horizon",
    title: "Neon Horizon 4K",
    category: "Wallpapers",
    creator: "@pixelverse",
    accentGradient: "linear-gradient(135deg, #4c1d95, #db2777)",
    priceLabel: "Free",
    isPremium: false,
    rating: "4.9",
  },
  {
    id: "ob-disc-frost-glass",
    title: "Frost Glass UI",
    category: "Themes",
    creator: "@glassify",
    accentGradient: "linear-gradient(135deg, #1d4ed8, #06b6d4)",
    priceLabel: "₹69",
    isPremium: true,
    rating: "4.8",
  },
  {
    id: "ob-disc-cyber-icons",
    title: "Cyber Line Icons",
    category: "Icons",
    creator: "@iconcraft",
    accentGradient: "linear-gradient(135deg, #6d28d9, #22d3ee)",
    priceLabel: "Free",
    isPremium: false,
    rating: "4.9",
  },
  {
    id: "ob-disc-emerald-chime",
    title: "Emerald Chime",
    category: "Ringtones",
    creator: "@soundverse",
    accentGradient: "linear-gradient(135deg, #047857, #14b8a6)",
    priceLabel: "Free",
    isPremium: false,
    rating: "4.7",
  },
  {
    id: "ob-disc-clock-widget",
    title: "Glass Clock Pro",
    category: "Widgets",
    creator: "@widgetverse",
    accentGradient: "linear-gradient(135deg, #581c87, #ec4899)",
    priceLabel: "₹49",
    isPremium: true,
    rating: "4.8",
  },
  {
    id: "ob-disc-sakura-dusk",
    title: "Sakura Night Loop",
    category: "Wallpapers",
    creator: "@animeworld",
    accentGradient: "linear-gradient(135deg, #9d174d, #7c3aed)",
    priceLabel: "Free",
    isPremium: false,
    rating: "4.9",
  },
  {
    id: "ob-disc-minimal-dark",
    title: "Pure Minimal Pack",
    category: "Icons",
    creator: "@minimalui",
    accentGradient: "linear-gradient(135deg, #1e293b, #4f46e5)",
    priceLabel: "₹59",
    isPremium: true,
    rating: "4.8",
  },
  {
    id: "ob-disc-pulse-beat",
    title: "Cyber Pulse Tone",
    category: "Ringtones",
    creator: "@beatzhub",
    accentGradient: "linear-gradient(135deg, #7e22ce, #f97316)",
    priceLabel: "Free",
    isPremium: false,
    rating: "4.7",
  },
];

export const ONBOARDING_AESTHETICS: readonly OnboardingAestheticPreset[] = [
  {
    id: "amoled-neon",
    name: "AMOLED Neon",
    tagline: "Deep midnight blacks + electric purple accents",
    preferredTheme: "dark",
    previewGradient: "linear-gradient(155deg, #090517, #3b0764 58%, #db2777)",
    accentHex: "#d946ef",
  },
  {
    id: "glass-pro",
    name: "Glass Frosted",
    tagline: "Translucent panels + atmospheric aurora glow",
    preferredTheme: "glass",
    previewGradient: "linear-gradient(155deg, #0e1736, #4338ca 58%, #22d3ee)",
    accentHex: "#38bdf8",
  },
  {
    id: "minimal-clean",
    name: "Minimal Light",
    tagline: "Crisp daylight surfaces + calm indigo typography",
    preferredTheme: "light",
    previewGradient: "linear-gradient(155deg, #eef2ff, #c7d2fe 58%, #a78bfa)",
    accentHex: "#7c3aed",
  },
  {
    id: "nature-calm",
    name: "Alpine Calm",
    tagline: "Twilight emerald tones + balanced contrast",
    preferredTheme: "dark",
    previewGradient: "linear-gradient(155deg, #071921, #065f46 58%, #0ea5e9)",
    accentHex: "#34d399",
  },
];

export const AI_ONBOARDING_STARTERS: Record<
  OnboardingAiAssetType,
  readonly string[]
> = {
  Wallpaper: [
    "Neon cyber canyon under violet meteor shower 4K",
    "Serene twilight mountain lake with glowing aurora mist",
  ],
  Theme: [
    "Frosted purple glass HyperOS theme with translucent cards",
    "Monochrome obsidian setup with electric cyan outlines",
  ],
  "Icon Pack": [
    "Squircle neon gradient line icons on dark velvet base",
    "Minimal 3D clay pastels with soft glass reflections",
  ],
  Ringtone: [
    "Clean ambient marimba chime for morning notifications",
    "Synthwave retro pulse 20-second loop",
  ],
};

export function filterOnboardingDiscoverItems(
  items: readonly OnboardingDiscoverItem[],
  category: OnboardingCategoryKey,
  query: string,
): OnboardingDiscoverItem[] {
  const normalizedQuery = query.trim().toLowerCase();
  return items.filter((item) => {
    const matchesCategory = category === "All" || item.category === category;
    if (!matchesCategory) return false;
    if (!normalizedQuery) return true;
    return (
      item.title.toLowerCase().includes(normalizedQuery) ||
      item.creator.toLowerCase().includes(normalizedQuery) ||
      item.category.toLowerCase().includes(normalizedQuery)
    );
  });
}

export function validateAiOnboardingPrompt(prompt: string): string | null {
  const trimmed = prompt.trim();
  if (trimmed.length < MIN_AI_ONBOARDING_PROMPT) {
    return `Describe your creation in at least ${MIN_AI_ONBOARDING_PROMPT} characters.`;
  }
  if (trimmed.length > MAX_AI_ONBOARDING_PROMPT) {
    return `Keep your prompt within ${MAX_AI_ONBOARDING_PROMPT} characters.`;
  }
  return null;
}
