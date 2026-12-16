import { createMobileSupabaseClient } from "@/lib/supabase";
import {
  BASELINE_SYSTEM_NOTIFICATIONS,
  CURATED_DISCOVERY_ITEMS,
  DISCOVERY_PAGE_SIZE,
  MOBILE_DISCOVERY_CATEGORIES,
  applyNotificationReadState,
  filterDiscoveryItems,
  getCategoryDisplayName,
  isDiscoveryCacheFresh,
  mergePaginatedDiscoveryItems,
  normalizeCategorySlug,
  sortDiscoveryItems,
  type ConcreteCategorySlug,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
  type MobileCategorySummary,
  type MobileNotificationItem,
  type MobileNotificationTarget,
  type NotificationCategory,
} from "../domain/discoveryModels.ts";
import {
  getCachedDiscoveryFeed,
  getCachedNotifications,
  getReadNotificationIds,
  markAllNotificationsReadLocal,
  markNotificationReadLocal,
  setCachedDiscoveryFeed,
  setCachedNotifications,
} from "./discoveryStorage.ts";
import { isDeviceOffline, withTimeout } from "./mobileAuthService.ts";

export type DiscoveryNetworkStatus =
  | "ok"
  | "offline"
  | "timeout"
  | "error"
  | "curated";

export type PaginatedDiscoveryRequest = {
  page?: number;
  pageSize?: number;
  sort?: DiscoverySortMode;
  category?: DiscoveryCategorySlug;
  pricing?: DiscoveryPricingFilter;
  query?: string;
  forceRefresh?: boolean;
};

export type PaginatedDiscoveryResponse = {
  items: DiscoveryItem[];
  page: number;
  pageSize: number;
  hasMore: boolean;
  fromCache: boolean;
  source: "live" | "cache" | "curated";
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
};

type WallpaperFeedRow = {
  id: string;
  creator_id: string | null;
  title: string;
  description: string | null;
  image_path: string;
  category_slug?: string | null;
  style?: string | null;
  resolution?: string | null;
  is_free?: boolean | null;
  price_inr?: number | null;
  downloads_count?: number | null;
  views_count?: number | null;
  likes_count?: number | null;
  created_at: string;
};

type ContentItemFeedRow = {
  id: string;
  creator_id: string;
  category_slug: string;
  title: string;
  description: string;
  style: string | null;
  resolution: string | null;
  file_path: string;
  preview_path: string | null;
  is_free: boolean;
  price_inr: number;
  downloads_count: number;
  views_count: number;
  likes_count: number;
  created_at: string;
};

type ProfileLookupRow = {
  id: string;
  username: string | null;
  display_name: string;
  is_verified_creator: boolean;
};

type NotificationRow = {
  id: string;
  type: string;
  title: string;
  body: string;
  href: string | null;
  is_read: boolean;
  created_at: string;
};

const REQUEST_TIMEOUT_MS = 9500;
const SIGNED_URL_EXPIRY_SECONDS = 3600;

async function runWithTimeout<T>(
  thenable: PromiseLike<T>,
  ms = REQUEST_TIMEOUT_MS,
  timeoutMessage = "Request timeout",
): Promise<T> {
  const result = await withTimeout(
    Promise.resolve(thenable),
    ms,
    timeoutMessage,
  );
  if (!result.ok) {
    if (result.timedOut) {
      throw new Error("timeout");
    }
    throw result.error;
  }
  return result.value;
}

function sanitizePostgrestQuery(raw: string): string {
  return raw.replace(/[%(),*"]/g, " ").trim().slice(0, 60);
}

function defaultGradientForCategory(slug: ConcreteCategorySlug): string {
  const found = MOBILE_DISCOVERY_CATEGORIES.find((cat) => cat.slug === slug);
  return found?.accentGradient ?? "linear-gradient(135deg, #7c3aed, #c026d3)";
}

function fallbackImageForCategory(slug: ConcreteCategorySlug): string {
  switch (slug) {
    case "themes":
    case "widgets":
    case "collections":
      return "/images/vignify-hero-phones.png";
    case "icon-packs":
    case "controls":
      return "/images/vignify/creator-upload.png";
    case "ringtones":
      return "/images/vignify/profile-bg.jpg";
    case "live-wallpapers":
    case "wallpapers":
    default:
      return "/images/vignify/admin-bg.jpg";
  }
}

async function resolveStorageAssetUrls(
  paths: readonly string[],
): Promise<Map<string, string>> {
  const uniquePaths = Array.from(
    new Set(
      paths.filter(
        (path) =>
          Boolean(path) &&
          !path.startsWith("http://") &&
          !path.startsWith("https://") &&
          !path.startsWith("data:") &&
          !path.startsWith("/"),
      ),
    ),
  );

  const resolved = new Map<string, string>();
  if (uniquePaths.length === 0) return resolved;

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await runWithTimeout(
      supabase.storage
        .from("wallpapers")
        .createSignedUrls(uniquePaths, SIGNED_URL_EXPIRY_SECONDS),
      REQUEST_TIMEOUT_MS,
      "Storage asset timeout",
    );

    if (!error && Array.isArray(data)) {
      for (const entry of data) {
        if (entry?.path && entry?.signedUrl) {
          resolved.set(entry.path, entry.signedUrl);
        }
      }
    }

    for (const path of uniquePaths) {
      if (!resolved.has(path)) {
        const { data: pub } = supabase.storage
          .from("wallpapers")
          .getPublicUrl(path);
        if (pub?.publicUrl) {
          resolved.set(path, pub.publicUrl);
        }
      }
    }
  } catch {
    // Callers fall back cleanly to category local artwork.
  }

  return resolved;
}

async function fetchCreatorProfiles(
  creatorIds: readonly string[],
): Promise<Map<string, ProfileLookupRow>> {
  const map = new Map<string, ProfileLookupRow>();
  const uniqueIds = Array.from(new Set(creatorIds.filter(Boolean)));
  if (uniqueIds.length === 0) return map;

  try {
    const supabase = createMobileSupabaseClient();
    const { data } = await runWithTimeout(
      supabase
        .from("profiles")
        .select("id,username,display_name,is_verified_creator")
        .in("id", uniqueIds),
      REQUEST_TIMEOUT_MS,
      "Profile lookup timeout",
    );

    for (const row of (data as ProfileLookupRow[] | null) ?? []) {
      map.set(row.id, row);
    }
  } catch {
    // Public fallback handles remain intact.
  }

  return map;
}

function formatCreatorHandle(profile?: ProfileLookupRow): string {
  if (profile?.username?.trim()) {
    return profile.username.startsWith("@")
      ? profile.username
      : `@${profile.username}`;
  }
  if (profile?.display_name?.trim()) {
    const compact = profile.display_name
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9_]/g, "");
    if (compact) return `@${compact.slice(0, 20)}`;
  }
  return "@vignifycreator";
}

function applyOrdering<
  TQuery extends {
    order: (
      col: string,
      opts?: { ascending?: boolean },
    ) => TQuery;
  },
>(queryBuilder: TQuery, sort: DiscoverySortMode): TQuery {
  if (sort === "trending") {
    return queryBuilder
      .order("downloads_count", { ascending: false })
      .order("likes_count", { ascending: false })
      .order("created_at", { ascending: false });
  }
  if (sort === "latest") {
    return queryBuilder.order("created_at", { ascending: false });
  }
  return queryBuilder
    .order("views_count", { ascending: false })
    .order("downloads_count", { ascending: false })
    .order("created_at", { ascending: false });
}

function mapNetworkError(err: unknown): {
  status: DiscoveryNetworkStatus;
  message: string;
} {
  if (isDeviceOffline()) {
    return {
      status: "offline",
      message: "You are offline. Showing saved catalog results.",
    };
  }
  const msg = err instanceof Error ? err.message.toLowerCase() : "";
  if (msg.includes("timeout")) {
    return {
      status: "timeout",
      message: "Connection timed out. Tap Retry to refresh the feed.",
    };
  }
  return {
    status: "error",
    message:
      "Could not reach Vignify servers right now. Pull down or tap Retry.",
  };
}

export async function fetchPaginatedDiscovery(
  request: PaginatedDiscoveryRequest = {},
): Promise<PaginatedDiscoveryResponse> {
  const page = Math.max(0, request.page ?? 0);
  const pageSize = Math.max(4, Math.min(30, request.pageSize ?? DISCOVERY_PAGE_SIZE));
  const sort: DiscoverySortMode = request.sort ?? "featured";
  const category: DiscoveryCategorySlug = request.category ?? "all";
  const pricing: DiscoveryPricingFilter = request.pricing ?? "all";
  const queryText = (request.query ?? "").trim();

  const buildLocalFallback = (
    status: DiscoveryNetworkStatus,
    errorMessage: string | null,
    preferCache: boolean,
  ): PaginatedDiscoveryResponse => {
    const cached = getCachedDiscoveryFeed();
    const shouldUseCache =
      preferCache &&
      cached &&
      cached.items.length > 0 &&
      (status === "offline" ||
        status === "error" ||
        status === "timeout" ||
        isDiscoveryCacheFresh(cached.cachedAt));

    if (shouldUseCache && cached) {
      const filteredCached = sortDiscoveryItems(
        filterDiscoveryItems(cached.items, { category, query: queryText, pricing }),
        sort,
        queryText,
      );
      if (filteredCached.length > 0 || queryText.length > 0) {
        return {
          items: page === 0 ? filteredCached : [],
          page,
          pageSize,
          hasMore: false,
          fromCache: true,
          source: "cache",
          networkStatus: status,
          errorMessage,
        };
      }
    }

    const filteredCurated = sortDiscoveryItems(
      filterDiscoveryItems(CURATED_DISCOVERY_ITEMS, {
        category,
        query: queryText,
        pricing,
      }),
      sort,
      queryText,
    );

    return {
      items: page === 0 ? filteredCurated : [],
      page,
      pageSize,
      hasMore: false,
      fromCache: false,
      source: "curated",
      networkStatus: status,
      errorMessage,
    };
  };

  if (isDeviceOffline()) {
    return buildLocalFallback(
      "offline",
      "You are offline. Showing cached & starter items.",
      true,
    );
  }

  let supabase;
  try {
    supabase = createMobileSupabaseClient();
  } catch {
    return buildLocalFallback(
      "curated",
      "Discovery catalog preview active.",
      true,
    );
  }

  try {
    const from = page * pageSize;
    const to = from + pageSize - 1;
    const sanitizedQuery = sanitizePostgrestQuery(queryText);

    const queryWallpapers =
      category === "all" || category === "wallpapers";
    const queryContentItems = true;

    let wallpapersRows: WallpaperFeedRow[] = [];
    let contentRows: ContentItemFeedRow[] = [];

    if (queryWallpapers) {
      let wq = supabase
        .from("wallpapers")
        .select(
          "id,creator_id,title,description,image_path,category_slug,style,resolution,is_free,price_inr,downloads_count,views_count,likes_count,created_at",
        )
        .eq("status", "published")
        .is("deleted_at", null);

      if (pricing === "free") wq = wq.eq("is_free", true);
      if (pricing === "premium") wq = wq.eq("is_free", false);
      if (sanitizedQuery) {
        wq = wq.or(
          `title.ilike.%${sanitizedQuery}%,description.ilike.%${sanitizedQuery}%,style.ilike.%${sanitizedQuery}%`,
        );
      }

      wq = applyOrdering(wq, sort).range(from, to);

      const { data, error } = await runWithTimeout(
        wq,
        REQUEST_TIMEOUT_MS,
        "Wallpapers request timeout",
      );

      if (error) {
        throw new Error(error.message);
      }
      wallpapersRows = (data as WallpaperFeedRow[] | null) ?? [];
    }

    if (queryContentItems) {
      let cq = supabase
        .from("content_items")
        .select(
          "id,creator_id,category_slug,title,description,style,resolution,file_path,preview_path,is_free,price_inr,downloads_count,views_count,likes_count,created_at",
        )
        .eq("status", "published")
        .is("deleted_at", null);

      if (category !== "all") {
        const dbSlug = category === "collections" ? "setups" : category;
        cq = cq.eq("category_slug", dbSlug);
      }
      if (pricing === "free") cq = cq.eq("is_free", true);
      if (pricing === "premium") cq = cq.eq("is_free", false);
      if (sanitizedQuery) {
        cq = cq.or(
          `title.ilike.%${sanitizedQuery}%,description.ilike.%${sanitizedQuery}%,style.ilike.%${sanitizedQuery}%`,
        );
      }

      cq = applyOrdering(cq, sort).range(from, to);

      const { data: cData, error: cError } = await runWithTimeout(
        cq,
        REQUEST_TIMEOUT_MS,
        "Content items timeout",
      );
      if (!cError && Array.isArray(cData)) {
        contentRows = cData as ContentItemFeedRow[];
      }
    }

    const totalRemoteRows = wallpapersRows.length + contentRows.length;

    if (totalRemoteRows === 0) {
      if (page === 0) {
        // Real server response had 0 rows for this query/category.
        // For explicit search queries, return zero results unless starter items explicitly match.
        return buildLocalFallback("ok", null, false);
      }
      return {
        items: [],
        page,
        pageSize,
        hasMore: false,
        fromCache: false,
        source: "live",
        networkStatus: "ok",
        errorMessage: null,
      };
    }

    const storagePaths = [
      ...wallpapersRows.map((row) => row.image_path),
      ...contentRows.map((row) => row.preview_path ?? row.file_path),
    ];
    const creatorIds = [
      ...wallpapersRows.map((row) => row.creator_id ?? ""),
      ...contentRows.map((row) => row.creator_id),
    ];

    const [urlMap, profileMap] = await Promise.all([
      resolveStorageAssetUrls(storagePaths),
      fetchCreatorProfiles(creatorIds),
    ]);

    const mappedWallpapers: DiscoveryItem[] = wallpapersRows.map((row) => {
      const catSlug = normalizeCategorySlug(row.category_slug ?? row.style);
      const profile = row.creator_id ? profileMap.get(row.creator_id) : undefined;
      const imageUrl =
        row.image_path.startsWith("http") || row.image_path.startsWith("/")
          ? row.image_path
          : urlMap.get(row.image_path) || fallbackImageForCategory(catSlug);

      return {
        id: row.id,
        title: row.title,
        category: row.style?.trim() || getCategoryDisplayName(catSlug),
        categorySlug: catSlug,
        style: row.style ?? undefined,
        imageUrl,
        rating: "4.8",
        description: row.description ?? undefined,
        resolution: row.resolution ?? undefined,
        creatorHandle: formatCreatorHandle(profile),
        creatorVerified: Boolean(profile?.is_verified_creator),
        downloadsCount: row.downloads_count ?? 0,
        viewsCount: row.views_count ?? 0,
        likesCount: row.likes_count ?? 0,
        isFree: row.is_free ?? true,
        priceInr: row.price_inr ?? 0,
        createdAt: row.created_at,
        isLive: true,
        accentGradient: defaultGradientForCategory(catSlug),
        sourceTable: "wallpapers",
      };
    });

    const mappedContent: DiscoveryItem[] = contentRows.map((row) => {
      const catSlug = normalizeCategorySlug(row.category_slug);
      const profile = profileMap.get(row.creator_id);
      const assetPath = row.preview_path ?? row.file_path;
      const imageUrl =
        assetPath.startsWith("http") || assetPath.startsWith("/")
          ? assetPath
          : urlMap.get(assetPath) || fallbackImageForCategory(catSlug);

      return {
        id: row.id,
        title: row.title,
        category: getCategoryDisplayName(catSlug),
        categorySlug: catSlug,
        style: row.style ?? undefined,
        imageUrl,
        rating: "4.8",
        description: row.description || undefined,
        resolution: row.resolution ?? undefined,
        creatorHandle: formatCreatorHandle(profile),
        creatorVerified: Boolean(profile?.is_verified_creator),
        downloadsCount: row.downloads_count ?? 0,
        viewsCount: row.views_count ?? 0,
        likesCount: row.likes_count ?? 0,
        isFree: row.is_free,
        priceInr: row.price_inr,
        createdAt: row.created_at,
        isLive: true,
        accentGradient: defaultGradientForCategory(catSlug),
        sourceTable: "content_items",
      };
    });

    const combined = sortDiscoveryItems(
      mergePaginatedDiscoveryItems(mappedWallpapers, mappedContent),
      sort,
      queryText,
    );

    if (page === 0 && category === "all" && !queryText) {
      const existingCache = getCachedDiscoveryFeed()?.items ?? [];
      setCachedDiscoveryFeed(
        mergePaginatedDiscoveryItems(combined, existingCache),
      );
    }

    const hasMore =
      wallpapersRows.length >= pageSize || contentRows.length >= pageSize;

    return {
      items: combined,
      page,
      pageSize,
      hasMore,
      fromCache: false,
      source: "live",
      networkStatus: "ok",
      errorMessage: null,
    };
  } catch (err) {
    const mapped = mapNetworkError(err);
    return buildLocalFallback(mapped.status, mapped.message, true);
  }
}

export async function fetchCategorySummaries(): Promise<{
  categories: MobileCategorySummary[];
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const baseCategories = MOBILE_DISCOVERY_CATEGORIES.map((cat) => ({ ...cat }));

  if (isDeviceOffline()) {
    return {
      categories: baseCategories,
      networkStatus: "offline",
      errorMessage: "Offline mode — showing saved category directory.",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data: catRows } = await runWithTimeout(
      supabase
        .from("categories")
        .select("slug,name,description,sort_order,is_active")
        .eq("is_active", true)
        .order("sort_order", { ascending: true }),
      REQUEST_TIMEOUT_MS,
      "Categories request timeout",
    );

    const { data: wallCountRows } = await runWithTimeout(
      supabase
        .from("wallpapers")
        .select("category_slug")
        .eq("status", "published")
        .is("deleted_at", null)
        .limit(200),
      REQUEST_TIMEOUT_MS,
      "Wallpaper counts timeout",
    );

    const { data: contentCountRows } = await runWithTimeout(
      supabase
        .from("content_items")
        .select("category_slug")
        .eq("status", "published")
        .is("deleted_at", null)
        .limit(200),
      REQUEST_TIMEOUT_MS,
      "Content counts timeout",
    );

    const countsBySlug = new Map<ConcreteCategorySlug, number>();
    for (const row of (wallCountRows as { category_slug?: string }[] | null) ?? []) {
      const slug = normalizeCategorySlug(row.category_slug);
      countsBySlug.set(slug, (countsBySlug.get(slug) ?? 0) + 1);
    }
    for (const row of (contentCountRows as { category_slug?: string }[] | null) ?? []) {
      const slug = normalizeCategorySlug(row.category_slug);
      countsBySlug.set(slug, (countsBySlug.get(slug) ?? 0) + 1);
    }

    const dbCategories = new Map<string, { name: string; description: string }>();
    for (const row of (catRows as {
      slug: string;
      name: string;
      description: string;
    }[] | null) ?? []) {
      dbCategories.set(normalizeCategorySlug(row.slug), {
        name: row.name,
        description: row.description,
      });
    }

    const enriched = baseCategories.map((cat) => {
      const dbMeta = dbCategories.get(cat.slug);
      return {
        ...cat,
        name: dbMeta?.name || cat.name,
        description: dbMeta?.description || cat.description,
        liveCount: countsBySlug.get(cat.slug) ?? 0,
      };
    });

    return {
      categories: enriched,
      networkStatus: "ok",
      errorMessage: null,
    };
  } catch (err) {
    const mapped = mapNetworkError(err);
    return {
      categories: baseCategories,
      networkStatus: mapped.status,
      errorMessage: mapped.message,
    };
  }
}

function mapNotificationType(rawType: string): NotificationCategory {
  const lower = rawType.toLowerCase();
  if (lower.includes("like") || lower.includes("favorite") || lower.includes("comment")) {
    return "likes";
  }
  if (lower.includes("release") || lower.includes("drop") || lower.includes("publish")) {
    return "releases";
  }
  return "system";
}

function parseHrefToTarget(
  href: string | null,
): MobileNotificationTarget {
  if (!href) return { screen: "explore", categorySlug: "all" };
  const clean = href.toLowerCase();
  if (clean.includes("trending")) return { screen: "trending", categorySlug: "all" };
  if (clean.includes("latest")) return { screen: "latest", categorySlug: "all" };
  if (clean.includes("theme")) return { screen: "explore", categorySlug: "themes" };
  if (clean.includes("wallpaper")) return { screen: "explore", categorySlug: "wallpapers" };
  if (clean.includes("saved") || clean.includes("library")) {
    return { screen: "saved" };
  }
  return { screen: "explore", categorySlug: "all" };
}

export async function fetchMobileNotifications(
  userId?: string | null,
): Promise<{
  items: MobileNotificationItem[];
  fromCache: boolean;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const localReadIds = getReadNotificationIds();
  const baselineItems: MobileNotificationItem[] =
    BASELINE_SYSTEM_NOTIFICATIONS.map((item) => ({
      ...item,
      isRead: localReadIds.includes(item.id),
    }));

  if (isDeviceOffline()) {
    const cached = getCachedNotifications();
    const fallback = applyNotificationReadState(
      cached.length > 0 ? cached : baselineItems,
      localReadIds,
    );
    return {
      items: fallback,
      fromCache: cached.length > 0,
      networkStatus: "offline",
      errorMessage: "Offline mode — showing saved notifications.",
    };
  }

  if (!userId) {
    setCachedNotifications(baselineItems);
    return {
      items: baselineItems,
      fromCache: false,
      networkStatus: "ok",
      errorMessage: null,
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await runWithTimeout(
      supabase
        .from("notifications")
        .select("id,type,title,body,href,is_read,created_at")
        .order("created_at", { ascending: false })
        .limit(40),
      REQUEST_TIMEOUT_MS,
      "Notifications request timeout",
    );

    if (error) {
      throw new Error(error.message);
    }

    const remoteItems: MobileNotificationItem[] = (
      (data as NotificationRow[] | null) ?? []
    ).map((row) => ({
      id: row.id,
      category: mapNotificationType(row.type),
      title: row.title,
      body: row.body,
      createdAt: row.created_at,
      isRead: row.is_read || localReadIds.includes(row.id),
      source: "remote",
      target: parseHrefToTarget(row.href),
    }));

    const merged = applyNotificationReadState(
      [...remoteItems, ...baselineItems],
      localReadIds,
    );
    setCachedNotifications(merged);

    return {
      items: merged,
      fromCache: false,
      networkStatus: "ok",
      errorMessage: null,
    };
  } catch (err) {
    const mapped = mapNetworkError(err);
    const cached = getCachedNotifications();
    const fallback = applyNotificationReadState(
      cached.length > 0 ? cached : baselineItems,
      localReadIds,
    );
    return {
      items: fallback,
      fromCache: cached.length > 0,
      networkStatus: mapped.status,
      errorMessage: mapped.message,
    };
  }
}

export async function markNotificationRead(
  notification: MobileNotificationItem,
  userId?: string | null,
): Promise<void> {
  markNotificationReadLocal(notification.id);

  if (
    !userId ||
    notification.source !== "remote" ||
    isDeviceOffline()
  ) {
    return;
  }

  try {
    const supabase = createMobileSupabaseClient();
    await runWithTimeout(
      supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("id", notification.id)
        .eq("user_id", userId),
      5000,
      "Update notification timeout",
    );
  } catch {
    // Local read persistence remains active until next sync.
  }
}

export async function markAllNotificationsRead(
  notifications: readonly MobileNotificationItem[],
  userId?: string | null,
): Promise<void> {
  markAllNotificationsReadLocal(notifications.map((item) => item.id));

  if (!userId || isDeviceOffline()) return;

  const remoteUnreadIds = notifications
    .filter((item) => item.source === "remote" && !item.isRead)
    .map((item) => item.id);

  if (remoteUnreadIds.length === 0) return;

  try {
    const supabase = createMobileSupabaseClient();
    await runWithTimeout(
      supabase
        .from("notifications")
        .update({ is_read: true })
        .eq("user_id", userId)
        .in("id", remoteUnreadIds),
      5000,
      "Mark all read timeout",
    );
  } catch {
    // Local state keeps unread badge accurate immediately.
  }
}
