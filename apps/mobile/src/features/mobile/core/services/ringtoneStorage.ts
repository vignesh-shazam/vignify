import type { RingtoneDownloadHistoryEntry } from "../domain/ringtoneModels.ts";

const RINGTONE_DOWNLOADS_KEY = "vignify-ringtone-downloads-v1";
const REPORTED_RINGTONE_IDS_KEY = "vignify-reported-ringtone-ids-v1";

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
    // Ignore storage quota errors safely
  }
}

export function getLocalRingtoneDownloadHistory(): RingtoneDownloadHistoryEntry[] {
  const raw = readRaw(RINGTONE_DOWNLOADS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is RingtoneDownloadHistoryEntry =>
        Boolean(
          entry &&
            typeof entry.ringtoneId === "string" &&
            typeof entry.title === "string",
        ),
    );
  } catch {
    return [];
  }
}

export function recordLocalRingtoneDownload(
  entry: Omit<RingtoneDownloadHistoryEntry, "id" | "downloadedAt"> & {
    id?: string;
    downloadedAt?: string;
  },
): RingtoneDownloadHistoryEntry[] {
  const normalized: RingtoneDownloadHistoryEntry = {
    id: entry.id ?? `rndl-${entry.ringtoneId}-${Date.now()}`,
    ringtoneId: entry.ringtoneId,
    title: entry.title,
    ringtoneCategory: entry.ringtoneCategory,
    durationSeconds: entry.durationSeconds,
    formatLabel: entry.formatLabel,
    imageUrl: entry.imageUrl,
    savedLocation: entry.savedLocation,
    downloadedAt: entry.downloadedAt ?? new Date().toISOString(),
    isFree: entry.isFree,
    priceInr: entry.priceInr,
  };

  const current = getLocalRingtoneDownloadHistory().filter(
    (item) => item.ringtoneId !== normalized.ringtoneId,
  );
  const next = [normalized, ...current].slice(0, 50);
  writeRaw(RINGTONE_DOWNLOADS_KEY, JSON.stringify(next));
  return next;
}

export function isLocallyDownloadedRingtone(ringtoneId: string): boolean {
  return getLocalRingtoneDownloadHistory().some(
    (item) => item.ringtoneId === ringtoneId,
  );
}

export function getLocallyReportedRingtoneIds(): string[] {
  const raw = readRaw(REPORTED_RINGTONE_IDS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function markLocallyReportedRingtoneId(ringtoneId: string): string[] {
  const current = getLocallyReportedRingtoneIds();
  if (current.includes(ringtoneId)) return current;
  const next = [ringtoneId, ...current].slice(0, 80);
  writeRaw(REPORTED_RINGTONE_IDS_KEY, JSON.stringify(next));
  return next;
}
