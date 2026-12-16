import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  EXTRA_CURATED_WALLPAPERS,
  evaluateWallpaperEntitlement,
  filterAndSortWallpapers,
  computeAspectRatioLabel,
  formatFileSizeBytes,
  formatInrPrice,
  inferOrientationFromResolution,
  matchesResolutionBucket,
  parseResolutionDimensions,
  validateContentReportInput,
} from "./wallpaperModels.ts";
import { CURATED_DISCOVERY_ITEMS } from "./discoveryModels.ts";

describe("wallpaperModels domain rules", () => {
  it("parses resolution strings and computes orientation & aspect ratios", () => {
    assert.deepEqual(parseResolutionDimensions("2160x3840"), {
      width: 2160,
      height: 3840,
    });
    assert.deepEqual(parseResolutionDimensions("1440 X 3200"), {
      width: 1440,
      height: 3200,
    });
    assert.equal(parseResolutionDimensions("4K Ultra"), null);

    assert.equal(inferOrientationFromResolution("2160x3840"), "portrait");
    assert.equal(inferOrientationFromResolution("3840x2160"), "landscape");
    assert.equal(inferOrientationFromResolution("2048x2048"), "square");

    assert.equal(computeAspectRatioLabel("2160x3840"), "9:16 · Portrait");
    assert.equal(computeAspectRatioLabel("1080x1080"), "1:1 · Square");
    assert.equal(computeAspectRatioLabel(undefined), "9:20 · Mobile Portrait");
  });

  it("formats INR pricing and file sizes safely", () => {
    assert.equal(formatInrPrice(true, 0), "Free");
    assert.equal(formatInrPrice(false, 79), "₹79");
    assert.equal(formatInrPrice(false, 0), "Free");

    assert.equal(formatFileSizeBytes(850), "850 B");
    assert.equal(formatFileSizeBytes(512 * 1024), "512 KB");
    assert.equal(formatFileSizeBytes(4.25 * 1024 * 1024), "4.3 MB");
    assert.equal(formatFileSizeBytes(null), "~3.8 MB (High-Res JPEG)");
  });

  it("matches resolution buckets and filters wallpapers by style, orientation, and pricing", () => {
    assert.equal(matchesResolutionBucket("2160x3840", "4k"), true);
    assert.equal(matchesResolutionBucket("1440x3200", "4k"), false);
    assert.equal(matchesResolutionBucket("1440x3200", "qhd"), true);
    assert.equal(matchesResolutionBucket("1080x2400", "fhd"), true);

    const pool = [
      ...CURATED_DISCOVERY_ITEMS.filter((i) => i.categorySlug === "wallpapers"),
      ...EXTRA_CURATED_WALLPAPERS,
    ];
    const natureFree = filterAndSortWallpapers(pool, {
      style: "Nature",
      resolution: "4k",
      orientation: "portrait",
      pricing: "free",
      sort: "trending",
    });
    assert.ok(natureFree.length >= 1);
    assert.ok(natureFree.every((item) => item.isFree && item.style === "Nature"));

    const emptyCheck = filterAndSortWallpapers(pool, {
      style: "All",
      resolution: "all",
      orientation: "landscape",
      pricing: "all",
      sort: "trending",
    });
    assert.equal(emptyCheck.length, 0);
  });

  it("evaluates entitlement rules for free, creator, downloaded, and premium locked wallpapers", () => {
    const freeRes = evaluateWallpaperEntitlement({
      isFree: true,
      priceInr: 0,
      isOwnedOrDownloaded: false,
    });
    assert.equal(freeRes.canDownloadDirect, true);
    assert.equal(freeRes.reason, "free_content");

    const creatorRes = evaluateWallpaperEntitlement({
      isFree: false,
      priceInr: 99,
      creatorId: "user-123",
      currentUserId: "user-123",
      isOwnedOrDownloaded: false,
    });
    assert.equal(creatorRes.canDownloadDirect, true);
    assert.equal(creatorRes.reason, "creator_owned");

    const ownedRes = evaluateWallpaperEntitlement({
      isFree: false,
      priceInr: 49,
      creatorId: "creator-9",
      currentUserId: "buyer-1",
      isOwnedOrDownloaded: true,
    });
    assert.equal(ownedRes.canDownloadDirect, true);
    assert.equal(ownedRes.reason, "purchased");

    const lockedRes = evaluateWallpaperEntitlement({
      isFree: false,
      priceInr: 79,
      creatorId: "creator-9",
      currentUserId: "buyer-1",
      isOwnedOrDownloaded: false,
    });
    assert.equal(lockedRes.canDownloadDirect, false);
    assert.equal(lockedRes.reason, "premium_locked");
    assert.equal(lockedRes.ctaLabel, "Unlock for ₹79");
  });

  it("validates moderation report payload limits", () => {
    const emptyReason = validateContentReportInput({
      reason: "   ",
      details: "Test",
    });
    assert.equal(emptyReason.valid, false);

    const tooLongDetails = validateContentReportInput({
      reason: "Copyright / Ownership",
      details: "x".repeat(1001),
    });
    assert.equal(tooLongDetails.valid, false);

    const validReport = validateContentReportInput({
      reason: "Copyright / Ownership",
      details: "Original creator attribution missing.",
    });
    assert.equal(validReport.valid, true);
  });
});
