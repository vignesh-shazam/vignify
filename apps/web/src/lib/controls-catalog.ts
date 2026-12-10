/**
 * Vignify Controls Catalog
 * Curated control panel / quick-settings style items for the Controls page.
 */

export type ControlsCategoryKey =
  | "All"
  | "System"
  | "Media"
  | "Brightness"
  | "Volume"
  | "Quick Toggles"
  | "Neon"
  | "Glassmorphism"
  | "Minimal";

export type ControlsStyleFilter =
  | "all"
  | "Glass"
  | "Neon"
  | "Modern"
  | "Minimal"
  | "Colorful"
  | "Dark";

export type ControlsShapeFilter = "all" | "Rounded" | "Pill" | "Square" | "Circle";

export type ControlsColorFilter =
  | "all"
  | "Blue"
  | "Purple"
  | "Green"
  | "Orange"
  | "Pink"
  | "White"
  | "Multicolor";

export type ControlsDeviceFilter =
  | "all"
  | "Xiaomi"
  | "Samsung"
  | "OnePlus"
  | "Stock Android"
  | "iOS Style";

export type ControlsTierFilter = "all" | "free" | "premium";

export type ControlsPreviewKind =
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

export type CatalogControlItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  subtitle: string;
  creator: string;
  creatorSlug: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tags: readonly Exclude<ControlsCategoryKey, "All">[];
  style: Exclude<ControlsStyleFilter, "all">;
  shape: ControlsShapeFilter;
  accentColor: Exclude<ControlsColorFilter, "all">;
  deviceTarget: Exclude<ControlsDeviceFilter, "all">;
  previewKind: ControlsPreviewKind;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
  imageSrc: string;
};

export const CURATED_CONTROLS: readonly CatalogControlItem[] = [
  {
    id: "ctrl-neon-control-panel",
    isLiveDb: false,
    title: "Neon Control Panel",
    subtitle: "System · Glass",
    creator: "@neoncraft",
    creatorSlug: "neoncraft",
    creatorInitial: "N",
    creatorAccent: "#22d3ee",
    creatorVerified: false,
    tags: ["System", "Glassmorphism", "Neon"],
    style: "Neon",
    shape: "Rounded",
    accentColor: "Blue",
    deviceTarget: "Xiaomi",
    previewKind: "neon-control-panel",
    isPremium: false,
    priceInr: 0,
    likesCount: 9100,
    downloadsCount: 218700,
    imageSrc: "",
  },
  {
    id: "ctrl-glass-control-center",
    isLiveDb: false,
    title: "Glass Control Center",
    subtitle: "System · Modern",
    creator: "@uiworld",
    creatorSlug: "uiworld",
    creatorInitial: "U",
    creatorAccent: "#c084fc",
    creatorVerified: true,
    tags: ["Glassmorphism", "System"],
    style: "Glass",
    shape: "Rounded",
    accentColor: "Purple",
    deviceTarget: "Stock Android",
    previewKind: "glass-control-center",
    isPremium: true,
    priceInr: 49,
    likesCount: 7600,
    downloadsCount: 194300,
    imageSrc: "",
  },
  {
    id: "ctrl-circle-controls",
    isLiveDb: false,
    title: "Circle Controls",
    subtitle: "System · Neon",
    creator: "@designhub",
    creatorSlug: "designhub",
    creatorInitial: "D",
    creatorAccent: "#22d3ee",
    creatorVerified: false,
    tags: ["System", "Neon"],
    style: "Neon",
    shape: "Circle",
    accentColor: "Blue",
    deviceTarget: "Stock Android",
    previewKind: "circle-controls",
    isPremium: false,
    priceInr: 0,
    likesCount: 8400,
    downloadsCount: 203100,
    imageSrc: "",
  },
  {
    id: "ctrl-elegant-controls",
    isLiveDb: false,
    title: "Elegant Controls",
    subtitle: "System · Minimal",
    creator: "@pixelpro",
    creatorSlug: "pixelpro",
    creatorInitial: "P",
    creatorAccent: "#c084fc",
    creatorVerified: true,
    tags: ["System", "Minimal"],
    style: "Minimal",
    shape: "Rounded",
    accentColor: "Purple",
    deviceTarget: "Samsung",
    previewKind: "elegant-controls",
    isPremium: true,
    priceInr: 79,
    likesCount: 6900,
    downloadsCount: 172500,
    imageSrc: "",
  },
  {
    id: "ctrl-modern-sliders",
    isLiveDb: false,
    title: "Modern Sliders",
    subtitle: "System · Colorful",
    creator: "@themeverse",
    creatorSlug: "themeverse",
    creatorInitial: "T",
    creatorAccent: "#22d3ee",
    creatorVerified: false,
    tags: ["Brightness", "Volume", "System"],
    style: "Modern",
    shape: "Pill",
    accentColor: "Blue",
    deviceTarget: "Stock Android",
    previewKind: "modern-sliders",
    isPremium: false,
    priceInr: 0,
    likesCount: 7200,
    downloadsCount: 180700,
    imageSrc: "",
  },
  {
    id: "ctrl-glass-icons-controls",
    isLiveDb: false,
    title: "Glass Icons Controls",
    subtitle: "System · Glass",
    creator: "@creativeui",
    creatorSlug: "creativeui",
    creatorInitial: "C",
    creatorAccent: "#c084fc",
    creatorVerified: true,
    tags: ["Glassmorphism", "System", "Quick Toggles"],
    style: "Glass",
    shape: "Rounded",
    accentColor: "Purple",
    deviceTarget: "Xiaomi",
    previewKind: "glass-icons-controls",
    isPremium: true,
    priceInr: 59,
    likesCount: 5800,
    downloadsCount: 149200,
    imageSrc: "",
  },
  {
    id: "ctrl-neon-sliders",
    isLiveDb: false,
    title: "Neon Sliders",
    subtitle: "System · Neon",
    creator: "@dreamdesigner",
    creatorSlug: "dreamdesigner",
    creatorInitial: "D",
    creatorAccent: "#22d3ee",
    creatorVerified: false,
    tags: ["Neon", "Brightness", "Volume"],
    style: "Neon",
    shape: "Rounded",
    accentColor: "Blue",
    deviceTarget: "Stock Android",
    previewKind: "neon-sliders",
    isPremium: false,
    priceInr: 0,
    likesCount: 6100,
    downloadsCount: 158900,
    imageSrc: "",
  },
  {
    id: "ctrl-ios-style",
    isLiveDb: false,
    title: "iOS Style Controls",
    subtitle: "System · Modern",
    creator: "@techvibes",
    creatorSlug: "techvibes",
    creatorInitial: "T",
    creatorAccent: "#c084fc",
    creatorVerified: true,
    tags: ["System", "Minimal", "Quick Toggles"],
    style: "Modern",
    shape: "Rounded",
    accentColor: "White",
    deviceTarget: "Stock Android",
    previewKind: "ios-style-controls",
    isPremium: true,
    priceInr: 99,
    likesCount: 7900,
    downloadsCount: 201400,
    imageSrc: "",
  },
  {
    id: "ctrl-colorful-toggles",
    isLiveDb: false,
    title: "Colorful Toggles",
    subtitle: "System · Colorful",
    creator: "@galaxydesign",
    creatorSlug: "galaxydesign",
    creatorInitial: "G",
    creatorAccent: "#22d3ee",
    creatorVerified: false,
    tags: ["Quick Toggles", "System"],
    style: "Colorful",
    shape: "Square",
    accentColor: "Multicolor",
    deviceTarget: "Samsung",
    previewKind: "colorful-toggles",
    isPremium: false,
    priceInr: 0,
    likesCount: 6300,
    downloadsCount: 165700,
    imageSrc: "",
  },
  {
    id: "ctrl-dark-controls-pack",
    isLiveDb: false,
    title: "Dark Controls Pack",
    subtitle: "System · Dark",
    creator: "@vignifycreator",
    creatorSlug: "vignifycreator",
    creatorInitial: "V",
    creatorAccent: "#c084fc",
    creatorVerified: true,
    tags: ["System", "Quick Toggles", "Minimal"],
    style: "Dark",
    shape: "Rounded",
    accentColor: "Purple",
    deviceTarget: "Xiaomi",
    previewKind: "dark-controls-pack",
    isPremium: true,
    priceInr: 89,
    likesCount: 6700,
    downloadsCount: 171100,
    imageSrc: "",
  },
];

export function formatCompactCountControls(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return String(n);
}
