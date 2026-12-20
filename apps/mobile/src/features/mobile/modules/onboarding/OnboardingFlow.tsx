"use client";

import { useEffect, useMemo, useState } from "react";
import {
  AppWindow,
  ArrowRight,
  ChevronRight,
  Image as ImageIcon,
  LayoutGrid,
  Music2,
  Palette,
  Shirt,
  SlidersHorizontal,
} from "lucide-react";
import { useMobileTheme } from "@/features/mobile/components/MobileThemeProvider";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import type { OnboardingCategoryKey } from "../../core/domain/onboardingCatalog.ts";
import {
  getSavedOnboardingPreferences,
  saveOnboardingPreferences,
} from "../../core/services/mobileStorage.ts";

type OnboardingFlowProps = {
  onFinishToWelcome: () => void;
  onFinishAsGuest?: () => void;
};

type OnboardingSlideId = 0 | 1 | 2;

const SLIDE_IMAGES: Record<OnboardingSlideId, string> = {
  0: "/images/vignify/onboard-slide-1.jpg",
  1: "/images/vignify/onboard-slide-2.jpg",
  2: "/images/vignify/onboard-slide-3.jpg",
};

const SLIDE_1_FLOATING_ICONS = [
  {
    id: "palette",
    Icon: Palette,
    label: "Themes palette",
    className: "vignify-ob-tile-pos-tl",
    tone: "is-blue",
    tilt: "-10deg",
  },
  {
    id: "wall-left",
    Icon: ImageIcon,
    label: "Wallpapers showcase",
    className: "vignify-ob-tile-pos-bl",
    tone: "is-violet",
    tilt: "8deg",
  },
  {
    id: "wall-right",
    Icon: ImageIcon,
    label: "4K galleries",
    className: "vignify-ob-tile-pos-tr",
    tone: "is-magenta",
    tilt: "10deg",
  },
  {
    id: "theme-shirt",
    Icon: Shirt,
    label: "Device themes",
    className: "vignify-ob-tile-pos-mr",
    tone: "is-purple",
    tilt: "-7deg",
  },
  {
    id: "icon-grid",
    Icon: LayoutGrid,
    label: "Icon packs",
    className: "vignify-ob-tile-pos-br",
    tone: "is-indigo",
    tilt: "9deg",
  },
] as const;

const SLIDE_3_CATEGORY_TILES: readonly {
  id: string;
  label: string;
  categoryKey: OnboardingCategoryKey;
  Icon: typeof ImageIcon;
  className: string;
  tone: string;
}[] = [
  {
    id: "wallpapers",
    label: "Wallpapers",
    categoryKey: "Wallpapers",
    Icon: ImageIcon,
    className: "vignify-ob-cat-left-1",
    tone: "is-violet",
  },
  {
    id: "icons",
    label: "Icons",
    categoryKey: "Icons",
    Icon: LayoutGrid,
    className: "vignify-ob-cat-left-2",
    tone: "is-blue",
  },
  {
    id: "ringtones",
    label: "Ringtones",
    categoryKey: "Ringtones",
    Icon: Music2,
    className: "vignify-ob-cat-left-3",
    tone: "is-magenta",
  },
  {
    id: "themes",
    label: "Themes",
    categoryKey: "Themes",
    Icon: Shirt,
    className: "vignify-ob-cat-right-1",
    tone: "is-rose",
  },
  {
    id: "widgets",
    label: "Widgets",
    categoryKey: "Widgets",
    Icon: AppWindow,
    className: "vignify-ob-cat-right-2",
    tone: "is-teal",
  },
  {
    id: "controls",
    label: "Controls",
    categoryKey: "All",
    Icon: SlidersHorizontal,
    className: "vignify-ob-cat-right-3",
    tone: "is-cyan",
  },
];

const TOTAL_STEPS = 3;

export default function OnboardingFlow({
  onFinishToWelcome,
  onFinishAsGuest,
}: OnboardingFlowProps) {
  const { theme } = useMobileTheme();
  const initialPrefs = useMemo(() => getSavedOnboardingPreferences(), []);

  const [step, setStep] = useState<OnboardingSlideId>(0);
  const [selectedCategory, setSelectedCategory] = useState<OnboardingCategoryKey>(
    initialPrefs.preferredCategory,
  );
  const [selectedTileId, setSelectedTileId] = useState<string>("wallpapers");
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  useEffect(() => {
    saveOnboardingPreferences({
      aestheticId: initialPrefs.aestheticId,
      preferredTheme: theme,
      preferredCategory: selectedCategory,
      completedAt: null,
    });
  }, [initialPrefs.aestheticId, selectedCategory, theme]);

  function finalizeAndContinue(destination: "welcome" | "guest" = "welcome") {
    saveOnboardingPreferences({
      aestheticId: initialPrefs.aestheticId,
      preferredTheme: theme,
      preferredCategory: selectedCategory,
      completedAt: new Date().toISOString(),
    });
    if (destination === "guest" && onFinishAsGuest) {
      onFinishAsGuest();
      return;
    }
    onFinishToWelcome();
  }

  function goNext() {
    if (step === 0) {
      setStep(1);
    } else if (step === 1) {
      setStep(2);
    } else {
      finalizeAndContinue("welcome");
    }
  }

  function goPrevious() {
    if (step === 2) setStep(1);
    else if (step === 1) setStep(0);
  }

  function handleTouchEnd(endX: number) {
    if (touchStartX === null) return;
    const delta = endX - touchStartX;
    if (delta < -52 && step < TOTAL_STEPS - 1) {
      goNext();
    } else if (delta > 52 && step > 0) {
      goPrevious();
    }
    setTouchStartX(null);
  }

  return (
    <main
      className="vignify-onboard"
      aria-label="Vignify onboarding walkthrough"
      onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) =>
        handleTouchEnd(e.changedTouches[0]?.clientX ?? touchStartX ?? 0)
      }
      onKeyDown={(e) => {
        if (e.key === "ArrowRight") goNext();
        if (e.key === "ArrowLeft") goPrevious();
      }}
    >
      {/* Crossfading 3D Cosmic Art Backdrops */}
      <div className="vignify-onboard-backdrops" aria-hidden="true">
        {([0, 1, 2] as const).map((slideIdx) => (
          <div
            key={slideIdx}
            className={`vignify-onboard-bg${step === slideIdx ? " is-active" : ""}`}
            style={{ backgroundImage: `url("${SLIDE_IMAGES[slideIdx]}")` }}
          />
        ))}
        <div className="vignify-onboard-scrim" />
      </div>

      {/* Top Navigation Row + Slide 1 Centered Brand */}
      <header className="vignify-onboard-header">
        <div className="vignify-onboard-header-spacer" aria-hidden="true" />

        {step === 0 ? (
          <div className="vignify-onboard-brand">
            <VignifyLogo size={48} ariaLabel="Vignify logo" />
            <span className="vignify-onboard-brand-wordmark">Vignify</span>
          </div>
        ) : (
          <div className="vignify-onboard-header-spacer" aria-hidden="true" />
        )}

        <button
          type="button"
          onClick={() => finalizeAndContinue("welcome")}
          className="vignify-onboard-skip"
          aria-label="Skip onboarding"
        >
          <span>Skip</span>
          <ChevronRight size={15} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </header>

      {/* Interactive Floating Overlay Elements Over Center Hero */}
      <div className="vignify-onboard-stage">
        {step === 0 && (
          <div className="vignify-ob-slide-1-overlays" aria-hidden="true">
            <div className="vignify-ob-phone-clock">
              <span className="vignify-ob-clock-time">09:41</span>
              <span className="vignify-ob-clock-date">Tue, Dec 10</span>
            </div>

            {SLIDE_1_FLOATING_ICONS.map(({ id, Icon, className, tone, tilt }) => (
              <div
                key={id}
                className={`vignify-ob-floating-tile ${className} ${tone}`}
                style={{ ["--ob-tilt" as string]: tilt }}
              >
                <Icon size={22} strokeWidth={2.1} />
              </div>
            ))}
          </div>
        )}

        {step === 2 && (
          <div
            className="vignify-ob-slide-3-overlays"
            role="group"
            aria-label="Choose a starting category"
          >
            {SLIDE_3_CATEGORY_TILES.map(
              ({ id, label, categoryKey, Icon, className, tone }) => {
                const selected = selectedTileId === id;
                return (
                  <button
                    key={id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => {
                      setSelectedTileId(id);
                      setSelectedCategory(categoryKey);
                    }}
                    className={`vignify-ob-category-tile ${className} ${tone}${
                      selected ? " is-selected" : ""
                    }`}
                  >
                    <Icon size={21} strokeWidth={2} aria-hidden="true" />
                    <span>{label}</span>
                  </button>
                );
              },
            )}
          </div>
        )}
      </div>

      {/* Bottom Headlines, Dots & Pill CTA */}
      <footer className="vignify-onboard-footer" key={`footer-${step}`}>
        <div className="vignify-onboard-copy">
          {step === 0 && (
            <>
              <h1 className="vignify-onboard-title">
                <span>Customize</span>
                <span>
                  Your <span className="vignify-ob-grad-cyan">Device</span>
                </span>
              </h1>
              <p className="vignify-onboard-subtitle">
                Explore stunning wallpapers, themes, icons and more!
              </p>
            </>
          )}

          {step === 1 && (
            <>
              <h1 className="vignify-onboard-title">
                <span>Create with</span>
                <span>
                  <span className="vignify-ob-grad-magenta">Vignify</span>{" "}
                  <span className="vignify-ob-grad-cyan">AI</span>
                </span>
              </h1>
              <p className="vignify-onboard-subtitle">
                Turn your imagination into amazing wallpapers, themes and more
                using AI!
              </p>
            </>
          )}

          {step === 2 && (
            <>
              <h1 className="vignify-onboard-title">
                <span>Explore</span>
                <span>
                  Endless{" "}
                  <span className="vignify-ob-grad-lavender">
                    Possibilities
                  </span>
                </span>
              </h1>
              <p className="vignify-onboard-subtitle">
                Discover, download and personalize your world with Vignify.
              </p>
            </>
          )}
        </div>

        <div
          className="vignify-onboard-dots"
          role="tablist"
          aria-label={`Onboarding slide ${step + 1} of ${TOTAL_STEPS}`}
        >
          {([0, 1, 2] as const).map((dotIndex) => {
            const active = dotIndex === step;
            return (
              <button
                key={dotIndex}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`Go to onboarding slide ${dotIndex + 1}`}
                onClick={() => setStep(dotIndex)}
                className={`vignify-onboard-dot${active ? " is-active" : ""}`}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={goNext}
          className="vignify-onboard-cta"
        >
          <span>{step === 2 ? "Get Started" : "Next"}</span>
          <ArrowRight size={18} strokeWidth={2.4} aria-hidden="true" />
        </button>
      </footer>
    </main>
  );
}
