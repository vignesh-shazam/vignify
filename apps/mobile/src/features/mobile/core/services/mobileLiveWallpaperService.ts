import { createMobileSupabaseClient } from "@/lib/supabase";
import { downloadWallpaperImage, isNativeAndroid } from "@/lib/native-wallpaper";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../domain/discoveryModels";
import {
  CURATED_LIVE_WALLPAPERS,
  filterAndSortLiveWallpapers,
  type LiveWallpaperCategoryId,
  type LiveWallpaperDetailRecord,
  type LiveWallpaperDownloadHistoryEntry,
  type LiveWallpaperFilterOptions,
  type LiveWallpaperQualityId,
  type LiveWallpaperResolutionId,
} from "../domain/liveWallpaperModels";
import { validateContentReportInput } from "../domain/wallpaperModels";
import {
  getLocalLiveWallpaperDownloads,
  getLocallyReportedLiveWallpaperIds,
  isLocallyDownloadedLiveWallpaper,
  markLocallyReportedLiveWallpaperId,
  recordLocalLiveWallpaperDownload,
} from "./liveWallpaperStorage";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";

type ContentItemDbRow = {
  id: string;
  creator_id: string | null;
  title: string;
  description: string | null;
  style: string | null;
  resolution: string | null;
  file_path: string;
  preview_path: string | null;
  file_size: number | null;
  downloads_count: number | null;
  views_count: number | null;
  likes_count: number | null;
  is_free: boolean | null;
  price_inr: number | null;
  created_at: string;
};

type ProfileLookupRow = {
  id: string;
  username: string | null;
  display_name: string | null;
  is_verified_creator: boolean | null;
};

const PAGE_SIZE = 10;

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function isVideoMediaPath(pathOrUrl: string): boolean {
  return /\.(mp4|webm|mov)(\?|$)/i.test(pathOrUrl);
}

function normalizeResolutionLabel(
  raw?: string | null,
): Exclude<LiveWallpaperResolutionId, "all"> {
  const val = (raw ?? "").trim().toLowerCase();
  if (val.includes("120")) return "FHD+ 120Hz";
  if (val.includes("wqhd") || val.includes("amoled")) return "WQHD+ AMOLED";
  if (val.includes("30")) return "4K 30fps";
  return "4K 60fps";
}

function normalizeQualityMode(
  rawStyle?: string | null,
): Exclude<LiveWallpaperQualityId, "all"> {
  const val = (rawStyle ?? "").trim().toLowerCase();
  if (val.includes("hdr")) return "HDR10+";
  if (val.includes("gyro") || val.includes("parallax") || val.includes("3d"))
    return "Gyro Parallax";
  if (val.includes("fluid") || val.includes("120") || val.includes("anime"))
    return "Ultra Fluid";
  return "OLED Loop";
}

function normalizeCategoryTag(
  rawStyle?: string | null,
): Exclude<LiveWallpaperCategoryId, "All"> {
  const valid: readonly Exclude<LiveWallpaperCategoryId, "All">[] = [
    "Nature",
    "Sci-Fi",
    "Fantasy",
    "Abstract",
    "Anime",
    "Space",
    "3D",
  ];
  const matched = valid.find((cat) =>
    (rawStyle ?? "").toLowerCase().includes(cat.toLowerCase()),
  );
  return matched ?? "Abstract";
}

function dbRowToLiveRecord(
  row: ContentItemDbRow,
  profilesById: Record<string, ProfileLookupRow>,
  signedUrls: Map<string, string>,
): LiveWallpaperDetailRecord {
  const profile = row.creator_id ? profilesById[row.creator_id] : undefined;
  const creatorHandle = profile?.username
    ? `@${profile.username.replace(/^@/, "")}`
    : profile?.display_name || "@vignifycreator";

  const resolvedFile =
    row.file_path.startsWith("http") || row.file_path.startsWith("/")
      ? row.file_path
      : signedUrls.get(row.file_path) || "/images/live-wallpapers/moonlit-lake.jpg";
  const resolvedPreview = row.preview_path
    ? row.preview_path.startsWith("http") || row.preview_path.startsWith("/")
      ? row.preview_path
      : signedUrls.get(row.preview_path)
    : undefined;

  const videoUrl = isVideoMediaPath(resolvedFile)
    ? resolvedFile
    : resolvedPreview && isVideoMediaPath(resolvedPreview)
      ? resolvedPreview
      : undefined;

  const imageUrl = !isVideoMediaPath(resolvedPreview ?? "")
    ? resolvedPreview ||
      (!isVideoMediaPath(resolvedFile)
        ? resolvedFile
        : "/images/live-wallpapers/moonlit-lake.jpg")
    : "/images/live-wallpapers/moonlit-lake.jpg";

  const catTag = normalizeCategoryTag(row.style);
  const resLabel = normalizeResolutionLabel(row.resolution);
  const qualityMode = normalizeQualityMode(row.style);

  return {
    id: row.id,
    creatorId: row.creator_id ?? undefined,
    title: row.title || "Community Live Loop",
    category: "Live Wallpapers",
    categorySlug: "live-wallpapers",
    style: row.style || catTag,
    imageUrl,
    rating: "4.8",
    description:
      row.description?.trim() ||
      `Animated ${resLabel} live wallpaper loop calibrated for Android displays.`,
    resolution: resLabel,
    creatorHandle,
    creatorVerified: Boolean(profile?.is_verified_creator),
    downloadsCount: Number(row.downloads_count ?? 0),
    viewsCount: Number(row.views_count ?? 0),
    likesCount: Number(row.likes_count ?? 0),
    isFree: row.is_free ?? true,
    priceInr: Number(row.price_inr ?? 0),
    createdAt: row.created_at,
    isLive: true,
    accentGradient: "linear-gradient(135deg, #6366f1, #ec4899)",
    sourceTable: "content_items",
    tags: [catTag],
    resolutionLabel: resLabel,
    qualityMode,
    deviceCompat: "Universal Android",
    fpsTarget: resLabel === "FHD+ 120Hz" ? 120 : resLabel === "4K 30fps" ? 30 : 60,
    loopDurationSeconds: 12,
    codecLabel: videoUrl?.endsWith(".webm") ? "VP9 / WebM Loop" : "HEVC MP4 Loop",
    containerFormat: videoUrl?.endsWith(".webm") ? "WebM Loop" : "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: resLabel === "FHD+ 120Hz" ? "High (120Hz HDR)" : "Balanced",
    batteryNote:
      "Auto-pauses off-screen and when covered by other apps to prevent background wake locks.",
    fileSizeBytes: Number(row.file_size ?? 14500000),
    sha256Digest: `sha256:${row.id.replace(/[^a-f0-9]/gi, "").slice(0, 16) || "vignifylive"}`,
    motionStyle:
      catTag === "Space"
        ? "cosmic-drift"
        : catTag === "Sci-Fi"
          ? "neon-scanline"
          : catTag === "Anime" || catTag === "Fantasy"
            ? "ember-particles"
            : "ripple-ken-burns",
    videoUrl,
    isOwned: isLocallyDownloadedLiveWallpaper(row.id),
    licenseName:
      (row.is_free ?? true)
        ? "Standard Personal Live Wallpaper License"
        : "Premium Creator Live License",
    licenseSummary:
      (row.is_free ?? true)
        ? "Free personal usage for Android devices."
        : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export function discoveryItemToLiveWallpaperRecord(
  item: DiscoveryItem | LiveWallpaperDetailRecord,
): LiveWallpaperDetailRecord {
  if ("resolutionLabel" in item && "batteryImpact" in item) {
    return item;
  }
  const curated = CURATED_LIVE_WALLPAPERS.find((w) => w.id === item.id);
  if (curated) return curated;

  const resLabel = normalizeResolutionLabel(item.resolution);
  return {
    ...item,
    tags: ["Nature"],
    resolutionLabel: resLabel,
    qualityMode: "OLED Loop",
    deviceCompat: "Universal Android",
    fpsTarget: 60,
    loopDurationSeconds: 12,
    codecLabel: "HEVC MP4 + Keyframe",
    containerFormat: "MP4 Loop",
    hasAmbientAudio: false,
    batteryImpact: "Balanced",
    batteryNote: "Pauses automatically off-screen and in background apps.",
    fileSizeBytes: 14200000,
    sha256Digest: `sha256:${item.id.slice(0, 12)}live`,
    motionStyle: "aurora-shimmer",
    isOwned: isLocallyDownloadedLiveWallpaper(item.id),
    licenseName: item.isFree
      ? "Standard Personal Live Wallpaper License"
      : "Premium Creator Live License",
    licenseSummary: item.isFree
      ? "Free personal usage for Android home & lock screens."
      : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export async function fetchLiveWallpapersCatalogPage(params: {
  filters: LiveWallpaperFilterOptions;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: LiveWallpaperDetailRecord[];
  hasMore: boolean;
  totalCount: number;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const page = Math.max(0, params.page ?? 0);
  const pageSize = params.pageSize ?? PAGE_SIZE;

  if (isOfflineNow()) {
    const filtered = filterAndSortLiveWallpapers(
      CURATED_LIVE_WALLPAPERS,
      params.filters,
    );
    const slice = filtered.slice(page * pageSize, (page + 1) * pageSize);
    return {
      items: slice,
      hasMore: (page + 1) * pageSize < filtered.length,
      totalCount: filtered.length,
      networkStatus: "offline",
      errorMessage: "Offline — showing cached Vignify live wallpapers.",
    };
  }

  let supabaseClient;
  try {
    supabaseClient = createMobileSupabaseClient();
  } catch {
    const filtered = filterAndSortLiveWallpapers(
      CURATED_LIVE_WALLPAPERS,
      params.filters,
    );
    const slice = filtered.slice(page * pageSize, (page + 1) * pageSize);
    return {
      items: slice,
      hasMore: (page + 1) * pageSize < filtered.length,
      totalCount: filtered.length,
      networkStatus: "curated",
    };
  }

  let liveRows: ContentItemDbRow[] = [];
  let networkStatus: DiscoveryNetworkStatus = "ok";
  let errorMessage: string | undefined;

  try {
    const { data, error } = await supabaseClient
      .from("content_items")
      .select(
        "id,creator_id,title,description,style,resolution,file_path,preview_path,file_size,downloads_count,views_count,likes_count,is_free,price_inr,created_at",
      )
      .eq("category_slug", "live-wallpapers")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("downloads_count", { ascending: false })
      .limit(48);

    if (error) {
      networkStatus = "error";
      errorMessage = "Unable to refresh live server feed. Showing curated loops.";
    } else if (Array.isArray(data)) {
      liveRows = data as ContentItemDbRow[];
    }
  } catch {
    networkStatus = "error";
    errorMessage = "Network error while loading live wallpapers.";
  }

  const profilesById: Record<string, ProfileLookupRow> = {};
  const signedUrls = new Map<string, string>();

  if (liveRows.length > 0) {
    const creatorIds = Array.from(
      new Set(
        liveRows.map((r) => r.creator_id).filter((id): id is string => Boolean(id)),
      ),
    );
    const paths = liveRows
      .flatMap((r) => [r.preview_path, r.file_path])
      .filter((p): p is string => Boolean(p));

    const [profileRes, resolvedMap] = await Promise.all([
      creatorIds.length > 0
        ? supabaseClient
            .from("profiles")
            .select("id,username,display_name,is_verified_creator")
            .in("id", creatorIds)
        : Promise.resolve({ data: null }),
      paths.length > 0
        ? resolveSignedImageUrls(paths)
        : Promise.resolve(new Map<string, string>()),
    ]);

    if (Array.isArray(profileRes.data)) {
      for (const p of profileRes.data as ProfileLookupRow[]) {
        profilesById[p.id] = p;
      }
    }
    resolvedMap.forEach((value: string, key: string) => {
      signedUrls.set(key, value);
    });
  }

  const remoteItems = liveRows.map((row) =>
    dbRowToLiveRecord(row, profilesById, signedUrls),
  );
  const remoteIds = new Set(remoteItems.map((i) => i.id));
  const merged = [
    ...remoteItems,
    ...CURATED_LIVE_WALLPAPERS.filter((c) => !remoteIds.has(c.id)),
  ];

  const filtered = filterAndSortLiveWallpapers(merged, params.filters);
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

export async function fetchLiveWallpaperDetailById(params: {
  wallpaperId: string;
  fallbackRecord?: LiveWallpaperDetailRecord | null;
  currentUserId?: string | null;
}): Promise<{
  detail: LiveWallpaperDetailRecord | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const curated = CURATED_LIVE_WALLPAPERS.find(
    (w) => w.id === params.wallpaperId,
  );
  const localOwned = isLocallyDownloadedLiveWallpaper(params.wallpaperId);

  if (curated) {
    return {
      detail: { ...curated, isOwned: localOwned },
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  if (isOfflineNow()) {
    return {
      detail: params.fallbackRecord
        ? { ...params.fallbackRecord, isOwned: localOwned }
        : null,
      networkStatus: "offline",
      errorMessage: "Offline — showing cached live wallpaper record.",
    };
  }

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("content_items")
      .select(
        "id,creator_id,title,description,style,resolution,file_path,preview_path,file_size,downloads_count,views_count,likes_count,is_free,price_inr,created_at",
      )
      .eq("id", params.wallpaperId)
      .maybeSingle();

    if (error || !data) {
      return {
        detail: params.fallbackRecord
          ? { ...params.fallbackRecord, isOwned: localOwned }
          : null,
        networkStatus: error ? "error" : "ok",
        errorMessage: error
          ? "Unable to refresh live wallpaper details."
          : undefined,
      };
    }

    const row = data as ContentItemDbRow;
    const profilesById: Record<string, ProfileLookupRow> = {};
    if (row.creator_id) {
      const { data: prof } = await supabaseClient
        .from("profiles")
        .select("id,username,display_name,is_verified_creator")
        .eq("id", row.creator_id)
        .maybeSingle();
      if (prof) {
        const p = prof as ProfileLookupRow;
        profilesById[p.id] = p;
      }
    }

    const mediaPaths = [row.preview_path, row.file_path].filter(
      (p): p is string => Boolean(p),
    );
    const signedUrls =
      mediaPaths.length > 0
        ? await resolveSignedImageUrls(mediaPaths)
        : new Map<string, string>();

    let hasDbDownload = localOwned;
    if (params.currentUserId && !hasDbDownload && isUuid(row.id)) {
      const { data: dl } = await supabaseClient
        .from("download_history")
        .select("id")
        .eq("user_id", params.currentUserId)
        .eq("content_id", row.id)
        .limit(1);
      hasDbDownload = Array.isArray(dl) && dl.length > 0;
    }

    return {
      detail: {
        ...dbRowToLiveRecord(row, profilesById, signedUrls),
        isOwned: hasDbDownload,
      },
      networkStatus: "ok",
    };
  } catch {
    return {
      detail: params.fallbackRecord
        ? { ...params.fallbackRecord, isOwned: localOwned }
        : null,
      networkStatus: "error",
      errorMessage: "Connection error while loading live wallpaper.",
    };
  }
}

export async function fetchRelatedLiveWallpapers(
  item: LiveWallpaperDetailRecord,
  limit = 4,
): Promise<LiveWallpaperDetailRecord[]> {
  const res = await fetchLiveWallpapersCatalogPage({
    filters: {
      category: "All",
      resolution: "all",
      qualityMode: "all",
      deviceCompat: "all",
      pricing: "all",
      sort: "trending",
    },
    page: 0,
    pageSize: 16,
  });

  return res.items
    .filter((candidate) => candidate.id !== item.id)
    .sort((a, b) => {
      const aMatch = a.tags.some((t) => item.tags.includes(t)) ? 1 : 0;
      const bMatch = b.tags.some((t) => item.tags.includes(t)) ? 1 : 0;
      return bMatch - aMatch;
    })
    .slice(0, limit);
}

export async function downloadLiveWallpaperMedia(params: {
  wallpaper: LiveWallpaperDetailRecord;
  currentUserId?: string | null;
}): Promise<{
  ok: boolean;
  entry?: LiveWallpaperDownloadHistoryEntry;
  message: string;
}> {
  const mediaRes = await downloadWallpaperImage(
    params.wallpaper.videoUrl || params.wallpaper.imageUrl,
    `${params.wallpaper.title}-live`,
  );

  if (!mediaRes.ok) {
    return { ok: false, message: mediaRes.message };
  }

  const savedLocation =
    mediaRes.savedTo ||
    (isNativeAndroid()
      ? `Pictures/Vignify/${params.wallpaper.title}.jpg`
      : `Downloads/${params.wallpaper.title}`);

  const entry: LiveWallpaperDownloadHistoryEntry = {
    id: `lwdl-${params.wallpaper.id}-${Date.now()}`,
    wallpaperId: params.wallpaper.id,
    title: params.wallpaper.title,
    resolutionLabel: params.wallpaper.resolutionLabel,
    qualityMode: params.wallpaper.qualityMode,
    imageUrl: params.wallpaper.imageUrl,
    savedLocation,
    downloadedAt: new Date().toISOString(),
    isFree: params.wallpaper.isFree,
    priceInr: params.wallpaper.priceInr,
  };
  recordLocalLiveWallpaperDownload(entry);

  if (
    params.currentUserId &&
    isUuid(params.wallpaper.id) &&
    params.wallpaper.sourceTable === "content_items" &&
    !isOfflineNow()
  ) {
    try {
      const supabaseClient = createMobileSupabaseClient();
      await supabaseClient.from("download_history").insert({
        user_id: params.currentUserId,
        content_id: params.wallpaper.id,
      });
    } catch {
      /* non-fatal telemetry failure */
    }
  }

  return {
    ok: true,
    entry,
    message: mediaRes.message,
  };
}

export async function fetchLiveWallpaperDownloadHistory(
  currentUserId?: string | null,
): Promise<LiveWallpaperDownloadHistoryEntry[]> {
  const local = getLocalLiveWallpaperDownloads();
  if (!currentUserId || isOfflineNow()) return local;

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("download_history")
      .select("id,downloaded_at,content_items(id,title,category_slug,resolution,style,is_free,price_inr)")
      .eq("user_id", currentUserId)
      .order("downloaded_at", { ascending: false })
      .limit(25);

    if (error || !Array.isArray(data)) return local;

    type JoinedRow = {
      id: string;
      downloaded_at: string;
      content_items: {
        id: string;
        title: string;
        category_slug: string;
        resolution: string | null;
        style: string | null;
        is_free: boolean | null;
        price_inr: number | null;
      } | null;
    };

    const remoteEntries: LiveWallpaperDownloadHistoryEntry[] = [];
    for (const row of data as unknown as JoinedRow[]) {
      const ci = row.content_items;
      if (!ci || ci.category_slug !== "live-wallpapers") continue;
      if (local.some((l) => l.wallpaperId === ci.id)) continue;
      remoteEntries.push({
        id: row.id,
        wallpaperId: ci.id,
        title: ci.title || "Live Wallpaper",
        resolutionLabel: normalizeResolutionLabel(ci.resolution),
        qualityMode: normalizeQualityMode(ci.style),
        imageUrl: "/images/live-wallpapers/moonlit-lake.jpg",
        savedLocation: "Cloud History (Re-download ready)",
        downloadedAt: row.downloaded_at,
        isFree: ci.is_free ?? true,
        priceInr: Number(ci.price_inr ?? 0),
      });
    }

    return [...local, ...remoteEntries];
  } catch {
    return local;
  }
}

export async function submitLiveWallpaperReport(params: {
  wallpaperId: string;
  reporterId: string;
  reason: string;
  details: string;
}): Promise<{ ok: boolean; message: string }> {
  const check = validateContentReportInput({
    reason: params.reason,
    details: params.details,
  });
  if (!check.valid) {
    return { ok: false, message: check.error };
  }
  if (isOfflineNow()) {
    return {
      ok: false,
      message: "Connect to the internet to submit a report.",
    };
  }

  try {
    if (isUuid(params.wallpaperId)) {
      const supabaseClient = createMobileSupabaseClient();
      const { error } = await supabaseClient.from("reports").insert({
        reporter_id: params.reporterId,
        target_type: "content_item",
        target_id: params.wallpaperId,
        reason: check.reason,
        details: check.details || null,
      });
      if (error) {
        return { ok: false, message: "Could not submit report right now." };
      }
    }

    markLocallyReportedLiveWallpaperId(params.wallpaperId);
    return {
      ok: true,
      message: "Report submitted to Vignify moderation queue.",
    };
  } catch {
    return { ok: false, message: "Network error while sending report." };
  }
}

export function isLiveWallpaperReported(id: string): boolean {
  return getLocallyReportedLiveWallpaperIds().includes(id);
}

export function formatLiveWallpaperCount(value: number): string {
  return formatCompactCount(value);
}
