import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_ICON_PACKS,
  evaluateIconPackEntitlement,
  filterAndSortIconPacks,
  formatIconCountLabel,
  getShapeBorderRadius,
  validateMissingIconRequest,
} from "./iconPackModels.ts";

describe("iconPackModels domain rules", () => {
  it("formats icon counts and resolves icon mask border radius", () => {
    assert.equal(formatIconCountLabel(3420), "3,420+ icons");
    assert.equal(formatIconCountLabel(0), "500+ icons");

    assert.equal(getShapeBorderRadius("circle"), "9999px");
    assert.equal(getShapeBorderRadius("squircle"), "26%");
    assert.equal(getShapeBorderRadius("teardrop"), "16px 16px 4px 16px");
  });

  it("evaluates icon pack entitlement rules across free, creator, and locked packs", () => {
    const freePack = evaluateIconPackEntitlement({
      isFree: true,
      priceInr: 0,
      isOwnedOrDownloaded: false,
    });
    assert.equal(freePack.canDownloadDirect, true);
    assert.equal(freePack.reason, "free_content");

    const creatorPack = evaluateIconPackEntitlement({
      isFree: false,
      priceInr: 99,
      creatorId: "creator-8",
      currentUserId: "creator-8",
      isOwnedOrDownloaded: false,
    });
    assert.equal(creatorPack.canDownloadDirect, true);
    assert.equal(creatorPack.reason, "creator_owned");

    const lockedPack = evaluateIconPackEntitlement({
      isFree: false,
      priceInr: 79,
      creatorId: "creator-8",
      currentUserId: "user-9",
      isOwnedOrDownloaded: false,
    });
    assert.equal(lockedPack.canDownloadDirect, false);
    assert.equal(lockedPack.reason, "premium_locked");
    assert.equal(lockedPack.ctaLabel, "Unlock Icons (₹79)");
  });

  it("validates missing icon app request name and optional Android package ID", () => {
    assert.equal(
      validateMissingIconRequest({ appName: "A", packageName: "" }).valid,
      false,
    );
    assert.equal(
      validateMissingIconRequest({
        appName: "Signal",
        packageName: "not a valid package",
      }).valid,
      false,
    );

    const validDefaultPkg = validateMissingIconRequest({
      appName: "Vignify Companion",
      packageName: "",
    });
    assert.equal(validDefaultPkg.valid, true);
    if (validDefaultPkg.valid) {
      assert.equal(validDefaultPkg.packageName, "com.requested.vignifycompanion");
    }

    const validExplicitPkg = validateMissingIconRequest({
      appName: "Signal",
      packageName: "org.thoughtcrime.securesms",
    });
    assert.equal(validExplicitPkg.valid, true);
  });

  it("filters icon packs accurately by style, shape, launcher, and pricing", () => {
    const minimalFree = filterAndSortIconPacks(CURATED_ICON_PACKS, {
      style: "Minimal",
      shape: "circle",
      launcher: "Niagara",
      pricing: "free",
      sort: "trending",
    });
    assert.equal(minimalFree.length, 1);
    assert.equal(minimalFree[0].id, "curated-icons-minimal-white");

    const zeroMatches = filterAndSortIconPacks(CURATED_ICON_PACKS, {
      style: "Anime",
      shape: "all",
      launcher: "all",
      pricing: "all",
      sort: "trending",
    });
    assert.equal(zeroMatches.length, 0);
  });
});
