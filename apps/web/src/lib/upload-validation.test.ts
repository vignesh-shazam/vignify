import test from "node:test";
import assert from "node:assert/strict";
import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageType,
  extensionForImageType,
} from "./upload-validation.ts";

test("detectImageType identifies JPEG, PNG, and WebP magic bytes", () => {
  const jpeg = new Uint8Array([0xff, 0xd8, 0xff, 0xe0]);
  assert.equal(detectImageType(jpeg), "image/jpeg");
  assert.equal(extensionForImageType("image/jpeg"), "jpg");

  const png = new Uint8Array([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]);
  assert.equal(detectImageType(png), "image/png");
  assert.equal(extensionForImageType("image/png"), "png");

  const webp = new Uint8Array([
    0x52, 0x49, 0x46, 0x46, 0x00, 0x00, 0x00, 0x00, 0x57, 0x45, 0x42, 0x50,
  ]);
  assert.equal(detectImageType(webp), "image/webp");
  assert.equal(extensionForImageType("image/webp"), "webp");
});

test("detectImageType rejects spoofed or unsupported byte headers", () => {
  const htmlPayload = new TextEncoder().encode("<html><script>alert(1)</script></html>");
  assert.equal(detectImageType(htmlPayload), null);
  assert.equal(ALLOWED_IMAGE_MIME_TYPES.has("image/svg+xml"), false);
  assert.equal(extensionForImageType("image/svg+xml"), null);
});
