import {
  DEFAULT_APPEARANCE_PREFS,
  DEFAULT_NOTIFICATION_PREFS,
  DEFAULT_PRIVACY_PREFS,
  DEFAULT_SECURITY_PREFS,
  type AppearancePreferences,
  type ConnectedDeviceSession,
  type EditProfileInput,
  type NotificationPreferences,
  type PrivacyPreferences,
  type SecurityPreferences,
  type UserProfileRecord,
} from "../domain/profileSettingsModels";

const PROFILE_CACHE_KEY = "vignify-profile-cache-v1";
const PROFILE_DRAFT_KEY = "vignify-profile-draft-v1";
const APPEARANCE_PREFS_KEY = "vignify-appearance-prefs-v1";
const NOTIFICATION_PREFS_KEY = "vignify-notification-prefs-v1";
const PRIVACY_PREFS_KEY = "vignify-privacy-prefs-v1";
const SECURITY_PREFS_KEY = "vignify-security-prefs-v1";
const CONNECTED_DEVICES_KEY = "vignify-connected-devices-v1";

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getCachedUserProfile(): UserProfileRecord | null {
  return safeReadJson<UserProfileRecord | null>(PROFILE_CACHE_KEY, null);
}

export function saveCachedUserProfile(profile: UserProfileRecord | null): void {
  if (!profile) {
    try {
      window.localStorage.removeItem(PROFILE_CACHE_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(PROFILE_CACHE_KEY, profile);
}

export function getProfileEditDraft(): EditProfileInput | null {
  return safeReadJson<EditProfileInput | null>(PROFILE_DRAFT_KEY, null);
}

export function saveProfileEditDraft(draft: EditProfileInput | null): void {
  if (!draft) {
    try {
      window.localStorage.removeItem(PROFILE_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(PROFILE_DRAFT_KEY, draft);
}

export function getSavedAppearancePreferences(): AppearancePreferences {
  const saved = safeReadJson<Partial<AppearancePreferences> | null>(
    APPEARANCE_PREFS_KEY,
    null,
  );
  return saved ? { ...DEFAULT_APPEARANCE_PREFS, ...saved } : DEFAULT_APPEARANCE_PREFS;
}

export function saveAppearancePreferences(prefs: AppearancePreferences): void {
  safeWriteJson(APPEARANCE_PREFS_KEY, prefs);
}

export function applyAppearanceAttributesToDocument(
  prefs: AppearancePreferences,
): void {
  if (typeof document === "undefined") return;
  document.documentElement.dataset.fontScale = prefs.fontScale;
  document.documentElement.dataset.reducedMotion = prefs.reducedMotion
    ? "true"
    : "false";
  document.documentElement.dataset.highContrast = prefs.highContrastBorders
    ? "true"
    : "false";
}

export function getSavedNotificationPreferences(): NotificationPreferences {
  const saved = safeReadJson<Partial<NotificationPreferences> | null>(
    NOTIFICATION_PREFS_KEY,
    null,
  );
  return saved
    ? { ...DEFAULT_NOTIFICATION_PREFS, ...saved }
    : DEFAULT_NOTIFICATION_PREFS;
}

export function saveNotificationPreferences(
  prefs: NotificationPreferences,
): void {
  safeWriteJson(NOTIFICATION_PREFS_KEY, prefs);
}

export function getSavedPrivacyPreferences(): PrivacyPreferences {
  const saved = safeReadJson<Partial<PrivacyPreferences> | null>(
    PRIVACY_PREFS_KEY,
    null,
  );
  return saved ? { ...DEFAULT_PRIVACY_PREFS, ...saved } : DEFAULT_PRIVACY_PREFS;
}

export function savePrivacyPreferences(prefs: PrivacyPreferences): void {
  safeWriteJson(PRIVACY_PREFS_KEY, prefs);
}

export function getSavedSecurityPreferences(): SecurityPreferences {
  const saved = safeReadJson<Partial<SecurityPreferences> | null>(
    SECURITY_PREFS_KEY,
    null,
  );
  return saved ? { ...DEFAULT_SECURITY_PREFS, ...saved } : DEFAULT_SECURITY_PREFS;
}

export function saveSecurityPreferences(prefs: SecurityPreferences): void {
  safeWriteJson(SECURITY_PREFS_KEY, prefs);
}

export function getSavedConnectedDevices(): ConnectedDeviceSession[] {
  const list = safeReadJson<ConnectedDeviceSession[]>(CONNECTED_DEVICES_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveConnectedDevices(
  devices: readonly ConnectedDeviceSession[],
): void {
  safeWriteJson(CONNECTED_DEVICES_KEY, devices.slice(0, 12));
}

export function clearProfileSettingsStorage(): void {
  for (const key of [
    PROFILE_CACHE_KEY,
    PROFILE_DRAFT_KEY,
    APPEARANCE_PREFS_KEY,
    NOTIFICATION_PREFS_KEY,
    PRIVACY_PREFS_KEY,
    SECURITY_PREFS_KEY,
    CONNECTED_DEVICES_KEY,
  ]) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
