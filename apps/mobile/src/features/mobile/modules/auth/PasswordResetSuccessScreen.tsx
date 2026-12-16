"use client";

import { useState } from "react";
import { ArrowRight, CheckCircle2, LogOut, ShieldCheck } from "lucide-react";
import { signOutSafely } from "../../core/services/mobileAuthService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileHeaderBar } from "../../shared/ui/MobileHeaderBar.tsx";

type PasswordResetSuccessScreenProps = {
  onContinueToSignIn: () => void;
};

export default function PasswordResetSuccessScreen({
  onContinueToSignIn,
}: PasswordResetSuccessScreenProps) {
  const [busyGlobalSignOut, setBusyGlobalSignOut] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [devicesRevoked, setDevicesRevoked] = useState(false);

  async function handleSignOutAllDevices() {
    if (busyGlobalSignOut) return;
    setBusyGlobalSignOut(true);
    setError(null);

    const res = await signOutSafely("global");
    setBusyGlobalSignOut(false);

    if (!res.ok) {
      setError(res.error);
      return;
    }

    setDevicesRevoked(true);
    onContinueToSignIn();
  }

  return (
    <main
      className="vm-safe-screen justify-between gap-4 overflow-y-auto"
      aria-label="MOB-012 Password Reset Success"
    >
      <MobileHeaderBar
        title="Security Updated"
        rightSlot={
          <ShieldCheck
            size={18}
            className="text-emerald-400"
            aria-hidden="true"
          />
        }
      />

      <section className="flex flex-1 flex-col justify-center gap-5 py-4 text-center">
        <div className="mx-auto grid h-20 w-20 place-items-center rounded-3xl border border-emerald-400/35 bg-emerald-500/15 text-emerald-300 shadow-[0_0_32px_rgba(16,185,129,0.28)]">
          <CheckCircle2 size={40} aria-hidden="true" />
        </div>

        <div className="space-y-2">
          <p className="text-[11px] font-bold uppercase tracking-widest text-emerald-300">
            Password Updated
          </p>
          <h1 className="text-2xl font-extrabold tracking-tight">
            You&apos;re all set
          </h1>
          <p className="mx-auto max-w-xs text-xs leading-relaxed opacity-80">
            Your Vignify password has been changed securely. Sign in with your
            new credentials to continue.
          </p>
        </div>

        <div className="rounded-2xl border border-emerald-400/25 bg-emerald-500/10 p-3.5 text-left text-xs leading-relaxed">
          <p className="font-semibold text-emerald-200">Security Check</p>
          <p className="mt-1 opacity-85">
            If you reset your password due to suspicious activity, sign out
            other active devices below before signing back in.
          </p>
        </div>

        {error && <MobileFeedbackBanner tone="error" message={error} />}
        {devicesRevoked && (
          <MobileFeedbackBanner
            tone="success"
            message="All previous sessions were revoked."
          />
        )}

        <div className="space-y-2.5">
          <MobileButton
            type="button"
            variant="primary"
            fullWidth
            trailingIcon={<ArrowRight size={17} aria-hidden="true" />}
            onClick={onContinueToSignIn}
          >
            Continue to Sign In
          </MobileButton>

          <MobileButton
            type="button"
            variant="secondary"
            fullWidth
            busy={busyGlobalSignOut}
            leadingIcon={<LogOut size={16} aria-hidden="true" />}
            onClick={handleSignOutAllDevices}
          >
            {busyGlobalSignOut
              ? "Signing Out Other Devices..."
              : "Sign Out All Devices & Sign In"}
          </MobileButton>
        </div>
      </section>

      <footer className="border-t border-white/10 pt-3 text-center text-[11px] opacity-65">
        Vignify Account Security · Encrypted session protection
      </footer>
    </main>
  );
}
