"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import {
  resolvePostSplashRoute,
  shouldShowOnboarding,
  type StartupRoutingDecision,
} from "../../core/domain/startupRouting.ts";
import { getInstalledAppVersion } from "../../core/services/appVersionService.ts";
import {
  applyAuthDeepLink,
  initializeStartupSession,
  isDeviceOffline,
} from "../../core/services/mobileAuthService.ts";
import {
  getSavedOnboardingVersion,
  isGuestModeSaved,
} from "../../core/services/mobileStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";

export type SplashResolutionPayload = {
  decision: StartupRoutingDecision;
  installedVersion: string;
  session: Session | null;
  authConfigError: string | null;
  deepLinkError: string | null;
};

type SplashScreenProps = {
  onResolved: (payload: SplashResolutionPayload) => void;
};

const MIN_SPLASH_MS = 1450;
const SESSION_TIMEOUT_MS = 4500;

export default function SplashScreen({ onResolved }: SplashScreenProps) {
  const [progress, setProgress] = useState(14);
  const [statusLabel, setStatusLabel] = useState("Loading your world...");
  const [failureState, setFailureState] = useState<{
    kind: "timeout" | "offline" | "error";
    message: string;
    installedVersion: string;
    shouldOnboard: boolean;
    authConfigError: string | null;
  } | null>(null);
  const [attempt, setAttempt] = useState(0);

  const onResolvedRef = useRef(onResolved);
  useEffect(() => {
    onResolvedRef.current = onResolved;
  }, [onResolved]);

  const runInitialization = useCallback(async () => {
    const startTs = Date.now();
    setFailureState(null);
    setProgress(16);
    setStatusLabel("Checking app configuration...");

    // Step 1: Check version & onboarding state
    const installedVersion = await getInstalledAppVersion();
    const savedVersion = getSavedOnboardingVersion();
    const needsOnboarding = shouldShowOnboarding(savedVersion, installedVersion);

    setProgress(42);
    setStatusLabel("Checking cold-start deep links...");

    // Step 2: Check cold-start Capacitor launch URL or browser OAuth/magic-link redirect params
    let deepLinkKind: "recovery" | "signup_verify" | "pkce_code" | null = null;
    let deepLinkError: string | null = null;
    try {
      const { App } = await import("@capacitor/app");
      const launch = await App.getLaunchUrl();
      if (launch?.url) {
        const applied = await applyAuthDeepLink(launch.url);
        if (
          applied.kind === "recovery" ||
          applied.kind === "signup_verify" ||
          applied.kind === "pkce_code"
        ) {
          deepLinkKind = applied.kind;
        }
        deepLinkError = applied.errorMessage;
      }
    } catch {
      // Launch URL unavailable on browser preview.
    }

    if (
      !deepLinkKind &&
      typeof window !== "undefined" &&
      (window.location.search.includes("code=") ||
        window.location.search.includes("error=") ||
        window.location.hash.includes("access_token="))
    ) {
      const applied = await applyAuthDeepLink(window.location.href);
      if (
        applied.kind === "recovery" ||
        applied.kind === "signup_verify" ||
        applied.kind === "pkce_code"
      ) {
        deepLinkKind = applied.kind;
      }
      if (applied.errorMessage) {
        deepLinkError = applied.errorMessage;
      }
      try {
        window.history.replaceState({}, document.title, window.location.pathname);
      } catch {
        // Ignore history state issues in restricted webviews.
      }
    }

    setProgress(68);
    setStatusLabel("Restoring secure session...");

    // Step 3: Initialize Supabase session with timeout protection
    const startupResult = await initializeStartupSession(SESSION_TIMEOUT_MS);

    const elapsed = Date.now() - startTs;
    if (elapsed < MIN_SPLASH_MS) {
      await new Promise((resolve) =>
        window.setTimeout(resolve, MIN_SPLASH_MS - elapsed),
      );
    }

    // If startup timed out or errored on a configured backend with no session and no saved guest state,
    // present startup recovery with Retry + Continue as Guest fallback.
    if (
      startupResult.timedOut &&
      !startupResult.session &&
      !isGuestModeSaved() &&
      !needsOnboarding
    ) {
      setProgress(100);
      setFailureState({
        kind: isDeviceOffline() ? "offline" : "timeout",
        message:
          startupResult.errorMessage ??
          "Could not verify your session in time.",
        installedVersion,
        shouldOnboard: needsOnboarding,
        authConfigError: startupResult.configured
          ? startupResult.errorMessage
          : null,
      });
      return;
    }

    setProgress(100);
    setStatusLabel("Ready");

    const decision = resolvePostSplashRoute({
      shouldShowOnboarding: needsOnboarding,
      hasSession: Boolean(startupResult.session),
      isGuestMode: isGuestModeSaved(),
      pendingDeepLinkKind: deepLinkKind,
    });

    onResolvedRef.current({
      decision,
      installedVersion,
      session: startupResult.session,
      authConfigError: startupResult.configured
        ? null
        : startupResult.errorMessage,
      deepLinkError,
    });
  }, []);

  useEffect(() => {
    let active = true;
    const execute = async () => {
      if (!active) return;
      await runInitialization();
    };
    void execute();
    return () => {
      active = false;
    };
  }, [runInitialization, attempt]);

  return (
    <main className="vignify-splash" aria-label="Vignify launch screen">
      <div className="vignify-splash-sky" aria-hidden="true">
        <span className="vignify-splash-star s1" />
        <span className="vignify-splash-star s2" />
        <span className="vignify-splash-star s3" />
        <span className="vignify-splash-star s4" />
        <span className="vignify-splash-star s5" />
      </div>
      <div className="vignify-splash-glow vignify-splash-glow-pink" />
      <div className="vignify-splash-glow vignify-splash-glow-cyan" />

      <section className="vignify-splash-content">
        <div className="vignify-splash-emblem" aria-hidden="true">
          <VignifyLogo variant="cosmic" size={136} />
        </div>

        <h1 className="vignify-splash-wordmark">Vignify</h1>
        <p className="vignify-splash-tagline">
          <span>Customize</span>
          <span className="vignify-splash-dot" aria-hidden="true" />
          <span>Personalize</span>
          <span className="vignify-splash-dot is-cyan" aria-hidden="true" />
          <span>Inspire</span>
        </p>
      </section>

      {failureState ? (
        <section
          className="vm-cosmic-card relative z-10 w-full max-w-xs space-y-3 rounded-3xl p-4"
          aria-live="assertive"
        >
          <MobileFeedbackBanner
            tone={failureState.kind === "offline" ? "offline" : "warning"}
            message={failureState.message}
          />
          <MobileButton
            type="button"
            variant="primary"
            fullWidth
            onClick={() => setAttempt((prev) => prev + 1)}
          >
            Retry Startup
          </MobileButton>
          <MobileButton
            type="button"
            variant="secondary"
            fullWidth
            onClick={() =>
              onResolvedRef.current({
                decision: {
                  stage: failureState.shouldOnboard ? "onboarding" : "welcome",
                  authView: "login",
                  guestMode: !failureState.shouldOnboard,
                },
                installedVersion: failureState.installedVersion,
                session: null,
                authConfigError: failureState.authConfigError,
                deepLinkError: null,
              })
            }
          >
            Continue Offline as Guest
          </MobileButton>
        </section>
      ) : (
        <section
          className="vignify-splash-loader"
          role="progressbar"
          aria-label="App startup progress"
          aria-valuemin={0}
          aria-valuemax={100}
          aria-valuenow={progress}
          aria-valuetext={statusLabel}
          aria-live="polite"
        >
          <div className="vignify-splash-ring" aria-hidden="true" />
          <p className="vignify-splash-loading-copy">Loading your world...</p>
        </section>
      )}
    </main>
  );
}
