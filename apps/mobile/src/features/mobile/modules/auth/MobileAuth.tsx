"use client";

import { useEffect, useMemo, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowRight,
  Compass,
  Eye,
  EyeOff,
  LockKeyhole,
  Mail,
  ShieldCheck,
  UserRound,
} from "lucide-react";
import {
  evaluatePasswordPolicy,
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
  signInWithEmailPassword,
  signUpWithEmailPassword,
} from "../../core/services/mobileAuthService.ts";
import {
  getAuthCooldownExpiry,
  getRememberMePreference,
  setAuthCooldownSeconds,
} from "../../core/services/mobileStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileHeaderBar } from "../../shared/ui/MobileHeaderBar.tsx";
import { MobileTextField } from "../../shared/ui/MobileTextField.tsx";
import VignifyLogo from "../../components/VignifyLogo.tsx";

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
  const [rememberMe, setRememberMe] = useState(() => getRememberMePreference());
  const [acceptedTerms, setAcceptedTerms] = useState(false);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(() => isDeviceOffline());
  const [error, setError] = useState<string | null>(null);
  const [needsVerificationEmail, setNeedsVerificationEmail] = useState<
    string | null
  >(null);
  const [cooldownSec, setCooldownSec] = useState(() =>
    computeRemainingCooldownSeconds(getAuthCooldownExpiry(LOGIN_COOLDOWN_KEY)),
  );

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
      setCooldownSec(
        computeRemainingCooldownSeconds(
          getAuthCooldownExpiry(LOGIN_COOLDOWN_KEY),
        ),
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  const passwordPolicy = useMemo(
    () => evaluatePasswordPolicy(password, confirmPassword),
    [password, confirmPassword],
  );

  function switchMode(nextMode: MobileAuthMode) {
    setMode(nextMode);
    setError(null);
    setNeedsVerificationEmail(null);
    onModeChange?.(nextMode);
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || cooldownSec > 0) return;

    setError(null);
    setNeedsVerificationEmail(null);

    if (offline) {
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
      className="vm-safe-screen justify-between gap-4 overflow-y-auto"
      aria-label={isSignup ? "MOB-008 Signup" : "MOB-007 Login"}
    >
      <MobileHeaderBar
        title="Vignify"
        onBack={onBackToWelcome}
        backLabel="Back to Welcome screen"
        rightSlot={
          <span className="inline-flex items-center gap-1 rounded-full border border-emerald-400/30 bg-emerald-500/10 px-2.5 py-1 text-[10px] font-bold tracking-wider text-emerald-300">
            <ShieldCheck size={12} aria-hidden="true" />
            SECURE
          </span>
        }
      />

      <div className="vm-screen-enter flex flex-1 flex-col gap-4 py-2">
        <div className="flex flex-col items-center text-center">
          <div className="relative grid h-16 w-16 place-items-center rounded-3xl border border-purple-400/30 bg-[#121232]/85 shadow-[0_10px_28px_rgba(168,85,247,0.38)] backdrop-blur-xl">
            <VignifyLogo size={42} />
          </div>
          <p className="mt-2.5 text-[11px] font-bold uppercase tracking-widest text-[#c084fc]">
            {isSignup ? "Join the Community" : "Welcome Back!"}
          </p>
          <h1 className="mt-1 text-2xl font-extrabold tracking-tight">
            {isSignup ? "Create your Vignify account" : "Sign in to continue"}
          </h1>
          <p className="mt-1 max-w-xs text-xs leading-relaxed opacity-80">
            {isSignup
              ? "Unlock creator tools, synced favorites, cloud collections, and purchases."
              : "Access your saved setups, creator dashboard, and purchased items."}
          </p>
        </div>

        {offline && (
          <MobileFeedbackBanner
            tone="offline"
            message="No internet connection detected. Sign in when online or continue browsing offline/guest previews."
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

        {/* Mode Switcher */}
        <div
          className="grid grid-cols-2 rounded-2xl border border-white/15 bg-white/[0.03] p-1"
          role="group"
          aria-label="Authentication mode"
        >
          <button
            type="button"
            onClick={() => switchMode("login")}
            className={`min-h-[42px] rounded-xl text-xs font-bold transition ${
              !isSignup
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white shadow"
                : "opacity-75 hover:opacity-100"
            }`}
          >
            Sign In
          </button>
          <button
            type="button"
            onClick={() => switchMode("signup")}
            className={`min-h-[42px] rounded-xl text-xs font-bold transition ${
              isSignup
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white shadow"
                : "opacity-75 hover:opacity-100"
            }`}
          >
            Create Account
          </button>
        </div>

        <form className="space-y-3.5" onSubmit={handleSubmit} noValidate>
          {isSignup && (
            <MobileTextField
              label="Display name"
              leadingIcon={<UserRound size={17} />}
              autoComplete="name"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Your name or creator handle"
              maxLength={80}
              required
            />
          )}

          <MobileTextField
            label="Email address"
            type="email"
            inputMode="email"
            autoComplete="email"
            leadingIcon={<Mail size={17} />}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@example.com"
            maxLength={254}
            required
          />

          <MobileTextField
            label="Password"
            type={showPassword ? "text" : "password"}
            autoComplete={isSignup ? "new-password" : "current-password"}
            leadingIcon={<LockKeyhole size={17} />}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={
              isSignup ? "Create a strong password" : "Enter your password"
            }
            trailingAction={
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? "Hide password" : "Show password"}
                className="grid h-9 w-9 shrink-0 place-items-center rounded-xl opacity-75 transition hover:opacity-100"
              >
                {showPassword ? <EyeOff size={17} /> : <Eye size={17} />}
              </button>
            }
            required
          />

          {isSignup && password.length > 0 && (
            <div className="space-y-1.5 rounded-xl border border-white/10 bg-white/[0.02] p-2.5">
              <div className="flex items-center justify-between text-[11px]">
                <span className="opacity-75">Password strength</span>
                <strong className="text-[#c084fc]">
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
              <p className="text-[10.5px] opacity-75">
                Minimum 8 characters with at least one uppercase letter and one
                number.
              </p>
            </div>
          )}

          {isSignup && (
            <MobileTextField
              label="Confirm password"
              type={showPassword ? "text" : "password"}
              autoComplete="new-password"
              leadingIcon={<LockKeyhole size={17} />}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter your password"
              required
            />
          )}

          {!isSignup ? (
            <div className="flex items-center justify-between text-xs">
              <label className="inline-flex min-h-[40px] cursor-pointer items-center gap-2">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-4 w-4 accent-[#a855f7]"
                />
                <span>Remember session</span>
              </label>

              <button
                type="button"
                onClick={onForgotPassword}
                className="min-h-[40px] px-1 font-semibold text-[#c084fc] hover:underline"
              >
                Forgot password?
              </button>
            </div>
          ) : (
            <label className="flex min-h-[44px] cursor-pointer items-start gap-2.5 rounded-xl border border-white/10 bg-white/[0.02] p-2.5 text-xs leading-snug">
              <input
                type="checkbox"
                checked={acceptedTerms}
                onChange={(e) => setAcceptedTerms(e.target.checked)}
                className="mt-0.5 h-4 w-4 shrink-0 accent-[#a855f7]"
              />
              <span className="opacity-85">
                I agree to the Vignify Terms of Service and Privacy Policy.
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

          <MobileButton
            type="submit"
            variant="primary"
            fullWidth
            busy={busy}
            disabled={cooldownSec > 0}
            trailingIcon={<ArrowRight size={17} aria-hidden="true" />}
          >
            {cooldownSec > 0
              ? `Try again in ${cooldownSec}s`
              : busy
                ? isSignup
                  ? "Creating Account..."
                  : "Signing In..."
                : isSignup
                  ? "Create Account"
                  : "Sign In"}
          </MobileButton>
        </form>
      </div>

      <footer className="space-y-2 border-t border-white/10 pt-3">
        <MobileButton
          type="button"
          variant="ghost"
          fullWidth
          leadingIcon={<Compass size={16} aria-hidden="true" />}
          onClick={onBrowseAsGuest}
        >
          Browse as Guest Instead
        </MobileButton>
      </footer>
    </main>
  );
}
