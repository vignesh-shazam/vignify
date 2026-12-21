import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import {
  CURATED_DISCOVERY_ITEMS,
  formatCompactCount,
  type DiscoveryItem,
} from "../domain/discoveryModels";
import { mapCategorySlugToAssetType } from "../domain/collectionsModels";
import { CURATED_THEME_CATALOG } from "../domain/themeModels";
import { CURATED_ICON_PACKS } from "../domain/iconPackModels";
import { CURATED_RINGTONES } from "../domain/ringtoneModels";
import { CURATED_WIDGET_ITEMS } from "../domain/widgetModels";
import { CURATED_LIVE_WALLPAPERS } from "../domain/liveWallpaperModels";
import { CURATED_CONTROL_PACKS } from "../domain/controlsModels";
import {
  CURATED_CREATORS,
  CURATED_CREATOR_REVIEWS,
  computeAdjustedFollowerCount,
  filterAndSortCreators,
  getRecommendedSimilarCreators,
  resolveCreatorProfileStatus,
  validateCreatorReviewInput,
  type CreatorFilterOptions,
  type CreatorFollowerUser,
  type CreatorProfileRecord,
  type CreatorReviewItem,
  type CreatorUploadAsset,
} from "../domain/creatorModels";
import {
  appendLocalCreatorReview,
  getFollowedCreatorIds,
  getLocalCreatorReviews,
  setCreatorFollowedLocal,
} from "./creatorStorage";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";

const PAGE_SIZE = 10;

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function normalizeHandleKey(value: string): string {
  return decodeURIComponent(value).replace(/^@+/, "").trim().toLowerCase();
}

function getAllCuratedCatalogItems(): DiscoveryItem[] {
  return [
    ...CURATED_DISCOVERY_ITEMS,
    ...CURATED_THEME_CATALOG,
    ...CURATED_ICON_PACKS,
    ...CURATED_RINGTONES,
    ...CURATED_WIDGET_ITEMS,
    ...CURATED_LIVE_WALLPAPERS,
    ...CURATED_CONTROL_PACKS,
  ];
}

export async function fetchCreatorsDirectoryPage(params: {
  filters: CreatorFilterOptions;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: CreatorProfileRecord[];
  hasMore: boolean;
  totalCount: number;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const page = Math.max(0, params.page ?? 0);
  const pageSize = params.pageSize ?? PAGE_SIZE;

  if (isOfflineNow()) {
    const filtered = filterAndSortCreators(CURATED_CREATORS, params.filters);
    const start = page * pageSize;
    return {
      items: filtered.slice(start, start + pageSize),
      hasMore: start + pageSize < filtered.length,
      totalCount: filtered.length,
      networkStatus: "offline",
      errorMessage: "Offline — showing cached Vignify creator directory.",
    };
  }

  let networkStatus: DiscoveryNetworkStatus = "ok";
  let errorMessage: string | undefined;
  const remoteCreators: CreatorProfileRecord[] = [];

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("profiles")
      .select(
        "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at",
      )
      .order("created_at", { ascending: false })
      .limit(30);

    if (error) {
      networkStatus = "error";
      errorMessage = "Unable to refresh live creators. Showing studio directory.";
    } else if (Array.isArray(data)) {
      type ProfRow = {
        id: string;
        username: string | null;
        display_name: string;
        bio: string;
        avatar_path: string | null;
        location: string;
        is_verified_creator: boolean;
        created_at: string;
      };
      const rows = data as ProfRow[];
      const avatarPaths = rows
        .map((r) => r.avatar_path)
        .filter(
          (p): p is string =>
            typeof p === "string" &&
            p.length > 0 &&
            !p.startsWith("http") &&
            !p.startsWith("/"),
        );

      const signedMap =
        avatarPaths.length > 0
          ? await resolveSignedImageUrls(avatarPaths)
          : new Map<string, string>();

      for (const r of rows) {
        const cleanSlug =
          (r.username || "").replace(/^@+/, "").trim().toLowerCase() || r.id;
        if (CURATED_CREATORS.some((c) => c.slug === cleanSlug)) {
          continue;
        }
        const avatarUrl =
          r.avatar_path &&
          (r.avatar_path.startsWith("http") || r.avatar_path.startsWith("/"))
            ? r.avatar_path
            : (r.avatar_path && signedMap.get(r.avatar_path)) ||
              "/images/vignify/splash-cosmos-bg.jpg";
        remoteCreators.push({
          id: r.id,
          slug: cleanSlug,
          handle: r.username
            ? `@${r.username.replace(/^@+/, "")}`
            : `@${cleanSlug.slice(0, 12)}`,
          displayName: r.display_name || "Vignify Creator",
          bio: r.bio || "Digital personalization creator on Vignify.",
          location: r.location || "Global",
          avatarUrl,
          bannerGradient: "linear-gradient(135deg, #6366f1, #ec4899)",
          verified: Boolean(r.is_verified_creator),
          specialties: ["Wallpapers"],
          followersCount: 0,
          followingCount: 0,
          uploadsCount: 0,
          totalDownloadsCount: 0,
          averageRating: 4.8,
          reviewsCount: 0,
          joinedAt: r.created_at,
          accountStatus: "active",
          isLiveDb: true,
        });
      }
    }
  } catch {
    networkStatus = "error";
    errorMessage = "Network error while loading creator directory.";
  }

  const combined = [...CURATED_CREATORS, ...remoteCreators];
  const filtered = filterAndSortCreators(combined, params.filters);
  const start = page * pageSize;
  const paged = filtered.slice(start, start + pageSize);

  return {
    items: paged,
    hasMore: start + paged.length < filtered.length,
    totalCount: filtered.length,
    networkStatus,
    errorMessage,
  };
}

export async function fetchCreatorProfileByIdentifier(params: {
  creatorIdOrHandle: string;
  fallbackRecord?: CreatorProfileRecord | null;
}): Promise<{
  profile: CreatorProfileRecord | null;
  uploads: CreatorUploadAsset[];
  recommended: CreatorProfileRecord[];
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const key = normalizeHandleKey(params.creatorIdOrHandle);
  const curatedPoolMatch = CURATED_CREATORS.find(
    (c) => c.id === params.creatorIdOrHandle || c.slug === key,
  );

  const resolveCuratedUploads = (handle: string): CreatorUploadAsset[] =>
    getAllCuratedCatalogItems()
      .filter((item) => normalizeHandleKey(item.creatorHandle) === normalizeHandleKey(handle))
      .map((item) => ({
        id: item.id,
        title: item.title,
        assetType: mapCategorySlugToAssetType(item.categorySlug),
        categorySlug: item.categorySlug,
        imageUrl: item.imageUrl || "/images/live-wallpapers/hero-cosmos.jpg",
        isFree: item.isFree,
        priceInr: item.priceInr,
        likesCount: item.likesCount,
        downloadsCount: item.downloadsCount,
        createdAt: item.createdAt,
        discoveryItem: item,
      }));

  if (curatedPoolMatch) {
    const uploads = resolveCuratedUploads(curatedPoolMatch.handle);
    const uploadsCount = Math.max(curatedPoolMatch.uploadsCount, uploads.length);
    const profile: CreatorProfileRecord = {
      ...curatedPoolMatch,
      uploadsCount,
      accountStatus: resolveCreatorProfileStatus({ uploadsCount }),
    };
    return {
      profile,
      uploads,
      recommended: getRecommendedSimilarCreators(profile, CURATED_CREATORS, 4),
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  if (isOfflineNow()) {
    const fb = params.fallbackRecord ?? null;
    return {
      profile: fb,
      uploads: fb ? resolveCuratedUploads(fb.handle) : [],
      recommended: fb
        ? getRecommendedSimilarCreators(fb, CURATED_CREATORS, 4)
        : [],
      networkStatus: "offline",
      errorMessage: "Offline — showing cached creator profile.",
    };
  }

  try {
    const supabaseClient = createMobileSupabaseClient();
    const profRes = isUuid(params.creatorIdOrHandle)
      ? await supabaseClient
          .from("profiles")
          .select(
            "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at",
          )
          .eq("id", params.creatorIdOrHandle)
          .maybeSingle()
      : await supabaseClient
          .from("profiles")
          .select(
            "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at",
          )
          .eq("username", key)
          .maybeSingle();

    if (profRes.error || !profRes.data) {
      const fb = params.fallbackRecord ?? null;
      return {
        profile: fb,
        uploads: [],
        recommended: getRecommendedSimilarCreators(
          fb ?? CURATED_CREATORS[0],
          CURATED_CREATORS,
          4,
        ),
        networkStatus: profRes.error ? "error" : "ok",
        errorMessage: profRes.error
          ? "Unable to load creator profile."
          : undefined,
      };
    }

    const row = profRes.data as {
      id: string;
      username: string | null;
      display_name: string;
      bio: string;
      avatar_path: string | null;
      location: string;
      is_verified_creator: boolean;
      created_at: string;
    };

    const [wpRes, ciRes] = await Promise.all([
      supabaseClient
        .from("wallpapers")
        .select(
          "id,title,image_path,is_free,price_inr,likes_count,downloads_count,created_at",
        )
        .eq("creator_id", row.id)
        .eq("status", "published")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(30),
      supabaseClient
        .from("content_items")
        .select(
          "id,category_slug,title,file_path,preview_path,is_free,price_inr,likes_count,downloads_count,created_at",
        )
        .eq("creator_id", row.id)
        .eq("status", "published")
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(30),
    ]);

    const wpRows =
      (wpRes.data as {
        id: string;
        title: string;
        image_path: string;
        is_free: boolean;
        price_inr: number;
        likes_count: number;
        downloads_count: number;
        created_at: string;
      }[] | null) ?? [];
    const ciRows =
      (ciRes.data as {
        id: string;
        category_slug: string;
        title: string;
        file_path: string;
        preview_path: string | null;
        is_free: boolean;
        price_inr: number;
        likes_count: number;
        downloads_count: number;
        created_at: string;
      }[] | null) ?? [];

    const paths = [
      row.avatar_path,
      ...wpRows.map((w) => w.image_path),
      ...ciRows.map((c) => c.preview_path || c.file_path),
    ].filter(
      (p): p is string =>
        typeof p === "string" &&
        p.length > 0 &&
        !p.startsWith("http") &&
        !p.startsWith("/"),
    );

    const signedUrls =
      paths.length > 0
        ? await resolveSignedImageUrls(paths)
        : new Map<string, string>();

    const uploads: CreatorUploadAsset[] = [
      ...wpRows.map((w) => ({
        id: w.id,
        title: w.title,
        assetType: "Wallpaper" as const,
        categorySlug: "wallpapers",
        imageUrl:
          w.image_path.startsWith("http") || w.image_path.startsWith("/")
            ? w.image_path
            : signedUrls.get(w.image_path) || "/images/live-wallpapers/hero-cosmos.jpg",
        isFree: w.is_free,
        priceInr: Number(w.price_inr ?? 0),
        likesCount: Number(w.likes_count ?? 0),
        downloadsCount: Number(w.downloads_count ?? 0),
        createdAt: w.created_at,
      })),
      ...ciRows.map((c) => {
        const raw = c.preview_path || c.file_path;
        return {
          id: c.id,
          title: c.title,
          assetType: mapCategorySlugToAssetType(c.category_slug),
          categorySlug: c.category_slug,
          imageUrl:
            raw.startsWith("http") || raw.startsWith("/")
              ? raw
              : signedUrls.get(raw) || "/images/live-wallpapers/tile-fantasy.jpg",
          isFree: c.is_free,
          priceInr: Number(c.price_inr ?? 0),
          likesCount: Number(c.likes_count ?? 0),
          downloadsCount: Number(c.downloads_count ?? 0),
          createdAt: c.created_at,
        };
      }),
    ].sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    );

    const avatarUrl =
      row.avatar_path &&
      (row.avatar_path.startsWith("http") || row.avatar_path.startsWith("/"))
        ? row.avatar_path
        : (row.avatar_path && signedUrls.get(row.avatar_path)) ||
          "/images/vignify/splash-cosmos-bg.jpg";
    const totalDownloads = uploads.reduce(
      (sum, item) => sum + item.downloadsCount,
      0,
    );
    const specialties = Array.from(
      new Set(uploads.map((u) => (u.assetType === "Wallpaper" ? "Wallpapers" : u.assetType === "Theme" ? "Themes" : u.assetType === "Widget" ? "Widgets" : u.assetType === "Live Wallpaper" ? "Live Wallpapers" : u.assetType === "Ringtone" ? "Ringtones" : u.assetType))),
    ) as CreatorProfileRecord["specialties"];

    const profile: CreatorProfileRecord = {
      id: row.id,
      slug: (row.username || "").replace(/^@+/, "").toLowerCase() || row.id,
      handle: row.username
        ? `@${row.username.replace(/^@+/, "")}`
        : "@vignifycreator",
      displayName: row.display_name || "Vignify Creator",
      bio: row.bio || "Custom Android digital creator.",
      location: row.location || "Global",
      avatarUrl,
      bannerGradient: "linear-gradient(135deg, #6366f1, #ec4899)",
      verified: Boolean(row.is_verified_creator),
      specialties: specialties.length > 0 ? specialties : ["Wallpapers"],
      followersCount: 0,
      followingCount: 0,
      uploadsCount: uploads.length,
      totalDownloadsCount: totalDownloads,
      averageRating: 4.8,
      reviewsCount: 0,
      joinedAt: row.created_at,
      accountStatus: resolveCreatorProfileStatus({
        uploadsCount: uploads.length,
      }),
      isLiveDb: true,
    };

    return {
      profile,
      uploads,
      recommended: getRecommendedSimilarCreators(profile, CURATED_CREATORS, 4),
      networkStatus: "ok",
    };
  } catch {
    const fb = params.fallbackRecord ?? null;
    return {
      profile: fb,
      uploads: [],
      recommended: getRecommendedSimilarCreators(
        fb ?? CURATED_CREATORS[0],
        CURATED_CREATORS,
        4,
      ),
      networkStatus: "error",
      errorMessage: "Connection error while loading creator profile.",
    };
  }
}

export function isCreatorFollowedByViewer(creatorIdOrSlug: string): boolean {
  const followed = getFollowedCreatorIds();
  return followed.includes(creatorIdOrSlug);
}

export function toggleFollowCreatorState(params: {
  creator: CreatorProfileRecord;
  isAuthenticated: boolean;
}): {
  ok: boolean;
  requiresAuth?: boolean;
  followed: boolean;
  followersCount: number;
} {
  if (!params.isAuthenticated) {
    return {
      ok: false,
      requiresAuth: true,
      followed: false,
      followersCount: params.creator.followersCount,
    };
  }
  const key = params.creator.slug || params.creator.id;
  const currentlyFollowed = isCreatorFollowedByViewer(key);
  const nextFollowed = !currentlyFollowed;
  setCreatorFollowedLocal(key, nextFollowed);
  return {
    ok: true,
    followed: nextFollowed,
    followersCount: computeAdjustedFollowerCount(
      params.creator.followersCount,
      nextFollowed,
    ),
  };
}

export function fetchFollowingCreatorsDirectory(): CreatorProfileRecord[] {
  const followedKeys = getFollowedCreatorIds();
  return CURATED_CREATORS.filter(
    (c) => followedKeys.includes(c.slug) || followedKeys.includes(c.id),
  );
}

export function fetchCreatorFollowersSample(
  creator: CreatorProfileRecord,
  viewerHandle?: string | null,
): CreatorFollowerUser[] {
  const baseFollowers: CreatorFollowerUser[] = [
    {
      id: "fol-arun",
      handle: "@arun_pixel",
      displayName: "Arun Kumar",
      bio: "Minimalist AMOLED setup enthusiast.",
      avatarUrl: "/images/live-wallpapers/hero-cosmos.jpg",
      verified: false,
      specialties: ["Wallpapers", "Widgets"],
      followedAt: "2026-12-12T08:00:00.000Z",
    },
    {
      id: "fol-megha",
      handle: "@megha_themes",
      displayName: "Megha Nair",
      bio: "HyperOS glass icon & clock customizer.",
      avatarUrl: "/images/live-wallpapers/cherry-blossom.jpg",
      verified: true,
      specialties: ["Themes", "Icons"],
      followedAt: "2026-12-10T14:20:00.000Z",
    },
    {
      id: "fol-kenji",
      handle: "@kenji_studio",
      displayName: "Kenji Sato",
      bio: "Exploring 120Hz anime loops & neon control shades.",
      avatarUrl: "/images/live-wallpapers/digital-tunnel.jpg",
      verified: false,
      specialties: ["Live Wallpapers", "Controls"],
      followedAt: "2026-12-08T19:45:00.000Z",
    },
  ];

  const isFollowed = isCreatorFollowedByViewer(creator.slug || creator.id);
  if (isFollowed && viewerHandle) {
    return [
      {
        id: "fol-viewer",
        handle: viewerHandle.startsWith("@")
          ? viewerHandle
          : `@${viewerHandle}`,
        displayName: "You",
        bio: "Following this creator on Vignify Mobile.",
        avatarUrl: "/images/vignify/splash-cosmos-bg.jpg",
        verified: false,
        specialties: creator.specialties,
        followedAt: new Date().toISOString(),
      },
      ...baseFollowers,
    ];
  }

  return baseFollowers;
}

export function fetchCreatorReviewsList(creatorId: string): CreatorReviewItem[] {
  const local = getLocalCreatorReviews(creatorId);
  const curated = CURATED_CREATOR_REVIEWS.filter(
    (r) => r.creatorId === creatorId,
  );
  return [...local, ...curated].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function submitCreatorReviewEntry(params: {
  creatorId: string;
  reviewerHandle: string;
  reviewerName: string;
  rating: number;
  comment: string;
}): { ok: boolean; review?: CreatorReviewItem; message: string } {
  const check = validateCreatorReviewInput({
    rating: params.rating,
    comment: params.comment,
  });
  if (!check.valid) {
    return { ok: false, message: check.error || "Invalid review." };
  }
  if (isOfflineNow()) {
    return {
      ok: false,
      message: "Connect to the internet to publish your creator review.",
    };
  }

  const cleanRating = params.rating as 1 | 2 | 3 | 4 | 5;
  const review: CreatorReviewItem = {
    id: `rev-local-${Date.now()}`,
    creatorId: params.creatorId,
    reviewerHandle: params.reviewerHandle.startsWith("@")
      ? params.reviewerHandle
      : `@${params.reviewerHandle}`,
    reviewerName: params.reviewerName || "Vignify Member",
    rating: cleanRating,
    comment: check.cleanComment,
    createdAt: new Date().toISOString(),
    isLocalByViewer: true,
  };

  appendLocalCreatorReview(review);
  return {
    ok: true,
    review,
    message: "Review published to creator feedback.",
  };
}

export function formatCreatorCount(value: number): string {
  return formatCompactCount(value);
}
