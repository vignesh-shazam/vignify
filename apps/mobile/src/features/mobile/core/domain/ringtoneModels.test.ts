import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  CURATED_RINGTONES,
  buildSynthesizedWavBytes,
  evaluateRingtoneEntitlement,
  filterAndSortRingtones,
  formatAudioDuration,
} from "./ringtoneModels.ts";

describe("ringtoneModels domain rules", () => {
  it("formats audio durations into m:ss strings and handles invalid inputs", () => {
    assert.equal(formatAudioDuration(0), "0:00");
    assert.equal(formatAudioDuration(12), "0:12");
    assert.equal(formatAudioDuration(65), "1:05");
    assert.equal(formatAudioDuration(125), "2:05");
    assert.equal(formatAudioDuration(-5), "0:00");
    assert.equal(formatAudioDuration(Number.NaN), "0:00");
  });

  it("evaluates free, creator-owned, purchased, and locked ringtone entitlements", () => {
    const freeRes = evaluateRingtoneEntitlement({
      isFree: true,
      priceInr: 0,
      isOwnedOrDownloaded: false,
    });
    assert.equal(freeRes.canDownloadDirect, true);
    assert.equal(freeRes.reason, "free_content");

    const creatorRes = evaluateRingtoneEntitlement({
      isFree: false,
      priceInr: 49,
      creatorId: "creator-1",
      currentUserId: "creator-1",
      isOwnedOrDownloaded: false,
    });
    assert.equal(creatorRes.canDownloadDirect, true);
    assert.equal(creatorRes.reason, "creator_owned");

    const purchasedRes = evaluateRingtoneEntitlement({
      isFree: false,
      priceInr: 49,
      creatorId: "creator-1",
      currentUserId: "listener-2",
      isOwnedOrDownloaded: true,
    });
    assert.equal(purchasedRes.canDownloadDirect, true);
    assert.equal(purchasedRes.reason, "purchased");

    const lockedRes = evaluateRingtoneEntitlement({
      isFree: false,
      priceInr: 49,
      creatorId: "creator-1",
      currentUserId: "listener-2",
      isOwnedOrDownloaded: false,
    });
    assert.equal(lockedRes.canDownloadDirect, false);
    assert.equal(lockedRes.reason, "premium_locked");
    assert.equal(lockedRes.ctaLabel, "Unlock Audio (₹49)");
  });

  it("filters ringtones by category, duration bucket, mood, pricing, and search query", () => {
    const shortTracks = filterAndSortRingtones(CURATED_RINGTONES, {
      category: "All",
      durationBucket: "short",
      mood: "all",
      pricing: "all",
      sort: "trending",
    });
    assert.ok(shortTracks.length > 0);
    assert.ok(shortTracks.every((item) => item.durationSeconds <= 15));

    const mediumTracks = filterAndSortRingtones(CURATED_RINGTONES, {
      category: "All",
      durationBucket: "medium",
      mood: "all",
      pricing: "all",
      sort: "trending",
    });
    assert.ok(mediumTracks.length > 0);
    assert.ok(mediumTracks.every((item) => item.durationSeconds > 15));

    const freeCalmTracks = filterAndSortRingtones(CURATED_RINGTONES, {
      category: "All",
      durationBucket: "all",
      mood: "Calm",
      pricing: "free",
      sort: "trending",
    });
    assert.ok(freeCalmTracks.length > 0);
    assert.ok(
      freeCalmTracks.every(
        (item) => item.isFree && item.mood.toLowerCase() === "calm",
      ),
    );

    const premiumPlayfulTracks = filterAndSortRingtones(CURATED_RINGTONES, {
      category: "Anime",
      durationBucket: "all",
      mood: "Playful",
      pricing: "premium",
      sort: "trending",
    });
    assert.equal(premiumPlayfulTracks.length, 1);
    assert.equal(premiumPlayfulTracks[0]?.id, "curated-ring-anime-alert");

    const searchByCreator = filterAndSortRingtones(CURATED_RINGTONES, {
      category: "All",
      durationBucket: "all",
      mood: "all",
      pricing: "all",
      sort: "trending",
      query: "@soundverse",
    });
    assert.ok(
      searchByCreator.some((item) => item.id === "curated-ring-cyber-beats"),
    );
  });

  it("synthesizes valid 16-bit mono PCM WAV bytes with RIFF/WAVE headers", () => {
    const sampleRateHz = 22050;
    const previewSeconds = 4;
    const bytes = buildSynthesizedWavBytes({
      chordFreqsHz: [220, 277.18, 329.63],
      tempoBpm: 120,
      previewSeconds,
      sampleRateHz,
    });

    const expectedDataBytes = sampleRateHz * previewSeconds * 2;
    assert.equal(bytes.byteLength, 44 + expectedDataBytes);

    const readAscii = (start: number, len: number) =>
      String.fromCharCode(...bytes.slice(start, start + len));
    assert.equal(readAscii(0, 4), "RIFF");
    assert.equal(readAscii(8, 4), "WAVE");
    assert.equal(readAscii(12, 4), "fmt ");
    assert.equal(readAscii(36, 4), "data");

    const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
    assert.equal(view.getUint32(4, true), 36 + expectedDataBytes);
    assert.equal(view.getUint16(20, true), 1); // PCM format
    assert.equal(view.getUint16(22, true), 1); // mono
    assert.equal(view.getUint32(24, true), sampleRateHz);
    assert.equal(view.getUint16(34, true), 16); // bits per sample
    assert.equal(view.getUint32(40, true), expectedDataBytes);
  });
});
