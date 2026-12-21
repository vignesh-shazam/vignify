import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import type { DiscoveryItem } from "../domain/discoveryModels.ts";
import {
  CURATED_RINGTONES,
  buildSynthesizedWavBytes,
  filterAndSortRingtones,
  type RingtoneCategoryId,
  type RingtoneDetailRecord,
  type RingtoneDownloadHistoryEntry,
  type RingtoneFilterOptions,
} from "../domain/ringtoneModels.ts";
import { validateContentReportInput } from "../domain/wallpaperModels.ts";
import { isDeviceOffline, withTimeout } from "./mobileAuthService.ts";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService.ts";
import {
  getLocalRingtoneDownloadHistory,
  getLocallyReportedRingtoneIds,
  isLocallyDownloadedRingtone,
  markLocallyReportedRingtoneId,
  recordLocalRingtoneDownload,
} from "./ringtoneStorage.ts";

const RINGTONE_TIMEOUT_MS = 9000;

async function runWithTimeout<T>(
  thenable: PromiseLike<T>,
  timeoutMs = RINGTONE_TIMEOUT_MS,
): Promise<T> {
  const wrapped = await withTimeout(
    Promise.resolve(thenable),
    timeoutMs,
    "Ringtone request timeout",
  );
  if (!wrapped.ok) {
    throw new Error(wrapped.timedOut ? "timeout" : wrapped.error.message);
  }
  return wrapped.value;
}

function mapCategoryLabel(raw?: string | null): Exclude<RingtoneCategoryId, "All"> {
  const val = (raw ?? "").toLowerCase();
  if (val.includes("music") || val.includes("lofi")) return "Music";
  if (val.includes("cinematic")) return "Cinematic";
  if (val.includes("notif") || val.includes("alert")) return "Notification";
  if (val.includes("nature")) return "Nature";
  if (val.includes("anime")) return "Anime";
  if (val.includes("funny")) return "Funny";
  return "BGM";
}

function mapRemoteContentToRingtone(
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
  audioUrl: string | undefined,
  creatorHandle: string,
  creatorVerified: boolean,
  isOwned: boolean,
): RingtoneDetailRecord {
  const ringtoneCategory = mapCategoryLabel(row.style);
  return {
    id: row.id,
    creatorId: row.creator_id,
    title: row.title,
    category: "Ringtones",
    categorySlug: "ringtones",
    style: ringtoneCategory,
    imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
    rating: "4.8",
    description: row.description || undefined,
    resolution: row.resolution || "320 kbps · 0:30",
    creatorHandle,
    creatorVerified,
    downloadsCount: row.downloads_count,
    viewsCount: row.views_count,
    likesCount: row.likes_count,
    isFree: row.is_free,
    priceInr: row.price_inr,
    createdAt: row.created_at,
    isLive: true,
    accentGradient: "linear-gradient(135deg, #ec4899, #8b5cf6)",
    sourceTable: "content_items",
    ringtoneCategory,
    mood: "Energetic",
    durationSeconds: 30,
    formatLabel: row.file_path.toLowerCase().endsWith(".wav") ? "WAV PCM" : "MP3",
    bitrateKbps: 320,
    sampleRateHz: 44100,
    fileSizeBytes: row.file_size ?? 1200000,
    audioUrl,
    synthPreset: {
      baseFreqHz: 261.63,
      chordFreqsHz: [261.63, 329.63, 392],
      tempoBpm: 118,
    },
    waveformPeaks: [
      30, 56, 82, 68, 90, 74, 48, 66, 84, 92, 62, 44, 72, 86, 58, 42, 76, 88,
      54, 32,
    ],
    isOwned,
    licenseName: row.is_free
      ? "Personal Ringtone License"
      : "Premium Audio License",
    licenseSummary: row.is_free
      ? "Free for personal phone calls, notifications, and alarms."
      : "Requires purchase unlock in Payments (Phase 16).",
  };
}

export async function fetchRingtonesCatalogPage(params: {
  page: number;
  pageSize: number;
  filters: RingtoneFilterOptions;
}): Promise<{
  items: RingtoneDetailRecord[];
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
    const filtered = filterAndSortRingtones(CURATED_RINGTONES, params.filters);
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
      "You are offline. Showing starter ringtones with offline preview.",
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
      .eq("category_slug", "ringtones")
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

    if (error) throw new Error(error.message);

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

    const filePaths = rows.map((r) => r.file_path);
    const creatorIds = Array.from(new Set(rows.map((r) => r.creator_id)));

    const [urlMap, profileRes] = await Promise.all([
      resolveSignedImageUrls(filePaths),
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

    const remoteMapped: RingtoneDetailRecord[] = rows.map((row) => {
      const p = profiles.get(row.creator_id);
      const handle = p?.username
        ? `@${p.username.replace(/^@/, "")}`
        : p?.display_name
          ? `@${p.display_name.toLowerCase().replace(/[^a-z0-9_]/g, "")}`
          : "@vignifycreator";
      const audioUrl =
        row.file_path.startsWith("http") || row.file_path.startsWith("/")
          ? row.file_path
          : urlMap.get(row.file_path);
      return mapRemoteContentToRingtone(
        row,
        audioUrl,
        handle,
        Boolean(p?.is_verified_creator),
        isLocallyDownloadedRingtone(row.id),
      );
    });

    const combined =
      params.page === 0
        ? [
            ...remoteMapped,
            ...CURATED_RINGTONES.filter(
              (c) => !remoteMapped.some((r) => r.id === c.id),
            ),
          ]
        : remoteMapped;

    return {
      items: filterAndSortRingtones(combined, params.filters),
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
        ? "Timed out loading ringtones. Showing starter tracks."
        : "Could not reach ringtones server. Showing local catalog.",
    );
  }
}

export async function fetchRingtoneDetailById(
  ringtoneId: string,
  fallbackItem?: DiscoveryItem | RingtoneDetailRecord | null,
  currentUserId?: string | null,
): Promise<{
  detail: RingtoneDetailRecord | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const localOwned = isLocallyDownloadedRingtone(ringtoneId);
  const curatedMatch =
    CURATED_RINGTONES.find((item) => item.id === ringtoneId) ?? null;

  if (curatedMatch) {
    return {
      detail: { ...curatedMatch, isOwned: localOwned || curatedMatch.isOwned },
      networkStatus: isDeviceOffline() ? "offline" : "curated",
      errorMessage: null,
    };
  }

  if (!isUuid(ringtoneId) || isDeviceOffline()) {
    if (fallbackItem && "durationSeconds" in fallbackItem) {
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
        ? "Offline and no local detail cached for this ringtone."
        : "Ringtone not found.",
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
        .eq("id", ringtoneId)
        .eq("category_slug", "ringtones")
        .eq("status", "published")
        .is("deleted_at", null)
        .maybeSingle(),
    );
    if (error) throw new Error(error.message);
    if (!row) {
      return { detail: null, networkStatus: "error", errorMessage: "Ringtone not found." };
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

    const [urlMap, profileRes, ownedRes] = await Promise.all([
      resolveSignedImageUrls([r.file_path]),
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
      | { username: string | null; display_name: string; is_verified_creator: boolean }
      | null;
    const handle = p?.username
      ? `@${p.username.replace(/^@/, "")}`
      : p?.display_name
        ? `@${p.display_name.toLowerCase().replace(/[^a-z0-9_]/g, "")}`
        : "@vignifycreator";
    const audioUrl =
      r.file_path.startsWith("http") || r.file_path.startsWith("/")
        ? r.file_path
        : urlMap.get(r.file_path);

    return {
      detail: mapRemoteContentToRingtone(
        r,
        audioUrl,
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
        fallbackItem && "durationSeconds" in fallbackItem
          ? { ...fallbackItem, isOwned: localOwned }
          : null,
      networkStatus: isTimeout ? "timeout" : "error",
      errorMessage: isTimeout
        ? "Timed out loading ringtone metadata."
        : "Unable to load live ringtone metadata.",
    };
  }
}

export async function fetchRelatedRingtones(
  current: RingtoneDetailRecord,
  limit = 4,
): Promise<RingtoneDetailRecord[]> {
  return CURATED_RINGTONES.filter((item) => item.id !== current.id).slice(
    0,
    limit,
  );
}

export async function exportRingtoneAudioFile(
  ringtone: RingtoneDetailRecord,
): Promise<{ ok: boolean; savedTo?: string; message: string }> {
  const safeSlug = ringtone.title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "vignify-ringtone";

  let blob: Blob;
  let ext = "wav";

  if (ringtone.audioUrl && !isDeviceOffline()) {
    try {
      const response = await fetch(ringtone.audioUrl);
      if (response.ok) {
        blob = await response.blob();
        if (ringtone.audioUrl.toLowerCase().includes(".mp3")) ext = "mp3";
      } else {
        throw new Error(`HTTP ${response.status}`);
      }
    } catch {
      const wavBytes = buildSynthesizedWavBytes({
        chordFreqsHz: ringtone.synthPreset.chordFreqsHz,
        tempoBpm: ringtone.synthPreset.tempoBpm,
        previewSeconds: ringtone.durationSeconds,
      });
      blob = new Blob([wavBytes.slice().buffer], { type: "audio/wav" });
    }
  } else {
    const wavBytes = buildSynthesizedWavBytes({
      chordFreqsHz: ringtone.synthPreset.chordFreqsHz,
      tempoBpm: ringtone.synthPreset.tempoBpm,
      previewSeconds: Math.min(ringtone.durationSeconds, 12),
    });
    blob = new Blob([wavBytes.slice().buffer], { type: "audio/wav" });
  }

  const filename = `${safeSlug}.${ext}`;
  try {
    if (typeof document !== "undefined" && typeof URL !== "undefined") {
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
    // Non-DOM test environment
  }

  recordLocalRingtoneDownload({
    ringtoneId: ringtone.id,
    title: ringtone.title,
    ringtoneCategory: ringtone.ringtoneCategory,
    durationSeconds: ringtone.durationSeconds,
    formatLabel: ext.toUpperCase(),
    imageUrl: ringtone.imageUrl,
    savedLocation: `Music/Vignify/${filename}`,
    isFree: ringtone.isFree,
    priceInr: ringtone.priceInr,
  });

  return {
    ok: true,
    savedTo: `Music/Vignify/${filename}`,
    message: `Saved ${filename} cleanly.`,
  };
}

export async function fetchRingtoneDownloadHistory(
  userId?: string | null,
): Promise<RingtoneDownloadHistoryEntry[]> {
  const local = getLocalRingtoneDownloadHistory();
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
        .eq("category_slug", "ringtones")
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

    const remoteEntries: RingtoneDownloadHistoryEntry[] = [];
    for (const row of data as { id: string; content_id: string; created_at: string }[]) {
      const c = byId.get(row.content_id);
      if (!c) continue;
      remoteEntries.push({
        id: row.id,
        ringtoneId: c.id,
        title: c.title,
        ringtoneCategory: c.style || "BGM",
        durationSeconds: 30,
        formatLabel: "Audio",
        imageUrl: "/images/live-wallpapers/digital-tunnel.jpg",
        savedLocation: "Vignify Account Sync",
        downloadedAt: row.created_at,
        isFree: c.is_free,
        priceInr: c.price_inr,
      });
    }

    const seen = new Set<string>();
    const merged: RingtoneDownloadHistoryEntry[] = [];
    for (const item of [...local, ...remoteEntries]) {
      if (!seen.has(item.ringtoneId)) {
        seen.add(item.ringtoneId);
        merged.push(item);
      }
    }
    return merged;
  } catch {
    return local;
  }
}

export async function submitRingtoneReport(input: {
  ringtoneId: string;
  reporterId?: string | null;
  reason: string;
  details: string;
}): Promise<{ ok: boolean; message: string }> {
  const validated = validateContentReportInput({
    reason: input.reason,
    details: input.details,
  });
  if (!validated.valid) return { ok: false, message: validated.error };
  if (!input.reporterId) return { ok: false, message: "Sign in to submit reports." };
  if (getLocallyReportedRingtoneIds().includes(input.ringtoneId)) {
    return { ok: false, message: "You already reported this audio track." };
  }
  if (isDeviceOffline()) {
    return { ok: false, message: "Connect to the internet to submit a report." };
  }
  if (!isUuid(input.ringtoneId)) {
    markLocallyReportedRingtoneId(input.ringtoneId);
    return { ok: true, message: "Report noted for starter ringtone review." };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await runWithTimeout(
      supabase.from("reports").insert({
        reporter_id: input.reporterId,
        content_id: input.ringtoneId,
        reason: validated.reason,
        details: validated.details,
      }),
    );
    if (error) throw new Error(error.message);
    markLocallyReportedRingtoneId(input.ringtoneId);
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
