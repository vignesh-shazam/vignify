/**
 * Web Smoke & E2E Route Verification Script
 * Usage: WEB_BASE_URL=http://localhost:3000 node apps/web/e2e/web-smoke.mjs
 */

import assert from "node:assert/strict";

const baseUrl = (process.env.WEB_BASE_URL || "http://localhost:3000").replace(/\/+$/, "");

async function checkRoute(path, expectedStatus = 200, expectedBodySubstring) {
  const res = await fetch(`${baseUrl}${path}`, { redirect: "manual" });
  assert.equal(
    res.status,
    expectedStatus,
    `Expected ${path} to return ${expectedStatus}, got ${res.status}`,
  );
  assert.ok(res.headers.get("x-frame-options"), `Missing X-Frame-Options on ${path}`);
  assert.ok(
    res.headers.get("x-content-type-options"),
    `Missing X-Content-Type-Options on ${path}`,
  );
  if (expectedBodySubstring) {
    const text = await res.text();
    assert.ok(
      text.includes(expectedBodySubstring),
      `Expected ${path} body to contain "${expectedBodySubstring}"`,
    );
  }
}

async function main() {
  console.log(`Running Vignify Web smoke checks against ${baseUrl}...`);

  await checkRoute("/", 200, "Vignify");
  await checkRoute("/explore", 200, "Explore your");
  await checkRoute("/categories", 200, "All Categories");
  await checkRoute("/explore/wallpapers", 200, "Wallpapers");
  await checkRoute("/explore/ringtones", 200, "Ringtones");
  await checkRoute("/explore/live-wallpapers", 200, "Live Wallpapers");
  await checkRoute("/search?q=sunset", 200, "Search Wallpapers");
  await checkRoute("/about", 200, "Make Your Android Uniquely Yours");
  await checkRoute("/help", 200, "Help Center");
  await checkRoute("/privacy", 200, "Privacy Policy");
  await checkRoute("/terms", 200, "Terms of Service");
  await checkRoute("/sitemap.xml", 200, "<urlset");
  await checkRoute("/robots.txt", 200, "Sitemap:");

  // Protected routes should redirect guests to landing login modal
  await checkRoute("/profile", 307);
  await checkRoute("/creator/upload", 307);

  // Public wallpapers API returns JSON
  const apiRes = await fetch(`${baseUrl}/api/wallpapers?limit=12`);
  assert.ok([200, 503].includes(apiRes.status), `Unexpected /api/wallpapers status: ${apiRes.status}`);

  // Protected API routes reject unauthenticated callers
  const favRes = await fetch(`${baseUrl}/api/favorites`);
  assert.equal(favRes.status, 401);

  const profRes = await fetch(`${baseUrl}/api/profile`);
  assert.equal(profRes.status, 401);

  console.log("All Web smoke checks passed!");
}

main().catch((err) => {
  console.error("Web smoke test failed:", err);
  process.exit(1);
});
