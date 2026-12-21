import type { DiscoveryItem } from "./discoveryModels.ts";
import type { OwnedAssetCategory } from "./collectionsModels.ts";

export type CreatorSpecialtyFilter =
  | "All"
  | "Wallpapers"
  | "Themes"
  | "Icons"
  | "Ringtones"
  | "Widgets"
  | "Live Wallpapers"
  | "Controls";

export type CreatorSortMode = "followers" | "downloads" | "rating" | "newest";

export type CreatorProfileStatus = "active" | "suspended" | "empty";

export type CreatorProfileRecord = {
  id: string;
  slug: string;
  handle: string;
  displayName: string;
  bio: string;
  location: string;
  avatarUrl: string;
  bannerGradient: string;
  verified: boolean;
  specialties: readonly Exclude<CreatorSpecialtyFilter, "All">[];
  followersCount: number;
  followingCount: number;
  uploadsCount: number;
  totalDownloadsCount: number;
  averageRating: number;
  reviewsCount: number;
  joinedAt: string;
  accountStatus: CreatorProfileStatus;
  suspensionNotice?: string;
  isLiveDb: boolean;
};

export type CreatorUploadAsset = {
  id: string;
  title: string;
  assetType: Exclude<OwnedAssetCategory, "All">;
  categorySlug: string;
  imageUrl: string;
  isFree: boolean;
  priceInr: number;
  likesCount: number;
  downloadsCount: number;
  createdAt: string;
  discoveryItem?: DiscoveryItem;
};

export type CreatorFollowerUser = {
  id: string;
  handle: string;
  displayName: string;
  bio: string;
  avatarUrl: string;
  verified: boolean;
  specialties: readonly string[];
  followedAt: string;
};

export type CreatorReviewItem = {
  id: string;
  creatorId: string;
  reviewerHandle: string;
  reviewerName: string;
  rating: 1 | 2 | 3 | 4 | 5;
  comment: string;
  assetTitle?: string;
  createdAt: string;
  isLocalByViewer: boolean;
};

export type CreatorFilterOptions = {
  specialty: CreatorSpecialtyFilter;
  verifiedOnly: boolean;
  sort: CreatorSortMode;
  query: string;
};

export type CreatorUploadDraft = {
  title: string;
  category: Exclude<CreatorSpecialtyFilter, "All">;
  description: string;
  isFree: boolean;
  priceInr: number;
};

export const CREATOR_SPECIALTY_OPTIONS: readonly CreatorSpecialtyFilter[] = [
  "All",
  "Wallpapers",
  "Themes",
  "Icons",
  "Ringtones",
  "Widgets",
  "Live Wallpapers",
  "Controls",
];

export const CURATED_CREATORS: readonly CreatorProfileRecord[] = [
  {
    id: "wildlooks",
    slug: "wildlooks",
    handle: "@wildlooks",
    displayName: "Wildlooks Studio",
    bio: "Atmospheric forests, alpine waterfalls, and lush 4K nature scenes tuned for OLED screens.",
    location: "Vancouver, Canada",
    avatarUrl: "/images/live-wallpapers/waterfall-paradise.jpg",
    bannerGradient: "linear-gradient(135deg, #059669, #0d9488)",
    verified: true,
    specialties: ["Wallpapers", "Live Wallpapers"],
    followersCount: 42800,
    followingCount: 38,
    uploadsCount: 34,
    totalDownloadsCount: 512400,
    averageRating: 4.9,
    reviewsCount: 128,
    joinedAt: "2024-03-14T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "spaceart",
    slug: "spaceart",
    handle: "@spaceart",
    displayName: "SpaceArt Visuals",
    bio: "Cyber skylines, AMOLED neon reflections, and deep-cosmos compositions.",
    location: "Tokyo, Japan",
    avatarUrl: "/images/live-wallpapers/space-explorer.jpg",
    bannerGradient: "linear-gradient(135deg, #d946ef, #4f46e5)",
    verified: true,
    specialties: ["Wallpapers", "Themes", "Live Wallpapers"],
    followersCount: 36100,
    followingCount: 24,
    uploadsCount: 29,
    totalDownloadsCount: 418900,
    averageRating: 4.9,
    reviewsCount: 94,
    joinedAt: "2024-05-02T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "naturearts",
    slug: "naturearts",
    handle: "@naturearts",
    displayName: "NatureArts Collective",
    bio: "Vivid twilight mountain ridges, golden hour skies, and serene ultra-HD landscapes.",
    location: "Zurich, Switzerland",
    avatarUrl: "/images/live-wallpapers/moonlit-lake.jpg",
    bannerGradient: "linear-gradient(135deg, #fb923c, #ec4899)",
    verified: true,
    specialties: ["Wallpapers", "Widgets"],
    followersCount: 51400,
    followingCount: 19,
    uploadsCount: 41,
    totalDownloadsCount: 642000,
    averageRating: 4.9,
    reviewsCount: 152,
    joinedAt: "2024-01-22T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "designhub",
    slug: "designhub",
    handle: "@designhub",
    displayName: "DesignHub Lab",
    bio: "High-contrast aurora gradients, frosted control packs, and animated Android themes.",
    location: "Reykjavik, Iceland",
    avatarUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    bannerGradient: "linear-gradient(135deg, #22d3ee, #7c3aed)",
    verified: true,
    specialties: ["Themes", "Controls", "Live Wallpapers"],
    followersCount: 29500,
    followingCount: 42,
    uploadsCount: 26,
    totalDownloadsCount: 389000,
    averageRating: 4.8,
    reviewsCount: 83,
    joinedAt: "2024-06-18T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "animeworld",
    slug: "animeworld",
    handle: "@animeworld",
    displayName: "AnimeWorld Art",
    bio: "Dreamy anime twilight horizons, blossom petals, and expressive icon packs.",
    location: "Kyoto, Japan",
    avatarUrl: "/images/live-wallpapers/cherry-blossom.jpg",
    bannerGradient: "linear-gradient(135deg, #9333ea, #f43f5e)",
    verified: true,
    specialties: ["Wallpapers", "Icons", "Live Wallpapers"],
    followersCount: 64000,
    followingCount: 15,
    uploadsCount: 52,
    totalDownloadsCount: 824500,
    averageRating: 4.9,
    reviewsCount: 210,
    joinedAt: "2023-11-08T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "pixelverse",
    slug: "pixelverse",
    handle: "@pixelverse",
    displayName: "Pixelverse Studio",
    bio: "True-black AMOLED cosmic galaxies, 3D soft icon sets, and synth audio packs.",
    location: "Bengaluru, India",
    avatarUrl: "/images/live-wallpapers/hero-cosmos.jpg",
    bannerGradient: "linear-gradient(135deg, #8b5cf6, #c026d3)",
    verified: true,
    specialties: ["Wallpapers", "Icons", "Themes"],
    followersCount: 38900,
    followingCount: 54,
    uploadsCount: 37,
    totalDownloadsCount: 491200,
    averageRating: 4.8,
    reviewsCount: 109,
    joinedAt: "2024-04-10T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "soundverse",
    slug: "soundverse",
    handle: "@soundverse",
    displayName: "SoundVerse Studio",
    bio: "Warm analog ringtones, crisp notification alerts, and spatial BGM loops.",
    location: "Mumbai, India",
    avatarUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    bannerGradient: "linear-gradient(135deg, #ec4899, #6366f1)",
    verified: true,
    specialties: ["Ringtones"],
    followersCount: 24300,
    followingCount: 31,
    uploadsCount: 22,
    totalDownloadsCount: 312400,
    averageRating: 4.9,
    reviewsCount: 74,
    joinedAt: "2024-08-05T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
  {
    id: "widgetverse",
    slug: "widgetverse",
    handle: "@widgetverse",
    displayName: "WidgetVerse Lab",
    bio: "Translucent glass clocks, weather cards, and Material You KWGT widget packs.",
    location: "Berlin, Germany",
    avatarUrl: "/images/live-wallpapers/space-explorer.jpg",
    bannerGradient: "linear-gradient(135deg, #6366f1, #22d3ee)",
    verified: true,
    specialties: ["Widgets", "Controls"],
    followersCount: 31700,
    followingCount: 27,
    uploadsCount: 28,
    totalDownloadsCount: 398100,
    averageRating: 4.8,
    reviewsCount: 89,
    joinedAt: "2024-07-19T10:00:00.000Z",
    accountStatus: "active",
    isLiveDb: false,
  },
];

export const CURATED_CREATOR_REVIEWS: readonly CreatorReviewItem[] = [
  {
    id: "rev-1",
    creatorId: "wildlooks",
    reviewerHandle: "@arun_k",
    reviewerName: "Arun Kumar",
    rating: 5,
    comment:
      "Incredible waterfall detail on Pixel 9 Pro — dark shadows stay crisp without compression artifacts.",
    assetTitle: "Waterfall Paradise",
    createdAt: "2026-12-14T09:30:00.000Z",
    isLocalByViewer: false,
  },
  {
    id: "rev-2",
    creatorId: "wildlooks",
    reviewerHandle: "@megha_ui",
    reviewerName: "Megha S",
    rating: 5,
    comment:
      "My go-to OLED nature wallpapers. Clean framing under Android lock-screen clock.",
    createdAt: "2026-12-10T18:15:00.000Z",
    isLocalByViewer: false,
  },
  {
    id: "rev-3",
    creatorId: "animeworld",
    reviewerHandle: "@kenji_x",
    reviewerName: "Kenji Sato",
    rating: 5,
    comment:
      "Cherry Blossom and AnimeWorld icon set look seamless together on HyperOS.",
    assetTitle: "Cherry Blossom",
    createdAt: "2026-12-12T12:00:00.000Z",
    isLocalByViewer: false,
  },
  {
    id: "rev-4",
    creatorId: "pixelverse",
    reviewerHandle: "@rohan_dev",
    reviewerName: "Rohan Verma",
    rating: 4,
    comment:
      "Great true-black galaxy themes and super responsive color contrast on One UI.",
    createdAt: "2026-12-11T14:40:00.000Z",
    isLocalByViewer: false,
  },
];

export function computeAdjustedFollowerCount(
  baseCount: number,
  isCurrentlyFollowed: boolean,
): number {
  const safeBase = Math.max(0, Math.round(baseCount));
  return isCurrentlyFollowed ? safeBase + 1 : safeBase;
}

export function resolveCreatorProfileStatus(profile: {
  isSuspended?: boolean;
  uploadsCount: number;
}): CreatorProfileStatus {
  if (profile.isSuspended) return "suspended";
  if (profile.uploadsCount <= 0) return "empty";
  return "active";
}

export function filterAndSortCreators(
  creators: readonly CreatorProfileRecord[],
  options: CreatorFilterOptions,
): CreatorProfileRecord[] {
  const q = options.query.trim().toLowerCase();

  const filtered = creators.filter((creator) => {
    if (options.verifiedOnly && !creator.verified) return false;
    if (
      options.specialty !== "All" &&
      !creator.specialties.includes(options.specialty)
    ) {
      return false;
    }
    if (q) {
      const fields = [
        creator.displayName,
        creator.handle,
        creator.bio,
        creator.location,
        ...creator.specialties,
      ];
      if (!fields.some((f) => f.toLowerCase().includes(q))) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sort) {
      case "downloads":
        return b.totalDownloadsCount - a.totalDownloadsCount;
      case "rating":
        return b.averageRating - a.averageRating || b.reviewsCount - a.reviewsCount;
      case "newest":
        return new Date(b.joinedAt).getTime() - new Date(a.joinedAt).getTime();
      default:
        return b.followersCount - a.followersCount;
    }
  });
}

export function getRecommendedSimilarCreators(
  target: CreatorProfileRecord,
  pool: readonly CreatorProfileRecord[],
  limit = 4,
): CreatorProfileRecord[] {
  return pool
    .filter(
      (candidate) =>
        candidate.id !== target.id &&
        candidate.slug !== target.slug &&
        candidate.accountStatus !== "suspended",
    )
    .sort((a, b) => {
      const aOverlap = a.specialties.filter((s) =>
        target.specialties.includes(s),
      ).length;
      const bOverlap = b.specialties.filter((s) =>
        target.specialties.includes(s),
      ).length;
      return bOverlap - aOverlap || b.followersCount - a.followersCount;
    })
    .slice(0, limit);
}

export function computeCreatorReviewSummary(
  reviews: readonly CreatorReviewItem[],
): {
  averageRating: number;
  totalCount: number;
  breakdown: Record<1 | 2 | 3 | 4 | 5, number>;
} {
  const breakdown: Record<1 | 2 | 3 | 4 | 5, number> = {
    5: 0,
    4: 0,
    3: 0,
    2: 0,
    1: 0,
  };
  if (reviews.length === 0) {
    return { averageRating: 0, totalCount: 0, breakdown };
  }

  let sum = 0;
  for (const r of reviews) {
    breakdown[r.rating] += 1;
    sum += r.rating;
  }

  return {
    averageRating: Math.round((sum / reviews.length) * 10) / 10,
    totalCount: reviews.length,
    breakdown,
  };
}

export function validateCreatorReviewInput(input: {
  rating: number;
  comment: string;
}): { valid: boolean; error?: string; cleanComment: string } {
  if (!Number.isInteger(input.rating) || input.rating < 1 || input.rating > 5) {
    return {
      valid: false,
      error: "Please select a star rating between 1 and 5.",
      cleanComment: input.comment.trim(),
    };
  }
  const cleanComment = input.comment.trim();
  if (cleanComment.length < 5 || cleanComment.length > 400) {
    return {
      valid: false,
      error: "Review comment must be between 5 and 400 characters.",
      cleanComment,
    };
  }
  return { valid: true, cleanComment };
}

export function validateCreatorUploadFormInput(
  input: CreatorUploadDraft,
): { valid: boolean; error?: string } {
  const title = input.title.trim();
  if (title.length < 2 || title.length > 80) {
    return {
      valid: false,
      error: "Creation title must be between 2 and 80 characters.",
    };
  }
  if (input.description.trim().length > 500) {
    return {
      valid: false,
      error: "Description cannot exceed 500 characters.",
    };
  }
  if (!input.isFree) {
    if (!Number.isFinite(input.priceInr) || input.priceInr < 9 || input.priceInr > 9999) {
      return {
        valid: false,
        error: "Paid pricing must be between ₹9 and ₹9,999.",
      };
    }
  }
  return { valid: true };
}
