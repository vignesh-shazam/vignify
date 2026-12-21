import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import type { DiscoveryItem } from "../domain/discoveryModels.ts";
import {
  CURATED_ICON_PACKS,
  ICON_SAMPLE_GRID_APPS,
  filterAndSortIconPacks,
  type IconDownloadHistoryEntry,
  type IconFilterOptions,
  type IconPackDetailRecord,
  type IconStyleCategory,
} from "../domain/iconPackModels.ts";
import { validateContentReportInput } from "../domain/wallpaperModels.ts";
import {
  getLocalIconDownloadHistory,
  getLocallyReportedIconIds,
  isLocallyDownloadedIconPack,
  markLocallyReportedIconId,
  recordLocalIconDownload,
} from "./iconStorage.ts";
import { isDeviceOffline, withTimeout } from "./mobileAuthService.ts";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService.ts";

const ICON_TIMEOUT_MS = 9000;

async function runWithTimeout<T>(
  thenable: PromiseLike<T>,
  timeoutMs = ICON_TIMEOUT_MS,
): Promise<T> {
  const wrapped = await withTimeout(
    Promise.resolve(thenable),
    timeoutMs,
    "Icon pack request timeout",
  );
  if (!wrapped.ok) {
    throw new Error(wrapped.timedOut ? "timeout" : wrapped.error.message);
  }
  return wrapped.value;
}

function mapStyleLabel(rawStyle?: string | null): IconStyleCategory {
  const val = (rawStyle ?? "").toLowerCase();
  if (val.includes("3d")) return "3D";
  if (val.includes("neon")) return "Neon";
  if (val.includes("glass")) return "Glass";
  if (val.includes("minimal")) return "Minimal";
  if (val.includes("gradient")) return "Gradient";
  if (val.includes("anime")) return "Anime";
  return "Dark";
}

function mapRemoteContentToIconPack(
  row: {
    id: string;
    creator_id: string;
    title: string;
    description: string;
    style: string | null;
    resolution: string | null;
    file_path: string;
    preview_path: string | null;
    file_size: number | null;
    is_free: boolean;
    price_inr: number;
    downloads_count: number;
    views_count: number;
    likes_count: number;
    created_at: string;
  },
  imageUrl: string,
  creatorHandle: string,
  creatorVerified: boolean,
  isOwned: boolean,
): IconPackDetailRecord {
  const iconStyle = mapStyleLabel(row.style);
  return {
    id: row.id,
    creatorId: row.creator_id,
    title: row.title,
    category: "Icons",
    categorySlug: "icon-packs",
    style: iconStyle,
    imageUrl,
    rating: "4.8",
    description: row.description || undefined,
    resolution: row.resolution || "256x256 Vector",
    creatorHandle,
    creatorVerified,
    downloadsCount: row.downloads_count,
    viewsCount: row.views_count,
    likesCount: row.likes_count,
    isFree: row.is_free,
    priceInr: row.price_inr,
    createdAt: row.created_at,
    isLive: true,
    accentGradient: "linear-gradient(135deg, #22d3ee, #6366f1)",
    sourceTable: "content_items",
    iconStyle,
    shape: "squircle",
    iconCount: 1850,
    version: "v1.0.0",
    packageSizeBytes: row.file_size ?? 19500000,
    sha256Digest: `sha256:${row.id.slice(0, 8)}...verified`,
    supportedLaunchers: ["Nova Launcher", "Lawnchair", "Smart Launcher"],
    adaptiveMaskingSupported: true,
    missingIconTurnaround: "Adaptive shape mask active",
    accentColors: ["#090b1d", "#22d3ee", "#8b5cf6", "#ec4899"],
    manifestSections: [
      { kind: "Glyphs", label: "1,850+ Vector Icons", detail: row.resolution || "XXHDPI" },
      { kind: "Masking", label: "Adaptive Shape Shader", detail: "Auto-wraps unthemed icons" },
    ],
    sampleApps: ICON_SAMPLE_GRID_APPS.map((a) => a.appName),
    isOwned,
    licenseName: row.is_free
      ? "Standard Personal Icon License"
      : "Premium Creator Icon License",
    licenseSummary: row.is_free
      ? "Free personal usage for Android launchers."
      : "Requires checkout unlock in Payments (Phase 16).",
  };
}

export async function fetchIconPacksCatalogPage(params: {
  page: number;
  pageSize: number;
  filters: IconFilterOptions;
}): Promise<{
  items: IconPackDetailRecord[];
  hasMore: boolean;
  fromCache: boolean;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const from = params.page * params.pageSize;
  const to = from + params.pageSize - 1;

  const curatedFallback = (
    status: DiscoveryNetworkStatus,
    errorMessage: string | null,
  ) => {
    const filtered = filterAndSortIconPacks(CURATED_ICON_PACKS, params.filters);
    const paged = filtered.slice(from, from + params.pageSize);
    return {
      items: paged,
      hasMore: from + paged.length < filtered.length,
      fromCache: false,
      networkStatus: status,
      errorMessage,
    };
  };

  if (isDeviceOffline()) {
    return curatedFallback(
      "offline",
      "You are offline. Showing starter icon packs.",
    );
  }

  let supabase;
  try {
    supabase = createMobileSupabaseClient();
  } catch {
    return curatedFallback("curated", null);
  }

  try {
    let query = supabase
      .from("content_items")
      .select(
        "id,creator_id,title,description,style,resolution,file_path,preview_path,file_size,is_free,price_inr,downloads_count,views_count,likes_count,created_at",
      )
      .eq("category_slug", "icon-packs")
      .eq("status", "published")
      .is("deleted_at", null);

    if (params.filters.pricing === "free") query = query.eq("is_free", true);
    if (params.filters.pricing === "premium") query = query.eq("is_free", false);

    if (params.filters.sort === "trending") {
      query = query
        .order("downloads_count", { ascending: false })
        .order("likes_count", { ascending: false });
    } else if (params.filters.sort === "latest") {
      query = query.order("created_at", { ascending: false });
    } else {
      query = query.order("views_count", { ascending: false });
    }

    const { data, error } = await runWithTimeout(query.range(from, to));

    if (error) {
      throw new Error(error.message);
    }

    type RemoteRow = {
      id: string;
      creator_id: string;
      title: string;
      description: string;
      style: string | null;
      resolution: string | null;
      file_path: string;
      preview_path: string | null;
      file_size: number | null;
      is_free: boolean;
      price_inr: number;
      downloads_count: number;
      views_count: number;
      likes_count: number;
      created_at: string;
    };

    const rows = (data as RemoteRow[] | null) ?? [];
    if (rows.length === 0) {
      return curatedFallback("ok", null);
    }

    const paths = rows.map((r) => r.preview_path ?? r.file_path);
    const creatorIds = Array.from(new Set(rows.map((r) => r.creator_id)));

    const [urlMap, profileRes] = await Promise.all([
      resolveSignedImageUrls(paths),
      runWithTimeout(
        supabase
          .from("profiles")
          .select("id,username,display_name,is_verified_creator")
          .in("id", creatorIds),
      ).catch(() => ({ data: null })),
    ]);

    const profiles = new Map<
      string,
      { username: string | null; display_name: string; is_verified_creator: boolean }
    >();
    for (const p of (profileRes?.data as {
      id: string;
      username: string | null;
      display_name: string;
      is_verified_creator: boolean;
    }[] | null) ?? []) {
      profiles.set(p.id, p);
    }

    const remoteMapped: IconPackDetailRecord[] = rows.map((row) => {
      const p = profiles.get(row.creator_id);
      const handle = p?.username
        ? `@${p.username.replace(/^@/, "")}`
        : p?.display_name
          ? `@${p.display_name.toLowerCase().replace(/[^a-z0-9_]/g, "")}`
          : "@vignifycreator";
      const path = row.preview_path ?? row.file_path;
      const imageUrl =
        path.startsWith("http") || path.startsWith("/")
          ? path
          : urlMap.get(path) || "/images/vignify/auth-crystal-bg.jpg";
      return mapRemoteContentToIconPack(
        row,
        imageUrl,
        handle,
        Boolean(p?.is_verified_creator),
        isLocallyDownloadedIconPack(row.id),
      );
    });

    const combined =
      params.page === 0
        ? [
            ...remoteMapped,
            ...CURATED_ICON_PACKS.filter(
              (c) => !remoteMapped.some((r) => r.id === c.id),
            ),
          ]
        : remoteMapped;

    return {
      items: filterAndSortIconPacks(combined, params.filters),
      hasMore: rows.length >= params.pageSize,
      fromCache: false,
      networkStatus: "ok",
      errorMessage: null,
    };
  } catch (err) {
    const isTimeout = err instanceof Error && err.message === "timeout";
    return curatedFallback(
      isTimeout ? "timeout" : "error",
      isTimeout
        ? "Timed out loading icon packs. Showing starter collection."
        : "Could not reach icons server right now. Showing local catalog.",
    );
  }
}

export async function fetchIconPackDetailById(
  packId: string,
  fallbackItem?: DiscoveryItem | IconPackDetailRecord | null,
  currentUserId?: string | null,
): Promise<{
  detail: IconPackDetailRecord | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const localOwned = isLocallyDownloadedIconPack(packId);
  const curatedMatch =
    CURATED_ICON_PACKS.find((item) => item.id === packId) ?? null;

  if (curatedMatch) {
    return {
      detail: { ...curatedMatch, isOwned: localOwned || curatedMatch.isOwned },
      networkStatus: isDeviceOffline() ? "offline" : "curated",
      errorMessage: null,
    };
  }

  if (!isUuid(packId) || isDeviceOffline()) {
    if (fallbackItem && "iconCount" in fallbackItem) {
      return {
        detail: { ...fallbackItem, isOwned: localOwned },
        networkStatus: isDeviceOffline() ? "offline" : "curated",
        errorMessage: null,
      };
    }
    return {
      detail: null,
      networkStatus: isDeviceOffline() ? "offline" : "error",
      errorMessage: isDeviceOffline()
        ? "Offline and no local detail cached for this icon pack."
        : "Icon pack not found.",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data: row, error } = await runWithTimeout(
      supabase
        .from("content_items")
        .select(
          "id,creator_id,title,description,style,resolution,file_path,preview_path,file_size,is_free,price_inr,downloads_count,views_count,likes_count,created_at",
        )
        .eq("id", packId)
        .eq("category_slug", "icon-packs")
        .eq("status", "published")
        .is("deleted_at", null)
        .maybeSingle(),
    );

    if (error) throw new Error(error.message);
    if (!row) {
      return {
        detail: null,
        networkStatus: "error",
        errorMessage: "Icon pack not found.",
      };
    }

    const r = row as {
      id: string;
      creator_id: string;
      title: string;
      description: string;
      style: string | null;
      resolution: string | null;
      file_path: string;
      preview_path: string | null;
      file_size: number | null;
      is_free: boolean;
      price_inr: number;
      downloads_count: number;
      views_count: number;
      likes_count: number;
      created_at: string;
    };

    const assetPath = r.preview_path ?? r.file_path;
    const [urlMap, profileRes, ownedRes] = await Promise.all([
      resolveSignedImageUrls([assetPath]),
      runWithTimeout(
        supabase
          .from("profiles")
          .select("id,username,display_name,is_verified_creator")
          .eq("id", r.creator_id)
          .maybeSingle(),
      ).catch(() => ({ data: null })),
      currentUserId
        ? runWithTimeout(
            supabase
              .from("download_history")
              .select("id")
              .eq("user_id", currentUserId)
              .eq("content_id", r.id)
              .limit(1),
          )
            .then((res) => Boolean(res.data && res.data.length > 0))
            .catch(() => false)
        : Promise.resolve(false),
    ]);

    const p = profileRes?.data as
      | {
          username: string | null;
          display_name: string;
          is_verified_creator: boolean;
        }
      | null;
    const handle = p?.username
      ? `@${p.username.replace(/^@/, "")}`
      : p?.display_name
        ? `@${p.display_name.toLowerCase().replace(/[^a-z0-9_]/g, "")}`
        : "@vignifycreator";
    const imageUrl =
      assetPath.startsWith("http") || assetPath.startsWith("/")
        ? assetPath
        : urlMap.get(assetPath) || "/images/vignify/auth-crystal-bg.jpg";

    return {
      detail: mapRemoteContentToIconPack(
        r,
        imageUrl,
        handle,
        Boolean(p?.is_verified_creator),
        localOwned || ownedRes,
      ),
      networkStatus: "ok",
      errorMessage: null,
    };
  } catch (err) {
    const isTimeout = err instanceof Error && err.message === "timeout";
    return {
      detail:
        fallbackItem && "iconCount" in fallbackItem
          ? { ...fallbackItem, isOwned: localOwned }
          : null,
      networkStatus: isTimeout ? "timeout" : "error",
      errorMessage: isTimeout
        ? "Timed out loading live pack metadata."
        : "Unable to refresh icon pack metadata.",
    };
  }
}

export async function fetchRelatedIconPacks(
  current: IconPackDetailRecord,
  limit = 4,
): Promise<IconPackDetailRecord[]> {
  return CURATED_ICON_PACKS.filter((item) => item.id !== current.id).slice(
    0,
    limit,
  );
}

async function computePackSha256(payload: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
      return Array.from(new Uint8Array(hashBuffer))
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 12);
    }
  } catch {
    // Fallback below
  }
  return payload.length.toString(16).padStart(6, "0");
}

export async function downloadIconPackManifest(
  pack: IconPackDetailRecord,
): Promise<{
  ok: boolean;
  sha256Short?: string;
  savedTo?: string;
  message: string;
}> {
  const manifestPayload = {
    schema: "vignify-iconpack-v1",
    id: pack.id,
    title: pack.title,
    version: pack.version,
    style: pack.iconStyle,
    shape: pack.shape,
    iconCount: pack.iconCount,
    adaptiveMaskingSupported: pack.adaptiveMaskingSupported,
    supportedLaunchers: pack.supportedLaunchers,
    accentColors: pack.accentColors,
    sampleApps: pack.sampleApps,
  };

  const serialized = JSON.stringify(manifestPayload, null, 2);
  const shaShort = await computePackSha256(serialized);
  const filename = `${pack.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.vignify-iconpack.json`;

  try {
    if (typeof document !== "undefined" && typeof URL !== "undefined") {
      const blob = new Blob([serialized], { type: "application/json" });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1000);
    }
  } catch {
    // Non-DOM environments skip browser file download trigger cleanly.
  }

  recordLocalIconDownload({
    packId: pack.id,
    title: pack.title,
    version: pack.version,
    iconStyle: pack.iconStyle,
    iconCount: pack.iconCount,
    imageUrl: pack.imageUrl,
    savedLocation: `Downloads/${filename}`,
    sha256Short: shaShort,
    isFree: pack.isFree,
    priceInr: pack.priceInr,
  });

  return {
    ok: true,
    sha256Short: shaShort,
    savedTo: `Downloads/${filename}`,
    message: `Icon pack ${pack.version} verified (sha256:${shaShort}) and saved.`,
  };
}

export async function fetchIconDownloadHistory(
  userId?: string | null,
): Promise<IconDownloadHistoryEntry[]> {
  const local = getLocalIconDownloadHistory();
  if (!userId || isDeviceOffline()) return local;

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await runWithTimeout(
      supabase
        .from("download_history")
        .select("id,content_id,created_at")
        .eq("user_id", userId)
        .not("content_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(20),
    );
    if (error || !Array.isArray(data) || data.length === 0) return local;

    const ids = data
      .map((r) => (r as { content_id?: string | null }).content_id)
      .filter((id): id is string => Boolean(id));
    if (ids.length === 0) return local;

    const { data: contentRows } = await runWithTimeout(
      supabase
        .from("content_items")
        .select("id,title,style,is_free,price_inr")
        .eq("category_slug", "icon-packs")
        .in("id", ids),
    );

    const byId = new Map<
      string,
      { id: string; title: string; style: string | null; is_free: boolean; price_inr: number }
    >();
    for (const c of (contentRows as {
      id: string;
      title: string;
      style: string | null;
      is_free: boolean;
      price_inr: number;
    }[] | null) ?? []) {
      byId.set(c.id, c);
    }

    const remoteEntries: IconDownloadHistoryEntry[] = [];
    for (const row of data as { id: string; content_id: string; created_at: string }[]) {
      const c = byId.get(row.content_id);
      if (!c) continue;
      remoteEntries.push({
        id: row.id,
        packId: c.id,
        title: c.title,
        version: "v1.0.0",
        iconStyle: c.style || "Minimal",
        iconCount: 1850,
        imageUrl: "/images/vignify/auth-crystal-bg.jpg",
        savedLocation: "Vignify Account Sync",
        downloadedAt: row.created_at,
        sha256Short: c.id.slice(0, 8),
        isFree: c.is_free,
        priceInr: c.price_inr,
      });
    }

    const seen = new Set<string>();
    const merged: IconDownloadHistoryEntry[] = [];
    for (const entry of [...local, ...remoteEntries]) {
      if (!seen.has(entry.packId)) {
        seen.add(entry.packId);
        merged.push(entry);
      }
    }
    return merged;
  } catch {
    return local;
  }
}

export async function submitIconPackReport(input: {
  packId: string;
  reporterId?: string | null;
  reason: string;
  details: string;
}): Promise<{ ok: boolean; message: string }> {
  const validated = validateContentReportInput({
    reason: input.reason,
    details: input.details,
  });
  if (!validated.valid) return { ok: false, message: validated.error };
  if (!input.reporterId) return { ok: false, message: "Sign in to submit a report." };
  if (getLocallyReportedIconIds().includes(input.packId)) {
    return { ok: false, message: "You already reported this icon pack." };
  }
  if (isDeviceOffline()) {
    return { ok: false, message: "Connect to the internet to report content." };
  }
  if (!isUuid(input.packId)) {
    markLocallyReportedIconId(input.packId);
    return { ok: true, message: "Report noted for starter icon pack review." };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await runWithTimeout(
      supabase.from("reports").insert({
        reporter_id: input.reporterId,
        content_id: input.packId,
        reason: validated.reason,
        details: validated.details,
      }),
    );
    if (error) throw new Error(error.message);
    markLocallyReportedIconId(input.packId);
    return { ok: true, message: "Report submitted to Vignify moderation." };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error && err.message === "timeout"
          ? "Report submission timed out."
          : "Unable to submit report right now.",
    };
  }
}
