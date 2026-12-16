import type {
  OnboardingAestheticId,
  OnboardingAiAssetType,
  OnboardingCategoryKey,
} from "../domain/onboardingCatalog.ts";

export type SavedOnboardingPreferences = {
  aestheticId: OnboardingAestheticId;
  preferredTheme: "dark" | "light" | "glass";
  preferredCategory: OnboardingCategoryKey;
  completedAt: string | null;
};

export type SavedAiOnboardingDraft = {
  assetType: OnboardingAiAssetType;
  prompt: string;
  generatedTitle: string | null;
  generatedGradient: string | null;
  updatedAt: string;
};

export const MOBILE_STORAGE_KEYS = {
  theme: "vignify-mobile-theme",
  onboardingVersion: "vignify-onboarding-version",
  onboardingPrefs: "vignify-onboarding-prefs",
  guestMode: "vignify-guest-mode",
  aiDraft: "vignify-ai-onboarding-draft",
  pendingVerifyEmail: "vignify-pending-verify-email",
  rememberMe: "vignify-remember-me",
  cooldownPrefix: "vignify-cooldown-",
} as const;

const memoryStore = new Map<string, string>();

function readRaw(key: string): string | null {
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      return window.localStorage.getItem(key);
    }
  } catch {
    // Fallback to session memory if WebView storage denies access.
  }
  return memoryStore.get(key) ?? null;
}

function writeRaw(key: string, value: string): boolean {
  memoryStore.set(key, value);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.setItem(key, value);
      return true;
    }
  } catch {
    // Keep session memory copy if storage quota is full or blocked.
  }
  return false;
}

function removeRaw(key: string): void {
  memoryStore.delete(key);
  try {
    if (typeof window !== "undefined" && window.localStorage) {
      window.localStorage.removeItem(key);
    }
  } catch {
    // Ignore storage removal errors.
  }
}

export function getSavedOnboardingVersion(): string | null {
  return readRaw(MOBILE_STORAGE_KEYS.onboardingVersion);
}

export function saveOnboardingVersion(version: string): boolean {
  return writeRaw(MOBILE_STORAGE_KEYS.onboardingVersion, version);
}

export function clearOnboardingVersion(): void {
  removeRaw(MOBILE_STORAGE_KEYS.onboardingVersion);
}

export function getSavedOnboardingPreferences(): SavedOnboardingPreferences {
  const raw = readRaw(MOBILE_STORAGE_KEYS.onboardingPrefs);
  if (raw) {
    try {
      const parsed = JSON.parse(raw) as Partial<SavedOnboardingPreferences>;
      return {
        aestheticId: parsed.aestheticId ?? "amoled-neon",
        preferredTheme:
          parsed.preferredTheme === "light" || parsed.preferredTheme === "glass"
            ? parsed.preferredTheme
            : "dark",
        preferredCategory: parsed.preferredCategory ?? "All",
        completedAt: parsed.completedAt ?? null,
      };
    } catch {
      // Corrupt entry falls through to defaults.
    }
  }

  return {
    aestheticId: "amoled-neon",
    preferredTheme: "dark",
    preferredCategory: "All",
    completedAt: null,
  };
}

export function saveOnboardingPreferences(
  prefs: SavedOnboardingPreferences,
): boolean {
  return writeRaw(MOBILE_STORAGE_KEYS.onboardingPrefs, JSON.stringify(prefs));
}

export function isGuestModeSaved(): boolean {
  return readRaw(MOBILE_STORAGE_KEYS.guestMode) === "true";
}

export function setGuestModeSaved(enabled: boolean): void {
  if (enabled) {
    writeRaw(MOBILE_STORAGE_KEYS.guestMode, "true");
  } else {
    removeRaw(MOBILE_STORAGE_KEYS.guestMode);
  }
}

export function getSavedAiOnboardingDraft(): SavedAiOnboardingDraft | null {
  const raw = readRaw(MOBILE_STORAGE_KEYS.aiDraft);
  if (!raw) return null;
  try {
    const parsed = JSON.parse(raw) as Partial<SavedAiOnboardingDraft>;
    if (!parsed.assetType) return null;
    return {
      assetType: parsed.assetType,
      prompt: parsed.prompt ?? "",
      generatedTitle: parsed.generatedTitle ?? null,
      generatedGradient: parsed.generatedGradient ?? null,
      updatedAt: parsed.updatedAt ?? new Date().toISOString(),
    };
  } catch {
    return null;
  }
}

export function saveAiOnboardingDraft(draft: SavedAiOnboardingDraft): boolean {
  return writeRaw(MOBILE_STORAGE_KEYS.aiDraft, JSON.stringify(draft));
}

export function clearAiOnboardingDraft(): void {
  removeRaw(MOBILE_STORAGE_KEYS.aiDraft);
}

export function getPendingVerifyEmail(): string {
  return readRaw(MOBILE_STORAGE_KEYS.pendingVerifyEmail) ?? "";
}

export function setPendingVerifyEmail(email: string): void {
  if (email.trim()) {
    writeRaw(MOBILE_STORAGE_KEYS.pendingVerifyEmail, email.trim().toLowerCase());
  } else {
    removeRaw(MOBILE_STORAGE_KEYS.pendingVerifyEmail);
  }
}

export function getAuthCooldownExpiry(actionKey: string): number | null {
  const raw = readRaw(`${MOBILE_STORAGE_KEYS.cooldownPrefix}${actionKey}`);
  if (!raw) return null;
  const parsed = Number(raw);
  return Number.isFinite(parsed) ? parsed : null;
}

export function setAuthCooldownSeconds(actionKey: string, seconds: number): number {
  const expiresAt = Date.now() + seconds * 1000;
  writeRaw(`${MOBILE_STORAGE_KEYS.cooldownPrefix}${actionKey}`, String(expiresAt));
  return expiresAt;
}

export function clearAuthCooldown(actionKey: string): void {
  removeRaw(`${MOBILE_STORAGE_KEYS.cooldownPrefix}${actionKey}`);
}

export function setRememberMePreference(remember: boolean): void {
  if (remember) {
    writeRaw(MOBILE_STORAGE_KEYS.rememberMe, "true");
  } else {
    removeRaw(MOBILE_STORAGE_KEYS.rememberMe);
  }
}

export function getRememberMePreference(): boolean {
  const raw = readRaw(MOBILE_STORAGE_KEYS.rememberMe);
  return raw === null ? true : raw === "true";
}
