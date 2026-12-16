import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_LIVE_WALLPAPERS,
  checkLiveWallpaperCompatibility,
  evaluateLiveWallpaperEntitlement,
  filterAndSortLiveWallpapers,
  getBatteryImpactGuidance,
  shouldPauseLivePlayback,
} from "./liveWallpaperModels.ts";

describe("liveWallpaperModels domain rules", () => {
  it("pauses live animation automatically when off-screen, backgrounded, or user paused", () => {
    assert.equal(
      shouldPauseLivePlayback({
        isVisibleInViewport: true,
        isAppForeground: true,
        isUserPaused: false,
      }),
      false,
    );
    assert.equal(
      shouldPauseLivePlayback({
        isVisibleInViewport: false,
        isAppForeground: true,
        isUserPaused: false,
      }),
      true,
    );
    assert.equal(
      shouldPauseLivePlayback({
        isVisibleInViewport: true,
        isAppForeground: false,
        isUserPaused: false,
      }),
      true,
    );
    assert.equal(
      shouldPauseLivePlayback({
        isVisibleInViewport: true,
        isAppForeground: true,
        isUserPaused: true,
      }),
      true,
    );
  });

  it("evaluates entitlement, compatibility, and battery guidance accurately", () => {
    const freeRes = evaluateLiveWallpaperEntitlement({
      isFree: true,
      priceInr: 0,
      isOwnedOrDownloaded: false,
    });
    assert.equal(freeRes.canDownloadDirect, true);
    assert.equal(freeRes.reason, "free_content");

    const lockedRes = evaluateLiveWallpaperEntitlement({
      isFree: false,
      priceInr: 89,
      creatorId: "creator-1",
      currentUserId: "viewer-2",
      isOwnedOrDownloaded: false,
    });
    assert.equal(lockedRes.canDownloadDirect, false);
    assert.equal(lockedRes.reason, "premium_locked");
    assert.equal(lockedRes.ctaLabel, "Unlock Live Wallpaper (₹89)");

    const dragon = CURATED_LIVE_WALLPAPERS.find(
      (i) => i.id === "lw-dragon-awakening",
    )!;
    assert.equal(
      checkLiveWallpaperCompatibility(dragon, "Xiaomi HyperOS").compatible,
      true,
    );
    assert.equal(
      checkLiveWallpaperCompatibility(dragon, "Pixel").compatible,
      false,
    );
    assert.ok(
      getBatteryImpactGuidance("Low (OLED)").summary.includes("Low Battery"),
    );
    assert.ok(
      getBatteryImpactGuidance("High (120Hz HDR)").summary.includes("120Hz"),
    );
  });

  it("filters live wallpapers by category, resolution, quality mode, pricing, and query", () => {
    const freeOledNature = filterAndSortLiveWallpapers(
      CURATED_LIVE_WALLPAPERS,
      {
        category: "Nature",
        resolution: "4K 60fps",
        qualityMode: "OLED Loop",
        deviceCompat: "all",
        pricing: "free",
        sort: "trending",
      },
    );
    assert.ok(freeOledNature.length > 0);
    assert.ok(
      freeOledNature.every(
        (item) =>
          item.isFree &&
          item.resolutionLabel === "4K 60fps" &&
          item.qualityMode === "OLED Loop",
      ),
    );

    const spaceSearch = filterAndSortLiveWallpapers(CURATED_LIVE_WALLPAPERS, {
      category: "All",
      resolution: "all",
      qualityMode: "all",
      deviceCompat: "all",
      pricing: "all",
      sort: "trending",
      query: "@spacecore",
    });
    assert.ok(spaceSearch.some((item) => item.id === "lw-space-explorer"));
  });
});
