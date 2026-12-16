import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_THEME_CATALOG,
  evaluateThemeEntitlement,
  extractMinimumAndroidMajor,
  filterAndSortThemes,
  formatPackageSize,
  isAndroidVersionCompatible,
  verifyManifestIntegrity,
} from "./themeModels.ts";

describe("themeModels domain rules", () => {
  it("parses minimum Android version and checks OS compatibility", () => {
    assert.equal(extractMinimumAndroidMajor("Android 13+"), 13);
    assert.equal(extractMinimumAndroidMajor("HyperOS Android 14"), 14);
    assert.equal(extractMinimumAndroidMajor("Unknown"), 12);

    assert.equal(isAndroidVersionCompatible("Android 13+", 14), true);
    assert.equal(isAndroidVersionCompatible("Android 13+", 13), true);
    assert.equal(isAndroidVersionCompatible("Android 14+", 12), false);
  });

  it("formats theme package sizes consistently", () => {
    assert.equal(formatPackageSize(512 * 1024), "512 KB");
    assert.equal(formatPackageSize(18.4 * 1024 * 1024), "18.4 MB");
    assert.equal(formatPackageSize(null), "15.2 MB");
  });

  it("validates VignitiThemeV1 manifest integrity", () => {
    const validTheme = CURATED_THEME_CATALOG.find((t) => Boolean(t.themeJson));
    assert.ok(validTheme?.themeJson);
    assert.equal(verifyManifestIntegrity(validTheme.themeJson).valid, true);

    assert.equal(verifyManifestIntegrity(null).valid, false);
    assert.equal(
      verifyManifestIntegrity({
        ...validTheme.themeJson,
        name: "  ",
      }).valid,
      false,
    );
    assert.equal(
      verifyManifestIntegrity({
        ...validTheme.themeJson,
        colors: { ...validTheme.themeJson.colors, accent: "" },
      }).valid,
      false,
    );
  });

  it("evaluates theme entitlement states for free, creator, downloaded, and locked packs", () => {
    const freeRes = evaluateThemeEntitlement({
      isFree: true,
      priceInr: 0,
      isOwnedOrDownloaded: false,
    });
    assert.equal(freeRes.canDownloadDirect, true);
    assert.equal(freeRes.reason, "free_content");

    const creatorRes = evaluateThemeEntitlement({
      isFree: false,
      priceInr: 79,
      creatorId: "creator-1",
      currentUserId: "creator-1",
      isOwnedOrDownloaded: false,
    });
    assert.equal(creatorRes.canDownloadDirect, true);
    assert.equal(creatorRes.reason, "creator_owned");

    const lockedRes = evaluateThemeEntitlement({
      isFree: false,
      priceInr: 69,
      creatorId: "creator-1",
      currentUserId: "buyer-2",
      isOwnedOrDownloaded: false,
    });
    assert.equal(lockedRes.canDownloadDirect, false);
    assert.equal(lockedRes.reason, "premium_locked");
    assert.equal(lockedRes.ctaLabel, "Unlock Theme (₹69)");
  });

  it("filters and sorts themes by platform, brand, Android version, and pricing", () => {
    const freeSamsungThemes = filterAndSortThemes(CURATED_THEME_CATALOG, {
      platform: "All",
      brand: "samsung",
      androidVersion: "14",
      pricing: "free",
      sort: "trending",
    });
    assert.ok(freeSamsungThemes.length >= 1);
    assert.ok(
      freeSamsungThemes.every(
        (t) => t.isFree && t.supportedBrands.includes("samsung"),
      ),
    );

    const oldAndroidOnly = filterAndSortThemes(CURATED_THEME_CATALOG, {
      platform: "MIUI / HyperOS",
      brand: "all",
      androidVersion: "12",
      pricing: "all",
      sort: "trending",
    });
    assert.ok(
      oldAndroidOnly.every(
        (t) => extractMinimumAndroidMajor(t.minAndroidVersion) <= 12,
      ),
    );
  });
});
