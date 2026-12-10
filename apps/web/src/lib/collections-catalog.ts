export type CollectionAssetKind =
  | "Wallpaper"
  | "Theme"
  | "Icons"
  | "Ringtone";

export type OwnershipKind = "uploaded" | "purchased";

export type CollectionIconPreset = "purple-glass" | "colorpop" | "gold-oled";

export type CollectionOwnedItem = {
  id: string;
  isLiveDb: boolean;
  kind: CollectionAssetKind;
  ownership: OwnershipKind;
  title: string;
  likesCount: number;
  downloadsCount: number;
  imageSrc: string;
  isLightSurface?: boolean;
  iconPreset?: CollectionIconPreset;
  ringtoneDuration?: string;
  ringtoneTone?: "synth" | "rain" | "chime";
  ringtoneColor?: "magenta" | "cyan" | "violet";
  subtitle?: string;
  priceInr?: number;
};

export const CURATED_COLLECTION_ITEMS: readonly CollectionOwnedItem[] = [
  {
    id: "col-sunset-peaks",
    isLiveDb: false,
    kind: "Wallpaper",
    ownership: "uploaded",
    title: "Sunset Peaks",
    subtitle: "4K UHD · Portrait Wallpaper",
    likesCount: 3200,
    downloadsCount: 56400,
    imageSrc: "/images/landing/sunset-peaks.jpg",
  },
  {
    id: "col-neo-glass-theme",
    isLiveDb: false,
    kind: "Theme",
    ownership: "purchased",
    title: "Neo Glass Theme",
    subtitle: "HyperOS · Dual Screen Theme",
    likesCount: 5800,
    downloadsCount: 112700,
    imageSrc: "/images/landing/hyperos-theme.jpg",
    priceInr: 79,
  },
  {
    id: "col-purple-glass-icons",
    isLiveDb: false,
    kind: "Icons",
    ownership: "uploaded",
    title: "Purple Glass Icons",
    subtitle: "2,400+ Frosted Violet Icons",
    likesCount: 4100,
    downloadsCount: 87900,
    imageSrc: "/images/themes/glass-cubes.jpg",
    iconPreset: "purple-glass",
  },
  {
    id: "col-night-drive",
    isLiveDb: false,
    kind: "Ringtone",
    ownership: "purchased",
    title: "Night Drive",
    subtitle: "Synthwave Ambient Tone",
    likesCount: 2600,
    downloadsCount: 44100,
    imageSrc: "/images/landing/neon-city.jpg",
    ringtoneDuration: "0:32",
    ringtoneTone: "synth",
    ringtoneColor: "magenta",
    priceInr: 29,
  },
  {
    id: "col-aurora-sky",
    isLiveDb: false,
    kind: "Wallpaper",
    ownership: "purchased",
    title: "Aurora Sky",
    subtitle: "4K AMOLED · Live Wallpaper",
    likesCount: 7900,
    downloadsCount: 201600,
    imageSrc: "/images/landing/aurora-peaks.jpg",
    priceInr: 49,
  },
  {
    id: "col-dark-horizon-theme",
    isLiveDb: false,
    kind: "Theme",
    ownership: "uploaded",
    title: "Dark Horizon Theme",
    subtitle: "MIUI / HyperOS Dark Theme",
    likesCount: 4400,
    downloadsCount: 98300,
    imageSrc: "/images/themes/sunset-fire.jpg",
  },
  {
    id: "col-colorpop-icons",
    isLiveDb: false,
    kind: "Icons",
    ownership: "purchased",
    title: "ColorPop Icons",
    subtitle: "3,100+ 3D Vivid Icons",
    likesCount: 6700,
    downloadsCount: 163200,
    imageSrc: "/images/landing/cosmic-waves.jpg",
    iconPreset: "colorpop",
    priceInr: 99,
  },
  {
    id: "col-rain-ambience",
    isLiveDb: false,
    kind: "Ringtone",
    ownership: "uploaded",
    title: "Rain Ambience",
    subtitle: "Calm Acoustic Rain Chime",
    likesCount: 5100,
    downloadsCount: 121900,
    imageSrc: "/images/landing/forest-mist.jpg",
    ringtoneDuration: "1:08",
    ringtoneTone: "rain",
    ringtoneColor: "cyan",
  },
  {
    id: "col-forest-cascade",
    isLiveDb: false,
    kind: "Wallpaper",
    ownership: "uploaded",
    title: "Forest Cascade",
    subtitle: "4K Nature · Scenic Backdrop",
    likesCount: 4900,
    downloadsCount: 177400,
    imageSrc: "/images/landing/forest-mist.jpg",
  },
  {
    id: "col-light-minimal-theme",
    isLiveDb: false,
    kind: "Theme",
    ownership: "purchased",
    title: "Light Minimal Theme",
    subtitle: "Pastel Glass · Daylight Theme",
    likesCount: 3800,
    downloadsCount: 65700,
    imageSrc: "/images/themes/glass-pastel.jpg",
    isLightSurface: true,
    priceInr: 69,
  },
  {
    id: "col-anime-crimson",
    isLiveDb: false,
    kind: "Wallpaper",
    ownership: "purchased",
    title: "Crimson Moon",
    subtitle: "Anime 4K · Edition",
    likesCount: 6200,
    downloadsCount: 148900,
    imageSrc: "/images/themes/anime-crimson.jpg",
    priceInr: 49,
  },
  {
    id: "col-obsidian-gold-icons",
    isLiveDb: false,
    kind: "Icons",
    ownership: "purchased",
    title: "Obsidian Gold Icons",
    subtitle: "AMOLED Luxury Gold Set",
    likesCount: 4300,
    downloadsCount: 109400,
    imageSrc: "/images/landing/dark-galaxy.jpg",
    iconPreset: "gold-oled",
    priceInr: 69,
  },
  {
    id: "col-morning-chime",
    isLiveDb: false,
    kind: "Ringtone",
    ownership: "uploaded",
    title: "Cosmic Chime",
    subtitle: "Crystal Notification Loop",
    likesCount: 2950,
    downloadsCount: 58300,
    imageSrc: "/images/landing/dark-galaxy.jpg",
    ringtoneDuration: "0:24",
    ringtoneTone: "chime",
    ringtoneColor: "violet",
  },
  {
    id: "col-pure-minimal-theme",
    isLiveDb: false,
    kind: "Theme",
    ownership: "uploaded",
    title: "Pure Minimal Ridge",
    subtitle: "Pixel AOSP · Clean Theme",
    likesCount: 4720,
    downloadsCount: 132100,
    imageSrc: "/images/themes/pure-minimal.jpg",
    isLightSurface: true,
  },
  {
    id: "col-neon-skyline",
    isLiveDb: false,
    kind: "Wallpaper",
    ownership: "uploaded",
    title: "Neon Boulevard",
    subtitle: "Cyberpunk 4K · AMOLED",
    likesCount: 5400,
    downloadsCount: 168200,
    imageSrc: "/images/landing/neon-city.jpg",
  },
];
