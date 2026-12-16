import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AI_CREATION_TYPES,
  DAILY_FREE_AI_QUOTA_UNITS,
  DEFAULT_AI_ADVANCED_SETTINGS,
  estimateAiGenerationCost,
  getAiTypeDescriptor,
  normalizeQuotaForDate,
  validateAiAdvancedSettings,
  validateAiRefineRequest,
  validateAiStudioPrompt,
  type AiQuotaLedgerState,
} from "./aiStudioModels.ts";

describe("aiStudioModels domain rules", () => {
  it("exposes all 7 creation types with non-empty type-specific options", () => {
    assert.equal(AI_CREATION_TYPES.length, 7);
    for (const desc of AI_CREATION_TYPES) {
      assert.ok(desc.aspectRatios.length >= 2);
      assert.ok(desc.styles.length >= 4);
      assert.ok(desc.options.length >= 2);
      assert.equal(getAiTypeDescriptor(desc.id).id, desc.id);
    }
  });

  it("enforces prompt length, negative prompt limits, and safety keywords", () => {
    assert.equal(validateAiStudioPrompt({ prompt: "short" }).valid, false);
    assert.equal(
      validateAiStudioPrompt({ prompt: "x".repeat(245) }).valid,
      false,
    );
    assert.equal(
      validateAiStudioPrompt({
        prompt: "Neon mountain horizon glowing stars",
        negativePrompt: "n".repeat(165),
      }).valid,
      false,
    );
    assert.equal(
      validateAiStudioPrompt({
        prompt: "Create explicit nsfw background",
        strictSafetyFilter: true,
      }).valid,
      false,
    );

    const clean = validateAiStudioPrompt({
      prompt: "  Glowing   aurora twilight lake 4K   ",
      negativePrompt: "blurry, watermark",
    });
    assert.equal(clean.valid, true);
    assert.equal(clean.cleanPrompt, "Glowing aurora twilight lake 4K");
  });

  it("validates advanced settings guidance scale and locked seed boundaries", () => {
    assert.equal(
      validateAiAdvancedSettings({
        ...DEFAULT_AI_ADVANCED_SETTINGS,
        guidanceScale: 20,
      }).valid,
      false,
    );
    assert.equal(
      validateAiAdvancedSettings({
        ...DEFAULT_AI_ADVANCED_SETTINGS,
        seedMode: "locked",
        lockedSeed: 0,
      }).valid,
      false,
    );
    assert.equal(
      validateAiAdvancedSettings({
        ...DEFAULT_AI_ADVANCED_SETTINGS,
        seedMode: "locked",
        lockedSeed: 987654,
      }).valid,
      true,
    );
  });

  it("distinguishes free daily quota from paid credits, enforces limits, and resets on date rollover", () => {
    const quota: AiQuotaLedgerState = {
      dailyFreeLimit: DAILY_FREE_AI_QUOTA_UNITS,
      freeQuotaUsedToday: 11,
      freeQuotaResetDate: "2026-12-16",
      purchasedCreditsBalance: 3,
      totalJobsSubmitted: 5,
      usageHistory: [],
    };

    const blockedFree = estimateAiGenerationCost({
      creationType: "theme", // base 2 units
      settings: DEFAULT_AI_ADVANCED_SETTINGS,
      quota,
      variationCount: 2,
    });
    assert.equal(blockedFree.hasSufficientBalance, false);
    assert.equal(blockedFree.usesFreeQuota, true);
    assert.ok(blockedFree.blockingReason?.includes("Daily free quota exhausted"));

    const paidPriority = estimateAiGenerationCost({
      creationType: "wallpaper", // base 1 unit
      settings: {
        ...DEFAULT_AI_ADVANCED_SETTINGS,
        providerTier: "credit_priority",
      },
      quota,
      variationCount: 2,
    });
    assert.equal(paidPriority.hasSufficientBalance, true);
    assert.equal(paidPriority.usesFreeQuota, false);
    assert.equal(paidPriority.paidCreditsRequired, 1);
    assert.equal(paidPriority.creditsRemainingAfter, 2);

    const rolled = normalizeQuotaForDate(quota, "2026-12-17");
    assert.equal(rolled.freeQuotaUsedToday, 0);
    assert.equal(rolled.purchasedCreditsBalance, 3);
    assert.equal(rolled.usageHistory[0].kind, "daily_reset");
  });

  it("validates refine strength and combines parent prompt with delta safely", () => {
    assert.equal(
      validateAiRefineRequest({
        parentPrompt: "Neon city tower nightscape",
        refineDelta: "rain reflections",
        refineStrength: 1.4,
      }).valid,
      false,
    );

    const validRefine = validateAiRefineRequest({
      parentPrompt: "Neon city tower nightscape",
      refineDelta: "cyan rim glow",
      refineStrength: 0.55,
    });
    assert.equal(validRefine.valid, true);
    assert.equal(
      validRefine.combinedPrompt,
      "Neon city tower nightscape, cyan rim glow",
    );
  });
});
