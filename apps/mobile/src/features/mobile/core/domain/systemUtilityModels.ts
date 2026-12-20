import type { OwnedAssetCategory } from "./collectionsModels.ts";

export type DownloadJobStatus =
  | "queued"
  | "downloading"
  | "paused"
  | "completed"
  | "failed"
  | "canceled";

export type DownloadQueueItem = {
  id: string;
  assetId: string;
  assetType: Exclude<OwnedAssetCategory, "All">;
  title: string;
  imageUrl: string;
  destination: string;
  totalBytes: number;
  downloadedBytes: number;
  progressPct: number;
  status: DownloadJobStatus;
  errorMessage?: string;
  retryCount: number;
  createdAt: string;
  updatedAt: string;
};

export type AppUpdateStatusKind =
  | "up_to_date"
  | "update_available"
  | "forced_update_required";

export type AppUpdateManifest = {
  installedVersion: string;
  latestVersion: string;
  minSupportedVersion: string;
  status: AppUpdateStatusKind;
  releaseNotes: readonly string[];
  updateUrl: string;
  checkedAt: string;
  sourceMode: "remote_manifest" | "bundled_build_info";
};

export type SystemMaintenanceState = {
  isUnderMaintenance: boolean;
  windowLabel: string;
  estimatedRecoveryAt: string;
  reason: string;
  offlineAccessAllowed: boolean;
  checkedAt: string;
  sourceMode: "remote_status" | "local_diagnostics";
};

export type AndroidPermissionDescriptor = {
  id:
    | "internet"
    | "set_wallpaper"
    | "write_external_storage"
    | "write_settings"
    | "notifications"
    | "photo_picker";
  title: string;
  manifestName: string;
  scopeLabel: string;
  rationale: string;
  minMaxSdkNote: string;
  fallbackBehavior: string;
  requiresRuntimePrompt: boolean;
};

export const MAX_CONCURRENT_RETRY_ATTEMPTS = 4;

export const ANDROID_PERMISSION_CATALOG: readonly AndroidPermissionDescriptor[] = [
  {
    id: "internet",
    title: "Internet Access",
    manifestName: "android.permission.INTERNET",
    scopeLabel: "Normal (Granted at Install)",
    rationale: "Fetches live catalog updates, Supabase auth sessions, and media URLs.",
    minMaxSdkNote: "All Android versions (API 24+)",
    fallbackBehavior: "App switches cleanly to Offline Content & cached downloads.",
    requiresRuntimePrompt: false,
  },
  {
    id: "set_wallpaper",
    title: "Direct Wallpaper Apply",
    manifestName: "android.permission.SET_WALLPAPER",
    scopeLabel: "Normal (Granted at Install)",
    rationale: "Sets Home and Lock Screen wallpapers natively via WallpaperManager.",
    minMaxSdkNote: "All Android versions (API 24+)",
    fallbackBehavior: "Falls back to system ACTION_ATTACH_DATA / Photo Picker chooser.",
    requiresRuntimePrompt: false,
  },
  {
    id: "write_external_storage",
    title: "Legacy Gallery Export",
    manifestName: "android.permission.WRITE_EXTERNAL_STORAGE",
    scopeLabel: "Legacy Storage (Android 9 & Below)",
    rationale: "Saves wallpapers into Pictures/Vignify only on pre-Scoped-Storage devices.",
    minMaxSdkNote: "maxSdkVersion=28 (Android 10+ uses MediaStore automatically)",
    fallbackBehavior: "Modern Android saves cleanly without requiring storage permission.",
    requiresRuntimePrompt: true,
  },
  {
    id: "write_settings",
    title: "Modify System Audio Slot",
    manifestName: "android.settings.action.MANAGE_WRITE_SETTINGS",
    scopeLabel: "Optional Special Access",
    rationale: "Lets Android apply an exported ringtone, alarm, or notification sound directly.",
    minMaxSdkNote: "Android 6.0+ intent chooser",
    fallbackBehavior: "Exports WAV directly to Music/Vignify so you can pick it manually.",
    requiresRuntimePrompt: true,
  },
  {
    id: "notifications",
    title: "Moderation & Order Alerts",
    manifestName: "POST_NOTIFICATIONS / Web Notification API",
    scopeLabel: "Optional Alert Permission",
    rationale: "Notifies on creator review decisions and AI Studio background completions.",
    minMaxSdkNote: "Optional (in-app Notifications tab remains active even if denied)",
    fallbackBehavior: "All updates remain readable inside the Notifications screen.",
    requiresRuntimePrompt: true,
  },
  {
    id: "photo_picker",
    title: "Scoped Media Upload Picker",
    manifestName: "System File & Photo Picker",
    scopeLabel: "Privacy-Preserving Zero-Gallery Permission",
    rationale: "Shares only the exact image or audio file you choose when uploading or editing your avatar.",
    minMaxSdkNote: "Android Photo Picker / File Input (API 24+)",
    fallbackBehavior: "Never requests broad background access to your entire camera roll.",
    requiresRuntimePrompt: false,
  },
];

export function formatStorageBytes(bytes: number): string {
  if (!Number.isFinite(bytes) || bytes <= 0) return "0 B";
  if (bytes < 1024) return `${Math.round(bytes)} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${kb.toFixed(1)} KB`;
  const mb = kb / 1024;
  if (mb < 1024) return `${mb.toFixed(2)} MB`;
  return `${(mb / 1024).toFixed(2)} GB`;
}

export function calculateRetryBackoffMs(attemptIndex: number): number {
  const safeAttempt = Math.max(0, Math.min(6, Math.floor(attemptIndex)));
  return Math.min(30000, 1000 * 2 ** safeAttempt);
}

export function parseSemverTuple(rawVersion: string): [number, number, number] {
  const core = rawVersion.split("+")[0]?.split("-")[0]?.trim() ?? "0.0.0";
  const parts = core.split(".").map((n) => {
    const parsed = Number.parseInt(n, 10);
    return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
  });
  return [parts[0] ?? 0, parts[1] ?? 0, parts[2] ?? 0];
}

export function compareSemverVersions(a: string, b: string): -1 | 0 | 1 {
  const pa = parseSemverTuple(a);
  const pb = parseSemverTuple(b);
  for (let i = 0; i < 3; i++) {
    if (pa[i] < pb[i]) return -1;
    if (pa[i] > pb[i]) return 1;
  }
  return 0;
}

export function evaluateUpdateRequirement(params: {
  installedVersion: string;
  latestVersion: string;
  minSupportedVersion: string;
}): AppUpdateStatusKind {
  if (
    compareSemverVersions(
      params.installedVersion,
      params.minSupportedVersion,
    ) < 0
  ) {
    return "forced_update_required";
  }
  if (compareSemverVersions(params.installedVersion, params.latestVersion) < 0) {
    return "update_available";
  }
  return "up_to_date";
}

export function hasEnoughEstimatedStorage(params: {
  requiredBytes: number;
  availableBytes: number | null;
}): { sufficient: boolean; warning?: string } {
  if (params.availableBytes === null || !Number.isFinite(params.availableBytes)) {
    return { sufficient: true };
  }
  const reserveMarginBytes = 10 * 1024 * 1024;
  if (params.availableBytes < params.requiredBytes + reserveMarginBytes) {
    return {
      sufficient: false,
      warning: `Low device storage: ${formatStorageBytes(
        params.availableBytes,
      )} free. Clear cached items or free space before downloading ${formatStorageBytes(
        params.requiredBytes,
      )}.`,
    };
  }
  return { sufficient: true };
}

export function transitionDownloadJobStatus(
  job: DownloadQueueItem,
  action: "start" | "pause" | "resume" | "complete" | "fail" | "cancel" | "retry",
  meta?: { errorMessage?: string; progressPct?: number; nowIso?: string },
): DownloadQueueItem {
  const nowIso = meta?.nowIso ?? new Date().toISOString();
  const clampPct = (pct: number) => Math.max(0, Math.min(100, Math.round(pct)));

  switch (action) {
    case "start":
    case "resume": {
      const nextPct = clampPct(meta?.progressPct ?? Math.max(job.progressPct, 35));
      return {
        ...job,
        status: "downloading",
        progressPct: nextPct,
        downloadedBytes: Math.round((job.totalBytes * nextPct) / 100),
        errorMessage: undefined,
        updatedAt: nowIso,
      };
    }
    case "pause":
      if (job.status === "completed") return job;
      return {
        ...job,
        status: "paused",
        updatedAt: nowIso,
      };
    case "complete":
      return {
        ...job,
        status: "completed",
        progressPct: 100,
        downloadedBytes: job.totalBytes,
        errorMessage: undefined,
        updatedAt: nowIso,
      };
    case "fail":
      return {
        ...job,
        status: "failed",
        errorMessage:
          meta?.errorMessage?.trim() ||
          "Network connection interrupted during file transfer.",
        updatedAt: nowIso,
      };
    case "cancel":
      if (job.status === "completed") return job;
      return {
        ...job,
        status: "canceled",
        downloadedBytes: 0,
        progressPct: 0,
        errorMessage: undefined,
        updatedAt: nowIso,
      };
    case "retry":
      return {
        ...job,
        status: "queued",
        errorMessage: undefined,
        retryCount: Math.min(MAX_CONCURRENT_RETRY_ATTEMPTS, job.retryCount + 1),
        updatedAt: nowIso,
      };
  }
}

export function recoverInterruptedDownloadJobs(
  jobs: readonly DownloadQueueItem[],
  nowIso = new Date().toISOString(),
): DownloadQueueItem[] {
  return jobs.map((job) =>
    job.status === "downloading"
      ? {
          ...job,
          status: "paused",
          errorMessage:
            "Interrupted when app closed or network dropped. Tap Resume to finish safely.",
          updatedAt: nowIso,
        }
      : job,
  );
}

export function summarizeDownloadQueue(jobs: readonly DownloadQueueItem[]): {
  activeCount: number;
  pausedOrFailedCount: number;
  completedCount: number;
  totalBytesStored: number;
} {
  let activeCount = 0;
  let pausedOrFailedCount = 0;
  let completedCount = 0;
  let totalBytesStored = 0;

  for (const job of jobs) {
    if (job.status === "queued" || job.status === "downloading") {
      activeCount += 1;
    } else if (job.status === "paused" || job.status === "failed") {
      pausedOrFailedCount += 1;
    } else if (job.status === "completed") {
      completedCount += 1;
    }
    totalBytesStored += job.downloadedBytes;
  }

  return {
    activeCount,
    pausedOrFailedCount,
    completedCount,
    totalBytesStored,
  };
}
