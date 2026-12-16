import type { LiveWallpaperDownloadHistoryEntry } from "../domain/liveWallpaperModels";

const LIVE_DOWNLOADS_KEY = "vignify-live-wallpaper-downloads-v1";
const LIVE_PREFS_KEY = "vignify-live-wallpaper-prefs-v1";
const REPORTED_LIVE_KEY = "vignify-reported-live-wallpapers-v1";

export type LiveWallpaperPlaybackPrefs = {
  autoPlayPreviews: boolean;
  mutedByDefault: boolean;
};

const DEFAULT_PREFS: LiveWallpaperPlaybackPrefs = {
  autoPlayPreviews: true,
  mutedByDefault: true,
};

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    /* ignore storage quota failures */
  }
}

export function getLiveWallpaperPrefs(): LiveWallpaperPlaybackPrefs {
  const stored = safeReadJson<Partial<LiveWallpaperPlaybackPrefs>>(
    LIVE_PREFS_KEY,
    DEFAULT_PREFS,
  );
  return {
    autoPlayPreviews: stored.autoPlayPreviews ?? true,
    mutedByDefault: stored.mutedByDefault ?? true,
  };
}

export function saveLiveWallpaperPrefs(
  prefs: LiveWallpaperPlaybackPrefs,
): void {
  safeWriteJson(LIVE_PREFS_KEY, prefs);
}

export function getLocalLiveWallpaperDownloads(): LiveWallpaperDownloadHistoryEntry[] {
  const list = safeReadJson<LiveWallpaperDownloadHistoryEntry[]>(
    LIVE_DOWNLOADS_KEY,
    [],
  );
  return Array.isArray(list) ? list : [];
}

export function isLocallyDownloadedLiveWallpaper(id: string): boolean {
  return getLocalLiveWallpaperDownloads().some(
    (entry) => entry.wallpaperId === id,
  );
}

export function recordLocalLiveWallpaperDownload(
  entry: LiveWallpaperDownloadHistoryEntry,
): void {
  const filtered = getLocalLiveWallpaperDownloads().filter(
    (item) => item.wallpaperId !== entry.wallpaperId,
  );
  safeWriteJson(LIVE_DOWNLOADS_KEY, [entry, ...filtered].slice(0, 60));
}

export function getLocallyReportedLiveWallpaperIds(): string[] {
  const list = safeReadJson<string[]>(REPORTED_LIVE_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function markLocallyReportedLiveWallpaperId(id: string): void {
  const next = Array.from(
    new Set([...getLocallyReportedLiveWallpaperIds(), id]),
  );
  safeWriteJson(REPORTED_LIVE_KEY, next);
}
