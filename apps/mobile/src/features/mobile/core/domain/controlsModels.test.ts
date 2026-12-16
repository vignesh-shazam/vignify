import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_CONTROL_PACKS,
  buildControlPresetManifestJson,
  checkControlCompatibility,
  createDefaultControlConfig,
  evaluateControlEntitlement,
  filterAndSortControlPacks,
  validateControlConfig,
} from "./controlsModels.ts";

describe("controlsModels domain rules", () => {
  it("validates control configuration hex, blur bounds, and tile count limits", () => {
    const basePack = CURATED_CONTROL_PACKS[0];
    const defaults = createDefaultControlConfig(basePack);

    const validRes = validateControlConfig({
      ...defaults,
      accentHex: " #22D3EE ",
      blurIntensityPercent: 145,
      enabledTiles: ["Wi-Fi", "Bluetooth", "Wi-Fi", "Torch"],
    });
    assert.equal(validRes.valid, true);
    assert.equal(validRes.normalized.accentHex, "#22d3ee");
    assert.equal(validRes.normalized.blurIntensityPercent, 100);
    assert.deepEqual(validRes.normalized.enabledTiles, [
      "Wi-Fi",
      "Bluetooth",
      "Torch",
    ]);

    const badHex = validateControlConfig({
      ...defaults,
      accentHex: "cyan",
    });
    assert.equal(badHex.valid, false);

    const tooFewTiles = validateControlConfig({
      ...defaults,
      enabledTiles: ["Wi-Fi"],
    });
    assert.equal(tooFewTiles.valid, false);
    assert.ok(tooFewTiles.error?.includes("between 2 and 8"));
  });

  it("evaluates entitlement and discloses Android version & privileged limitations", () => {
    assert.equal(
      evaluateControlEntitlement({
        isFree: true,
        priceInr: 0,
        isOwnedOrExported: false,
      }).reason,
      "free_content",
    );

    const locked = evaluateControlEntitlement({
      isFree: false,
      priceInr: 79,
      creatorId: "creator-3",
      currentUserId: "user-8",
      isOwnedOrExported: false,
    });
    assert.equal(locked.canExportDirect, false);
    assert.equal(locked.reason, "premium_locked");
    assert.equal(locked.ctaLabel, "Unlock Pack (₹79)");

    const samsungPack = CURATED_CONTROL_PACKS.find(
      (c) => c.id === "ctrl-elegant-controls",
    )!;
    const oldAndroidCheck = checkControlCompatibility(samsungPack, 11, "Samsung");
    assert.equal(oldAndroidCheck.compatible, false);
    assert.equal(oldAndroidCheck.requiresPrivilegedNotice, true);

    const modernSamsungCheck = checkControlCompatibility(
      samsungPack,
      15,
      "Samsung",
    );
    assert.equal(modernSamsungCheck.compatible, true);
    assert.equal(modernSamsungCheck.requiresPrivilegedNotice, true);
  });

  it("filters control packs accurately and generates preset export manifests", () => {
    const xiaomiFreeNeon = filterAndSortControlPacks(CURATED_CONTROL_PACKS, {
      category: "Neon",
      style: "Neon",
      shape: "all",
      deviceTarget: "Xiaomi",
      pricing: "free",
      sort: "trending",
    });
    assert.ok(xiaomiFreeNeon.length > 0);
    assert.ok(
      xiaomiFreeNeon.every(
        (p) => p.isFree && p.controlStyle === "Neon" && p.deviceTarget === "Xiaomi",
      ),
    );

    const basePack = CURATED_CONTROL_PACKS[0];
    const cfg = createDefaultControlConfig(basePack);
    const jsonText = buildControlPresetManifestJson(basePack, cfg, "u-45");
    const parsed = JSON.parse(jsonText) as {
      schema: string;
      pack: { id: string; privilegeLevel: string };
      configuration: { shape: string };
    };
    assert.equal(parsed.schema, "vignify.controls.preset.v1");
    assert.equal(parsed.pack.id, basePack.id);
    assert.equal(parsed.pack.privilegeLevel, basePack.privilegeLevel);
    assert.equal(parsed.configuration.shape, cfg.shape);
  });
});
