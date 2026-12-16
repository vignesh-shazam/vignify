import {
  validateMissingIconRequest,
  type IconDownloadHistoryEntry,
  type MissingIconRequestRecord,
} from "../domain/iconPackModels.ts";

const ICON_DOWNLOADS_KEY = "vignify-icon-downloads-v1";
const MISSING_ICON_REQUESTS_KEY = "vignify-missing-icon-requests-v1";
const REPORTED_ICON_IDS_KEY = "vignify-reported-icon-ids-v1";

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

export function getLocalIconDownloadHistory(): IconDownloadHistoryEntry[] {
  const raw = readRaw(ICON_DOWNLOADS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (entry): entry is IconDownloadHistoryEntry =>
        Boolean(
          entry &&
            typeof entry.packId === "string" &&
            typeof entry.title === "string",
        ),
    );
  } catch {
    return [];
  }
}

export function recordLocalIconDownload(
  entry: Omit<IconDownloadHistoryEntry, "id" | "downloadedAt"> & {
    id?: string;
    downloadedAt?: string;
  },
): IconDownloadHistoryEntry[] {
  const normalized: IconDownloadHistoryEntry = {
    id: entry.id ?? `icdl-${entry.packId}-${Date.now()}`,
    packId: entry.packId,
    title: entry.title,
    version: entry.version,
    iconStyle: entry.iconStyle,
    iconCount: entry.iconCount,
    imageUrl: entry.imageUrl,
    savedLocation: entry.savedLocation,
    downloadedAt: entry.downloadedAt ?? new Date().toISOString(),
    sha256Short: entry.sha256Short,
    isFree: entry.isFree,
    priceInr: entry.priceInr,
  };

  const current = getLocalIconDownloadHistory().filter(
    (item) => item.packId !== normalized.packId,
  );
  const next = [normalized, ...current].slice(0, 50);
  writeRaw(ICON_DOWNLOADS_KEY, JSON.stringify(next));
  return next;
}

export function isLocallyDownloadedIconPack(packId: string): boolean {
  return getLocalIconDownloadHistory().some((item) => item.packId === packId);
}

export function getMissingIconRequests(
  packId?: string,
): MissingIconRequestRecord[] {
  const raw = readRaw(MISSING_ICON_REQUESTS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    const valid = parsed.filter(
      (r): r is MissingIconRequestRecord =>
        Boolean(r && typeof r.packId === "string" && typeof r.appName === "string"),
    );
    return packId ? valid.filter((r) => r.packId === packId) : valid;
  } catch {
    return [];
  }
}

export function saveMissingIconRequest(input: {
  packId: string;
  appName: string;
  packageName: string;
}): {
  ok: boolean;
  message: string;
  records?: MissingIconRequestRecord[];
} {
  const checked = validateMissingIconRequest({
    appName: input.appName,
    packageName: input.packageName,
  });
  if (!checked.valid) {
    return { ok: false, message: checked.error };
  }

  const all = getMissingIconRequests();
  const dup = all.some(
    (r) =>
      r.packId === input.packId &&
      r.appName.toLowerCase() === checked.appName.toLowerCase(),
  );
  if (dup) {
    return {
      ok: false,
      message: `${checked.appName} is already queued for this icon pack.`,
    };
  }

  const entry: MissingIconRequestRecord = {
    id: `req-${Date.now()}`,
    packId: input.packId,
    appName: checked.appName,
    packageName: checked.packageName,
    requestedAt: new Date().toISOString(),
  };

  const next = [entry, ...all].slice(0, 80);
  writeRaw(MISSING_ICON_REQUESTS_KEY, JSON.stringify(next));
  return {
    ok: true,
    message: `Queued missing icon request for ${checked.appName}.`,
    records: next.filter((r) => r.packId === input.packId),
  };
}

export function getLocallyReportedIconIds(): string[] {
  const raw = readRaw(REPORTED_ICON_IDS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function markLocallyReportedIconId(packId: string): string[] {
  const current = getLocallyReportedIconIds();
  if (current.includes(packId)) return current;
  const next = [packId, ...current].slice(0, 80);
  writeRaw(REPORTED_ICON_IDS_KEY, JSON.stringify(next));
  return next;
}
