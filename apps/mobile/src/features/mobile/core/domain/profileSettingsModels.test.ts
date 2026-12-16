import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  DEFAULT_NOTIFICATION_PREFS,
  MAX_AVATAR_FILE_BYTES,
  validateAccountDeletionInput,
  validateAvatarUploadFile,
  validateNotificationPreferences,
  validateProfileEditInput,
} from "./profileSettingsModels.ts";

describe("profileSettingsModels domain rules", () => {
  it("validates displayName, username regex, bio length, and normalizes handles", () => {
    assert.equal(
      validateProfileEditInput({
        displayName: "   ",
        username: "vignesh",
        bio: "",
        location: "",
      }).valid,
      false,
    );

    assert.equal(
      validateProfileEditInput({
        displayName: "Vignesh",
        username: "ab",
        bio: "",
        location: "",
      }).valid,
      false,
    );

    assert.equal(
      validateProfileEditInput({
        displayName: "Vignesh",
        username: "_badstart",
        bio: "",
        location: "",
      }).valid,
      false,
    );

    assert.equal(
      validateProfileEditInput({
        displayName: "Vignesh",
        username: "valid_user",
        bio: "x".repeat(501),
        location: "",
      }).valid,
      false,
    );

    const ok = validateProfileEditInput({
      displayName: "  Vignesh Studio ",
      username: " @Vignify_User-01 ",
      bio: "Minimal AMOLED packs",
      location: "Chennai",
    });
    assert.equal(ok.valid, true);
    assert.equal(ok.clean.displayName, "Vignesh Studio");
    assert.equal(ok.clean.username, "vignify_user-01");
  });

  it("enforces MIME type and 2 MB size boundaries on avatar uploads", () => {
    assert.equal(
      validateAvatarUploadFile({
        fileName: "avatar.gif",
        mimeType: "image/gif",
        sizeBytes: 1024,
      }).valid,
      false,
    );

    assert.equal(
      validateAvatarUploadFile({
        fileName: "large.png",
        mimeType: "image/png",
        sizeBytes: MAX_AVATAR_FILE_BYTES + 1,
      }).valid,
      false,
    );

    const webp = validateAvatarUploadFile({
      fileName: "portrait.webp",
      mimeType: "image/webp",
      sizeBytes: 420_000,
    });
    assert.equal(webp.valid, true);
    assert.equal(webp.extension, "webp");
  });

  it("validates quiet hours schedules and rejects malformed or identical windows", () => {
    assert.equal(validateNotificationPreferences(DEFAULT_NOTIFICATION_PREFS).valid, true);

    assert.equal(
      validateNotificationPreferences({
        ...DEFAULT_NOTIFICATION_PREFS,
        quietHoursEnabled: true,
        quietStart: "25:00",
        quietEnd: "07:00",
      }).valid,
      false,
    );

    assert.equal(
      validateNotificationPreferences({
        ...DEFAULT_NOTIFICATION_PREFS,
        quietHoursEnabled: true,
        quietStart: "22:00",
        quietEnd: "22:00",
      }).valid,
      false,
    );

    assert.equal(
      validateNotificationPreferences({
        ...DEFAULT_NOTIFICATION_PREFS,
        quietHoursEnabled: true,
        quietStart: "22:30",
        quietEnd: "07:00",
      }).valid,
      true,
    );
  });

  it("requires explicit acknowledgement and confirmation phrase or exact email for deletion", () => {
    assert.equal(
      validateAccountDeletionInput({
        confirmationText: "DELETE MY ACCOUNT",
        expectedEmail: "user@example.com",
        acknowledgedIrreversible: false,
      }).valid,
      false,
    );

    assert.equal(
      validateAccountDeletionInput({
        confirmationText: "delete it",
        expectedEmail: "user@example.com",
        acknowledgedIrreversible: true,
      }).valid,
      false,
    );

    assert.equal(
      validateAccountDeletionInput({
        confirmationText: "DELETE MY ACCOUNT",
        expectedEmail: "user@example.com",
        acknowledgedIrreversible: true,
      }).valid,
      true,
    );

    assert.equal(
      validateAccountDeletionInput({
        confirmationText: "USER@EXAMPLE.COM",
        expectedEmail: "user@example.com",
        acknowledgedIrreversible: true,
      }).valid,
      true,
    );
  });
});
