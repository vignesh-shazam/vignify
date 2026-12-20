import type { Session, SupabaseClient } from "@supabase/supabase-js";
import { Capacitor } from "@capacitor/core";
import { createMobileSupabaseClient } from "@/lib/supabase";
import {
  mapSafeAuthError,
  normalizeEmail,
  parseAuthDeepLink,
} from "../domain/authValidation.ts";
import {
  setPendingVerifyEmail,
  setRememberMePreference,
} from "./mobileStorage.ts";

export type StartupSessionResult = {
  session: Session | null;
  timedOut: boolean;
  errorMessage: string | null;
  configured: boolean;
};

export type SignUpOutcome =
  | { kind: "authenticated"; email: string; session: Session }
  | { kind: "verification_required"; email: string };

export const MOBILE_RESET_REDIRECT_URI = "vignify://reset-password";
export const MOBILE_VERIFY_REDIRECT_URI = "vignify://auth/verify";

function resolveAuthRedirectUri(fallback: string): string {
  if (Capacitor.isNativePlatform()) {
    return fallback;
  }
  if (typeof window !== "undefined" && window.location?.origin) {
    return window.location.origin;
  }
  return fallback;
}

export async function signInWithGoogleOAuth(): Promise<
  { ok: true } | { ok: false; error: string }
> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const res = await withTimeout(
      supabase.auth.signInWithOAuth({
        provider: "google",
        options: {
          redirectTo: resolveAuthRedirectUri(MOBILE_VERIFY_REDIRECT_URI),
          queryParams: {
            access_type: "offline",
            prompt: "select_account",
          },
        },
      }),
      12000,
      "Google sign-in request timed out",
    );

    if (!res.ok) {
      return {
        ok: false,
        error: mapSafeAuthError(res.error, { isOffline: isDeviceOffline() }),
      };
    }

    if (res.value.error) {
      return {
        ok: false,
        error: mapSafeAuthError(res.value.error, { isOffline: isDeviceOffline() }),
      };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function sendMagicEmailLink(
  rawEmail: string,
): Promise<{ ok: true; message: string } | { ok: false; error: string }> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  const email = normalizeEmail(rawEmail);
  try {
    const supabase = createMobileSupabaseClient();
    const res = await withTimeout(
      supabase.auth.signInWithOtp({
        email,
        options: {
          shouldCreateUser: true,
          emailRedirectTo: resolveAuthRedirectUri(MOBILE_VERIFY_REDIRECT_URI),
        },
      }),
      12000,
      "Magic link request timed out",
    );

    if (!res.ok) {
      return {
        ok: false,
        error: mapSafeAuthError(res.error, { isOffline: isDeviceOffline() }),
      };
    }

    if (res.value.error) {
      return {
        ok: false,
        error: mapSafeAuthError(res.value.error, { isOffline: isDeviceOffline() }),
      };
    }

    return {
      ok: true,
      message: `Magic sign-in link sent to ${email}. Open the email link to continue.`,
    };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export function isDeviceOffline(): boolean {
  if (typeof navigator === "undefined") return false;
  return navigator.onLine === false;
}

export async function withTimeout<T>(
  promise: Promise<T>,
  timeoutMs: number,
  timeoutMessage: string,
): Promise<{ ok: true; value: T } | { ok: false; timedOut: boolean; error: Error }> {
  let timerId: number | undefined;
  try {
    const value = await Promise.race([
      promise,
      new Promise<never>((_, reject) => {
        timerId = window.setTimeout(() => {
          reject(new Error(timeoutMessage));
        }, timeoutMs);
      }),
    ]);
    return { ok: true, value };
  } catch (err) {
    const error = err instanceof Error ? err : new Error(String(err));
    return {
      ok: false,
      timedOut: error.message === timeoutMessage,
      error,
    };
  } finally {
    if (timerId !== undefined) {
      window.clearTimeout(timerId);
    }
  }
}

export async function initializeStartupSession(
  timeoutMs = 4500,
): Promise<StartupSessionResult> {
  let supabase: SupabaseClient;
  try {
    supabase = createMobileSupabaseClient();
  } catch (err) {
    return {
      session: null,
      timedOut: false,
      configured: false,
      errorMessage: mapSafeAuthError(err),
    };
  }

  const res = await withTimeout(
    supabase.auth.getSession(),
    timeoutMs,
    "Startup session check timed out",
  );

  if (!res.ok) {
    return {
      session: null,
      timedOut: res.timedOut,
      configured: true,
      errorMessage: res.timedOut
        ? "Startup check timed out on a slow connection."
        : mapSafeAuthError(res.error, { isOffline: isDeviceOffline() }),
    };
  }

  if (res.value.error) {
    return {
      session: null,
      timedOut: false,
      configured: true,
      errorMessage: mapSafeAuthError(res.value.error, {
        isOffline: isDeviceOffline(),
      }),
    };
  }

  return {
    session: res.value.data.session ?? null,
    timedOut: false,
    configured: true,
    errorMessage: null,
  };
}

export async function signInWithEmailPassword(input: {
  email: string;
  password: string;
  rememberMe: boolean;
}): Promise<{ ok: true; session: Session | null } | { ok: false; error: string }> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const res = await withTimeout(
      supabase.auth.signInWithPassword({
        email: normalizeEmail(input.email),
        password: input.password,
      }),
      12000,
      "Sign-in request timed out",
    );

    if (!res.ok) {
      return {
        ok: false,
        error: mapSafeAuthError(res.error, { isOffline: isDeviceOffline() }),
      };
    }

    if (res.value.error) {
      return {
        ok: false,
        error: mapSafeAuthError(res.value.error, { isOffline: isDeviceOffline() }),
      };
    }

    setRememberMePreference(input.rememberMe);
    setPendingVerifyEmail("");
    return { ok: true, session: res.value.data.session ?? null };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function signUpWithEmailPassword(input: {
  fullName: string;
  email: string;
  password: string;
}): Promise<{ ok: true; outcome: SignUpOutcome } | { ok: false; error: string }> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  const email = normalizeEmail(input.email);

  try {
    const supabase = createMobileSupabaseClient();
    const res = await withTimeout(
      supabase.auth.signUp({
        email,
        password: input.password,
        options: {
          emailRedirectTo: MOBILE_VERIFY_REDIRECT_URI,
          data: {
            full_name: input.fullName.trim(),
            display_name: input.fullName.trim(),
          },
        },
      }),
      12000,
      "Account creation timed out",
    );

    if (!res.ok) {
      return {
        ok: false,
        error: mapSafeAuthError(res.error, { isOffline: isDeviceOffline() }),
      };
    }

    if (res.value.error) {
      return {
        ok: false,
        error: mapSafeAuthError(res.value.error, { isOffline: isDeviceOffline() }),
      };
    }

    const session = res.value.data.session;
    if (session) {
      setPendingVerifyEmail("");
      return {
        ok: true,
        outcome: { kind: "authenticated", email, session },
      };
    }

    setPendingVerifyEmail(email);
    return {
      ok: true,
      outcome: { kind: "verification_required", email },
    };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function resendSignupVerification(
  rawEmail: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email: normalizeEmail(rawEmail),
      options: {
        emailRedirectTo: MOBILE_VERIFY_REDIRECT_URI,
      },
    });
    if (error) {
      return { ok: false, error: mapSafeAuthError(error) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function checkEmailVerificationStatus(): Promise<{
  verified: boolean;
  session: Session | null;
  error: string | null;
}> {
  if (isDeviceOffline()) {
    return {
      verified: false,
      session: null,
      error: mapSafeAuthError(null, { isOffline: true }),
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user?.email_confirmed_at) {
      setPendingVerifyEmail("");
      return {
        verified: true,
        session: sessionData.session,
        error: null,
      };
    }

    const { data: refreshData } = await supabase.auth.refreshSession();
    if (refreshData.session?.user?.email_confirmed_at) {
      setPendingVerifyEmail("");
      return {
        verified: true,
        session: refreshData.session,
        error: null,
      };
    }

    return {
      verified: false,
      session: refreshData.session ?? null,
      error:
        "Verification is still pending. Open the verification link in your email or sign in once confirmed.",
    };
  } catch (err) {
    return {
      verified: false,
      session: null,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function sendPasswordReset(
  rawEmail: string,
): Promise<{ ok: true; genericMessage: string } | { ok: false; error: string }> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const res = await withTimeout(
      supabase.auth.resetPasswordForEmail(normalizeEmail(rawEmail), {
        redirectTo: MOBILE_RESET_REDIRECT_URI,
      }),
      12000,
      "Recovery request timed out",
    );

    if (!res.ok) {
      return {
        ok: false,
        error: mapSafeAuthError(res.error, { isOffline: isDeviceOffline() }),
      };
    }

    // Only surface rate-limit/network errors; avoid confirming whether an account exists.
    if (res.value.error) {
      const msg = res.value.error.message.toLowerCase();
      if (msg.includes("rate limit") || msg.includes("429") || msg.includes("too many")) {
        return { ok: false, error: mapSafeAuthError(res.value.error) };
      }
    }

    return {
      ok: true,
      genericMessage:
        "If an account exists for this email, you will receive password-reset instructions shortly.",
    };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function hasActiveRecoverySession(): Promise<boolean> {
  try {
    const supabase = createMobileSupabaseClient();
    const { data } = await supabase.auth.getSession();
    return Boolean(data.session?.user);
  } catch {
    return false;
  }
}

export async function updateAccountPassword(
  newPassword: string,
): Promise<{ ok: true } | { ok: false; error: string }> {
  if (isDeviceOffline()) {
    return { ok: false, error: mapSafeAuthError(null, { isOffline: true }) };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await supabase.auth.updateUser({
      password: newPassword,
    });
    if (error) {
      return { ok: false, error: mapSafeAuthError(error) };
    }
    if (!data.user) {
      return {
        ok: false,
        error:
          "Your recovery session has expired. Open the latest password-reset link from your email.",
      };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function signOutSafely(
  scope: "local" | "global" = "local",
): Promise<{ ok: true } | { ok: false; error: string }> {
  try {
    const supabase = createMobileSupabaseClient();
    const { error } = await supabase.auth.signOut({ scope });
    if (error) {
      return { ok: false, error: mapSafeAuthError(error) };
    }
    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}

export async function applyAuthDeepLink(url: string): Promise<{
  kind: "recovery" | "signup_verify" | "pkce_code" | "error" | "unknown";
  errorMessage: string | null;
}> {
  const parsed = parseAuthDeepLink(url);
  if (parsed.kind === "error") {
    return { kind: "error", errorMessage: parsed.errorMessage };
  }
  if (parsed.kind === "unknown") {
    return { kind: "unknown", errorMessage: null };
  }

  try {
    const supabase = createMobileSupabaseClient();
    if (parsed.accessToken && parsed.refreshToken) {
      const { error } = await supabase.auth.setSession({
        access_token: parsed.accessToken,
        refresh_token: parsed.refreshToken,
      });
      if (error) {
        return { kind: "error", errorMessage: mapSafeAuthError(error) };
      }
      return { kind: parsed.kind, errorMessage: null };
    }

    if (parsed.code) {
      const { error } = await supabase.auth.exchangeCodeForSession(parsed.code);
      if (error) {
        return { kind: "error", errorMessage: mapSafeAuthError(error) };
      }
      return { kind: parsed.kind, errorMessage: null };
    }

    return { kind: parsed.kind, errorMessage: null };
  } catch (err) {
    return {
      kind: "error",
      errorMessage: mapSafeAuthError(err, { isOffline: isDeviceOffline() }),
    };
  }
}
