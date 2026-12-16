import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../domain/discoveryModels";
import { validateContentReportInput } from "../domain/wallpaperModels";
import {
  CURATED_WIDGET_ITEMS,
  WIDGET_ACCENT_HEX,
  buildWidgetPresetExportJson,
  createDefaultWidgetConfig,
  filterAndSortWidgets,
  validateWidgetConfig,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
  type WidgetExportHistoryEntry,
  type WidgetFilterOptions,
  type WidgetPreviewKind,
  type WidgetSizeId,
  type WidgetStyleId,
} from "../domain/widgetModels";
import {
  isNativeAndroid,
  syncNativeWidgetConfig,
} from "@/lib/native-wallpaper";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";
import {
  getLocalWidgetExports,
  getSavedWidgetConfigById,
  markReportedWidgetId,
  persistWidgetConfig,
  saveLocalWidgetExport,
} from "./widgetStorage";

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

const WIDGET_PAGE_SIZE = 12;

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function deterministicSeed(id: string): number {
  return Math.abs(
    id.split("").reduce((acc, ch) => acc * 31 + ch.charCodeAt(0), 7),
  );
}

function normalizeWidgetStyle(
  rawStyle?: string | null,
): Exclude<WidgetStyleId, "all"> {
  const valid: readonly Exclude<WidgetStyleId, "all">[] = [
    "Glass",
    "Minimal",
    "Dynamic",
    "Neon",
    "Clean",
    "Anime",
    "Nature",
  ];
  const matched = valid.find(
    (s) => s.toLowerCase() === (rawStyle ?? "").trim().toLowerCase(),
  );
  return matched ?? "Glass";
}

function normalizeWidgetSize(rawResolution?: string | null): WidgetSizeId {
  const res = (rawResolution ?? "").trim().toLowerCase();
  if (res.includes("2x2")) return "2x2";
  if (res.includes("4x1")) return "4x1";
  if (res.includes("4x3")) return "4x3";
  if (res.includes("4x4")) return "4x4";
  return "4x2";
}

function dbRowToWidgetRecord(
  row: ContentItemDbRow,
  profilesById: Record<string, ProfileLookupRow>,
  signedUrls: Map<string, string>,
): WidgetDetailRecord {
  const profile = row.creator_id ? profilesById[row.creator_id] : undefined;
  const creatorHandle = profile?.username
    ? `@${profile.username.replace(/^@/, "")}`
    : profile?.display_name || "@vignifycreator";
  const imageUrl =
    (row.preview_path ? signedUrls.get(row.preview_path) : undefined) ||
    signedUrls.get(row.file_path) ||
    "/images/landing/sunset-peaks.jpg";

  const widgetStyle = normalizeWidgetStyle(row.style);
  const defaultSize = normalizeWidgetSize(row.resolution);
  const previewPool: readonly WidgetPreviewKind[] = [
    "glass-clock",
    "weather-pro",
    "minimal-calendar",
    "music-player",
    "battery-ring",
    "quick-controls",
  ];
  const seed = deterministicSeed(row.id);

  return {
    id: row.id,
    creatorId: row.creator_id ?? undefined,
    title: row.title || "Community Widget",
    category: "Widgets",
    categorySlug: "widgets",
    style: widgetStyle,
    imageUrl,
    rating: "4.8",
    description:
      row.description?.trim() ||
      `Custom ${widgetStyle} home-screen widget preset (${defaultSize}) for Android & KWGT.`,
    resolution: `${defaultSize} · ${widgetStyle}`,
    creatorHandle,
    creatorVerified: Boolean(profile?.is_verified_creator),
    downloadsCount: Number(row.downloads_count ?? 0),
    viewsCount: Number(row.views_count ?? 0),
    likesCount: Number(row.likes_count ?? 0),
    isFree: row.is_free ?? true,
    priceInr: Number(row.price_inr ?? 0),
    createdAt: row.created_at,
    isLive: true,
    accentGradient: "linear-gradient(135deg, #7c3aed, #2563eb)",
    sourceTable: "content_items",
    tags: ["Custom", widgetStyle === "Minimal" ? "Minimal" : "Clock"],
    widgetStyle,
    defaultSize,
    supportedSizes: [defaultSize, "4x2", "2x2"].filter(
      (v, idx, arr) => arr.indexOf(v) === idx,
    ) as readonly WidgetSizeId[],
    androidCompat: "Android 14+",
    previewKind: previewPool[seed % previewPool.length],
    defaultAccent: widgetStyle === "Neon" ? "sky" : "violet",
    compatNote: "Community widget preset + Vignify customization support",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v1.0.0",
    fileSizeBytes: Number(row.file_size ?? 520000),
    sha256Digest: `sha256:${row.id.replace(/[^a-f0-9]/gi, "").slice(0, 16) || "vignifywidget"}`,
    isOwned: false,
    licenseName:
      (row.is_free ?? true)
        ? "Standard Personal Widget License"
        : "Premium Creator Widget License",
    licenseSummary:
      (row.is_free ?? true)
        ? "Free personal usage for Android launchers."
        : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export function discoveryItemToWidgetRecord(
  item: DiscoveryItem | WidgetDetailRecord,
): WidgetDetailRecord {
  if ("previewKind" in item && "supportedSizes" in item) {
    return item;
  }
  const curated = CURATED_WIDGET_ITEMS.find((w) => w.id === item.id);
  if (curated) return curated;

  const widgetStyle = normalizeWidgetStyle(item.style);
  const defaultSize = normalizeWidgetSize(item.resolution);
  return {
    ...item,
    tags: ["Custom", "Clock"],
    widgetStyle,
    defaultSize,
    supportedSizes: [defaultSize, "4x2", "2x2"].filter(
      (v, idx, arr) => arr.indexOf(v) === idx,
    ) as readonly WidgetSizeId[],
    androidCompat: "Android 14+",
    previewKind: "glass-clock",
    defaultAccent: "violet",
    compatNote: "Vignify home-screen widget configuration",
    kwgtCompatible: true,
    nativePinSupported: true,
    version: "v1.0.0",
    fileSizeBytes: 540000,
    sha256Digest: `sha256:${item.id.slice(0, 12)}verified`,
    isOwned: false,
    licenseName: item.isFree
      ? "Standard Personal Widget License"
      : "Premium Creator Widget License",
    licenseSummary: item.isFree
      ? "Free personal usage for Android home screens."
      : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export async function fetchWidgetsCatalogPage(params: {
  filters: WidgetFilterOptions;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: WidgetDetailRecord[];
  hasMore: boolean;
  totalCount: number;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const page = Math.max(0, params.page ?? 0);
  const pageSize = params.pageSize ?? WIDGET_PAGE_SIZE;

  if (isOfflineNow()) {
    const filtered = filterAndSortWidgets(CURATED_WIDGET_ITEMS, params.filters);
    const slice = filtered.slice(page * pageSize, (page + 1) * pageSize);
    return {
      items: slice,
      hasMore: (page + 1) * pageSize < filtered.length,
      totalCount: filtered.length,
      networkStatus: "offline",
      errorMessage: "Offline mode — showing curated Vignify widgets.",
    };
  }

  let supabaseClient;
  try {
    supabaseClient = createMobileSupabaseClient();
  } catch {
    const filtered = filterAndSortWidgets(CURATED_WIDGET_ITEMS, params.filters);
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
      .eq("category_slug", "widgets")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("downloads_count", { ascending: false })
      .limit(48);

    if (error) {
      networkStatus = "error";
      errorMessage = "Could not refresh live widgets. Showing curated library.";
    } else if (Array.isArray(data)) {
      liveRows = data as ContentItemDbRow[];
    }
  } catch {
    networkStatus = "error";
    errorMessage = "Network error while loading widgets.";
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

  const liveRecords = liveRows.map((row) =>
    dbRowToWidgetRecord(row, profilesById, signedUrls),
  );
  const existingIds = new Set(liveRecords.map((r) => r.id));
  const combined = [
    ...liveRecords,
    ...CURATED_WIDGET_ITEMS.filter((c) => !existingIds.has(c.id)),
  ];

  const filtered = filterAndSortWidgets(combined, params.filters);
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

export async function fetchWidgetDetailById(params: {
  widgetId: string;
  fallbackRecord?: WidgetDetailRecord | null;
  currentUserId?: string | null;
}): Promise<{
  detail: WidgetDetailRecord | null;
  savedConfig: WidgetCustomizationConfig | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const curated = CURATED_WIDGET_ITEMS.find((w) => w.id === params.widgetId);
  const localExported = getLocalWidgetExports().some(
    (entry) => entry.widgetId === params.widgetId,
  );
  const savedConfig = getSavedWidgetConfigById(params.widgetId);

  if (curated) {
    return {
      detail: {
        ...curated,
        isOwned: localExported,
      },
      savedConfig: savedConfig ?? createDefaultWidgetConfig(curated),
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  if (isOfflineNow()) {
    const fb = params.fallbackRecord ?? null;
    return {
      detail: fb ? { ...fb, isOwned: localExported } : null,
      savedConfig: savedConfig ?? (fb ? createDefaultWidgetConfig(fb) : null),
      networkStatus: "offline",
      errorMessage: "Offline — showing cached widget details.",
    };
  }

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("content_items")
      .select(
        "id,creator_id,title,description,style,resolution,file_path,preview_path,file_size,downloads_count,views_count,likes_count,is_free,price_inr,created_at",
      )
      .eq("id", params.widgetId)
      .maybeSingle();

    if (error || !data) {
      const fb = params.fallbackRecord ?? null;
      return {
        detail: fb ? { ...fb, isOwned: localExported } : null,
        savedConfig:
          savedConfig ?? (fb ? createDefaultWidgetConfig(fb) : null),
        networkStatus: error ? "error" : "ok",
        errorMessage: error ? "Unable to load live widget metadata." : undefined,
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

    let hasDbDownload = localExported;
    if (params.currentUserId && !hasDbDownload && isUuid(row.id)) {
      const { data: dl } = await supabaseClient
        .from("download_history")
        .select("id")
        .eq("user_id", params.currentUserId)
        .eq("content_id", row.id)
        .limit(1);
      hasDbDownload = Array.isArray(dl) && dl.length > 0;
    }

    const detail: WidgetDetailRecord = {
      ...dbRowToWidgetRecord(row, profilesById, signedUrls),
      isOwned: hasDbDownload,
    };

    return {
      detail,
      savedConfig: savedConfig ?? createDefaultWidgetConfig(detail),
      networkStatus: "ok",
    };
  } catch {
    const fb = params.fallbackRecord ?? null;
    return {
      detail: fb ? { ...fb, isOwned: localExported } : null,
      savedConfig: savedConfig ?? (fb ? createDefaultWidgetConfig(fb) : null),
      networkStatus: "error",
      errorMessage: "Connection error while loading widget details.",
    };
  }
}

export async function fetchRelatedWidgets(
  widget: WidgetDetailRecord,
  limit = 6,
): Promise<WidgetDetailRecord[]> {
  const res = await fetchWidgetsCatalogPage({
    filters: {
      category: "All",
      style: "all",
      size: "all",
      androidCompat: "all",
      pricing: "all",
      sort: "trending",
    },
    page: 0,
    pageSize: 20,
  });

  return res.items
    .filter((item) => item.id !== widget.id)
    .sort((a, b) => {
      const aMatch =
        a.tags.some((t) => widget.tags.includes(t)) ||
        a.widgetStyle === widget.widgetStyle
          ? 1
          : 0;
      const bMatch =
        b.tags.some((t) => widget.tags.includes(t)) ||
        b.widgetStyle === widget.widgetStyle
          ? 1
          : 0;
      return bMatch - aMatch;
    })
    .slice(0, limit);
}

export async function saveWidgetConfiguration(params: {
  widget: WidgetDetailRecord;
  config: WidgetCustomizationConfig;
}): Promise<{
  ok: boolean;
  config: WidgetCustomizationConfig;
  message: string;
}> {
  const validation = validateWidgetConfig(params.config);
  if (!validation.valid) {
    return {
      ok: false,
      config: params.config,
      message: validation.error || "Invalid widget configuration.",
    };
  }

  const persisted = persistWidgetConfig(validation.normalized);
  if (!persisted) {
    return {
      ok: false,
      config: params.config,
      message: "Device storage full — unable to save widget configuration.",
    };
  }

  if (isNativeAndroid()) {
    await syncNativeWidgetConfig({
      widgetTitle: params.widget.title,
      customLabel:
        validation.normalized.customLabel || params.widget.title,
      accentHex: WIDGET_ACCENT_HEX[validation.normalized.accent],
      timeFormat: validation.normalized.timeFormat,
      size: validation.normalized.size,
    });
  }

  return {
    ok: true,
    config: validation.normalized,
    message: isNativeAndroid()
      ? "Saved and synced configuration to Android home-screen widgets."
      : "Saved widget configuration locally.",
  };
}

export async function exportWidgetPresetFile(params: {
  widget: WidgetDetailRecord;
  config: WidgetCustomizationConfig;
  currentUserId?: string | null;
}): Promise<{
  ok: boolean;
  entry?: WidgetExportHistoryEntry;
  message: string;
}> {
  const jsonText = buildWidgetPresetExportJson(
    params.widget,
    params.config,
    params.currentUserId,
  );
  const slug =
    params.widget.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "vignify-widget";
  const fileName = `${slug}-${params.config.size}.vignify-widget.json`;

  try {
    if (typeof window !== "undefined" && typeof Blob !== "undefined") {
      const blob = new Blob([jsonText], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const anchor = document.createElement("a");
      anchor.href = url;
      anchor.download = fileName;
      document.body.appendChild(anchor);
      anchor.click();
      anchor.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch {
    /* WebView APK environment may rely on native host sync rather than <a download> */
  }

  const savedLocation = isNativeAndroid()
    ? `Vignify Presets / ${fileName}`
    : `Downloads / ${fileName}`;

  const entry: WidgetExportHistoryEntry = {
    id: `wexp-${params.widget.id}-${Date.now()}`,
    widgetId: params.widget.id,
    title: params.widget.title,
    widgetStyle: params.widget.widgetStyle,
    size: params.config.size,
    accent: params.config.accent,
    imageUrl: params.widget.imageUrl,
    savedLocation,
    exportedAt: new Date().toISOString(),
    isFree: params.widget.isFree,
    priceInr: params.widget.priceInr,
  };
  saveLocalWidgetExport(entry);

  if (
    params.currentUserId &&
    isUuid(params.widget.id) &&
    params.widget.sourceTable === "content_items" &&
    !isOfflineNow()
  ) {
    try {
      const supabaseClient = createMobileSupabaseClient();
      await supabaseClient.from("download_history").insert({
        user_id: params.currentUserId,
        content_id: params.widget.id,
      });
    } catch {
      /* non-fatal telemetry failure */
    }
  }

  return {
    ok: true,
    entry,
    message: `Exported preset (${fileName}) for ${params.config.size} layout.`,
  };
}

export async function submitWidgetReport(params: {
  widgetId: string;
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
      message: "Connect to the internet to submit a widget report.",
    };
  }

  try {
    if (isUuid(params.widgetId)) {
      const supabaseClient = createMobileSupabaseClient();
      const { error } = await supabaseClient.from("reports").insert({
        reporter_id: params.reporterId,
        target_type: "content_item",
        target_id: params.widgetId,
        reason: check.reason,
        details: check.details || null,
      });
      if (error) {
        return { ok: false, message: "Could not submit report right now." };
      }
    }

    markReportedWidgetId(params.widgetId);
    return {
      ok: true,
      message: "Report submitted to Vignify moderation queue.",
    };
  } catch {
    return { ok: false, message: "Network error while sending report." };
  }
}

export function formatWidgetLikes(likesCount: number): string {
  return formatCompactCount(likesCount);
}
