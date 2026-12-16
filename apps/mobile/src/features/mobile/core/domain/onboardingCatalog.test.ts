import test from "node:test";
import assert from "node:assert/strict";
import {
  MAX_AI_ONBOARDING_PROMPT,
  MIN_AI_ONBOARDING_PROMPT,
  ONBOARDING_DISCOVER_ITEMS,
  filterOnboardingDiscoverItems,
  validateAiOnboardingPrompt,
} from "./onboardingCatalog.ts";

test("filterOnboardingDiscoverItems filters by category and keyword cleanly", () => {
  const all = filterOnboardingDiscoverItems(ONBOARDING_DISCOVER_ITEMS, "All", "");
  assert.equal(all.length, ONBOARDING_DISCOVER_ITEMS.length);

  const ringtones = filterOnboardingDiscoverItems(
    ONBOARDING_DISCOVER_ITEMS,
    "Ringtones",
    "",
  );
  assert.ok(ringtones.length > 0);
  assert.ok(ringtones.every((item) => item.category === "Ringtones"));

  const none = filterOnboardingDiscoverItems(
    ONBOARDING_DISCOVER_ITEMS,
    "Widgets",
    "nonexistent-xyz-term",
  );
  assert.equal(none.length, 0);
});

test("validateAiOnboardingPrompt enforces min and max prompt boundaries", () => {
  assert.ok(validateAiOnboardingPrompt("short"));
  assert.equal(
    validateAiOnboardingPrompt("a".repeat(MIN_AI_ONBOARDING_PROMPT)),
    null,
  );
  assert.ok(
    validateAiOnboardingPrompt("a".repeat(MAX_AI_ONBOARDING_PROMPT + 1)),
  );
});
