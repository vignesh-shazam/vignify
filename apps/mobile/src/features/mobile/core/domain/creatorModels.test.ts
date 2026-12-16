import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_CREATORS,
  computeAdjustedFollowerCount,
  computeCreatorReviewSummary,
  filterAndSortCreators,
  getRecommendedSimilarCreators,
  resolveCreatorProfileStatus,
  validateCreatorReviewInput,
  validateCreatorUploadFormInput,
  type CreatorReviewItem,
} from "./creatorModels.ts";

describe("creatorModels domain rules", () => {
  it("computes adjusted follower counts cleanly and guards negative bases", () => {
    assert.equal(computeAdjustedFollowerCount(100, false), 100);
    assert.equal(computeAdjustedFollowerCount(100, true), 101);
    assert.equal(computeAdjustedFollowerCount(-15, false), 0);
    assert.equal(computeAdjustedFollowerCount(-15, true), 1);
  });

  it("resolves active, empty, and suspended creator profile states", () => {
    assert.equal(
      resolveCreatorProfileStatus({ isSuspended: true, uploadsCount: 12 }),
      "suspended",
    );
    assert.equal(
      resolveCreatorProfileStatus({ isSuspended: false, uploadsCount: 0 }),
      "empty",
    );
    assert.equal(
      resolveCreatorProfileStatus({ isSuspended: false, uploadsCount: 4 }),
      "active",
    );
  });

  it("filters creators by verified flag, specialty, and query while sorting by followers or downloads", () => {
    const curatedIds = CURATED_CREATORS.map((c) => c.slug);
    assert.ok(curatedIds.includes("wildlooks"));
    assert.ok(curatedIds.includes("naturearts"));

    const verifiedOnly = filterAndSortCreators(CURATED_CREATORS, {
      specialty: "All",
      verifiedOnly: true,
      sort: "followers",
      query: "",
    });
    assert.ok(verifiedOnly.length > 0);
    assert.ok(verifiedOnly.every((c) => c.verified));
    for (let i = 1; i < verifiedOnly.length; i += 1) {
      assert.ok(
        verifiedOnly[i - 1].followersCount >= verifiedOnly[i].followersCount,
      );
    }

    const byDownloads = filterAndSortCreators(CURATED_CREATORS, {
      specialty: "Wallpapers",
      verifiedOnly: false,
      sort: "downloads",
      query: "nature",
    });
    assert.ok(byDownloads.length >= 1);
    assert.ok(byDownloads.some((c) => c.slug === "naturearts"));
  });

  it("recommends similar non-suspended creators excluding the target profile", () => {
    const target = CURATED_CREATORS[0];
    const poolWithSuspended = [
      ...CURATED_CREATORS,
      {
        ...CURATED_CREATORS[1],
        id: "creator-suspended-test",
        slug: "suspended_test",
        accountStatus: "suspended" as const,
      },
    ];

    const recs = getRecommendedSimilarCreators(target, poolWithSuspended, 4);
    assert.ok(recs.length <= 4);
    assert.ok(recs.every((c) => c.id !== target.id && c.slug !== target.slug));
    assert.ok(recs.every((c) => c.accountStatus !== "suspended"));
  });

  it("computes star breakdown and average rating from creator reviews", () => {
    const empty = computeCreatorReviewSummary([]);
    assert.equal(empty.averageRating, 0);
    assert.equal(empty.totalCount, 0);
    assert.equal(empty.breakdown[5], 0);

    const reviews: CreatorReviewItem[] = [
      {
        id: "r1",
        creatorId: "wildlooks",
        reviewerHandle: "@a",
        reviewerName: "A",
        rating: 5,
        comment: "Awesome sharpness!",
        createdAt: "2026-12-12T00:00:00.000Z",
        isLocalByViewer: false,
      },
      {
        id: "r2",
        creatorId: "wildlooks",
        reviewerHandle: "@b",
        reviewerName: "B",
        rating: 4,
        comment: "Very nice palette.",
        createdAt: "2026-12-12T01:00:00.000Z",
        isLocalByViewer: false,
      },
    ];
    const summary = computeCreatorReviewSummary(reviews);
    assert.equal(summary.totalCount, 2);
    assert.equal(summary.averageRating, 4.5);
    assert.equal(summary.breakdown[5], 1);
    assert.equal(summary.breakdown[4], 1);
    assert.equal(summary.breakdown[1], 0);
  });

  it("validates creator review rating and comment bounds", () => {
    assert.equal(
      validateCreatorReviewInput({ rating: 0, comment: "Great work!" }).valid,
      false,
    );
    assert.equal(
      validateCreatorReviewInput({ rating: 6, comment: "Great work!" }).valid,
      false,
    );
    assert.equal(
      validateCreatorReviewInput({ rating: 5, comment: "   ok " }).valid,
      false,
    );
    const ok = validateCreatorReviewInput({
      rating: 5,
      comment: "  Crisp 4K renders on AMOLED!  ",
    });
    assert.equal(ok.valid, true);
    assert.equal(ok.cleanComment, "Crisp 4K renders on AMOLED!");
  });

  it("validates creator upload title, description length, and INR pricing rules", () => {
    assert.equal(
      validateCreatorUploadFormInput({
        title: "A",
        category: "Wallpapers",
        description: "",
        isFree: true,
        priceInr: 0,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorUploadFormInput({
        title: "Neon Ridge",
        category: "Wallpapers",
        description: "x".repeat(501),
        isFree: true,
        priceInr: 0,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorUploadFormInput({
        title: "Neon Ridge",
        category: "Wallpapers",
        description: "AMOLED dark mode wallpaper pack",
        isFree: false,
        priceInr: 5,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorUploadFormInput({
        title: "Neon Ridge",
        category: "Wallpapers",
        description: "AMOLED dark mode wallpaper pack",
        isFree: false,
        priceInr: 49,
      }).valid,
      true,
    );
  });
});
