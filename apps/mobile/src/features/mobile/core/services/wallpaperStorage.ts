import type { DownloadHistoryEntry } from "../domain/wallpaperModels.ts";

const DOWNLOAD_HISTORY_KEY = "vignify-download-history-v1";
const REPORTED_WALLPAPER_IDS_KEY = "vignify-reported-ids-v1";

function readRaw(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage unavailable errors cleanly.
  }
}

export function getLocalDownloadHistory(): DownloadHistoryEntry[] {
  const raw = readRaw(DOWNLOAD_HISTORY_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is DownloadHistoryEntry =>
        Boolean(
          entry &&
            typeof entry.wallpaperId === "string" &&
            typeof entry.title === "string",
        ),
    );
  } catch {
    return [];
  }
}

export function recordLocalDownloadHistory(
  entry: Omit<DownloadHistoryEntry, "id" | "downloadedAt"> & {
    id?: string;
    downloadedAt?: string;
  },
): DownloadHistoryEntry[] {
  const normalized: DownloadHistoryEntry = {
    id: entry.id ?? `dl-${entry.wallpaperId}-${Date.now()}`,
    wallpaperId: entry.wallpaperId,
    title: entry.title,
    category: entry.category,
    imageUrl: entry.imageUrl,
    resolution: entry.resolution,
    savedLocation: entry.savedLocation,
    downloadedAt: entry.downloadedAt ?? new Date().toISOString(),
    isFree: entry.isFree,
    priceInr: entry.priceInr,
  };

  const current = getLocalDownloadHistory().filter(
    (item) => item.wallpaperId !== normalized.wallpaperId,
  );
  const next = [normalized, ...current].slice(0, 60);
  writeRaw(DOWNLOAD_HISTORY_KEY, JSON.stringify(next));
  return next;
}

export function isLocallyDownloadedWallpaper(wallpaperId: string): boolean {
  return getLocalDownloadHistory().some(
    (item) => item.wallpaperId === wallpaperId,
  );
}

export function getLocallyReportedIds(): string[] {
  const raw = readRaw(REPORTED_WALLPAPER_IDS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function markLocallyReportedId(targetId: string): string[] {
  const current = getLocallyReportedIds();
  if (current.includes(targetId)) return current;
  const next = [targetId, ...current].slice(0, 100);
  writeRaw(REPORTED_WALLPAPER_IDS_KEY, JSON.stringify(next));
  return next;
}
