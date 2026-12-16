"use client";

import { useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import {
  ArrowRight,
  CheckCircle2,
  Compass,
  MailCheck,
  RefreshCw,
} from "lucide-react";
import { maskEmailAddress } from "../../core/domain/authValidation.ts";
import { computeRemainingCooldownSeconds } from "../../core/domain/startupRouting.ts";
import {
  checkEmailVerificationStatus,
  isDeviceOffline,
  resendSignupVerification,
} from "../../core/services/mobileAuthService.ts";
import {
  getAuthCooldownExpiry,
  setAuthCooldownSeconds,
} from "../../core/services/mobileStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileHeaderBar } from "../../shared/ui/MobileHeaderBar.tsx";

type EmailVerificationScreenProps = {
  email: string;
  onVerified: (session: Session | null) => void;
  onChangeEmail: () => void;
  onBackToLogin: () => void;
  onBrowseAsGuest: () => void;
};

const VERIFY_COOLDOWN_KEY = "auth-email-verify-resend";
const RESEND_COOLDOWN_SECONDS = 60;

export default function EmailVerificationScreen({
  email,
  onVerified,
  onChangeEmail,
  onBackToLogin,
  onBrowseAsGuest,
}: EmailVerificationScreenProps) {
  const [checking, setChecking] = useState(false);
  const [resending, setResending] = useState(false);
  const [offline, setOffline] = useState(() => isDeviceOffline());
  const [feedback, setFeedback] = useState<{
    tone: "error" | "success" | "info" | "warning";
    message: string;
  } | null>(null);
  const [cooldownSec, setCooldownSec] = useState(() =>
    computeRemainingCooldownSeconds(
      getAuthCooldownExpiry(VERIFY_COOLDOWN_KEY),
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
          getAuthCooldownExpiry(VERIFY_COOLDOWN_KEY),
        ),
      );
    }, 1000);
    return () => window.clearInterval(timer);
  }, [cooldownSec]);

  async function handleCheckStatus() {
    if (checking) return;
    setChecking(true);
    setFeedback(null);

    const status = await checkEmailVerificationStatus();
    setChecking(false);

    if (status.verified) {
      onVerified(status.session);
      return;
    }

    setFeedback({
      tone: status.error?.toLowerCase().includes("offline")
        ? "warning"
        : "info",
      message:
        status.error ??
        "Not confirmed yet. Tap the verification link in your inbox, then re-check.",
    });
  }

  async function handleResend() {
    if (resending || cooldownSec > 0 || !email.trim()) return;
    setResending(true);
    setFeedback(null);

    const res = await resendSignupVerification(email);
    setResending(false);

    if (!res.ok) {
      setFeedback({ tone: "error", message: res.error });
      return;
    }

    setAuthCooldownSeconds(VERIFY_COOLDOWN_KEY, RESEND_COOLDOWN_SECONDS);
    setCooldownSec(RESEND_COOLDOWN_SECONDS);
    setFeedback({
      tone: "success",
      message: "A fresh verification email has been sent. Check Inbox and Spam.",
    });
  }

  const masked = maskEmailAddress(email);

  return (
    <main
      className="vm-safe-screen justify-between gap-4 overflow-y-auto"
      aria-label="MOB-011 Email Verification"
    >
      <MobileHeaderBar
        title="Verify Email"
        onBack={onChangeEmail}
        backLabel="Back to create account"
      />

      <section className="flex flex-1 flex-col justify-center gap-5 py-4 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-purple-400/35 bg-gradient-to-br from-purple-600/25 to-cyan-500/20 text-[#c084fc] shadow-[0_0_32px_rgba(168,85,247,0.3)]">
          <MailCheck size={38} aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-[#c084fc]">
            Confirm Your Inbox
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight">
            Check your email
          </h1>
          <p className="mx-auto max-w-xs text-xs leading-relaxed opacity-80">
            We sent a confirmation link to{" "}
            <strong className="text-purple-200">{masked || "your email"}</strong>.
            Open the link to activate full creator access and cloud sync.
          </p>
        </div>

        {offline && (
          <MobileFeedbackBanner
            tone="offline"
            message="You appear to be offline. Connect to confirm or resend your email."
          />
        )}

        {feedback && (
          <MobileFeedbackBanner
            tone={feedback.tone}
            message={feedback.message}
          />
        )}

        <div className="space-y-2.5">
          <MobileButton
            type="button"
            variant="primary"
            fullWidth
            busy={checking}
            leadingIcon={<CheckCircle2 size={17} aria-hidden="true" />}
            onClick={handleCheckStatus}
          >
            {checking ? "Checking Verification..." : "I've Verified — Check Status"}
          </MobileButton>

          <MobileButton
            type="button"
            variant="secondary"
            fullWidth
            busy={resending}
            disabled={cooldownSec > 0 || !email.trim()}
            leadingIcon={<RefreshCw size={16} aria-hidden="true" />}
            onClick={handleResend}
          >
            {cooldownSec > 0
              ? `Resend Email in ${cooldownSec}s`
              : resending
                ? "Sending..."
                : "Resend Verification Email"}
          </MobileButton>

          <MobileButton
            type="button"
            variant="secondary"
            fullWidth
            trailingIcon={<ArrowRight size={16} aria-hidden="true" />}
            onClick={onBackToLogin}
          >
            Go to Sign In
          </MobileButton>
        </div>

        <button
          type="button"
          onClick={onChangeEmail}
          className="mx-auto min-h-[44px] px-3 text-xs font-semibold text-[#c084fc] hover:underline"
        >
          Used the wrong email? Edit details
        </button>
      </section>

      <footer className="border-t border-white/10 pt-3">
        <MobileButton
          type="button"
          variant="ghost"
          fullWidth
          leadingIcon={<Compass size={16} aria-hidden="true" />}
          onClick={onBrowseAsGuest}
        >
          Browse as Guest While Waiting
        </MobileButton>
      </footer>
    </main>
  );
}
