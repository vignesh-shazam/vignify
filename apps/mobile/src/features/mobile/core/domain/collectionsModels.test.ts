import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  canPerformOwnedAssetAction,
  deduplicateAndMergeOwnedAssets,
  filterOwnedAssets,
  formatInrCurrency,
  mapCategorySlugToAssetType,
  validateCollectionFolderInput,
  validateUploadDraftInput,
  type UnifiedOwnedAsset,
} from "./collectionsModels.ts";

describe("collectionsModels domain rules", () => {
  it("deduplicates by asset ID and revokes actions on refunded or revoked purchases", () => {
    const uploaded: UnifiedOwnedAsset[] = [
      {
        id: "asset-1",
        assetType: "Wallpaper",
        categorySlug: "wallpapers",
        title: "Aurora Ridge",
        subtitle: "Uploaded Wallpaper",
        imageUrl: "/img1.jpg",
        source: "uploaded",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: 49,
        createdAt: "2026-12-10T10:00:00.000Z",
        isDownloaded: false,
        likesCount: 12,
        downloadsCount: 40,
      },
    ];

    const purchased: UnifiedOwnedAsset[] = [
      {
        id: "asset-1", // duplicate of uploaded creator item
        assetType: "Wallpaper",
        categorySlug: "wallpapers",
        title: "Aurora Ridge Duplicate",
        subtitle: "Purchased",
        imageUrl: "/img1.jpg",
        source: "purchased",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: 49,
        createdAt: "2026-12-11T10:00:00.000Z",
        isDownloaded: false,
        likesCount: 12,
        downloadsCount: 40,
      },
      {
        id: "asset-2",
        assetType: "Theme",
        categorySlug: "themes",
        title: "Glass Pro Theme",
        subtitle: "Order ORD-101 · PAID",
        imageUrl: "/img2.jpg",
        source: "purchased",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: 99,
        orderId: "ORD-101",
        createdAt: "2026-12-12T10:00:00.000Z",
        isDownloaded: false,
        likesCount: 30,
        downloadsCount: 80,
      },
      {
        id: "asset-3",
        assetType: "Widget",
        categorySlug: "widgets",
        title: "Refunded Weather Widget",
        subtitle: "Order ORD-102 · REFUNDED",
        imageUrl: "/img3.jpg",
        source: "purchased",
        entitlementStatus: "refunded",
        isActionable: false,
        priceInr: 69,
        orderId: "ORD-102",
        createdAt: "2026-12-13T10:00:00.000Z",
        isDownloaded: true,
        likesCount: 5,
        downloadsCount: 15,
      },
    ];

    const downloadedMap = new Map<string, string>([
      ["asset-1", "Pictures/Vignify/aurora.jpg"],
      ["asset-3", "Downloads/weather.json"],
    ]);

    const merged = deduplicateAndMergeOwnedAssets(
      uploaded,
      purchased,
      downloadedMap,
    );

    assert.equal(merged.length, 3);
    const asset1 = merged.find((a) => a.id === "asset-1")!;
    assert.equal(asset1.source, "uploaded");
    assert.equal(asset1.isDownloaded, true);
    assert.equal(asset1.isActionable, true);

    const asset3 = merged.find((a) => a.id === "asset-3")!;
    assert.equal(asset3.isActionable, false);
    assert.equal(asset3.isDownloaded, false);

    assert.equal(
      canPerformOwnedAssetAction({ source: "purchased", entitlementStatus: "revoked" }).allowed,
      false,
    );
    assert.equal(
      canPerformOwnedAssetAction({ source: "purchased", entitlementStatus: "paid" }).allowed,
      true,
    );
  });

  it("filters owned assets by source, type, revoked visibility, and search query", () => {
    const sample: UnifiedOwnedAsset[] = [
      {
        id: "u1",
        assetType: "Ringtone",
        categorySlug: "ringtones",
        title: "Cyber Synth",
        subtitle: "Uploaded Ringtone",
        imageUrl: "/r1.jpg",
        source: "uploaded",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: 0,
        createdAt: "2026-12-14T10:00:00.000Z",
        isDownloaded: false,
        likesCount: 0,
        downloadsCount: 0,
      },
      {
        id: "p1",
        assetType: "Icons",
        categorySlug: "icon-packs",
        title: "Revoked Pack",
        subtitle: "Revoked",
        imageUrl: "/i1.jpg",
        source: "purchased",
        entitlementStatus: "revoked",
        isActionable: false,
        priceInr: 79,
        createdAt: "2026-12-14T11:00:00.000Z",
        isDownloaded: false,
        likesCount: 0,
        downloadsCount: 0,
      },
    ];

    const activeOnly = filterOwnedAssets(sample, {
      source: "all",
      assetType: "All",
      query: "",
      includeRevoked: false,
    });
    assert.equal(activeOnly.length, 1);
    assert.equal(activeOnly[0]?.id, "u1");

    const searchUploaded = filterOwnedAssets(sample, {
      source: "uploaded",
      assetType: "Ringtone",
      query: "synth",
      includeRevoked: true,
    });
    assert.equal(searchUploaded.length, 1);
  });

  it("validates collection folder inputs, upload drafts, INR formatting, and category mapping", () => {
    assert.equal(
      validateCollectionFolderInput({ title: "  ", description: "" }).valid,
      false,
    );
    const validFolder = validateCollectionFolderInput({
      title: "  AMOLED Setups  ",
      description: "Night theme packs",
    });
    assert.equal(validFolder.valid, true);
    assert.equal(validFolder.cleanTitle, "AMOLED Setups");

    assert.equal(
      validateUploadDraftInput({
        title: "OK",
        category: "Theme",
        description: "",
        isFree: false,
        priceInr: 2,
      }).valid,
      false,
    );
    assert.equal(
      validateUploadDraftInput({
        title: "Midnight AMOLED Pack",
        category: "Theme",
        description: "Crisp dark palette",
        isFree: false,
        priceInr: 49,
      }).valid,
      true,
    );

    assert.equal(formatInrCurrency(0), "Free");
    assert.equal(formatInrCurrency(1499), "₹1,499");
    assert.equal(mapCategorySlugToAssetType("live-wallpapers"), "Live Wallpaper");
    assert.equal(mapCategorySlugToAssetType("controls"), "Controls");
  });
});
