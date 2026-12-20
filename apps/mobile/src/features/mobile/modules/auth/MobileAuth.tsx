"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowLeft,
  ArrowRight,
  Eye,
  EyeOff,
  Loader2,
  LockKeyhole,
  Mail,
  UserRound,
  X,
} from "lucide-react";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import {
  evaluatePasswordPolicy,
  isValidEmail,
  normalizeEmail,
  validateLoginInput,
  validateSignupInput,
} from "../../core/domain/authValidation.ts";
import {
  computeRemainingCooldownSeconds,
  describeProtectedAction,
  type ProtectedMobileAction,
} from "../../core/domain/startupRouting.ts";
import {
  isDeviceOffline,
  sendMagicEmailLink,
  signInWithEmailPassword,
  signInWithGoogleOAuth,
  signUpWithEmailPassword,
} from "../../core/services/mobileAuthService.ts";
import {
  getAuthCooldownExpiry,
  getRememberMePreference,
  setAuthCooldownSeconds,
} from "../../core/services/mobileStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";

export type MobileAuthMode = "login" | "signup";

type MobileAuthProps = {
  initialMode?: MobileAuthMode;
  redirectAction?: ProtectedMobileAction;
  configError?: string | null;
  statusBanner?: string | null;
  onBackToWelcome: () => void;
  onBrowseAsGuest: () => void;
  onForgotPassword: () => void;
  onRequireEmailVerification: (email: string) => void;
  onAuthenticated: (session: Session | null) => void;
  onModeChange?: (mode: MobileAuthMode) => void;
};

const LOGIN_COOLDOWN_KEY = "auth-login-rate-limit";

function GoogleMark() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
      <path
        fill="#4285F4"
        d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.51h6.47a5.54 5.54 0 0 1-2.4 3.63v3.02h3.88c2.27-2.09 3.54-5.17 3.54-8.89Z"
      />
      <path
        fill="#34A853"
        d="M12 24c3.24 0 5.95-1.07 7.94-2.9l-3.88-3.02c-1.07.72-2.45 1.16-4.06 1.16-3.12 0-5.77-2.11-6.72-4.96H1.28v3.12A12 12 0 0 0 12 24Z"
      />
      <path
        fill="#FBBC05"
        d="M5.28 14.28A7.2 7.2 0 0 1 4.9 12c0-.79.14-1.56.38-2.28V6.6H1.28A12 12 0 0 0 0 12c0 1.94.46 3.77 1.28 5.4l4-3.12Z"
      />
      <path
        fill="#EA4335"
        d="M12 4.76c1.76 0 3.34.61 4.58 1.8l3.43-3.43C17.95 1.19 15.24 0 12 0A12 12 0 0 0 1.28 6.6l4 3.12C6.23 6.87 8.88 4.76 12 4.76Z"
      />
    </svg>
  );
}

export default function MobileAuth({
  initialMode = "login",
  redirectAction = null,
  configError = null,
  statusBanner = null,
  onBackToWelcome,
  onBrowseAsGuest,
  onForgotPassword,
  onRequireEmailVerification,
  onAuthenticated,
  onModeChange,
}: MobileAuthProps) {
  const [mode, setMode] = useState<MobileAuthMode>(initialMode);
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirmPassword, setShowConfirmPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(() => getRememberMePreference());
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [googleBusy, setGoogleBusy] = useState(false);
  const [magicLinkBusy, setMagicLinkBusy] = useState(false);
  const [magicLinkNotice, setMagicLinkNotice] = useState<string | null>(null);
  const [legalDialog, setLegalDialog] = useState<"terms" | "privacy" | null>(
    null,
  );
  const [offline, setOffline] = useState(() => isDeviceOffline());
  const [error, setError] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<
    string | null
  >(null);
  const [cooldownSec, setCooldownSec] = useState(() =>
    computeRemainingCooldownSeconds(getAuthCooldownExpiry(LOGIN_COOLDOWN_KEY)),
  );

  const emailInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    const syncNetwork = () => setOffline(isDeviceOffline());
    window.addEventListener("online", syncNetwork);
    window.addEventListener("offline", syncNetwork);
    return () => {
      window.removeEventListener("online", syncNetwork);
      window.removeEventListener("offline", syncNetwork);
    };
  }, []);

  useEffect(() => {
    if (cooldownSec <= 0) return;
    const timer = window.setInterval(() => {
      setCooldownSec((prev) => (prev <= 1 ? 0 : prev - 1));
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  const passwordPolicy = useMemo(
    () => evaluatePasswordPolicy(password, confirmPassword),
    [password, confirmPassword],
  );

  function switchMode(next: MobileAuthMode) {
    setMode(next);
    setError(null);
    setMagicLinkNotice(null);
    setNeedsVerificationEmail(null);
    onModeChange?.(next);
  }

  async function handleGoogleContinue() {
    setError(null);
    setMagicLinkNotice(null);
    if (isDeviceOffline()) {
      setError("You appear to be offline. Connect to sign in with Google.");
      return;
    }

    setGoogleBusy(true);
    const res = await signInWithGoogleOAuth();
    if (!res.ok) {
      setGoogleBusy(false);
      setError(res.error);
    }
  }

  async function handleMagicEmailLink() {
    setError(null);
    setMagicLinkNotice(null);

    if (isDeviceOffline()) {
      setError("You appear to be offline. Connect to send an email sign-in link.");
      return;
    }

    const clean = normalizeEmail(email);
    if (!clean || !isValidEmail(clean)) {
      setError("Enter your email address above first to receive a sign-in link.");
      emailInputRef.current?.focus();
      return;
    }

    setMagicLinkBusy(true);
    const res = await sendMagicEmailLink(clean);
    setMagicLinkBusy(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setMagicLinkNotice(res.message);
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    if (busy || googleBusy || magicLinkBusy || cooldownSec > 0) return;
    setError(null);
    setMagicLinkNotice(null);
    setNeedsVerificationEmail(null);

    if (isDeviceOffline()) {
      setError(
        "You appear to be offline. Connect to the internet or browse as guest.",
      );
      return;
    }

    if (mode === "login") {
      const validationError = validateLoginInput({ email, password });
      if (validationError) {
        setError(validationError);
        return;
      }

      setBusy(true);
      const res = await signInWithEmailPassword({
        email,
        password,
        rememberMe,
      });
      setBusy(false);

      if (!res.ok) {
        setError(res.error);
        if (res.error.toLowerCase().includes("verify your email")) {
          setNeedsVerificationEmail(normalizeEmail(email));
        }
        if (res.error.toLowerCase().includes("too many attempts")) {
          setAuthCooldownSeconds(LOGIN_COOLDOWN_KEY, 30);
          setCooldownSec(30);
        }
        return;
      }

      onAuthenticated(res.session);
      return;
    }

    const signupValidationError = validateSignupInput({
      fullName,
      email,
      password,
      confirmPassword,
      acceptedTerms,
    });
    if (signupValidationError) {
      setError(signupValidationError);
      return;
    }

    setBusy(true);
    const signupRes = await signUpWithEmailPassword({
      fullName,
      email,
      password,
    });
    setBusy(false);

    if (!signupRes.ok) {
      setError(signupRes.error);
      if (signupRes.error.toLowerCase().includes("too many attempts")) {
        setAuthCooldownSeconds(LOGIN_COOLDOWN_KEY, 30);
        setCooldownSec(30);
      }
      return;
    }

    if (signupRes.outcome.kind === "authenticated") {
      onAuthenticated(signupRes.outcome.session);
      return;
    }

    onRequireEmailVerification(signupRes.outcome.email);
  }

  const isSignup = mode === "signup";
  const barColors = [
    "bg-slate-600",
    "bg-rose-500",
    "bg-amber-400",
    "bg-sky-400",
    "bg-emerald-400",
  ];

  return (
    <main
      className="vignify-auth"
      aria-label={isSignup ? "MOB-008 Signup" : "MOB-007 Login"}
    >
      {/* Top quiet utility bar */}
      <div className="vignify-auth-topbar">
        <button
          type="button"
          onClick={onBackToWelcome}
          aria-label="Back to Welcome screen"
          className="vignify-auth-back"
        >
          <ArrowLeft size={18} />
        </button>

        <button
          type="button"
          onClick={onBrowseAsGuest}
          className="vignify-auth-guest-link"
        >
          Guest
        </button>
      </div>

      {/* Centered Crystal Butterfly Brand Header */}
      <header className="vignify-auth-brand">
        <div className="vignify-auth-emblem" aria-hidden="true">
          <VignifyLogo variant="butterfly" size={64} />
        </div>
        <span className="vignify-auth-brand-wordmark">Vignify</span>
        <p className="vignify-auth-brand-tagline">
          <span>Personalize</span>
          <span className="vignify-auth-dot" aria-hidden="true" />
          <span>Create</span>
          <span className="vignify-auth-dot" aria-hidden="true" />
          <span>Explore</span>
        </p>
      </header>

      {/* Main Auth Form Stack */}
      <section className="vignify-auth-body" key={mode}>
        <div className="vignify-auth-heading">
          <h1>{isSignup ? "Create Account" : "Welcome Back!"}</h1>
          <p>
            {isSignup
              ? "Join Vignify and unlock a world of customization"
              : "Sign in to continue your customization journey"}
          </p>
        </div>

        {offline && (
          <MobileFeedbackBanner
            tone="offline"
            message="No internet connection detected. Reconnect or browse offline as guest."
          />
        )}

        {configError && (
          <MobileFeedbackBanner tone="error" message={configError} />
        )}

        {!configError && redirectAction && (
          <MobileFeedbackBanner
            tone="info"
            message={describeProtectedAction(redirectAction)}
          />
        )}

        {statusBanner && (
          <MobileFeedbackBanner tone="success" message={statusBanner} />
        )}

        {magicLinkNotice && (
          <MobileFeedbackBanner tone="success" message={magicLinkNotice} />
        )}

        <form className="vignify-auth-form" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <div className="vignify-auth-input-wrap">
              <UserRound
                size={17}
                className="vignify-auth-input-icon"
                aria-hidden="true"
              />
              <input
                type="text"
                autoComplete="name"
                aria-label="Full Name"
                placeholder="Full Name"
                value={fullName}
                onChange={(e) => setFullName(e.target.value)}
                maxLength={80}
                required
                className="vignify-auth-input"
              />
            </div>
          )}

          <div className="vignify-auth-input-wrap">
            <Mail
              size={17}
              className="vignify-auth-input-icon"
              aria-hidden="true"
            />
            <input
              ref={emailInputRef}
              type="email"
              inputMode="email"
              autoComplete="email"
              aria-label="Email Address"
              placeholder="Email Address"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              maxLength={254}
              required
              className="vignify-auth-input"
            />
          </div>

          <div className="vignify-auth-input-wrap">
            <LockKeyhole
              size={17}
              className="vignify-auth-input-icon"
              aria-hidden="true"
            />
            <input
              type={showPassword ? "text" : "password"}
              autoComplete={isSignup ? "new-password" : "current-password"}
              aria-label="Password"
              placeholder="Password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="vignify-auth-input has-trailing"
            />
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              aria-label={showPassword ? "Hide password" : "Show password"}
              className="vignify-auth-eye-btn"
            >
              {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
            </button>
          </div>

          {isSignup && password.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-purple-400/20 bg-purple-950/30 p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="text-[#c5c7e8]">Password strength</span>
                <strong className="text-[#d8b4fe]">
                  {passwordPolicy.scoreLabel}
                </strong>
              </div>
              <div className="grid grid-cols-4 gap-1.5">
                {[1, 2, 3, 4].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 rounded-full transition ${
                      level <= passwordPolicy.score
                        ? barColors[passwordPolicy.score]
                        : "bg-white/15"
                    }`}
                  />
                ))}
              </div>
              <p className="text-[10.5px] text-[#aeb1d6]">
                Min 8 chars, at least one uppercase letter and one number.
              </p>
            </div>
          )}

          {isSignup && (
            <div className="vignify-auth-input-wrap">
              <LockKeyhole
                size={17}
                className="vignify-auth-input-icon"
                aria-hidden="true"
              />
              <input
                type={showConfirmPassword ? "text" : "password"}
                autoComplete="new-password"
                aria-label="Confirm Password"
                placeholder="Confirm Password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                required
                className="vignify-auth-input has-trailing"
              />
              <button
                type="button"
                onClick={() => setShowConfirmPassword((prev) => !prev)}
                aria-label={
                  showConfirmPassword
                    ? "Hide confirm password"
                    : "Show confirm password"
                }
                className="vignify-auth-eye-btn"
              >
                {showConfirmPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            </div>
          )}

          {!isSignup ? (
            <div className="vignify-auth-meta-row">
              <label className="vignify-auth-check-label">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="vignify-auth-checkbox"
                />
                <span>Remember Me</span>
              </label>

              <button
                type="button"
                onClick={onForgotPassword}
                className="vignify-auth-forgot"
              >
                Forgot Password?
              </button>
            </div>
          ) : (
            <label className="vignify-auth-terms-row">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="vignify-auth-checkbox mt-0.5"
              />
              <span>
                I agree to the{" "}
                <button
                  type="button"
                  onClick={() => setLegalDialog("terms")}
                  className="font-semibold text-[#c084fc] hover:underline"
                >
                  Terms of Service
                </button>{" "}
                and{" "}
                <button
                  type="button"
                  onClick={() => setLegalDialog("privacy")}
                  className="font-semibold text-[#c084fc] hover:underline"
                >
                  Privacy Policy
                </button>
              </span>
            </label>
          )}

          {error && <MobileFeedbackBanner tone="error" message={error} />}

          {needsVerificationEmail && (
            <MobileButton
              type="button"
              variant="secondary"
              fullWidth
              onClick={() => onRequireEmailVerification(needsVerificationEmail)}
            >
              Open Email Verification Screen
            </MobileButton>
          )}

          <button
            type="submit"
            disabled={busy || googleBusy || magicLinkBusy || cooldownSec > 0}
            className="vignify-auth-submit-btn"
          >
            {busy ? (
              <>
                <Loader2 size={18} className="vm-spin" aria-hidden="true" />
                <span>
                  {isSignup ? "Creating Account..." : "Signing In..."}
                </span>
              </>
            ) : cooldownSec > 0 ? (
              <span>Try again in {cooldownSec}s</span>
            ) : (
              <>
                <span>{isSignup ? "Sign Up" : "Login"}</span>
                <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
              </>
            )}
          </button>
        </form>

        <div className="vignify-auth-divider" aria-hidden="true">
          <span className="vignify-auth-divider-line" />
          <span>{isSignup ? "or sign up with" : "or continue with"}</span>
          <span className="vignify-auth-divider-line" />
        </div>

        <div className="vignify-auth-alt-actions">
          <button
            type="button"
            onClick={() => void handleGoogleContinue()}
            disabled={busy || googleBusy || magicLinkBusy}
            className="vignify-auth-google-btn"
          >
            {googleBusy ? (
              <Loader2 size={18} className="vm-spin text-[#4f46e5]" />
            ) : (
              <GoogleMark />
            )}
            <span>
              {googleBusy ? "Connecting to Google..." : "Continue with Google"}
            </span>
          </button>

          {!isSignup && (
            <button
              type="button"
              onClick={() => void handleMagicEmailLink()}
              disabled={busy || googleBusy || magicLinkBusy}
              className="vignify-auth-magic-btn"
            >
              {magicLinkBusy ? (
                <Loader2 size={17} className="vm-spin" aria-hidden="true" />
              ) : (
                <Mail size={17} aria-hidden="true" />
              )}
              <span>
                {magicLinkBusy
                  ? "Sending Sign-In Link..."
                  : "Continue with Email Link"}
              </span>
            </button>
          )}
        </div>
      </section>

      <footer className="vignify-auth-footer">
        {isSignup ? (
          <p>
            Already have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("login")}
              className="vignify-auth-switch-link"
            >
              Login
            </button>
          </p>
        ) : (
          <p>
            Don&apos;t have an account?{" "}
            <button
              type="button"
              onClick={() => switchMode("signup")}
              className="vignify-auth-switch-link"
            >
              Sign Up
            </button>
          </p>
        )}
      </footer>

      {legalDialog && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-md"
          role="dialog"
          aria-modal="true"
          aria-label={
            legalDialog === "terms" ? "Terms of Service" : "Privacy Policy"
          }
        >
          <div className="vm-cosmic-card w-full max-w-sm space-y-3 rounded-3xl p-5">
            <div className="flex items-center justify-between gap-2">
              <h2 className="text-base font-extrabold text-white">
                {legalDialog === "terms"
                  ? "Vignify Terms of Service"
                  : "Vignify Privacy Policy"}
              </h2>
              <button
                type="button"
                onClick={() => setLegalDialog(null)}
                aria-label="Close legal summary"
                className="grid h-8 w-8 place-items-center rounded-full border border-white/15 bg-white/10 text-white"
              >
                <X size={15} />
              </button>
            </div>
            <p className="text-xs leading-relaxed text-[#c6c8e8]">
              {legalDialog === "terms"
                ? "By creating an account on Vignify, you agree to upload only original or properly licensed customization assets, respect creator entitlements, and follow community guidelines."
                : "Vignify stores only the profile details, saved preferences, and session credentials required to sync your downloads, purchases, favorites, and creator uploads securely via Supabase."}
            </p>
            <MobileButton
              type="button"
              variant="primary"
              fullWidth
              onClick={() => setLegalDialog(null)}
            >
              Got It
            </MobileButton>
          </div>
        </div>
      )}
    </main>
  );
}
