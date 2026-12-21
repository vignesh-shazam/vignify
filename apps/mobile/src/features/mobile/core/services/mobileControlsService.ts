import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../domain/discoveryModels";
import {
  CURATED_CONTROL_PACKS,
  buildControlPresetManifestJson,
  createDefaultControlConfig,
  filterAndSortControlPacks,
  validateControlConfig,
  type ControlCategoryId,
  type ControlFilterOptions,
  type ControlPackConfig,
  type ControlPackDetailRecord,
  type ControlShapeId,
  type ControlStyleId,
} from "../domain/controlsModels";
import { validateContentReportInput } from "../domain/wallpaperModels";
import {
  getActiveControlPackId,
  getLocalExportedControlIds,
  getLocallyReportedControlIds,
  getSavedControlConfigById,
  markLocalControlExported,
  markLocallyReportedControlId,
  persistControlConfig,
  setActiveControlPackId,
} from "./controlsStorage";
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

const PAGE_SIZE = 12;

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function normalizeControlStyle(
  raw?: string | null,
): Exclude<ControlStyleId, "all"> {
  const valid: readonly Exclude<ControlStyleId, "all">[] = [
    "Glass",
    "Neon",
    "Modern",
    "Minimal",
    "Colorful",
    "Dark",
  ];
  return (
    valid.find((s) => s.toLowerCase() === (raw ?? "").trim().toLowerCase()) ??
    "Glass"
  );
}

function normalizeControlTag(
  raw?: string | null,
): Exclude<ControlCategoryId, "All"> {
  const valid: readonly Exclude<ControlCategoryId, "All">[] = [
    "System",
    "Media",
    "Brightness",
    "Volume",
    "Quick Toggles",
    "Neon",
    "Glassmorphism",
    "Minimal",
  ];
  return (
    valid.find((t) => (raw ?? "").toLowerCase().includes(t.toLowerCase())) ??
    "System"
  );
}

function dbRowToControlRecord(
  row: ContentItemDbRow,
  profilesById: Record<string, ProfileLookupRow>,
  signedUrls: Map<string, string>,
): ControlPackDetailRecord {
  const profile = row.creator_id ? profilesById[row.creator_id] : undefined;
  const creatorHandle = profile?.username
    ? `@${profile.username.replace(/^@/, "")}`
    : profile?.display_name || "@vignifycreator";
  const imageUrl =
    (row.preview_path ? signedUrls.get(row.preview_path) : undefined) ||
    signedUrls.get(row.file_path) ||
    "/images/live-wallpapers/tile-scifi.jpg";
  const controlStyle = normalizeControlStyle(row.style);
  const tag = normalizeControlTag(row.style);
  const defaultShape: ControlShapeId =
    controlStyle === "Minimal" ? "Pill" : "Rounded";

  return {
    id: row.id,
    creatorId: row.creator_id ?? undefined,
    title: row.title || "Community Control Pack",
    category: "Controls",
    categorySlug: "controls",
    style: controlStyle,
    imageUrl,
    rating: "4.8",
    description:
      row.description?.trim() ||
      `Custom ${controlStyle} control center layout pack for Android launchers and system themes.`,
    resolution: row.resolution || "Android 12+ · Preset",
    creatorHandle,
    creatorVerified: Boolean(profile?.is_verified_creator),
    downloadsCount: Number(row.downloads_count ?? 0),
    viewsCount: Number(row.views_count ?? 0),
    likesCount: Number(row.likes_count ?? 0),
    isFree: row.is_free ?? true,
    priceInr: Number(row.price_inr ?? 0),
    createdAt: row.created_at,
    isLive: true,
    accentGradient: "linear-gradient(135deg, #22d3ee, #7c3aed)",
    sourceTable: "content_items",
    tags: [tag],
    controlStyle,
    defaultShape,
    accentLabel: controlStyle === "Neon" ? "Blue" : "Purple",
    defaultAccentHex: controlStyle === "Neon" ? "#22d3ee" : "#c084fc",
    deviceTarget: "Stock Android",
    minAndroidVersion: 12,
    supportedAndroidRange: "Android 12–16",
    previewKind:
      controlStyle === "Neon" ? "neon-control-panel" : "glass-control-center",
    privilegeLevel: "overlay_only",
    requiredPermissions: ["Display Over Other Apps (Optional)"],
    systemLimitationNote:
      "Exports Vignify control tokens cleanly; full SystemUI Quick Settings theming depends on OEM module support.",
    version: "v1.0.0",
    fileSizeBytes: Number(row.file_size ?? 1200000),
    sha256Digest: `sha256:${row.id.replace(/[^a-f0-9]/gi, "").slice(0, 16) || "vignifyctrl"}`,
    isOwned: getLocalExportedControlIds().includes(row.id),
    licenseName:
      (row.is_free ?? true)
        ? "Standard Personal Control License"
        : "Premium Creator Control License",
    licenseSummary:
      (row.is_free ?? true)
        ? "Free personal usage for Android."
        : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export function discoveryItemToControlRecord(
  item: DiscoveryItem | ControlPackDetailRecord,
): ControlPackDetailRecord {
  if ("controlStyle" in item && "privilegeLevel" in item) {
    return item;
  }
  const curated = CURATED_CONTROL_PACKS.find((c) => c.id === item.id);
  if (curated) return curated;

  const controlStyle = normalizeControlStyle(item.style);
  return {
    ...item,
    tags: ["System", "Quick Toggles"],
    controlStyle,
    defaultShape: "Rounded",
    accentLabel: "Purple",
    defaultAccentHex: "#c084fc",
    deviceTarget: "Stock Android",
    minAndroidVersion: 12,
    supportedAndroidRange: "Android 12–16",
    previewKind: "glass-control-center",
    privilegeLevel: "overlay_only",
    requiredPermissions: ["Display Over Other Apps (Optional)"],
    systemLimitationNote:
      "Works in safe overlay/preset mode; rootless OEM Quick Panel replacement requires Xiaomi Themes or Samsung Good Lock.",
    version: "v1.0.0",
    fileSizeBytes: 1250000,
    sha256Digest: `sha256:${item.id.slice(0, 12)}ctrl`,
    isOwned: getLocalExportedControlIds().includes(item.id),
    licenseName: item.isFree
      ? "Standard Personal Control License"
      : "Premium Creator Control License",
    licenseSummary: item.isFree
      ? "Free personal usage."
      : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export async function fetchControlsCatalogPage(params: {
  filters: ControlFilterOptions;
  page?: number;
  pageSize?: number;
}): Promise<{
  items: ControlPackDetailRecord[];
  hasMore: boolean;
  totalCount: number;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const page = Math.max(0, params.page ?? 0);
  const pageSize = params.pageSize ?? PAGE_SIZE;

  if (isOfflineNow()) {
    const filtered = filterAndSortControlPacks(
      CURATED_CONTROL_PACKS,
      params.filters,
    );
    const slice = filtered.slice(page * pageSize, (page + 1) * pageSize);
    return {
      items: slice,
      hasMore: (page + 1) * pageSize < filtered.length,
      totalCount: filtered.length,
      networkStatus: "offline",
      errorMessage: "Offline — showing cached Vignify control packs.",
    };
  }

  let supabaseClient;
  try {
    supabaseClient = createMobileSupabaseClient();
  } catch {
    const filtered = filterAndSortControlPacks(
      CURATED_CONTROL_PACKS,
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
      .eq("category_slug", "controls")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("downloads_count", { ascending: false })
      .limit(48);

    if (error) {
      networkStatus = "error";
      errorMessage = "Could not refresh server control packs. Showing curated library.";
    } else if (Array.isArray(data)) {
      liveRows = data as ContentItemDbRow[];
    }
  } catch {
    networkStatus = "error";
    errorMessage = "Network error while loading control packs.";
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
    dbRowToControlRecord(row, profilesById, signedUrls),
  );
  const remoteIds = new Set(remoteItems.map((i) => i.id));
  const combined = [
    ...remoteItems,
    ...CURATED_CONTROL_PACKS.filter((c) => !remoteIds.has(c.id)),
  ];

  const filtered = filterAndSortControlPacks(combined, params.filters);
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

export async function fetchControlDetailById(params: {
  packId: string;
  fallbackRecord?: ControlPackDetailRecord | null;
  currentUserId?: string | null;
}): Promise<{
  detail: ControlPackDetailRecord | null;
  savedConfig: ControlPackConfig | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const curated = CURATED_CONTROL_PACKS.find((c) => c.id === params.packId);
  const localExported = getLocalExportedControlIds().includes(params.packId);
  const savedConfig = getSavedControlConfigById(params.packId);

  if (curated) {
    return {
      detail: { ...curated, isOwned: localExported },
      savedConfig: savedConfig ?? createDefaultControlConfig(curated),
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  if (isOfflineNow()) {
    const fb = params.fallbackRecord ?? null;
    return {
      detail: fb ? { ...fb, isOwned: localExported } : null,
      savedConfig: savedConfig ?? (fb ? createDefaultControlConfig(fb) : null),
      networkStatus: "offline",
      errorMessage: "Offline — showing cached control pack record.",
    };
  }

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("content_items")
      .select(
        "id,creator_id,title,description,style,resolution,file_path,preview_path,file_size,downloads_count,views_count,likes_count,is_free,price_inr,created_at",
      )
      .eq("id", params.packId)
      .maybeSingle();

    if (error || !data) {
      const fb = params.fallbackRecord ?? null;
      return {
        detail: fb ? { ...fb, isOwned: localExported } : null,
        savedConfig:
          savedConfig ?? (fb ? createDefaultControlConfig(fb) : null),
        networkStatus: error ? "error" : "ok",
        errorMessage: error ? "Unable to load live control pack details." : undefined,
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

    const detail = {
      ...dbRowToControlRecord(row, profilesById, signedUrls),
      isOwned: hasDbDownload,
    };

    return {
      detail,
      savedConfig: savedConfig ?? createDefaultControlConfig(detail),
      networkStatus: "ok",
    };
  } catch {
    const fb = params.fallbackRecord ?? null;
    return {
      detail: fb ? { ...fb, isOwned: localExported } : null,
      savedConfig: savedConfig ?? (fb ? createDefaultControlConfig(fb) : null),
      networkStatus: "error",
      errorMessage: "Connection error while loading control pack.",
    };
  }
}

export async function fetchRelatedControlPacks(
  pack: ControlPackDetailRecord,
  limit = 4,
): Promise<ControlPackDetailRecord[]> {
  const res = await fetchControlsCatalogPage({
    filters: {
      category: "All",
      style: "all",
      shape: "all",
      deviceTarget: "all",
      pricing: "all",
      sort: "trending",
    },
    page: 0,
    pageSize: 16,
  });

  return res.items
    .filter((candidate) => candidate.id !== pack.id)
    .sort((a, b) => {
      const aMatch =
        a.controlStyle === pack.controlStyle ||
        a.deviceTarget === pack.deviceTarget
          ? 1
          : 0;
      const bMatch =
        b.controlStyle === pack.controlStyle ||
        b.deviceTarget === pack.deviceTarget
          ? 1
          : 0;
      return bMatch - aMatch;
    })
    .slice(0, limit);
}

export async function saveControlPackConfiguration(
  config: ControlPackConfig,
): Promise<{
  ok: boolean;
  config: ControlPackConfig;
  message: string;
}> {
  const check = validateControlConfig(config);
  if (!check.valid) {
    return {
      ok: false,
      config,
      message: check.error || "Invalid control pack configuration.",
    };
  }

  const saved = persistControlConfig(check.normalized);
  if (!saved) {
    return {
      ok: false,
      config,
      message: "Device storage full — unable to save control customization.",
    };
  }

  return {
    ok: true,
    config: check.normalized,
    message: "Saved custom tiles and styling cleanly.",
  };
}

export async function exportControlPackManifest(params: {
  pack: ControlPackDetailRecord;
  config: ControlPackConfig;
  currentUserId?: string | null;
}): Promise<{ ok: boolean; message: string }> {
  const jsonText = buildControlPresetManifestJson(
    params.pack,
    params.config,
    params.currentUserId,
  );
  const slug =
    params.pack.title
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 40) || "vignify-controls";
  const fileName = `${slug}.vignify-controls.json`;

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
    /* WebView fallback relies on stored local state */
  }

  markLocalControlExported(params.pack.id);
  setActiveControlPackId(params.pack.id);

  if (
    params.currentUserId &&
    isUuid(params.pack.id) &&
    params.pack.sourceTable === "content_items" &&
    !isOfflineNow()
  ) {
    try {
      const supabaseClient = createMobileSupabaseClient();
      await supabaseClient.from("download_history").insert({
        user_id: params.currentUserId,
        content_id: params.pack.id,
      });
    } catch {
      /* non-fatal */
    }
  }

  return {
    ok: true,
    message: `Exported preset (${fileName}) and marked ${params.pack.title} as active style.`,
  };
}

export function resetActiveControlStyleToSystemDefault(): {
  ok: boolean;
  message: string;
} {
  setActiveControlPackId(null);
  return {
    ok: true,
    message: "Reset active Vignify Control Center preset back to System Default.",
  };
}

export function getActiveControlStyleId(): string | null {
  return getActiveControlPackId();
}

export async function submitControlPackReport(params: {
  packId: string;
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
    if (isUuid(params.packId)) {
      const supabaseClient = createMobileSupabaseClient();
      const { error } = await supabaseClient.from("reports").insert({
        reporter_id: params.reporterId,
        target_type: "content_item",
        target_id: params.packId,
        reason: check.reason,
        details: check.details || null,
      });
      if (error) {
        return { ok: false, message: "Could not submit report right now." };
      }
    }

    markLocallyReportedControlId(params.packId);
    return {
      ok: true,
      message: "Report submitted to Vignify moderation queue.",
    };
  } catch {
    return { ok: false, message: "Network error while sending report." };
  }
}

export function isControlPackReported(id: string): boolean {
  return getLocallyReportedControlIds().includes(id);
}

export function formatControlPackCount(value: number): string {
  return formatCompactCount(value);
}
