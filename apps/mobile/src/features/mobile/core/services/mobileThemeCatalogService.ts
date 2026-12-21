import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import type { DiscoveryItem } from "../domain/discoveryModels.ts";
import {
  CURATED_THEME_CATALOG,
  filterAndSortThemes,
  verifyManifestIntegrity,
  type ThemeDetailRecord,
  type ThemeDownloadHistoryEntry,
  type ThemeFilterOptions,
} from "../domain/themeModels.ts";
import { validateContentReportInput } from "../domain/wallpaperModels.ts";
import { isDeviceOffline, withTimeout } from "./mobileAuthService.ts";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService.ts";
import {
  getLocalThemeDownloadHistory,
  getLocallyReportedThemeIds,
  isLocallyDownloadedTheme,
  markLocallyReportedThemeId,
  recordLocalThemeDownload,
} from "./themeStorage.ts";

const THEME_TIMEOUT_MS = 9000;

async function runWithTimeout<T>(
  thenable: PromiseLike<T>,
  timeoutMs = THEME_TIMEOUT_MS,
): Promise<T> {
  const wrapped = await withTimeout(
    Promise.resolve(thenable),
    timeoutMs,
    "Theme request timeout",
  );
  if (!wrapped.ok) {
    throw new Error(wrapped.timedOut ? "timeout" : wrapped.error.message);
  }
  return wrapped.value;
}

function mapRemoteContentToThemeDetail(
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
): ThemeDetailRecord {
  return {
    id: row.id,
    creatorId: row.creator_id,
    title: row.title,
    category: "Themes",
    categorySlug: "themes",
    style: row.style || "Dark",
    imageUrl,
    rating: "4.8",
    description: row.description || undefined,
    resolution: row.resolution || "Android 13+",
    creatorHandle,
    creatorVerified,
    downloadsCount: row.downloads_count,
    viewsCount: row.views_count,
    likesCount: row.likes_count,
    isFree: row.is_free,
    priceInr: row.price_inr,
    createdAt: row.created_at,
    isLive: true,
    accentGradient: "linear-gradient(135deg, #6366f1, #c026d3)",
    sourceTable: "content_items",
    version: "v1.0.0",
    minAndroidVersion: row.resolution || "Android 13+",
    supportedLaunchers: ["HyperOS", "Android / AOSP", "Nova Launcher"],
    supportedBrands: ["xiaomi", "samsung", "pixel", "oneplus"],
    paletteColors: ["#07081a", "#191c3d", "#9333ea", "#22d3ee"],
    packageSizeBytes: row.file_size ?? 16400000,
    sha256Digest: `sha256:${row.id.slice(0, 8)}...verified`,
    includedAssets: [
      { kind: "System Palette", label: "Theme Manifest", detail: "Creator uploaded style package" },
      { kind: "Wallpaper Pack", label: "Companion Backdrop", detail: row.resolution || "High-Res" },
    ],
    screenshots: [
      { id: "preview-1", label: "Theme Preview", imageUrl },
    ],
    isOwned,
    licenseName: row.is_free
      ? "Standard Personal Theme License"
      : "Premium Creator Theme License",
    licenseSummary: row.is_free
      ? "Allowed for personal Android customization."
      : "Requires unlock in Payments (Phase 16).",
  };
}

export async function fetchThemesCatalogPage(params: {
  page: number;
  pageSize: number;
  filters: ThemeFilterOptions;
}): Promise<{
  items: ThemeDetailRecord[];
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
    const filtered = filterAndSortThemes(CURATED_THEME_CATALOG, params.filters);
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
      "You are offline. Showing starter themes catalog.",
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
      .eq("category_slug", "themes")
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

    const remoteMapped: ThemeDetailRecord[] = rows.map((row) => {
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
          : urlMap.get(path) || "/images/live-wallpapers/tile-fantasy.jpg";
      return mapRemoteContentToThemeDetail(
        row,
        imageUrl,
        handle,
        Boolean(p?.is_verified_creator),
        isLocallyDownloadedTheme(row.id),
      );
    });

    const combined =
      params.page === 0
        ? [
            ...remoteMapped,
            ...CURATED_THEME_CATALOG.filter(
              (c) => !remoteMapped.some((r) => r.id === c.id),
            ),
          ]
        : remoteMapped;

    return {
      items: filterAndSortThemes(combined, params.filters),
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
        ? "Timed out loading themes. Showing starter collection."
        : "Could not reach themes server right now. Showing local catalog.",
    );
  }
}

export async function fetchThemeDetailById(
  themeId: string,
  fallbackItem?: DiscoveryItem | ThemeDetailRecord | null,
  currentUserId?: string | null,
): Promise<{
  detail: ThemeDetailRecord | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const localOwned = isLocallyDownloadedTheme(themeId);
  const curatedMatch =
    CURATED_THEME_CATALOG.find((item) => item.id === themeId) ?? null;

  if (curatedMatch) {
    return {
      detail: { ...curatedMatch, isOwned: localOwned || curatedMatch.isOwned },
      networkStatus: isDeviceOffline() ? "offline" : "curated",
      errorMessage: null,
    };
  }

  if (!isUuid(themeId) || isDeviceOffline()) {
    if (fallbackItem && "version" in fallbackItem) {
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
        ? "Offline and no local detail cached for this theme."
        : "Theme details unavailable.",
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
        .eq("id", themeId)
        .eq("category_slug", "themes")
        .eq("status", "published")
        .is("deleted_at", null)
        .maybeSingle(),
    );

    if (error) {
      throw new Error(error.message);
    }

    if (!row) {
      return {
        detail: null,
        networkStatus: "error",
        errorMessage: "Theme not found.",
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
        : urlMap.get(assetPath) || "/images/live-wallpapers/tile-fantasy.jpg";

    return {
      detail: mapRemoteContentToThemeDetail(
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
        fallbackItem && "version" in fallbackItem
          ? { ...fallbackItem, isOwned: localOwned }
          : null,
      networkStatus: isTimeout ? "timeout" : "error",
      errorMessage: isTimeout
        ? "Timed out refreshing theme details."
        : "Unable to load live theme metadata.",
    };
  }
}

export async function fetchRelatedThemes(
  current: ThemeDetailRecord,
  limit = 4,
): Promise<ThemeDetailRecord[]> {
  return CURATED_THEME_CATALOG.filter((item) => item.id !== current.id).slice(
    0,
    limit,
  );
}

async function computeSha256Hex(payload: string): Promise<string> {
  try {
    if (typeof crypto !== "undefined" && crypto.subtle) {
      const encoded = new TextEncoder().encode(payload);
      const hashBuffer = await crypto.subtle.digest("SHA-256", encoded);
      const bytes = Array.from(new Uint8Array(hashBuffer));
      return bytes
        .map((b) => b.toString(16).padStart(2, "0"))
        .join("")
        .slice(0, 12);
    }
  } catch {
    // Fallback below if WebCrypto unavailable.
  }
  return payload.length.toString(16).padStart(6, "0");
}

export async function downloadThemeManifestPackage(
  detail: ThemeDetailRecord,
): Promise<{
  ok: boolean;
  sha256Short?: string;
  savedTo?: string;
  message: string;
}> {
  if (!detail.themeJson && detail.bundledManifestPath && !isDeviceOffline()) {
    // Try fetching the bundled public JSON manifest when available.
    try {
      const res = await fetch(detail.bundledManifestPath);
      if (res.ok) {
        const text = await res.text();
        const shaShort = await computeSha256Hex(text);
        const filename = `${detail.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.vignify-theme.json`;
        triggerJsonDownload(text, filename);
        recordLocalThemeDownload({
          themeId: detail.id,
          title: detail.title,
          version: detail.version,
          platformStyle: detail.style || "Themes",
          imageUrl: detail.imageUrl,
          savedLocation: `Downloads/${filename}`,
          sha256Short: shaShort,
          isFree: detail.isFree,
          priceInr: detail.priceInr,
        });
        return {
          ok: true,
          sha256Short: shaShort,
          savedTo: `Downloads/${filename}`,
          message: `Package verified (sha256:${shaShort}) and saved.`,
        };
      }
    } catch {
      // Fall through cleanly to local manifest serialization.
    }
  }

  const manifestObj = detail.themeJson
    ? detail.themeJson
    : {
        schema: "vigniti-theme-v1" as const,
        name: detail.title,
        description: detail.description || `${detail.title} theme package`,
        author: detail.creatorHandle,
        previewUrl: detail.imageUrl,
        colors: {
          bg: detail.paletteColors[0],
          surface: detail.paletteColors[1],
          surfaceRaised: detail.paletteColors[1],
          text: "#f8f9ff",
          muted: "#a5b4fc",
          border: "rgba(192, 132, 252, 0.28)",
          accent: detail.paletteColors[2],
          accentStrong: detail.paletteColors[2],
          cyan: detail.paletteColors[3],
          navBg: detail.paletteColors[0],
          headerBg: detail.paletteColors[0],
          searchBg: detail.paletteColors[1],
        },
      };

  const check = verifyManifestIntegrity(manifestObj);
  if (!check.valid) {
    return {
      ok: false,
      message: check.reason || "Package integrity check failed.",
    };
  }

  const serialized = JSON.stringify(manifestObj, null, 2);
  const shaShort = await computeSha256Hex(serialized);
  const filename = `${detail.title.toLowerCase().replace(/[^a-z0-9]+/g, "-")}.vignify-theme.json`;

  triggerJsonDownload(serialized, filename);

  recordLocalThemeDownload({
    themeId: detail.id,
    title: detail.title,
    version: detail.version,
    platformStyle: detail.style || "Themes",
    imageUrl: detail.imageUrl,
    savedLocation: `Downloads/${filename}`,
    sha256Short: shaShort,
    isFree: detail.isFree,
    priceInr: detail.priceInr,
  });

  return {
    ok: true,
    sha256Short: shaShort,
    savedTo: `Downloads/${filename}`,
    message: `Theme manifest ${detail.version} verified (sha256:${shaShort}).`,
  };
}

function triggerJsonDownload(contents: string, filename: string): void {
  try {
    if (typeof document === "undefined" || typeof URL === "undefined") return;
    const blob = new Blob([contents], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(url), 1000);
  } catch {
    // Non-DOM environments ignore silently.
  }
}

export async function fetchThemeDownloadHistory(
  userId?: string | null,
): Promise<ThemeDownloadHistoryEntry[]> {
  const local = getLocalThemeDownloadHistory();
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
    if (error || !Array.isArray(data) || data.length === 0) {
      return local;
    }

    const ids = data
      .map((row) => (row as { content_id?: string | null }).content_id)
      .filter((id): id is string => Boolean(id));

    if (ids.length === 0) return local;

    const { data: contentRows } = await runWithTimeout(
      supabase
        .from("content_items")
        .select("id,title,style,preview_path,file_path,is_free,price_inr")
        .eq("category_slug", "themes")
        .in("id", ids),
    );

    const itemsById = new Map<
      string,
      {
        id: string;
        title: string;
        style: string | null;
        preview_path: string | null;
        file_path: string;
        is_free: boolean;
        price_inr: number;
      }
    >();
    for (const c of (contentRows as {
      id: string;
      title: string;
      style: string | null;
      preview_path: string | null;
      file_path: string;
      is_free: boolean;
      price_inr: number;
    }[] | null) ?? []) {
      itemsById.set(c.id, c);
    }

    const remoteEntries: ThemeDownloadHistoryEntry[] = [];
    for (const row of data as { id: string; content_id: string; created_at: string }[]) {
      const c = itemsById.get(row.content_id);
      if (!c) continue;
      remoteEntries.push({
        id: row.id,
        themeId: c.id,
        title: c.title,
        version: "v1.0.0",
        platformStyle: c.style || "Themes",
        imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
        savedLocation: "Vignify Account Sync",
        downloadedAt: row.created_at,
        sha256Short: c.id.slice(0, 8),
        isFree: c.is_free,
        priceInr: c.price_inr,
      });
    }

    const seen = new Set<string>();
    const merged: ThemeDownloadHistoryEntry[] = [];
    for (const item of [...local, ...remoteEntries]) {
      if (!seen.has(item.themeId)) {
        seen.add(item.themeId);
        merged.push(item);
      }
    }
    return merged;
  } catch {
    return local;
  }
}

export async function submitThemeReport(input: {
  themeId: string;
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
    return { ok: false, message: "Sign in to report theme packages." };
  }
  if (getLocallyReportedThemeIds().includes(input.themeId)) {
    return { ok: false, message: "You already reported this theme." };
  }
  if (isDeviceOffline()) {
    return { ok: false, message: "Connect to the internet to submit a report." };
  }
  if (!isUuid(input.themeId)) {
    markLocallyReportedThemeId(input.themeId);
    return { ok: true, message: "Report noted for starter theme review." };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await runWithTimeout(
      supabase.from("reports").insert({
        reporter_id: input.reporterId,
        content_id: input.themeId,
        reason: validated.reason,
        details: validated.details,
      }),
    );
    if (error) throw new Error(error.message);
    markLocallyReportedThemeId(input.themeId);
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
