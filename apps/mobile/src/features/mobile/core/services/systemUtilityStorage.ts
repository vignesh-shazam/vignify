import {
  recoverInterruptedDownloadJobs,
  type DownloadQueueItem,
} from "../domain/systemUtilityModels";

const DOWNLOAD_QUEUE_KEY = "vignify-system-download-queue-v1";
const DISMISSED_UPDATE_VERSION_KEY = "vignify-dismissed-update-version-v1";
const MAINTENANCE_PREVIEW_KEY = "vignify-system-maintenance-override-v1";

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getSavedDownloadQueue(): DownloadQueueItem[] {
  const list = safeReadJson<DownloadQueueItem[]>(DOWNLOAD_QUEUE_KEY, []);
  if (!Array.isArray(list)) return [];
  const recovered = recoverInterruptedDownloadJobs(list);
  const changed = recovered.some((item, idx) => item.status !== list[idx]?.status);
  if (changed) {
    safeWriteJson(DOWNLOAD_QUEUE_KEY, recovered);
  }
  return recovered;
}

export function saveDownloadQueue(items: readonly DownloadQueueItem[]): void {
  safeWriteJson(DOWNLOAD_QUEUE_KEY, items.slice(0, 80));
}

export function upsertDownloadQueueItem(
  item: DownloadQueueItem,
): DownloadQueueItem[] {
  const current = getSavedDownloadQueue();
  const idx = current.findIndex((entry) => entry.id === item.id);
  const next =
    idx >= 0
      ? current.map((entry, pos) => (pos === idx ? item : entry))
      : [item, ...current];
  saveDownloadQueue(next);
  return next;
}

export function removeDownloadQueueItem(itemId: string): DownloadQueueItem[] {
  const next = getSavedDownloadQueue().filter((item) => item.id !== itemId);
  saveDownloadQueue(next);
  return next;
}

export function clearFinishedDownloadJobs(): DownloadQueueItem[] {
  const next = getSavedDownloadQueue().filter(
    (item) => item.status === "queued" || item.status === "downloading" || item.status === "paused",
  );
  saveDownloadQueue(next);
  return next;
}

export function getDismissedUpdateVersion(): string | null {
  try {
    return window.localStorage.getItem(DISMISSED_UPDATE_VERSION_KEY);
  } catch {
    return null;
  }
}

export function saveDismissedUpdateVersion(version: string | null): void {
  try {
    if (!version) {
      window.localStorage.removeItem(DISMISSED_UPDATE_VERSION_KEY);
      return;
    }
    window.localStorage.setItem(DISMISSED_UPDATE_VERSION_KEY, version);
  } catch {
    /* ignore */
  }
}

export function getLocalMaintenanceOverride(): boolean {
  return safeReadJson<boolean>(MAINTENANCE_PREVIEW_KEY, false);
}

export function setLocalMaintenanceOverride(enabled: boolean): void {
  safeWriteJson(MAINTENANCE_PREVIEW_KEY, enabled);
}

export function clearSystemUtilityStorage(): void {
  for (const key of [
    DOWNLOAD_QUEUE_KEY,
    DISMISSED_UPDATE_VERSION_KEY,
    MAINTENANCE_PREVIEW_KEY,
  ]) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
