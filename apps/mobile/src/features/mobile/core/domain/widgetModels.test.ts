import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_WIDGET_ITEMS,
  buildWidgetPresetExportJson,
  checkWidgetLauncherCompatibility,
  createDefaultWidgetConfig,
  evaluateWidgetEntitlement,
  filterAndSortWidgets,
  validateWidgetConfig,
} from "./widgetModels.ts";

describe("widgetModels domain rules", () => {
  it("validates widget customization bounds and rejects overly long labels", () => {
    const baseWidget = CURATED_WIDGET_ITEMS[0];
    const defaults = createDefaultWidgetConfig(baseWidget);

    const validResult = validateWidgetConfig({
      ...defaults,
      glassOpacityPercent: 140,
      cornerRadiusPx: 4,
      customLabel: "  Vignify Clock Studio  ",
    });
    assert.equal(validResult.valid, true);
    assert.equal(validResult.normalized.glassOpacityPercent, 100);
    assert.equal(validResult.normalized.cornerRadiusPx, 8);
    assert.equal(validResult.normalized.customLabel, "Vignify Clock Studio");

    const invalidLabel = validateWidgetConfig({
      ...defaults,
      customLabel: "This label is deliberately longer than thirty two chars",
    });
    assert.equal(invalidLabel.valid, false);
    assert.ok(invalidLabel.error?.includes("32"));
  });

  it("evaluates widget entitlement across free, creator, exported, and locked items", () => {
    assert.equal(
      evaluateWidgetEntitlement({
        isFree: true,
        priceInr: 0,
        isOwnedOrExported: false,
      }).reason,
      "free_content",
    );

    assert.equal(
      evaluateWidgetEntitlement({
        isFree: false,
        priceInr: 69,
        creatorId: "creator-7",
        currentUserId: "creator-7",
        isOwnedOrExported: false,
      }).reason,
      "creator_owned",
    );

    assert.equal(
      evaluateWidgetEntitlement({
        isFree: false,
        priceInr: 69,
        creatorId: "creator-7",
        currentUserId: "buyer-3",
        isOwnedOrExported: true,
      }).reason,
      "purchased",
    );

    const locked = evaluateWidgetEntitlement({
      isFree: false,
      priceInr: 69,
      creatorId: "creator-7",
      currentUserId: "buyer-3",
      isOwnedOrExported: false,
    });
    assert.equal(locked.canExportDirect, false);
    assert.equal(locked.reason, "premium_locked");
    assert.equal(locked.ctaLabel, "Unlock Widget (₹69)");
  });

  it("filters widgets by category, grid size, style, pricing, and search query", () => {
    const freeClocks = filterAndSortWidgets(CURATED_WIDGET_ITEMS, {
      category: "Clock",
      style: "all",
      size: "4x2",
      androidCompat: "all",
      pricing: "free",
      sort: "trending",
    });
    assert.ok(freeClocks.length > 0);
    assert.ok(freeClocks.every((item) => item.isFree && item.tags.includes("Clock")));

    const fourByOneItems = filterAndSortWidgets(CURATED_WIDGET_ITEMS, {
      category: "All",
      style: "all",
      size: "4x1",
      androidCompat: "all",
      pricing: "all",
      sort: "trending",
    });
    assert.ok(fourByOneItems.some((item) => item.id === "wdg-quick-controls"));
    assert.ok(
      fourByOneItems.every(
        (item) =>
          item.defaultSize === "4x1" || item.supportedSizes.includes("4x1"),
      ),
    );

    const searched = filterAndSortWidgets(CURATED_WIDGET_ITEMS, {
      category: "All",
      style: "all",
      size: "all",
      androidCompat: "all",
      pricing: "all",
      sort: "trending",
      query: "@musicwidgets",
    });
    assert.equal(searched[0]?.id, "wdg-music-player");
  });

  it("checks launcher compatibility and generates valid widget preset export JSON", () => {
    const compatOk = checkWidgetLauncherCompatibility(
      "HyperOS / Android 14+",
      "HyperOS",
    );
    assert.equal(compatOk.compatible, true);

    const compatWarn = checkWidgetLauncherCompatibility(
      "HyperOS Only",
      "Nova Launcher",
    );
    assert.equal(compatWarn.compatible, false);

    const baseWidget = CURATED_WIDGET_ITEMS[0];
    const config = {
      ...createDefaultWidgetConfig(baseWidget),
      customLabel: "Cosmic Glass",
      timeFormat: "24h" as const,
    };
    const jsonString = buildWidgetPresetExportJson(baseWidget, config, "u-123");
    const parsed = JSON.parse(jsonString) as {
      schema: string;
      exportedBy: string;
      widget: { id: string };
      configuration: { customLabel: string; timeFormat: string };
    };
    assert.equal(parsed.schema, "vignify.widget.preset.v1");
    assert.equal(parsed.exportedBy, "u-123");
    assert.equal(parsed.widget.id, baseWidget.id);
    assert.equal(parsed.configuration.customLabel, "Cosmic Glass");
    assert.equal(parsed.configuration.timeFormat, "24h");
  });
});
