"use client";

import { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  Eye,
  EyeOff,
  KeyRound,
  LockKeyhole,
  Mail,
  ShieldCheck,
} from "lucide-react";
import {
  evaluatePasswordPolicy,
  isValidEmail,
  validateResetPasswordInput,
} from "../../core/domain/authValidation.ts";
import { computeRemainingCooldownSeconds } from "../../core/domain/startupRouting.ts";
import {
  hasActiveRecoverySession,
  isDeviceOffline,
  sendPasswordReset,
  updateAccountPassword,
} from "../../core/services/mobileAuthService.ts";
import {
  getAuthCooldownExpiry,
  setAuthCooldownSeconds,
} from "../../core/services/mobileStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileHeaderBar } from "../../shared/ui/MobileHeaderBar.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { MobileTextField } from "../../shared/ui/MobileTextField.tsx";

export type RecoveryScreenMode = "forgot" | "reset";

type MobilePasswordRecoveryProps = {
  screen: RecoveryScreenMode;
  recoveryLinkError?: string | null;
  onBackToLogin: () => void;
  onSwitchToForgot: () => void;
  onResetSuccess: () => void;
};

const FORGOT_COOLDOWN_KEY = "auth-forgot-resend";
const FORGOT_COOLDOWN_SECONDS = 60;

export default function MobilePasswordRecovery({
  screen,
  recoveryLinkError = null,
  onBackToLogin,
  onSwitchToForgot,
  onResetSuccess,
}: MobilePasswordRecoveryProps) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [offline, setOffline] = useState(() => isDeviceOffline());
  const [error, setError] = useState<string | null>(recoveryLinkError);
  const [forgotSubmittedMsg, setForgotSubmittedMsg] = useState<string | null>(
    null,
  );
  const [recoveryCheck, setRecoveryCheck] = useState<{
    key: string;
    valid: boolean;
  }>({ key: "", valid: false });
  const [cooldownSec, setCooldownSec] = useState(() =>
    computeRemainingCooldownSeconds(
      getAuthCooldownExpiry(FORGOT_COOLDOWN_KEY),
    ),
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
          getAuthCooldownExpiry(FORGOT_COOLDOWN_KEY),
        ),
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  const recoveryKey = `${screen}:${recoveryLinkError ?? ""}`;
  const checkingSession = screen === "reset" && recoveryCheck.key !== recoveryKey;
  const recoverySessionValid =
    recoveryCheck.key === recoveryKey && recoveryCheck.valid;

  useEffect(() => {
    if (screen !== "reset") return;

    let cancelled = false;
    const targetKey = `${screen}:${recoveryLinkError ?? ""}`;

    void hasActiveRecoverySession().then((valid) => {
      if (!cancelled) {
        setRecoveryCheck({
          key: targetKey,
          valid: valid && !recoveryLinkError,
        });
      }
    });

    return () => {
      cancelled = true;
    };
  }, [screen, recoveryLinkError]);

  const policy = useMemo(
    () => evaluatePasswordPolicy(password, confirmPassword),
    [password, confirmPassword],
  );

  async function executeSubmit() {
    if (busy) return;
    setError(null);

    if (offline) {
      setError("You appear to be offline. Connect to the internet and try again.");
      return;
    }

    if (screen === "forgot") {
      if (cooldownSec > 0) return;
      if (!isValidEmail(email)) {
        setError("Enter a valid email address (for example, name@example.com).");
        return;
      }

      setBusy(true);
      const res = await sendPasswordReset(email);
      setBusy(false);

      if (!res.ok) {
        setError(res.error);
        return;
      }

      setAuthCooldownSeconds(FORGOT_COOLDOWN_KEY, FORGOT_COOLDOWN_SECONDS);
      setCooldownSec(FORGOT_COOLDOWN_SECONDS);
      setForgotSubmittedMsg(res.genericMessage);
      return;
    }

    const validationError = validateResetPasswordInput({
      password,
      confirmPassword,
    });
    if (validationError) {
      setError(validationError);
      return;
    }

    setBusy(true);
    const updateRes = await updateAccountPassword(password);
    setBusy(false);

    if (!updateRes.ok) {
      setError(updateRes.error);
      return;
    }

    setPassword("");
    setConfirmPassword("");
    onResetSuccess();
  }

  function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    void executeSubmit();
  }

  const isReset = screen === "reset";

  return (
    <main
      className="vm-safe-screen justify-between gap-4 overflow-y-auto"
      aria-label={isReset ? "MOB-010 Reset Password" : "MOB-009 Forgot Password"}
    >
      <MobileHeaderBar
        title={isReset ? "Reset Password" : "Forgot Password"}
        onBack={onBackToLogin}
        backLabel="Back to Sign In"
        rightSlot={
          <ShieldCheck
            size={17}
            className="text-[#c084fc]"
            aria-hidden="true"
          />
        }
      />

      {isReset && checkingSession ? (
        <div className="flex flex-1 flex-col items-center justify-center gap-3 py-10">
          <div className="vm-skeleton h-14 w-14 rounded-2xl" />
          <div className="vm-skeleton h-4 w-48" />
          <div className="vm-skeleton h-3 w-36" />
        </div>
      ) : isReset && !recoverySessionValid ? (
        <MobileStatusView
          kind="error"
          title="Recovery Link Invalid or Expired"
          description={
            recoveryLinkError ??
            "This password-reset session could not be verified or has expired. Request a new recovery email to continue."
          }
          primaryActionLabel="Request New Reset Link"
          onPrimaryAction={onSwitchToForgot}
          secondaryActionLabel="Back to Sign In"
          onSecondaryAction={onBackToLogin}
        />
      ) : (
        <div className="flex flex-1 flex-col justify-center gap-5 py-2">
          <div className="flex items-center gap-3.5">
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl border border-purple-400/35 bg-purple-600/20 text-[#c084fc]">
              {isReset ? (
                <LockKeyhole size={26} aria-hidden="true" />
              ) : (
                <KeyRound size={26} aria-hidden="true" />
              )}
            </div>
            <div>
              <p className="text-[11px] font-bold uppercase tracking-widest text-[#c084fc]">
                {isReset ? "Secure Recovery" : "Account Recovery"}
              </p>
              <h1 className="text-xl font-extrabold tracking-tight">
                {isReset ? "Set a new password" : "Forgot your password?"}
              </h1>
            </div>
          </div>

          <p className="text-xs leading-relaxed opacity-80">
            {isReset
              ? "Choose a strong new password you have not used elsewhere."
              : "Enter your account email. If an account exists, we will send password-reset instructions."}
          </p>

          {offline && (
            <MobileFeedbackBanner
              tone="offline"
              message="No internet connection detected. Recovery actions require network access."
            />
          )}

          {forgotSubmittedMsg && !isReset ? (
            <div className="space-y-4">
              <MobileFeedbackBanner
                tone="success"
                message={forgotSubmittedMsg}
              />

              <MobileButton
                type="button"
                variant="secondary"
                fullWidth
                disabled={cooldownSec > 0 || busy}
                onClick={() => void executeSubmit()}
              >
                {cooldownSec > 0
                  ? `Resend Available in ${cooldownSec}s`
                  : "Send Another Reset Email"}
              </MobileButton>

              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
                onClick={onBackToLogin}
              >
                Back to Sign In
              </MobileButton>
            </div>
          ) : (
            <form className="space-y-4" onSubmit={handleSubmit} noValidate>
              {isReset ? (
                <>
                  <MobileTextField
                    label="New password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    leadingIcon={<LockKeyhole size={17} />}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    trailingAction={
                      <button
                        type="button"
                        onClick={() => setShowPassword((prev) => !prev)}
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                        className="grid h-9 w-9 shrink-0 place-items-center rounded-xl opacity-75"
                      >
                        {showPassword ? (
                          <EyeOff size={17} />
                        ) : (
                          <Eye size={17} />
                        )}
                      </button>
                    }
                    required
                  />

                  <MobileTextField
                    label="Confirm new password"
                    type={showPassword ? "text" : "password"}
                    autoComplete="new-password"
                    leadingIcon={<LockKeyhole size={17} />}
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Re-enter your password"
                    required
                  />

                  <div className="space-y-1.5 rounded-2xl border border-white/10 bg-white/[0.03] p-3">
                    {policy.checks.map((item) => (
                      <div
                        key={item.id}
                        className={`flex items-center gap-2 text-xs ${
                          item.valid ? "text-emerald-300" : "opacity-65"
                        }`}
                      >
                        <Check size={14} aria-hidden="true" />
                        <span>{item.label}</span>
                      </div>
                    ))}
                  </div>
                </>
              ) : (
                <MobileTextField
                  label="Email address"
                  type="email"
                  inputMode="email"
                  autoComplete="email"
                  leadingIcon={<Mail size={17} />}
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                />
              )}

              {error && <MobileFeedbackBanner tone="error" message={error} />}

              <MobileButton
                type="submit"
                variant="primary"
                fullWidth
                busy={busy}
                disabled={!isReset && cooldownSec > 0}
                trailingIcon={<ArrowRight size={17} aria-hidden="true" />}
              >
                {busy
                  ? "Please wait..."
                  : isReset
                    ? "Update Password"
                    : cooldownSec > 0
                      ? `Wait ${cooldownSec}s before retry`
                      : "Send Reset Instructions"}
              </MobileButton>
            </form>
          )}
        </div>
      )}

      <footer className="border-t border-white/10 pt-3">
        <MobileButton
          type="button"
          variant="ghost"
          fullWidth
          leadingIcon={<ArrowLeft size={16} aria-hidden="true" />}
          onClick={onBackToLogin}
        >
          Back to Sign In
        </MobileButton>
      </footer>
    </main>
  );
}
