export type PasswordPolicyCheck = {
  id: "length" | "upper" | "lower" | "digit" | "match";
  label: string;
  valid: boolean;
};

export type PasswordPolicyResult = {
  score: 0 | 1 | 2 | 3 | 4;
  scoreLabel: "" | "Weak" | "Fair" | "Good" | "Strong";
  isPolicyMet: boolean;
  passwordsMatch: boolean;
  checks: readonly PasswordPolicyCheck[];
};

export type ParsedAuthDeepLink = {
  kind: "recovery" | "signup_verify" | "pkce_code" | "error" | "unknown";
  accessToken: string | null;
  refreshToken: string | null;
  code: string | null;
  errorMessage: string | null;
};

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(raw: string): boolean {
  const normalized = normalizeEmail(raw);
  if (!normalized || normalized.length > 254) {
    return false;
  }
  return EMAIL_REGEX.test(normalized);
}

export function validateDisplayName(raw: string): string | null {
  const trimmed = raw.trim();
  if (!trimmed) {
    return "Please enter your display name.";
  }
  if (trimmed.length < 2) {
    return "Display name must be at least 2 characters.";
  }
  if (trimmed.length > 80) {
    return "Display name must be 80 characters or fewer.";
  }
  return null;
}

export function evaluatePasswordPolicy(
  password: string,
  confirmPassword: string,
): PasswordPolicyResult {
  const hasLength = password.length >= 8;
  const hasUpper = /[A-Z]/.test(password);
  const hasLower = /[a-z]/.test(password);
  const hasDigit = /\d/.test(password);
  const hasSymbol = /[^A-Za-z0-9]/.test(password);
  const passwordsMatch = password.length > 0 && password === confirmPassword;

  const rawScore = [
    hasLength,
    hasUpper && hasLower,
    hasDigit,
    hasSymbol,
  ].filter(Boolean).length as 0 | 1 | 2 | 3 | 4;

  const labels: Record<0 | 1 | 2 | 3 | 4, "" | "Weak" | "Fair" | "Good" | "Strong"> = {
    0: "",
    1: "Weak",
    2: "Fair",
    3: "Good",
    4: "Strong",
  };

  return {
    score: rawScore,
    scoreLabel: labels[rawScore],
    isPolicyMet: hasLength && hasUpper && hasDigit,
    passwordsMatch,
    checks: [
      { id: "length", label: "At least 8 characters", valid: hasLength },
      { id: "upper", label: "One uppercase letter", valid: hasUpper },
      { id: "lower", label: "One lowercase letter", valid: hasLower },
      { id: "digit", label: "One number", valid: hasDigit },
      { id: "match", label: "Passwords match", valid: passwordsMatch },
    ],
  };
}

export function validateLoginInput(input: {
  email: string;
  password: string;
}): string | null {
  if (!normalizeEmail(input.email) || !input.password) {
    return "Enter your email address and password to continue.";
  }
  if (!isValidEmail(input.email)) {
    return "Enter a valid email address (for example, name@example.com).";
  }
  if (input.password.length < 6) {
    return "Password must be at least 6 characters.";
  }
  return null;
}

export function validateSignupInput(input: {
  fullName: string;
  email: string;
  password: string;
  confirmPassword: string;
  acceptedTerms: boolean;
}): string | null {
  const nameError = validateDisplayName(input.fullName);
  if (nameError) return nameError;

  if (!isValidEmail(input.email)) {
    return "Please enter a valid email address.";
  }

  const policy = evaluatePasswordPolicy(input.password, input.confirmPassword);
  if (!policy.isPolicyMet) {
    return "Use at least 8 characters with one uppercase letter and one number.";
  }

  if (!policy.passwordsMatch) {
    return "Your passwords do not match.";
  }

  if (!input.acceptedTerms) {
    return "Please accept the Terms of Service and Privacy Policy to continue.";
  }

  return null;
}

export function validateResetPasswordInput(input: {
  password: string;
  confirmPassword: string;
}): string | null {
  const policy = evaluatePasswordPolicy(input.password, input.confirmPassword);
  if (!policy.isPolicyMet) {
    return "Please meet all password strength requirements before updating.";
  }
  if (!policy.passwordsMatch) {
    return "Your passwords do not match.";
  }
  return null;
}

export function mapSafeAuthError(
  error: unknown,
  options?: { isOffline?: boolean },
): string {
  if (options?.isOffline) {
    return "You appear to be offline. Check your internet connection and try again.";
  }

  const raw =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";
  const msg = raw.toLowerCase();

  if (!msg) {
    return "Something went wrong while contacting Vignify. Please try again.";
  }

  if (
    msg.includes("rate limit") ||
    msg.includes("too many requests") ||
    msg.includes("429") ||
    msg.includes("over_email_send_rate_limit")
  ) {
    return "Too many attempts right now. Please wait a moment and try again.";
  }

  if (
    msg.includes("failed to fetch") ||
    msg.includes("network") ||
    msg.includes("timeout") ||
    msg.includes("econnrefused")
  ) {
    return "Network connection timed out. Check your connection and retry.";
  }

  if (msg.includes("invalid login credentials")) {
    return "Incorrect email or password. Please check your credentials and try again.";
  }

  if (msg.includes("email not confirmed")) {
    return "Please verify your email address first using the link sent to your inbox.";
  }

  if (
    msg.includes("user already registered") ||
    msg.includes("already exists")
  ) {
    return "An account with this email already exists. Try signing in instead.";
  }

  if (msg.includes("expired") || msg.includes("otp_expired")) {
    return "This security link has expired or already been used. Request a fresh link to continue.";
  }

  if (msg.includes("same password") || msg.includes("different from the old")) {
    return "Choose a new password that is different from your current password.";
  }

  if (msg.includes("supabase credentials are missing")) {
    return "Mobile authentication is not configured for this build yet.";
  }

  return "Unable to complete authentication right now. Please try again.";
}

export function parseAuthDeepLink(urlString: string): ParsedAuthDeepLink {
  try {
    const parsedUrl = new URL(urlString);
    const hashParams = new URLSearchParams(parsedUrl.hash.replace(/^#/, ""));
    const queryParams = parsedUrl.searchParams;

    const accessToken =
      hashParams.get("access_token") ?? queryParams.get("access_token");
    const refreshToken =
      hashParams.get("refresh_token") ?? queryParams.get("refresh_token");
    const type = (
      hashParams.get("type") ??
      queryParams.get("type") ??
      ""
    ).toLowerCase();
    const code = queryParams.get("code") ?? hashParams.get("code");
    const errDesc =
      hashParams.get("error_description") ??
      queryParams.get("error_description") ??
      hashParams.get("error") ??
      queryParams.get("error");

    if (errDesc) {
      return {
        kind: "error",
        accessToken: null,
        refreshToken: null,
        code: null,
        errorMessage: mapSafeAuthError(errDesc),
      };
    }

    if (accessToken && refreshToken) {
      if (
        type === "recovery" ||
        parsedUrl.pathname.includes("reset-password") ||
        parsedUrl.host === "reset-password"
      ) {
        return {
          kind: "recovery",
          accessToken,
          refreshToken,
          code,
          errorMessage: null,
        };
      }

      if (type === "signup" || type === "email" || parsedUrl.pathname.includes("verify")) {
        return {
          kind: "signup_verify",
          accessToken,
          refreshToken,
          code,
          errorMessage: null,
        };
      }
    }

    if (code) {
      const isRecoveryPath =
        type === "recovery" ||
        parsedUrl.pathname.includes("reset-password") ||
        parsedUrl.host === "reset-password";
      return {
        kind: isRecoveryPath ? "recovery" : "pkce_code",
        accessToken: null,
        refreshToken: null,
        code,
        errorMessage: null,
      };
    }

    if (parsedUrl.pathname.includes("verify") || parsedUrl.host === "auth") {
      return {
        kind: type === "recovery" ? "recovery" : "signup_verify",
        accessToken,
        refreshToken,
        code,
        errorMessage: null,
      };
    }

    return {
      kind: "unknown",
      accessToken: null,
      refreshToken: null,
      code: null,
      errorMessage: null,
    };
  } catch {
    return {
      kind: "unknown",
      accessToken: null,
      refreshToken: null,
      code: null,
      errorMessage: null,
    };
  }
}

export function maskEmailAddress(email: string): string {
  const normalized = normalizeEmail(email);
  const atIdx = normalized.indexOf("@");
  if (atIdx <= 1) return normalized;
  const local = normalized.slice(0, atIdx);
  const domain = normalized.slice(atIdx);
  const visible = local.slice(0, Math.min(2, local.length));
  return `${visible}${"•".repeat(Math.max(2, Math.min(5, local.length - visible.length)))}${domain}`;
}
