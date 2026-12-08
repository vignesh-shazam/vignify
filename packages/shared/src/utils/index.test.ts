import test from "node:test";
import assert from "node:assert/strict";
import {
  APP_NAME,
  WALLPAPER_DESCRIPTION_MAX_LENGTH,
  WALLPAPER_TEXT_PATTERN,
  WALLPAPER_TITLE_MAX_LENGTH,
} from "../constants/index.ts";
import {
  checkRateLimit,
  formatPrice,
  getClientIp,
  isValidUuid,
  slugify,
} from "./index.ts";

test("brand and upload validation constants align with schema", () => {
  assert.equal(APP_NAME, "Vignify");
  assert.equal(WALLPAPER_TITLE_MAX_LENGTH, 100);
  assert.equal(WALLPAPER_DESCRIPTION_MAX_LENGTH, 1000);

  assert.equal(WALLPAPER_TEXT_PATTERN.test("AMOLED 4K Sunset!"), true);
  assert.equal(WALLPAPER_TEXT_PATTERN.test("Neon City 2026 - v1.2"), true);
  assert.equal(WALLPAPER_TEXT_PATTERN.test("こんにちは"), false);
});

test("formatPrice and slugify work as expected", () => {
  assert.equal(formatPrice(0), "Free");
  assert.equal(formatPrice(99), "₹99");
  assert.equal(slugify("Live Wallpapers & Setups!"), "live-wallpapers-setups");
});

test("isValidUuid accepts v4 UUIDs and rejects malformed strings", () => {
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-446655440000"), true);
  assert.equal(isValidUuid("not-a-uuid"), false);
  assert.equal(isValidUuid("550e8400-e29b-41d4-a716-44665544000"), false);
});

test("getClientIp extracts first x-forwarded-for or x-real-ip", () => {
  const headers1 = new Headers({ "x-forwarded-for": "203.0.113.5, 10.0.0.1" });
  assert.equal(getClientIp(headers1), "203.0.113.5");

  const headers2 = new Headers({ "x-real-ip": "198.51.100.42" });
  assert.equal(getClientIp(headers2), "198.51.100.42");

  assert.equal(getClientIp(new Headers()), "unknown");
});

test("checkRateLimit enforces limit and isolates keys", () => {
  const keyA = `test-a-${Date.now()}`;
  const keyB = `test-b-${Date.now()}`;

  assert.equal(checkRateLimit(keyA, 2, 60_000).allowed, true);
  assert.equal(checkRateLimit(keyA, 2, 60_000).allowed, true);

  const blocked = checkRateLimit(keyA, 2, 60_000);
  assert.equal(blocked.allowed, false);
  assert.equal(blocked.remaining, 0);
  assert.ok(blocked.retryAfterSeconds >= 1);

  assert.equal(checkRateLimit(keyB, 2, 60_000).allowed, true);
});
