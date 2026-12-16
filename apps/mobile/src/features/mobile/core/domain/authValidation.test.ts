import test from "node:test";
import assert from "node:assert/strict";
import {
  evaluatePasswordPolicy,
  isValidEmail,
  mapSafeAuthError,
  maskEmailAddress,
  parseAuthDeepLink,
  validateDisplayName,
  validateLoginInput,
  validateResetPasswordInput,
  validateSignupInput,
} from "./authValidation.ts";

test("isValidEmail validates positive and negative email boundaries", () => {
  assert.equal(isValidEmail("user@example.com"), true);
  assert.equal(isValidEmail("  USER+tag@sub.domain.co "), true);
  assert.equal(isValidEmail(""), false);
  assert.equal(isValidEmail("missing-at.com"), false);
  assert.equal(isValidEmail("bad@domain"), false);
  assert.equal(isValidEmail(`${"a".repeat(250)}@x.com`), false);
});

test("validateDisplayName enforces min and max bounds", () => {
  assert.equal(validateDisplayName("Vignesh"), null);
  assert.ok(validateDisplayName("   "));
  assert.ok(validateDisplayName("A"));
  assert.ok(validateDisplayName("A".repeat(81)));
});

test("evaluatePasswordPolicy enforces strength checks and match", () => {
  const weak = evaluatePasswordPolicy("abc", "abc");
  assert.equal(weak.isPolicyMet, false);
  assert.equal(weak.score, 0);

  const good = evaluatePasswordPolicy("Password1", "Password1");
  assert.equal(good.isPolicyMet, true);
  assert.equal(good.passwordsMatch, true);
  assert.equal(good.score, 3);

  const strongMismatch = evaluatePasswordPolicy("Password1!", "Password2!");
  assert.equal(strongMismatch.score, 4);
  assert.equal(strongMismatch.passwordsMatch, false);
});

test("validateLoginInput, validateSignupInput, and validateResetPasswordInput reject invalid payloads", () => {
  assert.ok(validateLoginInput({ email: "bad", password: "Password1" }));
  assert.ok(validateLoginInput({ email: "u@example.com", password: "123" }));
  assert.equal(
    validateLoginInput({ email: "u@example.com", password: "Password1" }),
    null,
  );

  assert.ok(
    validateSignupInput({
      fullName: "Test User",
      email: "u@example.com",
      password: "Password1",
      confirmPassword: "Password1",
      acceptedTerms: false,
    }),
  );
  assert.equal(
    validateSignupInput({
      fullName: "Test User",
      email: "u@example.com",
      password: "Password1",
      confirmPassword: "Password1",
      acceptedTerms: true,
    }),
    null,
  );

  assert.ok(
    validateResetPasswordInput({
      password: "Password1",
      confirmPassword: "Mismatch1",
    }),
  );
});

test("mapSafeAuthError masks internal messages and handles offline/429 safely", () => {
  assert.match(
    mapSafeAuthError(new Error("raw sql table constraint"), { isOffline: true }),
    /offline/i,
  );
  assert.match(
    mapSafeAuthError(new Error("HTTP 429 over_email_send_rate_limit")),
    /too many attempts/i,
  );
  assert.match(
    mapSafeAuthError(new Error("Invalid login credentials")),
    /incorrect email or password/i,
  );
  const generic = mapSafeAuthError(new Error("postgres internal relation err"));
  assert.equal(generic.includes("postgres"), false);
});

test("parseAuthDeepLink extracts recovery, signup verify, pkce, and errors", () => {
  const recovery = parseAuthDeepLink(
    "vignify://reset-password#access_token=atk&refresh_token=rtk&type=recovery",
  );
  assert.equal(recovery.kind, "recovery");
  assert.equal(recovery.accessToken, "atk");
  assert.equal(recovery.refreshToken, "rtk");

  const pkce = parseAuthDeepLink("vignify://auth/verify?code=abc-123");
  assert.equal(pkce.kind, "pkce_code");
  assert.equal(pkce.code, "abc-123");

  const expired = parseAuthDeepLink(
    "vignify://reset-password#error=access_denied&error_description=otp_expired",
  );
  assert.equal(expired.kind, "error");
  assert.match(expired.errorMessage ?? "", /expired/i);

  assert.equal(parseAuthDeepLink("not a url").kind, "unknown");
});

test("maskEmailAddress preserves privacy while keeping context", () => {
  assert.equal(maskEmailAddress("vignesh@example.com"), "vi•••••@example.com");
});
