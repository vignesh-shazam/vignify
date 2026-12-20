import { isNativeAndroid } from "@/lib/native-wallpaper";
import type { OwnedAssetCategory, UnifiedOwnedAsset } from "../domain/collectionsModels";
import {
  CURATED_DISCOVERY_ITEMS,
  formatRelativeTimestamp,
  isDiscoveryCacheFresh,
  type DiscoveryItem,
} from "../domain/discoveryModels";
import {
  ANDROID_PERMISSION_CATALOG,
  evaluateUpdateRequirement,
  hasEnoughEstimatedStorage,
  transitionDownloadJobStatus,
  type AndroidPermissionDescriptor,
  type AppUpdateManifest,
  type DownloadQueueItem,
  type SystemMaintenanceState,
} from "../domain/systemUtilityModels";
import { getInstalledAppVersion } from "./appVersionService";
import {
  clearCachedDiscoveryFeed,
  getCachedDiscoveryFeed,
  setCachedDiscoveryFeed,
} from "./discoveryStorage";
import { isDeviceOffline } from "./mobileAuthService";
import { fetchUnifiedDownloadedItems } from "./mobileCollectionsService";
import {
  clearFinishedDownloadJobs,
  getLocalMaintenanceOverride,
  getSavedDownloadQueue,
  removeDownloadQueueItem,
  saveDownloadQueue,
  setLocalMaintenanceOverride,
  upsertDownloadQueueItem,
} from "./systemUtilityStorage";

export type DeviceStorageEstimate = {
  usageBytes: number | null;
  quotaBytes: number | null;
  availableBytes: number | null;
};

export type OfflineContentInventory = {
  downloadedItems: UnifiedOwnedAsset[];
  cachedFeedItems: DiscoveryItem[];
  cacheUpdatedAt: string | null;
  cacheFreshLabel: string;
  storage: DeviceStorageEstimate;
  offlineNow: boolean;
};

export type RuntimePermissionStatus = AndroidPermissionDescriptor & {
  status: "granted" | "prompt" | "denied" | "intent_gated";
  statusLabel: string;
};

const UPDATE_MANIFEST_URL = (() => {
  const raw =
    typeof import.meta !== "undefined"
      ? (import.meta.env?.VITE_APP_UPDATE_MANIFEST_URL as string | undefined)
      : undefined;
  const clean = raw?.trim().replace(/\/$/, "");
  return clean && clean.startsWith("https://") ? clean : null;
})();

const SYSTEM_STATUS_URL = (() => {
  const raw =
    typeof import.meta !== "undefined"
      ? (import.meta.env?.VITE_SYSTEM_STATUS_URL as string | undefined)
      : undefined;
  const clean = raw?.trim().replace(/\/$/, "");
  return clean && clean.startsWith("https://") ? clean : null;
})();

export async function estimateDeviceStorageQuota(): Promise<DeviceStorageEstimate> {
  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.storage &&
      typeof navigator.storage.estimate === "function"
    ) {
      const res = await navigator.storage.estimate();
      const usageBytes = typeof res.usage === "number" ? res.usage : null;
      const quotaBytes = typeof res.quota === "number" ? res.quota : null;
      const availableBytes =
        usageBytes !== null && quotaBytes !== null
          ? Math.max(0, quotaBytes - usageBytes)
          : null;
      return { usageBytes, quotaBytes, availableBytes };
    }
  } catch {
    /* ignore storage API errors */
  }
  return { usageBytes: null, quotaBytes: null, availableBytes: null };
}

export async function fetchDownloadsManagerSnapshot(
  userId?: string | null,
): Promise<{
  queue: DownloadQueueItem[];
  storage: DeviceStorageEstimate;
  offlineNow: boolean;
}> {
  const [savedQueue, exportsRes, storage] = await Promise.all([
    Promise.resolve(getSavedDownloadQueue()),
    fetchUnifiedDownloadedItems(userId ?? null),
    estimateDeviceStorageQuota(),
  ]);

  const seenAssetIds = new Set(savedQueue.map((j) => j.assetId));
  const syncedCompletedJobs: DownloadQueueItem[] = [];

  for (const exp of exportsRes.items) {
    if (seenAssetIds.has(exp.id)) continue;
    seenAssetIds.add(exp.id);
    syncedCompletedJobs.push({
      id: `dl-sync-${exp.id}`,
      assetId: exp.id,
      assetType: exp.assetType,
      title: exp.title,
      imageUrl: exp.imageUrl,
      destination: exp.downloadLocation || "Pictures/Vignify",
      totalBytes: 2_850_000,
      downloadedBytes: 2_850_000,
      progressPct: 100,
      status: "completed",
      retryCount: 0,
      createdAt: exp.createdAt,
      updatedAt: exp.createdAt,
    });
  }

  return {
    queue: [...savedQueue, ...syncedCompletedJobs],
    storage,
    offlineNow: isDeviceOffline(),
  };
}

export async function enqueueDownloadJob(params: {
  assetId: string;
  assetType: Exclude<OwnedAssetCategory, "All">;
  title: string;
  imageUrl: string;
  destination: string;
  totalBytes?: number;
  simulateFailure?: boolean;
}): Promise<{
  ok: boolean;
  job: DownloadQueueItem;
  message: string;
}> {
  const totalBytes = Math.max(120_000, params.totalBytes ?? 3_200_000);
  const now = new Date().toISOString();
  const storage = await estimateDeviceStorageQuota();
  const capacityCheck = hasEnoughEstimatedStorage({
    requiredBytes: totalBytes,
    availableBytes: storage.availableBytes,
  });

  const baseJob: DownloadQueueItem = {
    id: `dl-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`,
    assetId: params.assetId,
    assetType: params.assetType,
    title: params.title,
    imageUrl: params.imageUrl,
    destination: params.destination,
    totalBytes,
    downloadedBytes: 0,
    progressPct: 0,
    status: "queued",
    retryCount: 0,
    createdAt: now,
    updatedAt: now,
  };

  if (!capacityCheck.sufficient) {
    const failedJob = transitionDownloadJobStatus(baseJob, "fail", {
      errorMessage: capacityCheck.warning,
    });
    upsertDownloadQueueItem(failedJob);
    return {
      ok: false,
      job: failedJob,
      message: capacityCheck.warning ?? "Insufficient device storage available.",
    };
  }

  if (isDeviceOffline() && !params.imageUrl.startsWith("/images/")) {
    const pausedJob = transitionDownloadJobStatus(baseJob, "pause");
    pausedJob.errorMessage = "Queued offline. Tap Resume once connection returns.";
    upsertDownloadQueueItem(pausedJob);
    return {
      ok: false,
      job: pausedJob,
      message: "Device is offline; download paused safely in queue.",
    };
  }

  const active = transitionDownloadJobStatus(baseJob, "start", { progressPct: 55 });
  upsertDownloadQueueItem(active);
  await new Promise((resolve) => window.setTimeout(resolve, 350));

  if (params.simulateFailure) {
    const failed = transitionDownloadJobStatus(active, "fail", {
      errorMessage: "Simulated CDN timeout — tap Retry to resume cleanly.",
    });
    upsertDownloadQueueItem(failed);
    return {
      ok: false,
      job: failed,
      message: failed.errorMessage ?? "Download failed.",
    };
  }

  const completed = transitionDownloadJobStatus(active, "complete");
  upsertDownloadQueueItem(completed);
  return {
    ok: true,
    job: completed,
    message: `Saved ${params.title} to ${params.destination}.`,
  };
}

export async function performDownloadQueueAction(params: {
  job: DownloadQueueItem;
  action: "pause" | "resume" | "cancel" | "retry" | "remove";
}): Promise<DownloadQueueItem[]> {
  if (params.action === "remove") {
    return removeDownloadQueueItem(params.job.id);
  }

  if (params.action === "resume" || params.action === "retry") {
    if (isDeviceOffline() && !params.job.imageUrl.startsWith("/images/")) {
      const failed = transitionDownloadJobStatus(params.job, "fail", {
        errorMessage: "Still offline. Reconnect before resuming.",
      });
      return upsertDownloadQueueItem(failed);
    }
    const restarted = transitionDownloadJobStatus(
      params.job,
      params.action === "retry" ? "retry" : "resume",
      { progressPct: Math.max(60, params.job.progressPct) },
    );
    upsertDownloadQueueItem(restarted);
    await new Promise((resolve) => window.setTimeout(resolve, 250));
    const completed = transitionDownloadJobStatus(restarted, "complete");
    return upsertDownloadQueueItem(completed);
  }

  const updated = transitionDownloadJobStatus(params.job, params.action);
  return upsertDownloadQueueItem(updated);
}

export function purgeCompletedAndFailedQueueItems(): DownloadQueueItem[] {
  return clearFinishedDownloadJobs();
}

export function resetAllDownloadQueueStorage(): DownloadQueueItem[] {
  saveDownloadQueue([]);
  return [];
}

export async function fetchOfflineContentInventory(
  userId?: string | null,
): Promise<OfflineContentInventory> {
  const [downloadsRes, storage] = await Promise.all([
    fetchUnifiedDownloadedItems(userId ?? null),
    estimateDeviceStorageQuota(),
  ]);
  const cacheEnvelope = getCachedDiscoveryFeed();

  return {
    downloadedItems: downloadsRes.items,
    cachedFeedItems: cacheEnvelope?.items ?? [],
    cacheUpdatedAt: cacheEnvelope?.cachedAt ?? null,
    cacheFreshLabel: cacheEnvelope
      ? `${
          isDiscoveryCacheFresh(cacheEnvelope.cachedAt) ? "Fresh" : "Stale"
        } · ${formatRelativeTimestamp(cacheEnvelope.cachedAt)}`
      : "No cached browse feed",
    storage,
    offlineNow: isDeviceOffline(),
  };
}

export function precacheStarterFeedForOffline(): number {
  setCachedDiscoveryFeed(CURATED_DISCOVERY_ITEMS);
  return CURATED_DISCOVERY_ITEMS.length;
}

export function purgeOfflineBrowseCache(): void {
  clearCachedDiscoveryFeed();
}

export async function probeNetworkConnectivity(): Promise<{
  reachable: boolean;
  latencyMs: number | null;
  detail: string;
}> {
  if (isDeviceOffline()) {
    return {
      reachable: false,
      latencyMs: null,
      detail: "Device reports offline (navigator.onLine === false).",
    };
  }

  const startedAt = Date.now();
  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 5000);
  try {
    const pingUrl = SYSTEM_STATUS_URL ?? "/";
    await fetch(pingUrl, {
      method: "HEAD",
      cache: "no-store",
      signal: controller.signal,
    });
    return {
      reachable: true,
      latencyMs: Math.max(1, Date.now() - startedAt),
      detail: `Connection verified (${Math.max(1, Date.now() - startedAt)} ms).`,
    };
  } catch {
    return {
      reachable: false,
      latencyMs: null,
      detail:
        "Network probe failed or timed out. Check Wi-Fi / Mobile Data and retry.",
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function fetchAppUpdateManifest(): Promise<AppUpdateManifest> {
  const installedVersion = await getInstalledAppVersion();
  const checkedAt = new Date().toISOString();

  if (UPDATE_MANIFEST_URL && !isDeviceOffline()) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 6000);
    try {
      const response = await fetch(UPDATE_MANIFEST_URL, {
        signal: controller.signal,
      });
      if (response.ok) {
        const data = (await response.json()) as {
          latestVersion?: string;
          minSupportedVersion?: string;
          releaseNotes?: string[];
          updateUrl?: string;
        };
        const latestVersion = data.latestVersion || installedVersion;
        const minSupportedVersion =
          data.minSupportedVersion || installedVersion;
        return {
          installedVersion,
          latestVersion,
          minSupportedVersion,
          status: evaluateUpdateRequirement({
            installedVersion,
            latestVersion,
            minSupportedVersion,
          }),
          releaseNotes:
            Array.isArray(data.releaseNotes) && data.releaseNotes.length > 0
              ? data.releaseNotes
              : ["Stability and Android compatibility updates."],
          updateUrl:
            data.updateUrl || "https://vignify.vercel.app/",
          checkedAt,
          sourceMode: "remote_manifest",
        };
      }
    } catch {
      /* fall back cleanly to installed build check */
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  return {
    installedVersion,
    latestVersion: installedVersion,
    minSupportedVersion: "1.0.0",
    status: evaluateUpdateRequirement({
      installedVersion,
      latestVersion: installedVersion,
      minSupportedVersion: "1.0.0",
    }),
    releaseNotes: [
      "Complete Phases 1–18 APK release (Payments, Credits, Community, Support & System Utilities).",
      "Scoped MediaStore gallery & audio exports for Android 10–16 without broad storage prompts.",
    ],
    updateUrl: "https://vignify.vercel.app/",
    checkedAt,
    sourceMode: "bundled_build_info",
  };
}

export async function fetchSystemMaintenanceStatus(): Promise<SystemMaintenanceState> {
  const checkedAt = new Date().toISOString();

  if (SYSTEM_STATUS_URL && !isDeviceOffline()) {
    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 5000);
    try {
      const response = await fetch(SYSTEM_STATUS_URL, {
        signal: controller.signal,
      });
      if (response.ok) {
        const data = (await response.json()) as {
          maintenance?: boolean;
          windowLabel?: string;
          estimatedRecoveryAt?: string;
          reason?: string;
          offlineAccessAllowed?: boolean;
        };
        return {
          isUnderMaintenance: Boolean(data.maintenance),
          windowLabel: data.windowLabel || "Scheduled Cloud Sync",
          estimatedRecoveryAt: data.estimatedRecoveryAt || "Shortly",
          reason:
            data.reason ||
            "Backend services are operating normally.",
          offlineAccessAllowed: data.offlineAccessAllowed ?? true,
          checkedAt,
          sourceMode: "remote_status",
        };
      }
    } catch {
      /* fall back cleanly */
    } finally {
      window.clearTimeout(timeoutId);
    }
  }

  const localPreview = getLocalMaintenanceOverride();
  return {
    isUnderMaintenance: localPreview,
    windowLabel: localPreview
      ? "Scheduled Database & CDN Upgrade (Simulated Preview)"
      : "All Cloud & Catalog Services Operational",
    estimatedRecoveryAt: localPreview ? "~15 minutes" : "Online now",
    reason: localPreview
      ? "Maintenance preview mode is enabled in System Diagnostics. Your downloaded wallpapers and offline cache remain usable."
      : "No active maintenance window detected on this device.",
    offlineAccessAllowed: true,
    checkedAt,
    sourceMode: "local_diagnostics",
  };
}

export function toggleMaintenancePreviewMode(enabled: boolean): void {
  setLocalMaintenanceOverride(enabled);
}

export async function inspectAndroidPermissionStates(): Promise<
  RuntimePermissionStatus[]
> {
  const isNative = isNativeAndroid();
  let notificationState: "granted" | "prompt" | "denied" = "prompt";

  try {
    if (
      typeof navigator !== "undefined" &&
      navigator.permissions &&
      typeof navigator.permissions.query === "function"
    ) {
      const res = await navigator.permissions.query({
        name: "notifications" as PermissionName,
      });
      if (res.state === "granted" || res.state === "denied") {
        notificationState = res.state;
      }
    } else if (
      typeof Notification !== "undefined" &&
      Notification.permission === "granted"
    ) {
      notificationState = "granted";
    } else if (
      typeof Notification !== "undefined" &&
      Notification.permission === "denied"
    ) {
      notificationState = "denied";
    }
  } catch {
    /* keep prompt fallback */
  }

  return ANDROID_PERMISSION_CATALOG.map((item) => {
    if (item.id === "internet" || item.id === "set_wallpaper") {
      return {
        ...item,
        status: "granted",
        statusLabel: isNative ? "Granted in Manifest" : "Active",
      };
    }
    if (item.id === "photo_picker") {
      return {
        ...item,
        status: "granted",
        statusLabel: "Scoped On-Demand",
      };
    }
    if (item.id === "notifications") {
      return {
        ...item,
        status: notificationState,
        statusLabel:
          notificationState === "granted"
            ? "Allowed"
            : notificationState === "denied"
              ? "Blocked (Use In-App Tab)"
              : "Prompt Optional",
      };
    }
    if (item.id === "write_external_storage") {
      return {
        ...item,
        status: "granted",
        statusLabel: isNative
          ? "Scoped MediaStore (API 29+) / Manifest <=28"
          : "Browser Download",
      };
    }
    return {
      ...item,
      status: "intent_gated",
      statusLabel: "System Settings Intent on Apply",
    };
  });
}
