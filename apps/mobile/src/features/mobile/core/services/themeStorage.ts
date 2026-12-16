import type { ThemeDownloadHistoryEntry } from "../domain/themeModels.ts";

const THEME_DOWNLOADS_KEY = "vignify-theme-downloads-v1";
const REPORTED_THEME_IDS_KEY = "vignify-reported-theme-ids-v1";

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

export function getLocalThemeDownloadHistory(): ThemeDownloadHistoryEntry[] {
  const raw = readRaw(THEME_DOWNLOADS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is ThemeDownloadHistoryEntry =>
        Boolean(
          entry &&
            typeof entry.themeId === "string" &&
            typeof entry.title === "string",
        ),
    );
  } catch {
    return [];
  }
}

export function recordLocalThemeDownload(
  entry: Omit<ThemeDownloadHistoryEntry, "id" | "downloadedAt"> & {
    id?: string;
    downloadedAt?: string;
  },
): ThemeDownloadHistoryEntry[] {
  const normalized: ThemeDownloadHistoryEntry = {
    id: entry.id ?? `thdl-${entry.themeId}-${Date.now()}`,
    themeId: entry.themeId,
    title: entry.title,
    version: entry.version,
    platformStyle: entry.platformStyle,
    imageUrl: entry.imageUrl,
    savedLocation: entry.savedLocation,
    downloadedAt: entry.downloadedAt ?? new Date().toISOString(),
    sha256Short: entry.sha256Short,
    isFree: entry.isFree,
    priceInr: entry.priceInr,
  };

  const current = getLocalThemeDownloadHistory().filter(
    (item) => item.themeId !== normalized.themeId,
  );
  const next = [normalized, ...current].slice(0, 50);
  writeRaw(THEME_DOWNLOADS_KEY, JSON.stringify(next));
  return next;
}

export function isLocallyDownloadedTheme(themeId: string): boolean {
  return getLocalThemeDownloadHistory().some(
    (item) => item.themeId === themeId,
  );
}

export function getLocallyReportedThemeIds(): string[] {
  const raw = readRaw(REPORTED_THEME_IDS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function markLocallyReportedThemeId(themeId: string): string[] {
  const current = getLocallyReportedThemeIds();
  if (current.includes(themeId)) return current;
  const next = [themeId, ...current].slice(0, 80);
  writeRaw(REPORTED_THEME_IDS_KEY, JSON.stringify(next));
  return next;
}
