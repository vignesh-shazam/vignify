import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import {
  CURATED_DISCOVERY_ITEMS,
  mergePaginatedDiscoveryItems,
  type DiscoveryItem,
} from "../domain/discoveryModels.ts";
import {
  EXTRA_CURATED_WALLPAPERS,
  computeAspectRatioLabel,
  filterAndSortWallpapers,
  inferOrientationFromResolution,
  validateContentReportInput,
  type DownloadHistoryEntry,
  type WallpaperDetailRecord,
  type WallpaperFilterOptions,
} from "../domain/wallpaperModels.ts";
import {
  getLocalDownloadHistory,
  getLocallyReportedIds,
  isLocallyDownloadedWallpaper,
  markLocallyReportedId,
} from "./wallpaperStorage.ts";
import { isDeviceOffline, withTimeout } from "./mobileAuthService.ts";
import {
  fetchPaginatedDiscovery,
  type DiscoveryNetworkStatus,
} from "./mobileDiscoveryService.ts";

const DETAIL_TIMEOUT_MS = 9000;

export const ALL_CURATED_WALLPAPERS: readonly DiscoveryItem[] = [
  ...CURATED_DISCOVERY_ITEMS.filter((item) => item.categorySlug === "wallpapers"),
  ...EXTRA_CURATED_WALLPAPERS,
];

async function runWithTimeout<T>(
  thenable: PromiseLike<T>,
  timeoutMs = DETAIL_TIMEOUT_MS,
): Promise<T> {
  const wrapped = await withTimeout(
    Promise.resolve(thenable),
    timeoutMs,
    "Wallpaper detail timeout",
  );
  if (!wrapped.ok) {
    throw new Error(wrapped.timedOut ? "timeout" : wrapped.error.message);
  }
  return wrapped.value;
}

export async function fetchWallpapersCatalogPage(params: {
  page: number;
  pageSize: number;
  filters: WallpaperFilterOptions;
}): Promise<{
  items: DiscoveryItem[];
  hasMore: boolean;
  fromCache: boolean;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const response = await fetchPaginatedDiscovery({
    page: params.page,
    pageSize: params.pageSize,
    sort: params.filters.sort,
    category: "wallpapers",
    pricing: params.filters.pricing,
    query: params.filters.query,
  });

  if (response.source === "live" && response.items.length > 0) {
    const mergedPool =
      params.page === 0 && !response.hasMore
        ? mergePaginatedDiscoveryItems(response.items, ALL_CURATED_WALLPAPERS)
        : response.items;

    const filtered = filterAndSortWallpapers(mergedPool, params.filters);

    return {
      items: filtered,
      hasMore: response.hasMore,
      fromCache: response.fromCache,
      networkStatus: response.networkStatus,
      errorMessage: response.errorMessage,
    };
  }

  const fullCuratedPool = mergePaginatedDiscoveryItems(
    ALL_CURATED_WALLPAPERS,
    response.items,
  );
  const filteredCurated = filterAndSortWallpapers(
    fullCuratedPool,
    params.filters,
  );
  const start = params.page * params.pageSize;
  const end = start + params.pageSize;

  return {
    items: filteredCurated.slice(start, end),
    hasMore: end < filteredCurated.length,
    fromCache: response.fromCache,
    networkStatus: response.networkStatus,
    errorMessage: response.errorMessage,
  };
}

function buildDetailFromItem(
  item: DiscoveryItem,
  extras?: {
    creatorId?: string;
    fileSizeBytes?: number | null;
    mimeType?: string | null;
    tags?: string[];
    isOwned?: boolean;
  },
): WallpaperDetailRecord {
  const defaultTags = [
    item.style || "4K",
    item.isFree ? "Free" : "Premium",
    "Android",
    item.category,
  ]
    .map((t) => t.trim())
    .filter(Boolean);

  return {
    ...item,
    creatorId: extras?.creatorId,
    fileSizeBytes: extras?.fileSizeBytes ?? null,
    mimeType: extras?.mimeType ?? "image/jpeg",
    aspectRatioLabel: computeAspectRatioLabel(item.resolution),
    orientation: inferOrientationFromResolution(item.resolution),
    tags:
      extras?.tags && extras.tags.length > 0
        ? extras.tags
        : Array.from(new Set(defaultTags)),
    licenseName: item.isFree
      ? "Standard Personal License"
      : "Premium Creator License",
    licenseSummary: item.isFree
      ? "Allowed for personal home and lock screens. Redistribution prohibited."
      : "Licensed for personal device customization once unlocked.",
    isOwned: Boolean(extras?.isOwned),
  };
}

export async function fetchWallpaperDetailById(
  wallpaperId: string,
  fallbackItem?: DiscoveryItem | null,
  currentUserId?: string | null,
): Promise<{
  detail: WallpaperDetailRecord | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const localOwned = isLocallyDownloadedWallpaper(wallpaperId);
  const curatedMatch =
    ALL_CURATED_WALLPAPERS.find((item) => item.id === wallpaperId) ??
    CURATED_DISCOVERY_ITEMS.find((item) => item.id === wallpaperId) ??
    fallbackItem ??
    null;

  if (!isUuid(wallpaperId) || isDeviceOffline()) {
    return {
      detail: curatedMatch
        ? buildDetailFromItem(curatedMatch, { isOwned: localOwned })
        : null,
      networkStatus: isDeviceOffline() ? "offline" : "curated",
      errorMessage:
        isDeviceOffline() && !curatedMatch
          ? "Offline and no local detail cached for this wallpaper."
          : null,
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data: row, error } = await runWithTimeout(
      supabase
        .from("wallpapers")
        .select(
          "id,creator_id,title,description,image_path,category_slug,style,resolution,file_size,mime_type,is_free,price_inr,downloads_count,views_count,likes_count,created_at",
        )
        .eq("id", wallpaperId)
        .eq("status", "published")
        .is("deleted_at", null)
        .maybeSingle(),
    );

    if (error) {
      throw new Error(error.message);
    }

    if (!row) {
      return {
        detail: curatedMatch
          ? buildDetailFromItem(curatedMatch, { isOwned: localOwned })
          : null,
        networkStatus: curatedMatch ? "curated" : "error",
        errorMessage: curatedMatch ? null : "Wallpaper not found.",
      };
    }

    const r = row as {
      id: string;
      creator_id: string;
      title: string;
      description: string;
      image_path: string;
      style: string | null;
      resolution: string | null;
      file_size: number | null;
      mime_type: string | null;
      is_free: boolean;
      price_inr: number;
      downloads_count: number;
      views_count: number;
      likes_count: number;
      created_at: string;
    };

    const [signedUrls, profileRes, tagRes, historyOwned] = await Promise.all([
      resolveSignedImageUrls([r.image_path]),
      runWithTimeout(
        supabase
          .from("profiles")
          .select("id,username,display_name,is_verified_creator")
          .eq("id", r.creator_id)
          .maybeSingle(),
      ).catch(() => ({ data: null })),
      runWithTimeout(
        supabase
          .from("content_tags")
          .select("tags(name)")
          .eq("wallpaper_id", r.id)
          .limit(8),
      ).catch(() => ({ data: null })),
      currentUserId
        ? runWithTimeout(
            supabase
              .from("download_history")
              .select("id")
              .eq("user_id", currentUserId)
              .eq("wallpaper_id", r.id)
              .limit(1),
          )
            .then((res) => Boolean(res.data && res.data.length > 0))
            .catch(() => false)
        : Promise.resolve(false),
    ]);

    const profile = profileRes?.data as
      | {
          username: string | null;
          display_name: string;
          is_verified_creator: boolean;
        }
      | null;

    const creatorHandle = profile?.username
      ? `@${profile.username.replace(/^@/, "")}`
      : profile?.display_name
        ? `@${profile.display_name.toLowerCase().replace(/[^a-z0-9_]/g, "")}`
        : curatedMatch?.creatorHandle || "@vignifycreator";

    const extractedTags: string[] = [];
    for (const tagRow of (tagRes?.data as { tags?: { name?: string } | null }[] | null) ??
      []) {
      if (tagRow?.tags?.name) extractedTags.push(tagRow.tags.name);
    }

    const imageUrl =
      r.image_path.startsWith("http") || r.image_path.startsWith("/")
        ? r.image_path
        : signedUrls.get(r.image_path) ||
          curatedMatch?.imageUrl ||
          "/images/live-wallpapers/hero-cosmos.jpg";

    const liveItem: DiscoveryItem = {
      id: r.id,
      title: r.title,
      category: r.style?.trim() || "Wallpapers",
      categorySlug: "wallpapers",
      style: r.style ?? undefined,
      imageUrl,
      rating: "4.9",
      description: r.description || undefined,
      resolution: r.resolution ?? undefined,
      creatorHandle,
      creatorVerified: Boolean(profile?.is_verified_creator),
      downloadsCount: r.downloads_count,
      viewsCount: r.views_count,
      likesCount: r.likes_count,
      isFree: r.is_free,
      priceInr: r.price_inr,
      createdAt: r.created_at,
      isLive: true,
      sourceTable: "wallpapers",
    };

    return {
      detail: buildDetailFromItem(liveItem, {
        creatorId: r.creator_id,
        fileSizeBytes: r.file_size,
        mimeType: r.mime_type,
        tags: extractedTags,
        isOwned: localOwned || historyOwned,
      }),
      networkStatus: "ok",
      errorMessage: null,
    };
  } catch (err) {
    const isTimeout = err instanceof Error && err.message === "timeout";
    return {
      detail: curatedMatch
        ? buildDetailFromItem(curatedMatch, { isOwned: localOwned })
        : null,
      networkStatus: isTimeout ? "timeout" : "error",
      errorMessage: isTimeout
        ? "Timed out loading full details. Showing cached metadata."
        : "Could not refresh server details.",
    };
  }
}

export async function fetchRelatedWallpapers(
  current: DiscoveryItem,
  limit = 6,
): Promise<DiscoveryItem[]> {
  const sameStyleCurated = ALL_CURATED_WALLPAPERS.filter(
    (item) => item.id !== current.id,
  );

  if (isDeviceOffline()) {
    return sameStyleCurated.slice(0, limit);
  }

  try {
    const res = await fetchPaginatedDiscovery({
      page: 0,
      pageSize: 10,
      sort: "trending",
      category: "wallpapers",
    });
    const combined = mergePaginatedDiscoveryItems(
      res.items,
      sameStyleCurated,
    ).filter((item) => item.id !== current.id);

    combined.sort((a, b) => {
      const aMatch = Number(a.style && a.style === current.style);
      const bMatch = Number(b.style && b.style === current.style);
      return bMatch - aMatch;
    });
    return combined.slice(0, limit);
  } catch {
    return sameStyleCurated.slice(0, limit);
  }
}

export async function fetchUserDownloadHistory(
  userId?: string | null,
): Promise<DownloadHistoryEntry[]> {
  const localHistory = getLocalDownloadHistory();
  if (!userId || isDeviceOffline()) {
    return localHistory;
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await runWithTimeout(
      supabase
        .from("download_history")
        .select("id,wallpaper_id,created_at,wallpapers(id,title,style,resolution,image_path,is_free,price_inr)")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(30),
    );

    if (error || !Array.isArray(data)) {
      return localHistory;
    }

    type EmbeddedWallpaperRow = {
      id: string;
      title: string;
      style: string | null;
      resolution: string | null;
      image_path: string;
      is_free: boolean;
      price_inr: number;
    };

    type JoinedRow = {
      id: string;
      wallpaper_id: string | null;
      created_at: string;
      wallpapers?: EmbeddedWallpaperRow | EmbeddedWallpaperRow[] | null;
    };

    const normalizeEmbedded = (
      raw?: EmbeddedWallpaperRow | EmbeddedWallpaperRow[] | null,
    ): EmbeddedWallpaperRow | null => {
      if (!raw) return null;
      return Array.isArray(raw) ? raw[0] ?? null : raw;
    };

    const rawRows = (data as unknown as JoinedRow[]).map((row) => ({
      ...row,
      resolvedWallpaper: normalizeEmbedded(row.wallpapers),
    }));

    const rows = rawRows.filter(
      (row): row is typeof row & { resolvedWallpaper: EmbeddedWallpaperRow } =>
        Boolean(row.wallpaper_id && row.resolvedWallpaper),
    );
    const imagePaths = rows.map((row) => row.resolvedWallpaper.image_path);
    const signedMap = await resolveSignedImageUrls(imagePaths);

    const remoteEntries: DownloadHistoryEntry[] = rows.map((row) => {
      const w = row.resolvedWallpaper;
      const imageUrl =
        w.image_path.startsWith("http") || w.image_path.startsWith("/")
          ? w.image_path
          : signedMap.get(w.image_path) || "/images/live-wallpapers/hero-cosmos.jpg";
      return {
        id: row.id,
        wallpaperId: w.id,
        title: w.title,
        category: w.style || "Wallpapers",
        imageUrl,
        resolution: w.resolution ?? undefined,
        savedLocation: "Pictures/Vignify",
        downloadedAt: row.created_at,
        isFree: w.is_free,
        priceInr: w.price_inr,
      };
    });

    const seenIds = new Set<string>();
    const merged: DownloadHistoryEntry[] = [];
    for (const item of [...localHistory, ...remoteEntries]) {
      if (!seenIds.has(item.wallpaperId)) {
        seenIds.add(item.wallpaperId);
        merged.push(item);
      }
    }
    return merged;
  } catch {
    return localHistory;
  }
}

export async function submitWallpaperReport(input: {
  wallpaperId: string;
  reporterId?: string | null;
  reason: string;
  details: string;
}): Promise<{ ok: boolean; message: string }> {
  const validated = validateContentReportInput({
    reason: input.reason,
    details: input.details,
  });

  if (!validated.valid) {
    return { ok: false, message: validated.error };
  }

  if (!input.reporterId) {
    return {
      ok: false,
      message: "Sign in to submit moderation reports.",
    };
  }

  if (getLocallyReportedIds().includes(input.wallpaperId)) {
    return {
      ok: false,
      message: "You have already reported this wallpaper.",
    };
  }

  if (isDeviceOffline()) {
    return {
      ok: false,
      message: "Connect to the internet to submit a report.",
    };
  }

  if (!isUuid(input.wallpaperId)) {
    markLocallyReportedId(input.wallpaperId);
    return {
      ok: true,
      message: "Report noted for starter catalog review.",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await runWithTimeout(
      supabase.from("reports").insert({
        reporter_id: input.reporterId,
        wallpaper_id: input.wallpaperId,
        reason: validated.reason,
        details: validated.details,
      }),
    );

    if (error) {
      throw new Error(error.message);
    }

    markLocallyReportedId(input.wallpaperId);
    return {
      ok: true,
      message: "Report submitted to Vignify moderation.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error && err.message === "timeout"
          ? "Report submission timed out. Please retry."
          : "Unable to submit report right now. Please try again.",
    };
  }
}
