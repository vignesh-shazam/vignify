export type MobileEntryStage =
  | "splash"
  | "onboarding"
  | "welcome"
  | "auth"
  | "app";

export type MobileAuthView =
  | "login"
  | "signup"
  | "forgot"
  | "reset"
  | "verify_email"
  | "reset_success";

export type ProtectedMobileAction =
  | "upload"
  | "favorites"
  | "creator_dashboard"
  | "profile"
  | "purchase"
  | null;

export type StartupRoutingInput = {
  shouldShowOnboarding: boolean;
  hasSession: boolean;
  isGuestMode: boolean;
  pendingDeepLinkKind?: "recovery" | "signup_verify" | "pkce_code" | null;
};

export type StartupRoutingDecision = {
  stage: MobileEntryStage;
  authView: MobileAuthView;
  guestMode: boolean;
};

export function shouldShowOnboarding(
  savedVersion: string | null,
  installedVersion: string,
): boolean {
  if (!savedVersion || !installedVersion) {
    return true;
  }
  return savedVersion !== installedVersion;
}

export function resolvePostSplashRoute(
  input: StartupRoutingInput,
): StartupRoutingDecision {
  if (input.pendingDeepLinkKind === "recovery") {
    return {
      stage: "auth",
      authView: "reset",
      guestMode: false,
    };
  }

  if (input.shouldShowOnboarding) {
    return {
      stage: "onboarding",
      authView: "login",
      guestMode: false,
    };
  }

  if (input.hasSession) {
    return {
      stage: "app",
      authView: "login",
      guestMode: false,
    };
  }

  if (input.isGuestMode) {
    return {
      stage: "app",
      authView: "login",
      guestMode: true,
    };
  }

  return {
    stage: "welcome",
    authView: "login",
    guestMode: false,
  };
}

export function describeProtectedAction(action: ProtectedMobileAction): string {
  switch (action) {
    case "upload":
      return "Sign in or create an account to upload creations to Vignify.";
    case "favorites":
      return "Sign in to sync your liked wallpapers and collections across devices.";
    case "creator_dashboard":
      return "Creator Studio, revenue splits, and payouts require a verified account.";
    case "purchase":
      return "Sign in to purchase premium packs and keep receipts in your account.";
    case "profile":
      return "Sign in to manage your Vignify profile and account settings.";
    default:
      return "Sign in to unlock your personal creator library and rewards.";
  }
}

export function computeRemainingCooldownSeconds(
  expiresAtMs: number | null,
  nowMs: number = Date.now(),
): number {
  if (!expiresAtMs || Number.isNaN(expiresAtMs)) return 0;
  return Math.max(0, Math.ceil((expiresAtMs - nowMs) / 1000));
}
