import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  BASELINE_SYSTEM_NOTIFICATIONS,
  CURATED_DISCOVERY_ITEMS,
  applyNotificationReadState,
  computeUnreadNotificationCount,
  filterDiscoveryItems,
  filterNotificationsByCategory,
  formatCompactCount,
  isDiscoveryCacheFresh,
  mergePaginatedDiscoveryItems,
  normalizeCategorySlug,
  normalizeRecentSearchHistory,
  removeRecentSearchEntry,
  sortDiscoveryItems,
  type DiscoveryItem,
  type MobileNotificationItem,
} from "./discoveryModels.ts";

function makeItem(overrides: Partial<DiscoveryItem>): DiscoveryItem {
  return {
    id: overrides.id ?? "item-1",
    title: overrides.title ?? "Sample Item",
    category: overrides.category ?? "Wallpapers",
    categorySlug: overrides.categorySlug ?? "wallpapers",
    style: overrides.style,
    imageUrl: overrides.imageUrl ?? "/images/vignify/admin-bg.jpg",
    description: overrides.description,
    creatorHandle: overrides.creatorHandle ?? "@creator",
    downloadsCount: overrides.downloadsCount ?? 100,
    viewsCount: overrides.viewsCount ?? 500,
    likesCount: overrides.likesCount ?? 40,
    isFree: overrides.isFree ?? true,
    priceInr: overrides.priceInr ?? 0,
    createdAt: overrides.createdAt ?? "2026-12-10T10:00:00.000Z",
    isLive: overrides.isLive ?? false,
  };
}

describe("discoveryModels domain helpers", () => {
  it("normalizes category aliases into canonical concrete slugs", () => {
    assert.equal(normalizeCategorySlug("Icons"), "icon-packs");
    assert.equal(normalizeCategorySlug("icon-packs"), "icon-packs");
    assert.equal(normalizeCategorySlug("setups"), "collections");
    assert.equal(normalizeCategorySlug("Theme"), "themes");
    assert.equal(normalizeCategorySlug("live"), "live-wallpapers");
    assert.equal(normalizeCategorySlug("Ringtones"), "ringtones");
    assert.equal(normalizeCategorySlug("unknown"), "wallpapers");
  });

  it("filters items accurately by category, pricing, and search query", () => {
    const freeThemes = filterDiscoveryItems(CURATED_DISCOVERY_ITEMS, {
      category: "themes",
      pricing: "free",
    });
    assert.ok(freeThemes.length >= 1);
    assert.ok(freeThemes.every((item) => item.categorySlug === "themes" && item.isFree));

    const paidOnly = filterDiscoveryItems(CURATED_DISCOVERY_ITEMS, {
      pricing: "premium",
    });
    assert.ok(paidOnly.length >= 1);
    assert.ok(paidOnly.every((item) => !item.isFree));

    const matchingNeon = filterDiscoveryItems(CURATED_DISCOVERY_ITEMS, {
      query: "neon",
    });
    assert.ok(matchingNeon.some((item) => item.title.toLowerCase().includes("neon")));

    const noMatches = filterDiscoveryItems(CURATED_DISCOVERY_ITEMS, {
      query: "zzzxxyyy_nonexistent_token",
    });
    assert.equal(noMatches.length, 0);
  });

  it("sorts feeds deterministically for trending, latest, relevant, and featured modes", () => {
    const olderPopular = makeItem({
      id: "pop",
      title: "Galactic Glow",
      downloadsCount: 9000,
      likesCount: 500,
      createdAt: "2026-12-01T00:00:00.000Z",
      isLive: false,
    });
    const newerModerate = makeItem({
      id: "new",
      title: "Aurora Dawn",
      downloadsCount: 500,
      likesCount: 50,
      createdAt: "2026-12-16T00:00:00.000Z",
      isLive: true,
    });
    const exactQueryMatch = makeItem({
      id: "exact",
      title: "Aurora",
      downloadsCount: 10,
      likesCount: 5,
      createdAt: "2026-12-05T00:00:00.000Z",
      isLive: false,
    });

    const trending = sortDiscoveryItems(
      [newerModerate, exactQueryMatch, olderPopular],
      "trending",
    );
    assert.equal(trending[0].id, "pop");

    const latest = sortDiscoveryItems(
      [olderPopular, exactQueryMatch, newerModerate],
      "latest",
    );
    assert.equal(latest[0].id, "new");

    const relevant = sortDiscoveryItems(
      [olderPopular, newerModerate, exactQueryMatch],
      "relevant",
      "aurora",
    );
    assert.equal(relevant[0].id, "exact");

    const featured = sortDiscoveryItems(
      [olderPopular, newerModerate],
      "featured",
    );
    assert.equal(featured[0].id, "new");
  });

  it("merges paginated discovery results without duplicate IDs", () => {
    const page0 = [makeItem({ id: "a", title: "Alpha v1" }), makeItem({ id: "b", title: "Beta" })];
    const page1 = [makeItem({ id: "b", title: "Beta Fresh" }), makeItem({ id: "c", title: "Gamma" })];

    const merged = mergePaginatedDiscoveryItems(page0, page1);
    assert.deepEqual(
      merged.map((x) => x.id),
      ["a", "b", "c"],
    );
    assert.equal(merged[1].title, "Beta Fresh");
  });

  it("maintains deduplicated recent search history with cap and removal", () => {
    let history: string[] = [];
    history = normalizeRecentSearchHistory(history, "  AMOLED   Dark  ", 3);
    history = normalizeRecentSearchHistory(history, "Neon", 3);
    history = normalizeRecentSearchHistory(history, "amoled dark", 3);
    assert.deepEqual(history, ["amoled dark", "Neon"]);

    history = normalizeRecentSearchHistory(history, "Glass", 3);
    history = normalizeRecentSearchHistory(history, "Widgets", 3);
    assert.deepEqual(history, ["Widgets", "Glass", "amoled dark"]);

    const afterRemove = removeRecentSearchEntry(history, "glass");
    assert.deepEqual(afterRemove, ["Widgets", "amoled dark"]);
  });

  it("computes notification unread badges, read state merges, and category filters", () => {
    const items: MobileNotificationItem[] = BASELINE_SYSTEM_NOTIFICATIONS.map(
      (n) => ({ ...n, isRead: false }),
    );
    assert.equal(computeUnreadNotificationCount(items), 4);

    const afterReadOne = applyNotificationReadState(items, [items[0].id]);
    assert.equal(computeUnreadNotificationCount(afterReadOne), 3);
    assert.equal(afterReadOne[0].isRead, true);

    const releaseOnly = filterNotificationsByCategory(afterReadOne, "releases");
    assert.ok(releaseOnly.every((n) => n.category === "releases"));
    assert.equal(releaseOnly.length, 2);
  });

  it("validates discovery offline cache freshness and compact counts", () => {
    const now = Date.parse("2026-12-16T12:00:00.000Z");
    assert.equal(
      isDiscoveryCacheFresh("2026-12-16T11:45:00.000Z", 1000 * 60 * 30, now),
      true,
    );
    assert.equal(
      isDiscoveryCacheFresh("2026-12-16T10:00:00.000Z", 1000 * 60 * 30, now),
      false,
    );
    assert.equal(isDiscoveryCacheFresh("invalid-date", 1000 * 60 * 30, now), false);

    assert.equal(formatCompactCount(450), "450");
    assert.equal(formatCompactCount(25600), "25.6K");
    assert.equal(formatCompactCount(1500000), "1.5M");
  });
});
