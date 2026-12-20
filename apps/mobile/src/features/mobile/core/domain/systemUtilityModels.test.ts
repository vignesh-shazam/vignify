import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  ANDROID_PERMISSION_CATALOG,
  calculateRetryBackoffMs,
  compareSemverVersions,
  evaluateUpdateRequirement,
  formatStorageBytes,
  hasEnoughEstimatedStorage,
  recoverInterruptedDownloadJobs,
  summarizeDownloadQueue,
  transitionDownloadJobStatus,
  type DownloadQueueItem,
} from "./systemUtilityModels.ts";

function makeSampleJob(
  overrides: Partial<DownloadQueueItem> = {},
): DownloadQueueItem {
  return {
    id: "dl-test-1",
    assetId: "wp-sunset-4k",
    assetType: "Wallpaper",
    title: "Sunset Peaks 4K",
    imageUrl: "/images/vignify/wall-sunset.jpg",
    destination: "Pictures/Vignify",
    totalBytes: 4_000_000,
    downloadedBytes: 0,
    progressPct: 0,
    status: "queued",
    retryCount: 0,
    createdAt: "2026-12-20T00:00:00.000Z",
    updatedAt: "2026-12-20T00:00:00.000Z",
    ...overrides,
  };
}

describe("systemUtilityModels domain rules", () => {
  it("formats storage bytes cleanly and enforces low-storage reserve checks", () => {
    assert.equal(formatStorageBytes(0), "0 B");
    assert.equal(formatStorageBytes(512), "512 B");
    assert.equal(formatStorageBytes(1024 * 1024 * 2), "2.00 MB");

    const low = hasEnoughEstimatedStorage({
      requiredBytes: 5_000_000,
      availableBytes: 8_000_000,
    });
    assert.equal(low.sufficient, false);
    assert.ok(low.warning?.includes("Low device storage"));

    const ok = hasEnoughEstimatedStorage({
      requiredBytes: 5_000_000,
      availableBytes: 50_000_000,
    });
    assert.equal(ok.sufficient, true);
  });

  it("handles queue pause, resume, retry, completion, and interrupted job recovery", () => {
    const started = transitionDownloadJobStatus(makeSampleJob(), "start", {
      progressPct: 40,
    });
    assert.equal(started.status, "downloading");
    assert.equal(started.downloadedBytes, 1_600_000);

    const recovered = recoverInterruptedDownloadJobs([started]);
    assert.equal(recovered[0]?.status, "paused");
    assert.ok(recovered[0]?.errorMessage?.includes("Interrupted"));

    const retried = transitionDownloadJobStatus(recovered[0]!, "retry");
    assert.equal(retried.status, "queued");
    assert.equal(retried.retryCount, 1);

    const completed = transitionDownloadJobStatus(retried, "complete");
    assert.equal(completed.status, "completed");
    assert.equal(completed.progressPct, 100);
    assert.equal(completed.downloadedBytes, completed.totalBytes);

    const summary = summarizeDownloadQueue([started, completed]);
    assert.equal(summary.activeCount, 1);
    assert.equal(summary.completedCount, 1);
    assert.equal(summary.totalBytesStored, 5_600_000);
  });

  it("computes bounded exponential backoff, semver comparisons, and update enforcement", () => {
    assert.equal(calculateRetryBackoffMs(0), 1000);
    assert.equal(calculateRetryBackoffMs(1), 2000);
    assert.equal(calculateRetryBackoffMs(2), 4000);
    assert.equal(calculateRetryBackoffMs(6), 30000);

    assert.equal(compareSemverVersions("1.1+2", "1.1.0"), 0);
    assert.equal(compareSemverVersions("1.0.9", "1.1.0"), -1);
    assert.equal(compareSemverVersions("2.0.0", "1.9.5"), 1);

    assert.equal(
      evaluateUpdateRequirement({
        installedVersion: "1.0.0",
        latestVersion: "1.2.0",
        minSupportedVersion: "1.1.0",
      }),
      "forced_update_required",
    );
    assert.equal(
      evaluateUpdateRequirement({
        installedVersion: "1.1.0+2",
        latestVersion: "1.2.0",
        minSupportedVersion: "1.0.0",
      }),
      "update_available",
    );
    assert.equal(
      evaluateUpdateRequirement({
        installedVersion: "1.2.0",
        latestVersion: "1.2.0",
        minSupportedVersion: "1.0.0",
      }),
      "up_to_date",
    );

    assert.ok(ANDROID_PERMISSION_CATALOG.length >= 6);
  });
});
