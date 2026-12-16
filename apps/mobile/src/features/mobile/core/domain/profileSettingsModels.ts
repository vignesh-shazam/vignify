export type ProfileVisibility = "public" | "followers_only" | "private";
export type FontScaleMode = "compact" | "default" | "comfortable";
export type GridDensityMode = "2col" | "3col";

export type UserProfileRecord = {
  id: string;
  email: string;
  username: string;
  displayName: string;
  bio: string;
  location: string;
  avatarPath: string | null;
  avatarUrl: string;
  isVerifiedCreator: boolean;
  emailVerified: boolean;
  joinedAt: string;
};

export type EditProfileInput = {
  displayName: string;
  username: string;
  bio: string;
  location: string;
};

export type AppearancePreferences = {
  fontScale: FontScaleMode;
  reducedMotion: boolean;
  highContrastBorders: boolean;
  gridDensity: GridDensityMode;
};

export type NotificationPreferences = {
  creatorDrops: boolean;
  moderationUpdates: boolean;
  collectionsActivity: boolean;
  securityAlerts: boolean;
  aiJobCompletion: boolean;
  marketingDigest: boolean;
  quietHoursEnabled: boolean;
  quietStart: string;
  quietEnd: string;
};

export type PrivacyPreferences = {
  profileVisibility: ProfileVisibility;
  showSavedActivity: boolean;
  showDownloadCounts: boolean;
  allowPersonalizedFeed: boolean;
  crashTelemetryOptIn: boolean;
};

export type SecurityPreferences = {
  biometricAppLock: boolean;
  loginAlertsEnabled: boolean;
  lastPasswordChangeAt?: string;
};

export type ConnectedDeviceSession = {
  id: string;
  deviceLabel: string;
  platform: string;
  lastActiveAt: string;
  isCurrentDevice: boolean;
  locationHint: string;
};

export const PROFILE_USERNAME_REGEX = /^[a-z0-9][a-z0-9_-]{2,31}$/;
export const TIME_24H_REGEX = /^([01]\d|2[0-3]):[0-5]\d$/;
export const MAX_AVATAR_FILE_BYTES = 2 * 1024 * 1024;
export const ALLOWED_AVATAR_MIME_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
]);

export const DEFAULT_APPEARANCE_PREFS: AppearancePreferences = {
  fontScale: "default",
  reducedMotion: false,
  highContrastBorders: false,
  gridDensity: "2col",
};

export const DEFAULT_NOTIFICATION_PREFS: NotificationPreferences = {
  creatorDrops: true,
  moderationUpdates: true,
  collectionsActivity: true,
  securityAlerts: true,
  aiJobCompletion: true,
  marketingDigest: false,
  quietHoursEnabled: false,
  quietStart: "22:30",
  quietEnd: "07:00",
};

export const DEFAULT_PRIVACY_PREFS: PrivacyPreferences = {
  profileVisibility: "public",
  showSavedActivity: true,
  showDownloadCounts: true,
  allowPersonalizedFeed: true,
  crashTelemetryOptIn: false,
};

export const DEFAULT_SECURITY_PREFS: SecurityPreferences = {
  biometricAppLock: false,
  loginAlertsEnabled: true,
};

export function validateProfileEditInput(input: EditProfileInput): {
  valid: boolean;
  error?: string;
  clean: EditProfileInput;
} {
  const displayName = input.displayName.trim();
  const username = input.username.trim().replace(/^@+/, "").toLowerCase();
  const bio = input.bio.trim();
  const location = input.location.trim();

  if (displayName.length < 1 || displayName.length > 100) {
    return {
      valid: false,
      error: "Display name must be between 1 and 100 characters.",
      clean: { displayName, username, bio, location },
    };
  }

  if (username.length > 0 && !PROFILE_USERNAME_REGEX.test(username)) {
    return {
      valid: false,
      error:
        "Username must be 3–32 characters using lowercase letters, numbers, hyphens, or underscores.",
      clean: { displayName, username, bio, location },
    };
  }

  if (bio.length > 500) {
    return {
      valid: false,
      error: "Bio cannot exceed 500 characters.",
      clean: { displayName, username, bio, location },
    };
  }

  if (location.length > 100) {
    return {
      valid: false,
      error: "Location cannot exceed 100 characters.",
      clean: { displayName, username, bio, location },
    };
  }

  return {
    valid: true,
    clean: { displayName, username, bio, location },
  };
}

export function validateAvatarUploadFile(params: {
  fileName: string;
  mimeType: string;
  sizeBytes: number;
}): { valid: boolean; error?: string; extension: "jpg" | "png" | "webp" } {
  const mime = params.mimeType.toLowerCase();
  if (!ALLOWED_AVATAR_MIME_TYPES.has(mime)) {
    return {
      valid: false,
      error: "Only JPEG, PNG, and WebP avatar images are supported.",
      extension: "jpg",
    };
  }
  if (params.sizeBytes <= 0 || params.sizeBytes > MAX_AVATAR_FILE_BYTES) {
    return {
      valid: false,
      error: "Avatar image must be smaller than 2 MB.",
      extension: "jpg",
    };
  }
  const extension =
    mime === "image/png" ? "png" : mime === "image/webp" ? "webp" : "jpg";
  return { valid: true, extension };
}

export function validateNotificationPreferences(
  prefs: NotificationPreferences,
): { valid: boolean; error?: string } {
  if (prefs.quietHoursEnabled) {
    if (
      !TIME_24H_REGEX.test(prefs.quietStart) ||
      !TIME_24H_REGEX.test(prefs.quietEnd)
    ) {
      return {
        valid: false,
        error: "Quiet hours start and end must use valid 24-hour HH:MM times.",
      };
    }
    if (prefs.quietStart === prefs.quietEnd) {
      return {
        valid: false,
        error: "Quiet hours start and end times cannot be identical.",
      };
    }
  }
  return { valid: true };
}

export function validateAccountDeletionInput(params: {
  confirmationText: string;
  expectedEmail?: string | null;
  acknowledgedIrreversible: boolean;
}): { valid: boolean; error?: string } {
  if (!params.acknowledgedIrreversible) {
    return {
      valid: false,
      error:
        "Acknowledge permanent profile, collection, and session deletion consequences first.",
    };
  }

  const cleanConfirm = params.confirmationText.trim();
  const normalizedEmail = (params.expectedEmail ?? "").trim().toLowerCase();
  const matchesPhrase = cleanConfirm.toUpperCase() === "DELETE MY ACCOUNT";
  const matchesEmail =
    normalizedEmail.length > 0 && cleanConfirm.toLowerCase() === normalizedEmail;

  if (!matchesPhrase && !matchesEmail) {
    return {
      valid: false,
      error:
        'Type "DELETE MY ACCOUNT" or your exact account email to confirm deletion.',
    };
  }

  return { valid: true };
}
