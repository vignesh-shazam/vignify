import type { PublicCategoryContentItem } from "@/lib/public-content";

export type RingtoneCategoryKey =
  | "All"
  | "Trending"
  | "Music"
  | "BGM / Beats"
  | "Cinematic"
  | "Notification"
  | "Nature"
  | "Anime"
  | "Funny";

export type RingtoneDurationFilter = "all" | "short" | "medium" | "long";

export type RingtoneMoodFilter =
  | "all"
  | "Energetic"
  | "Epic"
  | "Chill / Relax"
  | "Clean Alert"
  | "Playful";

export type RingtoneTierFilter = "all" | "free" | "premium";

export type RingtoneQualityFilter =
  | "all"
  | "Lossless FLAC"
  | "320kbps MP3"
  | "HD AAC";

export type RingtoneWaveformColor =
  | "magenta"
  | "cyan"
  | "emerald"
  | "violet"
  | "orange"
  | "sky"
  | "gold"
  | "pink"
  | "purple"
  | "peach";

export type RingtoneSynthProfile =
  | "electronic"
  | "epic"
  | "nature"
  | "anime"
  | "edm"
  | "lofi"
  | "funny"
  | "alert"
  | "piano";

export type CatalogRingtoneItem = {
  id: string;
  isLiveDb: boolean;
  title: string;
  subtitle: string;
  creator: string;
  creatorSlug: string;
  creatorInitial: string;
  creatorAccent: string;
  creatorVerified?: boolean;
  tags: readonly Exclude<RingtoneCategoryKey, "All">[];
  durationSec: number;
  durationLabel: string;
  mood: Exclude<RingtoneMoodFilter, "all">;
  quality: Exclude<RingtoneQualityFilter, "all">;
  waveformColor: RingtoneWaveformColor;
  synthProfile: RingtoneSynthProfile;
  isPremium: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
};

export const CURATED_RINGTONES: readonly CatalogRingtoneItem[] = [
  {
    id: "ring-cyber-beats",
    isLiveDb: false,
    title: "Cyber Beats",
    subtitle: "BGM · #Electronic",
    creator: "@soundverse",
    creatorSlug: "soundverse",
    creatorInitial: "S",
    creatorAccent: "from-fuchsia-500 to-purple-600",
    creatorVerified: true,
    tags: ["Trending", "BGM / Beats", "Music"],
    durationSec: 30,
    durationLabel: "0:30",
    mood: "Energetic",
    quality: "320kbps MP3",
    waveformColor: "magenta",
    synthProfile: "electronic",
    isPremium: false,
    priceInr: 0,
    likesCount: 9800,
    downloadsCount: 312400,
  },
  {
    id: "ring-epic-background",
    isLiveDb: false,
    title: "Epic Background",
    subtitle: "Cinematic · #Epic",
    creator: "@tonecraft",
    creatorSlug: "tonecraft",
    creatorInitial: "T",
    creatorAccent: "from-cyan-400 to-blue-600",
    creatorVerified: true,
    tags: ["Trending", "Cinematic"],
    durationSec: 45,
    durationLabel: "0:45",
    mood: "Epic",
    quality: "Lossless FLAC",
    waveformColor: "cyan",
    synthProfile: "epic",
    isPremium: true,
    priceInr: 59,
    likesCount: 6400,
    downloadsCount: 218700,
  },
  {
    id: "ring-rain-forest",
    isLiveDb: false,
    title: "Rain in Forest",
    subtitle: "Nature · #Relax",
    creator: "@naturetunes",
    creatorSlug: "naturetunes",
    creatorInitial: "N",
    creatorAccent: "from-emerald-400 to-teal-600",
    creatorVerified: true,
    tags: ["Trending", "Nature"],
    durationSec: 28,
    durationLabel: "0:28",
    mood: "Chill / Relax",
    quality: "Lossless FLAC",
    waveformColor: "emerald",
    synthProfile: "nature",
    isPremium: false,
    priceInr: 0,
    likesCount: 8100,
    downloadsCount: 276900,
  },
  {
    id: "ring-anime-alert",
    isLiveDb: false,
    title: "Anime Alert",
    subtitle: "Anime · #Notification",
    creator: "@animetones",
    creatorSlug: "animetones",
    creatorInitial: "A",
    creatorAccent: "from-violet-500 to-purple-700",
    creatorVerified: true,
    tags: ["Trending", "Anime", "Notification"],
    durationSec: 32,
    durationLabel: "0:32",
    mood: "Playful",
    quality: "320kbps MP3",
    waveformColor: "violet",
    synthProfile: "anime",
    isPremium: true,
    priceInr: 49,
    likesCount: 7600,
    downloadsCount: 198300,
  },
  {
    id: "ring-progressive-beat",
    isLiveDb: false,
    title: "Progressive Beat",
    subtitle: "Music · #EDM",
    creator: "@beatzhub",
    creatorSlug: "beatzhub",
    creatorInitial: "B",
    creatorAccent: "from-orange-400 to-amber-600",
    creatorVerified: true,
    tags: ["Trending", "Music", "BGM / Beats"],
    durationSec: 27,
    durationLabel: "0:27",
    mood: "Energetic",
    quality: "320kbps MP3",
    waveformColor: "orange",
    synthProfile: "edm",
    isPremium: false,
    priceInr: 0,
    likesCount: 5900,
    downloadsCount: 164200,
  },
  {
    id: "ring-chill-vibes",
    isLiveDb: false,
    title: "Chill Vibes",
    subtitle: "Music · #LoFi",
    creator: "@chillvibes",
    creatorSlug: "chillvibes",
    creatorInitial: "C",
    creatorAccent: "from-sky-400 to-cyan-600",
    creatorVerified: true,
    tags: ["Trending", "Music"],
    durationSec: 36,
    durationLabel: "0:36",
    mood: "Chill / Relax",
    quality: "Lossless FLAC",
    waveformColor: "sky",
    synthProfile: "lofi",
    isPremium: false,
    priceInr: 0,
    likesCount: 12400,
    downloadsCount: 482100,
  },
  {
    id: "ring-cinematic-rise",
    isLiveDb: false,
    title: "Cinematic Rise",
    subtitle: "Cinematic · #Trailer",
    creator: "@movietones",
    creatorSlug: "movietones",
    creatorInitial: "M",
    creatorAccent: "from-amber-400 to-yellow-600",
    creatorVerified: true,
    tags: ["Trending", "Cinematic"],
    durationSec: 50,
    durationLabel: "0:50",
    mood: "Epic",
    quality: "Lossless FLAC",
    waveformColor: "gold",
    synthProfile: "epic",
    isPremium: true,
    priceInr: 79,
    likesCount: 8700,
    downloadsCount: 342600,
  },
  {
    id: "ring-funny-notification",
    isLiveDb: false,
    title: "Funny Notification",
    subtitle: "Funny · #Alert",
    creator: "@funnytone",
    creatorSlug: "funnytone",
    creatorInitial: "F",
    creatorAccent: "from-pink-500 to-rose-600",
    creatorVerified: false,
    tags: ["Funny", "Notification"],
    durationSec: 12,
    durationLabel: "0:12",
    mood: "Playful",
    quality: "HD AAC",
    waveformColor: "pink",
    synthProfile: "funny",
    isPremium: false,
    priceInr: 0,
    likesCount: 4300,
    downloadsCount: 121900,
  },
  {
    id: "ring-notification-pulse",
    isLiveDb: false,
    title: "Notification Pulse",
    subtitle: "Notification · #Minimal",
    creator: "@alertspro",
    creatorSlug: "alertspro",
    creatorInitial: "A",
    creatorAccent: "from-purple-500 to-indigo-600",
    creatorVerified: true,
    tags: ["Notification", "Trending"],
    durationSec: 20,
    durationLabel: "0:20",
    mood: "Clean Alert",
    quality: "HD AAC",
    waveformColor: "purple",
    synthProfile: "alert",
    isPremium: true,
    priceInr: 39,
    likesCount: 6800,
    downloadsCount: 205700,
  },
  {
    id: "ring-calm-piano",
    isLiveDb: false,
    title: "Calm Piano",
    subtitle: "BGM · #Relax",
    creator: "@melodybox",
    creatorSlug: "melodybox",
    creatorInitial: "M",
    creatorAccent: "from-orange-300 to-rose-500",
    creatorVerified: true,
    tags: ["BGM / Beats", "Music"],
    durationSec: 40,
    durationLabel: "0:40",
    mood: "Chill / Relax",
    quality: "Lossless FLAC",
    waveformColor: "peach",
    synthProfile: "piano",
    isPremium: false,
    priceInr: 0,
    likesCount: 10100,
    downloadsCount: 398400,
  },
  {
    id: "ring-tokyo-drift-synth",
    isLiveDb: false,
    title: "Tokyo Drift Synth",
    subtitle: "BGM · #Synthwave",
    creator: "@soundverse",
    creatorSlug: "soundverse",
    creatorInitial: "S",
    creatorAccent: "from-fuchsia-500 to-purple-600",
    creatorVerified: true,
    tags: ["BGM / Beats", "Anime"],
    durationSec: 34,
    durationLabel: "0:34",
    mood: "Energetic",
    quality: "320kbps MP3",
    waveformColor: "magenta",
    synthProfile: "electronic",
    isPremium: true,
    priceInr: 49,
    likesCount: 5400,
    downloadsCount: 149200,
  },
  {
    id: "ring-crystal-dewdrop",
    isLiveDb: false,
    title: "Crystal Dewdrop",
    subtitle: "Nature · #Chime",
    creator: "@naturetunes",
    creatorSlug: "naturetunes",
    creatorInitial: "N",
    creatorAccent: "from-emerald-400 to-teal-600",
    creatorVerified: true,
    tags: ["Nature", "Notification"],
    durationSec: 15,
    durationLabel: "0:15",
    mood: "Clean Alert",
    quality: "HD AAC",
    waveformColor: "emerald",
    synthProfile: "alert",
    isPremium: false,
    priceInr: 0,
    likesCount: 4900,
    downloadsCount: 138500,
  },
  {
    id: "ring-retro-arcade",
    isLiveDb: false,
    title: "Retro Arcade Pop",
    subtitle: "Funny · #8Bit",
    creator: "@funnytone",
    creatorSlug: "funnytone",
    creatorInitial: "F",
    creatorAccent: "from-pink-500 to-rose-600",
    creatorVerified: false,
    tags: ["Funny", "Anime"],
    durationSec: 16,
    durationLabel: "0:16",
    mood: "Playful",
    quality: "320kbps MP3",
    waveformColor: "pink",
    synthProfile: "funny",
    isPremium: false,
    priceInr: 0,
    likesCount: 3820,
    downloadsCount: 109400,
  },
  {
    id: "ring-celestial-strings",
    isLiveDb: false,
    title: "Celestial Strings",
    subtitle: "Cinematic · #Orchestral",
    creator: "@movietones",
    creatorSlug: "movietones",
    creatorInitial: "M",
    creatorAccent: "from-amber-400 to-yellow-600",
    creatorVerified: true,
    tags: ["Cinematic", "Music"],
    durationSec: 42,
    durationLabel: "0:42",
    mood: "Epic",
    quality: "Lossless FLAC",
    waveformColor: "gold",
    synthProfile: "piano",
    isPremium: true,
    priceInr: 69,
    likesCount: 6150,
    downloadsCount: 184300,
  },
  {
    id: "ring-midnight-lofi",
    isLiveDb: false,
    title: "Midnight LoFi Keys",
    subtitle: "Music · #Chill",
    creator: "@chillvibes",
    creatorSlug: "chillvibes",
    creatorInitial: "C",
    creatorAccent: "from-sky-400 to-cyan-600",
    creatorVerified: true,
    tags: ["Music", "BGM / Beats"],
    durationSec: 38,
    durationLabel: "0:38",
    mood: "Chill / Relax",
    quality: "Lossless FLAC",
    waveformColor: "sky",
    synthProfile: "lofi",
    isPremium: false,
    priceInr: 0,
    likesCount: 7310,
    downloadsCount: 229800,
  },
];

export function mapPublicRingtoneToCatalogItem(
  item: PublicCategoryContentItem,
): CatalogRingtoneItem {
  const rawHandle = item.creator_username?.trim();
  const displayName = item.creator_display_name?.trim();
  const creatorLabel = rawHandle
    ? `@${rawHandle}`
    : displayName || "@creator";
  const creatorSlug = rawHandle || item.creator_id;
  const initialSource = rawHandle || displayName || item.title;

  return {
    id: item.id,
    isLiveDb: true,
    title: item.title,
    subtitle: item.style ? `${item.style} · Ringtone` : "Music · #Original",
    creator: creatorLabel,
    creatorSlug,
    creatorInitial: initialSource.slice(0, 1).toUpperCase() || "R",
    creatorAccent: "from-fuchsia-500 to-purple-600",
    creatorVerified: Boolean(item.creator_verified),
    tags: ["Trending", "Music"],
    durationSec: 30,
    durationLabel: "0:30",
    mood: "Chill / Relax",
    quality: "320kbps MP3",
    waveformColor: "violet",
    synthProfile: "piano",
    isPremium: !item.is_free,
    priceInr: item.price_inr,
    likesCount: item.likes_count,
    downloadsCount: item.downloads_count,
  };
}
