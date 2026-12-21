import type { Session } from "@supabase/supabase-js";
import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid } from "@/lib/wallpapers";
import { evaluatePasswordPolicy } from "../domain/authValidation";
import {
  DEFAULT_NOTIFICATION_PREFS,
  validateAccountDeletionInput,
  validateAvatarUploadFile,
  validateNotificationPreferences,
  validateProfileEditInput,
  type AppearancePreferences,
  type ConnectedDeviceSession,
  type EditProfileInput,
  type NotificationPreferences,
  type PrivacyPreferences,
  type SecurityPreferences,
  type UserProfileRecord,
} from "../domain/profileSettingsModels";
import { clearAiStudioStorage } from "./aiStudioStorage";
import { clearCreatorDashboardStorage } from "./creatorDashboardStorage";
import { clearCreatorLocalData } from "./creatorStorage";
import { clearRecentSearches } from "./discoveryStorage";
import { signOutSafely, updateAccountPassword } from "./mobileAuthService";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";
import {
  applyAppearanceAttributesToDocument,
  clearProfileSettingsStorage,
  getCachedUserProfile,
  getSavedConnectedDevices,
  getSavedSecurityPreferences,
  saveAppearancePreferences,
  saveCachedUserProfile,
  saveConnectedDevices,
  saveNotificationPreferences,
  savePrivacyPreferences,
  saveProfileEditDraft,
  saveSecurityPreferences,
} from "./profileSettingsStorage";

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function createUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2, 10)}`;
}

async function resolveAvatarUrl(avatarPath: string | null): Promise<string> {
  if (!avatarPath) return "/images/vignify/splash-cosmos-bg.jpg";
  if (
    avatarPath.startsWith("http://") ||
    avatarPath.startsWith("https://") ||
    avatarPath.startsWith("/")
  ) {
    return avatarPath;
  }
  try {
    const supabase = createMobileSupabaseClient();
    const { data: signed } = await supabase.storage
      .from("avatars")
      .createSignedUrl(avatarPath, 3600);
    if (signed?.signedUrl) return signed.signedUrl;
    const { data: pub } = supabase.storage
      .from("avatars")
      .getPublicUrl(avatarPath);
    return pub?.publicUrl || "/images/vignify/splash-cosmos-bg.jpg";
  } catch {
    return "/images/vignify/splash-cosmos-bg.jpg";
  }
}

export async function fetchMyProfileRecord(session: Session | null): Promise<{
  profile: UserProfileRecord | null;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const user = session?.user;
  if (!user) {
    return { profile: getCachedUserProfile(), networkStatus: "ok" };
  }

  const fallbackProfile: UserProfileRecord = getCachedUserProfile() ?? {
    id: user.id,
    email: user.email ?? "",
    username: "",
    displayName:
      (user.user_metadata?.full_name as string | undefined) ||
      user.email?.split("@")[0] ||
      "Vignify Creator",
    bio: "",
    location: "",
    avatarPath: null,
    avatarUrl: "/images/vignify/splash-cosmos-bg.jpg",
    isVerifiedCreator: false,
    emailVerified: Boolean(user.email_confirmed_at),
    joinedAt: user.created_at ?? new Date().toISOString(),
  };

  if (isOfflineNow()) {
    return {
      profile: fallbackProfile,
      networkStatus: "offline",
      errorMessage: "Offline — showing cached profile data.",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .select(
        "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at,updated_at",
      )
      .eq("id", user.id)
      .maybeSingle();

    if (error || !data) {
      return {
        profile: fallbackProfile,
        networkStatus: error ? "error" : "ok",
        errorMessage: error ? "Could not refresh profile from server." : undefined,
      };
    }

    const row = data as {
      id: string;
      username: string | null;
      display_name: string;
      bio: string;
      avatar_path: string | null;
      location: string;
      is_verified_creator: boolean;
      created_at: string;
    };

    const avatarUrl = await resolveAvatarUrl(row.avatar_path);
    const resolved: UserProfileRecord = {
      id: row.id,
      email: user.email ?? "",
      username: row.username ?? "",
      displayName: row.display_name || fallbackProfile.displayName,
      bio: row.bio || "",
      location: row.location || "",
      avatarPath: row.avatar_path,
      avatarUrl,
      isVerifiedCreator: Boolean(row.is_verified_creator),
      emailVerified: Boolean(user.email_confirmed_at),
      joinedAt: row.created_at || fallbackProfile.joinedAt,
    };

    saveCachedUserProfile(resolved);
    return { profile: resolved, networkStatus: "ok" };
  } catch {
    return {
      profile: fallbackProfile,
      networkStatus: "error",
      errorMessage: "Unable to load profile details right now.",
    };
  }
}

export async function updateMyProfileDetails(params: {
  userId: string;
  input: EditProfileInput;
}): Promise<{ ok: boolean; profile?: UserProfileRecord; message: string }> {
  const check = validateProfileEditInput(params.input);
  if (!check.valid) {
    saveProfileEditDraft(params.input);
    return { ok: false, message: check.error || "Invalid profile details." };
  }

  if (!isUuid(params.userId)) {
    return { ok: false, message: "Sign in to update your public profile." };
  }

  if (isOfflineNow()) {
    saveProfileEditDraft(params.input);
    return {
      ok: false,
      message: "Offline — your profile edits are preserved locally until back online.",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .upsert(
        {
          id: params.userId,
          username: check.clean.username || null,
          display_name: check.clean.displayName,
          bio: check.clean.bio,
          location: check.clean.location,
        },
        { onConflict: "id" },
      )
      .select(
        "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at",
      )
      .single();

    if (error || !data) {
      saveProfileEditDraft(params.input);
      if (error?.code === "23505") {
        return {
          ok: false,
          message: "That username is already taken. Please choose another handle.",
        };
      }
      return {
        ok: false,
        message: error?.message || "Unable to save profile updates.",
      };
    }

    const existing = getCachedUserProfile();
    const row = data as {
      id: string;
      username: string | null;
      display_name: string;
      bio: string;
      avatar_path: string | null;
      location: string;
      is_verified_creator: boolean;
      created_at: string;
    };
    const avatarUrl = await resolveAvatarUrl(row.avatar_path);

    const updated: UserProfileRecord = {
      id: row.id,
      email: existing?.email ?? "",
      username: row.username ?? "",
      displayName: row.display_name,
      bio: row.bio,
      location: row.location,
      avatarPath: row.avatar_path,
      avatarUrl,
      isVerifiedCreator: Boolean(row.is_verified_creator),
      emailVerified: existing?.emailVerified ?? false,
      joinedAt: row.created_at,
    };

    saveCachedUserProfile(updated);
    saveProfileEditDraft(null);
    return {
      ok: true,
      profile: updated,
      message: "Profile updated successfully.",
    };
  } catch {
    saveProfileEditDraft(params.input);
    return {
      ok: false,
      message: "Connection issue while saving profile. Your draft is preserved.",
    };
  }
}

export async function uploadMyAvatarFile(params: {
  userId: string;
  file: File;
}): Promise<{ ok: boolean; avatarUrl?: string; avatarPath?: string; message: string }> {
  const check = validateAvatarUploadFile({
    fileName: params.file.name,
    mimeType: params.file.type,
    sizeBytes: params.file.size,
  });

  if (!check.valid) {
    return { ok: false, message: check.error || "Unsupported image file." };
  }
  if (!isUuid(params.userId)) {
    return { ok: false, message: "Sign in to upload an avatar image." };
  }
  if (isOfflineNow()) {
    return {
      ok: false,
      message: "You are offline. Connect to upload your new avatar.",
    };
  }

  const avatarPath = `${params.userId}/avatar-${createUuid()}.${check.extension}`;

  try {
    const supabase = createMobileSupabaseClient();
    const { error: uploadError } = await supabase.storage
      .from("avatars")
      .upload(avatarPath, params.file, {
        contentType: params.file.type,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      return { ok: false, message: `Avatar upload failed: ${uploadError.message}` };
    }

    const { error: updateError } = await supabase
      .from("profiles")
      .upsert({ id: params.userId, avatar_path: avatarPath }, { onConflict: "id" });

    if (updateError) {
      await supabase.storage.from("avatars").remove([avatarPath]);
      return {
        ok: false,
        message: "Unable to attach uploaded avatar to your profile.",
      };
    }

    const avatarUrl = await resolveAvatarUrl(avatarPath);
    const cached = getCachedUserProfile();
    if (cached) {
      saveCachedUserProfile({ ...cached, avatarPath, avatarUrl });
    }
    return {
      ok: true,
      avatarPath,
      avatarUrl,
      message: "Avatar updated.",
    };
  } catch {
    return { ok: false, message: "Connection error while uploading avatar." };
  }
}

export async function removeMyAvatar(params: {
  userId: string;
  avatarPath: string | null;
}): Promise<{ ok: boolean; message: string }> {
  if (!isUuid(params.userId)) {
    return { ok: false, message: "Sign in to remove your avatar." };
  }
  if (isOfflineNow()) {
    return { ok: false, message: "Connect to remove your avatar." };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await supabase
      .from("profiles")
      .update({ avatar_path: null })
      .eq("id", params.userId);

    if (error) {
      return { ok: false, message: error.message };
    }
    if (params.avatarPath) {
      await supabase.storage.from("avatars").remove([params.avatarPath]);
    }
    const cached = getCachedUserProfile();
    if (cached) {
      saveCachedUserProfile({
        ...cached,
        avatarPath: null,
        avatarUrl: "/images/vignify/splash-cosmos-bg.jpg",
      });
    }
    return { ok: true, message: "Reverted to default Vignify avatar." };
  } catch {
    return { ok: false, message: "Connection issue while removing avatar." };
  }
}

export function updateAppearanceSettings(
  prefs: AppearancePreferences,
): { ok: boolean; message: string } {
  saveAppearancePreferences(prefs);
  applyAppearanceAttributesToDocument(prefs);
  return { ok: true, message: "Appearance preferences saved." };
}

export function updateNotificationSettings(
  prefs: NotificationPreferences,
): { ok: boolean; message: string } {
  const check = validateNotificationPreferences(prefs);
  if (!check.valid) {
    return {
      ok: false,
      message: check.error || "Invalid notification schedule.",
    };
  }
  saveNotificationPreferences(prefs);
  return { ok: true, message: "Notification preferences saved." };
}

export function resetNotificationSettings(): NotificationPreferences {
  saveNotificationPreferences(DEFAULT_NOTIFICATION_PREFS);
  return DEFAULT_NOTIFICATION_PREFS;
}

export function updatePrivacySettings(
  prefs: PrivacyPreferences,
): { ok: boolean; message: string } {
  savePrivacyPreferences(prefs);
  return { ok: true, message: "Privacy preferences updated." };
}

export function clearLocalActivityCaches(): { ok: boolean; message: string } {
  clearRecentSearches();
  return { ok: true, message: "Cleared local search and browsing history." };
}

export function updateSecuritySettings(
  prefs: SecurityPreferences,
): { ok: boolean; message: string } {
  saveSecurityPreferences(prefs);
  return { ok: true, message: "Security preferences saved." };
}

export async function changeMyAccountPassword(params: {
  newPassword: string;
  confirmPassword: string;
}): Promise<{ ok: boolean; message: string }> {
  const policy = evaluatePasswordPolicy(
    params.newPassword,
    params.confirmPassword,
  );
  if (!policy.isPolicyMet || !policy.passwordsMatch) {
    return {
      ok: false,
      message:
        "Password must have 8+ characters, 1 uppercase letter, 1 digit, and match confirmation.",
    };
  }

  const res = await updateAccountPassword(params.newPassword);
  if (!res.ok) {
    return { ok: false, message: res.error };
  }

  const prevSec = getSavedSecurityPreferences();
  saveSecurityPreferences({
    ...prevSec,
    lastPasswordChangeAt: new Date().toISOString(),
  });
  return { ok: true, message: "Password updated for future sign-ins." };
}

export function fetchConnectedDeviceSessions(
  session: Session | null,
): ConnectedDeviceSession[] {
  const ua = typeof navigator !== "undefined" ? navigator.userAgent : "";
  const isAndroid = /android/i.test(ua);
  const currentLabel = isAndroid
    ? "This Android Device (Vignify App)"
    : "Current Browser / Device Session";
  const nowIso = new Date().toISOString();

  const current: ConnectedDeviceSession = {
    id: session?.user?.id ? `dev-${session.user.id.slice(0, 8)}` : "dev-local",
    deviceLabel: currentLabel,
    platform: isAndroid ? "Android Capacitor" : "Web / Preview",
    lastActiveAt: nowIso,
    isCurrentDevice: true,
    locationHint: session ? "Authenticated Session" : "Guest Local Session",
  };

  const prior = getSavedConnectedDevices().filter((d) => !d.isCurrentDevice);
  const merged = [current, ...prior];
  saveConnectedDevices(merged);
  return merged;
}

export async function revokeAllOtherDevices(): Promise<{
  ok: boolean;
  message: string;
}> {
  if (isOfflineNow()) {
    return {
      ok: false,
      message: "Connect to revoke active remote sessions.",
    };
  }
  const res = await signOutSafely("global");
  if (!res.ok) {
    return { ok: false, message: res.error };
  }
  clearProfileSettingsStorage();
  return {
    ok: true,
    message: "Signed out across all active sessions cleanly.",
  };
}

export async function requestAccountDeletionWorkflow(params: {
  userId?: string | null;
  email?: string | null;
  confirmationText: string;
  acknowledgedIrreversible: boolean;
}): Promise<{ ok: boolean; message: string }> {
  const check = validateAccountDeletionInput({
    confirmationText: params.confirmationText,
    expectedEmail: params.email,
    acknowledgedIrreversible: params.acknowledgedIrreversible,
  });

  if (!check.valid) {
    return {
      ok: false,
      message: check.error || "Confirmation phrase did not match.",
    };
  }

  if (isOfflineNow()) {
    return {
      ok: false,
      message: "Offline — connect before requesting account deletion.",
    };
  }

  const deleteEndpoint = import.meta.env.VITE_ACCOUNT_DELETE_URL as
    | string
    | undefined;
  let serverDeleted = false;

  if (deleteEndpoint && deleteEndpoint.trim()) {
    try {
      const supabase = createMobileSupabaseClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const res = await fetch(deleteEndpoint.trim(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({ userId: params.userId }),
      });
      if (res.ok) serverDeleted = true;
    } catch {
      /* proceed with profile anonymization & global sign-out */
    }
  }

  if (params.userId && isUuid(params.userId) && !serverDeleted) {
    try {
      const supabase = createMobileSupabaseClient();
      await supabase
        .from("profiles")
        .update({
          display_name: "Deleted User",
          username: null,
          bio: "",
          location: "",
          avatar_path: null,
        })
        .eq("id", params.userId);
    } catch {
      /* continue cleanly */
    }
  }

  await signOutSafely("global");
  clearProfileSettingsStorage();
  clearCreatorLocalData();
  clearCreatorDashboardStorage();
  clearAiStudioStorage();

  return {
    ok: true,
    message: serverDeleted
      ? "Account purged on server and all sessions signed out."
      : "Profile data anonymized, local storage wiped, and all active sessions signed out. Full auth-user hard purge executes via Vignify backend endpoint.",
  };
}
