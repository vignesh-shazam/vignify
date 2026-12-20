import test from "node:test";
import assert from "node:assert/strict";
import {
  computeRemainingCooldownSeconds,
  describeProtectedAction,
  resolvePostSplashRoute,
  shouldShowOnboarding,
} from "./startupRouting.ts";

test("shouldShowOnboarding detects first install and app version upgrades", () => {
  assert.equal(shouldShowOnboarding(null, "1.0.0"), true);
  assert.equal(shouldShowOnboarding("1.0.0", "1.1.0"), true);
  assert.equal(shouldShowOnboarding("1.0.0+1", "1.0.0+2"), true);
  assert.equal(shouldShowOnboarding("1.0.0", "1.0.0"), false);
});

test("resolvePostSplashRoute prioritizes deep links, onboarding, session, guest mode, and welcome", () => {
  // Pending recovery link jumps straight to password reset
  const recovery = resolvePostSplashRoute({
    shouldShowOnboarding: true,
    hasSession: false,
    isGuestMode: false,
    pendingDeepLinkKind: "recovery",
  });
  assert.deepEqual(recovery, {
    stage: "auth",
    authView: "reset",
    guestMode: false,
  });

  // First install shows onboarding
  assert.equal(
    resolvePostSplashRoute({
      shouldShowOnboarding: true,
      hasSession: false,
      isGuestMode: false,
    }).stage,
    "onboarding",
  );

  // Returning authenticated user goes straight to app
  assert.deepEqual(
    resolvePostSplashRoute({
      shouldShowOnboarding: false,
      hasSession: true,
      isGuestMode: false,
    }),
    { stage: "app", authView: "login", guestMode: false },
  );

  // Returning guest user enters app in guest mode
  assert.deepEqual(
    resolvePostSplashRoute({
      shouldShowOnboarding: false,
      hasSession: false,
      isGuestMode: true,
    }),
    { stage: "app", authView: "login", guestMode: true },
  );

  // Returning signed-out user lands directly on Authentication screen
  assert.equal(
    resolvePostSplashRoute({
      shouldShowOnboarding: false,
      hasSession: false,
      isGuestMode: false,
    }).stage,
    "auth",
  );
});

test("computeRemainingCooldownSeconds floors cleanly at zero", () => {
  assert.equal(computeRemainingCooldownSeconds(null, 1000), 0);
  assert.equal(computeRemainingCooldownSeconds(1000, 1500), 0);
  assert.equal(computeRemainingCooldownSeconds(61000, 1500), 60);
});

test("describeProtectedAction gives user-facing context for gated features", () => {
  assert.match(describeProtectedAction("upload"), /upload creations/i);
  assert.match(describeProtectedAction("creator_dashboard"), /creator studio/i);
});
