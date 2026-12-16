"use client";

import {
  ArrowRight,
  Compass,
  Crown,
  Image as ImageIcon,
  Layers,
  Music2,
  RotateCcw,
  ShieldCheck,
  Sparkles,
  UserPlus,
} from "lucide-react";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileHeaderBar } from "../../shared/ui/MobileHeaderBar.tsx";

type WelcomeScreenProps = {
  onBrowseAsGuest: () => void;
  onSignIn: () => void;
  onCreateAccount: () => void;
  onReplayTour?: () => void;
  bannerMessage?: string | null;
};

const MARKETPLACE_HIGHLIGHTS = [
  {
    Icon: ImageIcon,
    label: "4K & Live Wallpapers",
    toneClass: "text-fuchsia-300 bg-fuchsia-500/15 border-fuchsia-400/25",
  },
  {
    Icon: Layers,
    label: "Themes, Icons & Widgets",
    toneClass: "text-cyan-300 bg-cyan-500/15 border-cyan-400/25",
  },
  {
    Icon: Music2,
    label: "Ringtones & Controls",
    toneClass: "text-violet-300 bg-violet-500/15 border-violet-400/25",
  },
  {
    Icon: Sparkles,
    label: "AI Studio & Creators",
    toneClass: "text-amber-300 bg-amber-500/15 border-amber-400/25",
  },
] as const;

export default function WelcomeScreen({
  onBrowseAsGuest,
  onSignIn,
  onCreateAccount,
  onReplayTour,
  bannerMessage,
}: WelcomeScreenProps) {
  return (
    <main
      className="vm-safe-screen justify-between gap-5 overflow-y-auto"
      aria-label="Welcome to Vignify"
    >
      <MobileHeaderBar
        title="Vignify"
        rightSlot={
          onReplayTour ? (
            <button
              type="button"
              onClick={onReplayTour}
              className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.04] px-3 text-xs font-semibold text-slate-300 transition hover:text-white"
            >
              <RotateCcw size={13} aria-hidden="true" />
              <span>Tour</span>
            </button>
          ) : null
        }
      />

      <section className="flex flex-col items-center text-center">
        <div className="mb-3 grid h-16 w-16 place-items-center rounded-2xl border border-purple-400/35 bg-gradient-to-br from-purple-600/30 to-fuchsia-600/25 shadow-[0_0_32px_rgba(168,85,247,0.35)]">
          <VignifyLogo size={38} />
        </div>

        <span className="inline-flex items-center gap-1.5 rounded-full border border-purple-400/30 bg-purple-500/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-purple-200">
          <Sparkles size={12} aria-hidden="true" />
          Android Customization Marketplace
        </span>

        <h1 className="mt-3 text-[28px] font-extrabold leading-tight tracking-tight">
          Make Your Phone Uniquely Yours
        </h1>

        <p className="mt-2 max-w-sm text-xs leading-relaxed opacity-80">
          Discover curated wallpapers, icon packs, themes, widgets, ringtones,
          and AI-assisted setups tailored for Android devices.
        </p>

        {/* Hero Visual Preview */}
        <div className="mt-4 w-full overflow-hidden rounded-2xl border border-purple-400/25 bg-[#0f1128] p-3 shadow-[0_14px_38px_rgba(10,5,28,0.5)]">
          <div className="grid grid-cols-2 gap-2.5 text-left">
            {MARKETPLACE_HIGHLIGHTS.map(({ Icon, label, toneClass }) => (
              <div
                key={label}
                className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.03] px-2.5 py-2"
              >
                <span
                  className={`grid h-7 w-7 shrink-0 place-items-center rounded-lg border ${toneClass}`}
                >
                  <Icon size={14} aria-hidden="true" />
                </span>
                <span className="text-[11.5px] font-semibold leading-tight text-slate-100">
                  {label}
                </span>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="space-y-3" aria-label="Entry options">
        {bannerMessage && (
          <MobileFeedbackBanner tone="info" message={bannerMessage} />
        )}

        <div className="flex items-start gap-2.5 rounded-2xl border border-cyan-400/25 bg-cyan-500/10 p-3 text-left text-xs leading-relaxed">
          <Crown
            size={16}
            className="mt-0.5 shrink-0 text-amber-400"
            aria-hidden="true"
          />
          <p className="opacity-90">
            <strong>Free guest browsing:</strong> explore public categories
            right away. Creator uploads, earnings, payouts, purchases, and
            synced collections require signing in.
          </p>
        </div>

        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={<Compass size={17} aria-hidden="true" />}
          trailingIcon={<ArrowRight size={17} aria-hidden="true" />}
          onClick={onBrowseAsGuest}
        >
          Browse as Guest
        </MobileButton>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            type="button"
            variant="secondary"
            leadingIcon={<ShieldCheck size={16} aria-hidden="true" />}
            onClick={onSignIn}
          >
            Sign In
          </MobileButton>
          <MobileButton
            type="button"
            variant="secondary"
            leadingIcon={<UserPlus size={16} aria-hidden="true" />}
            onClick={onCreateAccount}
          >
            Create Account
          </MobileButton>
        </div>
      </section>
    </main>
  );
}
