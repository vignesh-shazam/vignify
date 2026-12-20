"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Check,
  CheckCircle2,
  Compass,
  Moon,
  Palette,
  RefreshCw,
  Search,
  Sparkles,
  Sun,
  Layers,
  Wand2,
  X,
} from "lucide-react";
import { useMobileTheme } from "@/features/mobile/components/MobileThemeProvider";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import {
  AI_ONBOARDING_STARTERS,
  MAX_AI_ONBOARDING_PROMPT,
  ONBOARDING_AESTHETICS,
  ONBOARDING_CATEGORIES,
  ONBOARDING_DISCOVER_ITEMS,
  filterOnboardingDiscoverItems,
  validateAiOnboardingPrompt,
  type OnboardingAestheticId,
  type OnboardingAiAssetType,
  type OnboardingCategoryKey,
  type OnboardingDiscoverItem,
} from "../../core/domain/onboardingCatalog.ts";
import { isDeviceOffline } from "../../core/services/mobileAuthService.ts";
import {
  clearAiOnboardingDraft,
  getSavedAiOnboardingDraft,
  getSavedOnboardingPreferences,
  saveAiOnboardingDraft,
  saveOnboardingPreferences,
} from "../../core/services/mobileStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { MobileTextField } from "../../shared/ui/MobileTextField.tsx";

type OnboardingFlowProps = {
  onFinishToWelcome: () => void;
  onFinishAsGuest: () => void;
};

const TOTAL_STEPS = 4;

const AI_TYPES: readonly OnboardingAiAssetType[] = [
  "Wallpaper",
  "Theme",
  "Icon Pack",
  "Ringtone",
];

export default function OnboardingFlow({
  onFinishToWelcome,
  onFinishAsGuest,
}: OnboardingFlowProps) {
  const { theme, setTheme } = useMobileTheme();
  const initialPrefs = useMemo(() => getSavedOnboardingPreferences(), []);
  const initialAiDraft = useMemo(() => getSavedAiOnboardingDraft(), []);

  const [step, setStep] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  // MOB-003: Discover Customizations state
  const [discoverCategory, setDiscoverCategory] =
    useState<OnboardingCategoryKey>(initialPrefs.preferredCategory);
  const [discoverQuery, setDiscoverQuery] = useState("");
  const [discoverLoading, setDiscoverLoading] = useState(false);
  const [discoverError, setDiscoverError] = useState<string | null>(null);
  const [selectedDiscoverItem, setSelectedDiscoverItem] =
    useState<OnboardingDiscoverItem | null>(null);

  // MOB-004: Personalize Your Device state
  const [aestheticId, setAestheticId] = useState<OnboardingAestheticId>(
    initialPrefs.aestheticId,
  );
  const [prefSaveNotice, setPrefSaveNotice] = useState<string | null>(null);

  // MOB-005: Create with AI state (with draft persistence & cancel/retry support)
  const [aiType, setAiType] = useState<OnboardingAiAssetType>(
    initialAiDraft?.assetType ?? "Wallpaper",
  );
  const [aiPrompt, setAiPrompt] = useState(initialAiDraft?.prompt ?? "");
  const [aiPromptError, setAiPromptError] = useState<string | null>(null);
  const [aiBusy, setAiBusy] = useState(false);
  const [aiProgressText, setAiProgressText] = useState("");
  const [aiError, setAiError] = useState<string | null>(null);
  const [aiResult, setAiResult] = useState<{
    title: string;
    gradient: string;
  } | null>(
    initialAiDraft?.generatedTitle && initialAiDraft?.generatedGradient
      ? {
          title: initialAiDraft.generatedTitle,
          gradient: initialAiDraft.generatedGradient,
        }
      : null,
  );
  const aiTimerRef = useRef<number | null>(null);

  const filteredDiscoverItems = useMemo(
    () =>
      filterOnboardingDiscoverItems(
        ONBOARDING_DISCOVER_ITEMS,
        discoverCategory,
        discoverQuery,
      ),
    [discoverCategory, discoverQuery],
  );

  const activeAesthetic = useMemo(
    () =>
      ONBOARDING_AESTHETICS.find((item) => item.id === aestheticId) ??
      ONBOARDING_AESTHETICS[0],
    [aestheticId],
  );

  // Persist AI draft on every prompt/type change
  useEffect(() => {
    saveAiOnboardingDraft({
      assetType: aiType,
      prompt: aiPrompt,
      generatedTitle: aiResult?.title ?? null,
      generatedGradient: aiResult?.gradient ?? null,
      updatedAt: new Date().toISOString(),
    });
  }, [aiType, aiPrompt, aiResult]);

  // Persist discovery & personalization preferences externally
  useEffect(() => {
    saveOnboardingPreferences({
      aestheticId,
      preferredTheme: theme,
      preferredCategory: discoverCategory,
      completedAt: null,
    });
  }, [aestheticId, theme, discoverCategory]);

  useEffect(() => {
    return () => {
      if (aiTimerRef.current !== null) {
        window.clearTimeout(aiTimerRef.current);
      }
    };
  }, []);

  function refreshDiscoveryPreview() {
    if (discoverLoading) return;
    setDiscoverError(null);
    setDiscoverLoading(true);
    window.setTimeout(() => {
      if (isDeviceOffline()) {
        setDiscoverError(
          "You are offline. Showing cached preview items once reconnected.",
        );
      }
      setDiscoverLoading(false);
    }, 360);
  }

  function handleSelectAesthetic(presetId: OnboardingAestheticId) {
    setAestheticId(presetId);
    const match = ONBOARDING_AESTHETICS.find((item) => item.id === presetId);
    const nextTheme = match ? match.preferredTheme : theme;
    if (match) {
      setTheme(match.preferredTheme);
    }
    const saved = saveOnboardingPreferences({
      aestheticId: presetId,
      preferredTheme: nextTheme,
      preferredCategory: discoverCategory,
      completedAt: null,
    });
    setPrefSaveNotice(saved ? null : "Preferences applied for this session.");
  }

  function handleCancelAiGeneration() {
    if (aiTimerRef.current !== null) {
      window.clearTimeout(aiTimerRef.current);
      aiTimerRef.current = null;
    }
    setAiBusy(false);
    setAiProgressText("");
  }

  function handleGenerateAiSample() {
    if (aiBusy) return;
    setAiPromptError(null);
    setAiError(null);

    const validationError = validateAiOnboardingPrompt(aiPrompt);
    if (validationError) {
      setAiPromptError(validationError);
      return;
    }

    if (isDeviceOffline()) {
      setAiError(
        "You appear to be offline. Draft saved — retry when back online.",
      );
      return;
    }

    setAiBusy(true);
    setAiProgressText("Validating free-tier preview quota...");

    aiTimerRef.current = window.setTimeout(() => {
      const gradients: Record<OnboardingAiAssetType, string> = {
        Wallpaper: "linear-gradient(135deg, #31105c, #9333ea 55%, #ec4899)",
        Theme: "linear-gradient(135deg, #0f172a, #4338ca 55%, #06b6d4)",
        "Icon Pack": "linear-gradient(135deg, #1e1b4b, #7c3aed 55%, #22d3ee)",
        Ringtone: "linear-gradient(135deg, #064e3b, #059669 55%, #0ea5e9)",
      };
      setAiResult({
        title: `${aiType} Concept Preview Ready`,
        gradient: gradients[aiType],
      });
      setAiBusy(false);
      setAiProgressText("");
      aiTimerRef.current = null;
    }, 650);
  }

  function finalizePreferencesAndGo(destination: "welcome" | "guest") {
    saveOnboardingPreferences({
      aestheticId,
      preferredTheme: theme,
      preferredCategory: discoverCategory,
      completedAt: new Date().toISOString(),
    });
    if (destination === "guest") {
      onFinishAsGuest();
    } else {
      onFinishToWelcome();
    }
  }

  function goNext() {
    if (step < TOTAL_STEPS - 1) {
      setStep((prev) => prev + 1);
    } else {
      finalizePreferencesAndGo("welcome");
    }
  }

  function goPrevious() {
    setStep((prev) => Math.max(0, prev - 1));
  }

  function handleTouchEnd(endX: number) {
    if (touchStartX === null) return;
    const delta = endX - touchStartX;
    if (delta < -65 && step < TOTAL_STEPS - 1) {
      goNext();
    } else if (delta > 65 && step > 0) {
      goPrevious();
    }
    setTouchStartX(null);
  }

  return (
    <main
      className="vm-safe-screen justify-between gap-4 overflow-y-auto"
      aria-label="Vignify onboarding walkthrough"
      onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
      onTouchEnd={(e) =>
        handleTouchEnd(e.changedTouches[0]?.clientX ?? touchStartX ?? 0)
      }
    >
      {/* Top Bar */}
      <header className="vm-header-bar">
        <span className="inline-flex items-center gap-2 font-extrabold tracking-tight">
          <VignifyLogo size={24} />
          <span className="text-base">Vignify</span>
        </span>

        <div className="flex items-center gap-2">
          <span
            className="rounded-full border border-purple-400/25 bg-purple-500/10 px-2.5 py-1 text-xs font-semibold tabular-nums opacity-85"
            aria-label={`Step ${step + 1} of ${TOTAL_STEPS}`}
          >
            {step + 1} / {TOTAL_STEPS}
          </span>
          <button
            type="button"
            onClick={() => finalizePreferencesAndGo("welcome")}
            className="min-h-[44px] rounded-xl px-3 text-xs font-bold text-[#c084fc] transition hover:bg-purple-500/15"
          >
            Skip
          </button>
        </div>
      </header>

      {/* Main Step Viewport */}
      <div className="flex flex-1 flex-col justify-between gap-4">
        {step === 0 && (
          <section
            aria-label="MOB-003 Discover Customizations"
            className="vm-screen-enter space-y-3.5"
          >
            <div className="vm-cosmic-hero relative flex flex-col items-center p-4 text-center">
              <img
                src="/images/vignify-hero-phones.png"
                alt="Transform your Android with cosmic Vignify setups"
                className="relative z-10 h-44 w-full object-contain drop-shadow-[0_14px_28px_rgba(168,85,247,0.45)]"
              />
              <span className="mt-2 inline-flex items-center gap-1.5 rounded-full border border-purple-400/35 bg-purple-500/20 px-3 py-0.5 text-[10.5px] font-bold uppercase tracking-wider text-purple-200 backdrop-blur-md">
                <Compass size={12} aria-hidden="true" />
                Transform Your Android
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight text-white">
                Curated Looks for Every Setup
              </h1>
              <p className="mt-1 text-xs leading-relaxed text-[#b9bde4]">
                Stunning wallpapers, themes, icons, ringtones, widgets and more!
              </p>
            </div>

            <div className="flex items-center gap-2">
              <div className="min-w-0 flex-1">
                <MobileTextField
                  label="Search preview catalog"
                  leadingIcon={<Search size={15} />}
                  value={discoverQuery}
                  onChange={(e) => setDiscoverQuery(e.target.value)}
                  placeholder="Try Neon, Frost, Cyber..."
                />
              </div>
              <button
                type="button"
                aria-label="Refresh preview catalog"
                onClick={refreshDiscoveryPreview}
                className="vm-icon-btn mt-5 shrink-0"
              >
                <RefreshCw
                  size={16}
                  className={discoverLoading ? "vm-spin" : ""}
                />
              </button>
            </div>

            <div
              className="flex gap-1.5 overflow-x-auto pb-1"
              role="tablist"
              aria-label="Customization categories"
            >
              {ONBOARDING_CATEGORIES.map((cat) => {
                const active = discoverCategory === cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setDiscoverCategory(cat)}
                    className={`min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-semibold transition ${
                      active
                        ? "border-[#e879f9]/80 bg-purple-600/35 text-white"
                        : "border-white/15 bg-white/[0.04] opacity-80 hover:opacity-100"
                    }`}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {discoverError ? (
              <MobileStatusView
                kind="offline"
                title="Preview Refresh Paused"
                description={discoverError}
                primaryActionLabel="Retry"
                onPrimaryAction={refreshDiscoveryPreview}
              />
            ) : discoverLoading ? (
              <div
                className="grid grid-cols-2 gap-2.5"
                aria-label="Loading discovery previews"
              >
                {[1, 2, 3, 4].map((idx) => (
                  <div key={idx} className="vm-skeleton h-28" />
                ))}
              </div>
            ) : filteredDiscoverItems.length === 0 ? (
              <MobileStatusView
                kind="empty"
                title="No matching previews"
                description="No curated previews match that search and category filter."
                primaryActionLabel="Reset Filters"
                onPrimaryAction={() => {
                  setDiscoverCategory("All");
                  setDiscoverQuery("");
                }}
              />
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {filteredDiscoverItems.slice(0, 4).map((item) => {
                  const chosen = selectedDiscoverItem?.id === item.id;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        setSelectedDiscoverItem(chosen ? null : item)
                      }
                      className={`group relative flex h-28 flex-col justify-between overflow-hidden rounded-2xl border p-2.5 text-left transition ${
                        chosen
                          ? "border-[#22d3ee] ring-2 ring-[#22d3ee]/40"
                          : "border-white/15"
                      }`}
                      style={{ background: item.accentGradient }}
                    >
                      <div className="flex items-center justify-between gap-1 text-[10px] font-bold text-white">
                        <span className="rounded-full bg-black/35 px-2 py-0.5 backdrop-blur-sm">
                          {item.category}
                        </span>
                        <span className="rounded-full bg-black/45 px-2 py-0.5">
                          {item.priceLabel}
                        </span>
                      </div>
                      <div className="text-white">
                        <p className="truncate text-xs font-bold">
                          {item.title}
                        </p>
                        <p className="truncate text-[10px] text-white/80">
                          {item.creator} · ★ {item.rating}
                        </p>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}

            {selectedDiscoverItem && (
              <div
                className="flex items-center justify-between rounded-2xl border border-cyan-400/35 bg-cyan-500/10 px-3 py-2 text-xs"
                role="status"
              >
                <span>
                  Selected <strong>{selectedDiscoverItem.title}</strong> (
                  {selectedDiscoverItem.category} ·{" "}
                  {selectedDiscoverItem.priceLabel})
                </span>
                <button
                  type="button"
                  aria-label="Dismiss preview selection"
                  onClick={() => setSelectedDiscoverItem(null)}
                  className="p-1 opacity-75 hover:opacity-100"
                >
                  <X size={14} />
                </button>
              </div>
            )}
          </section>
        )}

        {step === 1 && (
          <section
            aria-label="MOB-004 Personalize Your Device"
            className="space-y-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-cyan-400/30 bg-cyan-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-cyan-300">
                <Palette size={12} aria-hidden="true" />
                Personalize Your Device
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                Pick Your Theme & Vibe
              </h1>
              <p className="mt-1 text-xs leading-relaxed opacity-80">
                Your interface mode and aesthetic guide the feed right from your
                first launch.
              </p>
            </div>

            {/* Live Miniature Phone Preview */}
            <div
              className="relative flex items-center justify-between overflow-hidden rounded-2xl border border-white/15 p-4 text-white shadow-lg"
              style={{ background: activeAesthetic.previewGradient }}
            >
              <div>
                <p className="text-[10px] font-bold uppercase tracking-widest text-white/80">
                  Live Style Preview
                </p>
                <p className="mt-1 text-lg font-extrabold">
                  {activeAesthetic.name}
                </p>
                <p className="mt-0.5 text-[11px] text-white/85">
                  Mode: {theme.toUpperCase()}
                </p>
              </div>
              <div className="rounded-xl border border-white/25 bg-black/30 px-3 py-2 text-center backdrop-blur-md">
                <span className="block text-xl font-black leading-none tabular-nums">
                  10:08
                </span>
                <span className="text-[9px] text-white/75">Tue · Dec 16</span>
              </div>
            </div>

            {/* Dark / Light / Glass Theme Selector */}
            <div>
              <p className="mb-1.5 text-xs font-semibold opacity-75">
                App Appearance Mode
              </p>
              <div className="grid grid-cols-3 gap-2">
                {[
                  { id: "dark" as const, label: "Dark", Icon: Moon },
                  { id: "light" as const, label: "Light", Icon: Sun },
                  { id: "glass" as const, label: "Glass", Icon: Layers },
                ].map(({ id, label, Icon }) => {
                  const active = theme === id;
                  return (
                    <button
                      key={id}
                      type="button"
                      aria-pressed={active}
                      onClick={() => setTheme(id)}
                      className={`flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl border text-xs font-bold transition ${
                        active
                          ? "border-[#c084fc] bg-purple-600/25 text-[#e879f9]"
                          : "border-white/15 bg-white/[0.04] opacity-80"
                      }`}
                    >
                      <Icon size={15} aria-hidden="true" />
                      <span>{label}</span>
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Aesthetic Style Cards */}
            <div className="grid grid-cols-2 gap-2.5">
              {ONBOARDING_AESTHETICS.map((preset) => {
                const selected = aestheticId === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    aria-pressed={selected}
                    onClick={() => handleSelectAesthetic(preset.id)}
                    className={`rounded-2xl border p-3 text-left transition ${
                      selected
                        ? "border-[#c084fc] bg-purple-500/20"
                        : "border-white/12 bg-white/[0.03]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="h-3.5 w-3.5 rounded-full"
                        style={{ backgroundColor: preset.accentHex }}
                        aria-hidden="true"
                      />
                      {selected && (
                        <CheckCircle2
                          size={14}
                          className="text-[#c084fc]"
                          aria-hidden="true"
                        />
                      )}
                    </div>
                    <p className="mt-2 text-xs font-bold">{preset.name}</p>
                    <p className="mt-0.5 text-[10.5px] leading-snug opacity-75">
                      {preset.tagline}
                    </p>
                  </button>
                );
              })}
            </div>

            {prefSaveNotice && (
              <MobileFeedbackBanner tone="info" message={prefSaveNotice} />
            )}
          </section>
        )}

        {step === 2 && (
          <section
            aria-label="MOB-005 Create with AI"
            className="space-y-3.5"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-fuchsia-400/30 bg-fuchsia-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-fuchsia-200">
                <Wand2 size={12} aria-hidden="true" />
                Create with AI
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                Turn Ideas Into Custom Assets
              </h1>
              <p className="mt-1 text-xs leading-relaxed opacity-80">
                Try drafting an AI prompt now. Your draft stays saved even if
                you return later.
              </p>
            </div>

            <div className="flex gap-1.5 overflow-x-auto pb-1">
              {AI_TYPES.map((typeOption) => {
                const active = aiType === typeOption;
                return (
                  <button
                    key={typeOption}
                    type="button"
                    onClick={() => {
                      setAiType(typeOption);
                      setAiPromptError(null);
                    }}
                    className={`min-h-[38px] shrink-0 rounded-full border px-3 text-xs font-semibold transition ${
                      active
                        ? "border-[#e879f9] bg-purple-600/30 text-white"
                        : "border-white/15 bg-white/[0.04] opacity-80"
                    }`}
                  >
                    {typeOption}
                  </button>
                );
              })}
            </div>

            <div className="flex flex-wrap gap-1.5">
              {AI_ONBOARDING_STARTERS[aiType].map((starter) => (
                <button
                  key={starter}
                  type="button"
                  onClick={() => {
                    setAiPrompt(starter);
                    setAiPromptError(null);
                    setAiError(null);
                  }}
                  className="rounded-xl border border-purple-400/25 bg-purple-500/10 px-2.5 py-1.5 text-left text-[11px] opacity-90 transition hover:opacity-100"
                >
                  + {starter}
                </button>
              ))}
            </div>

            <div className="vm-field">
              <div className="flex items-center justify-between text-xs opacity-75">
                <label htmlFor="ob-ai-prompt" className="font-semibold">
                  Concept Prompt
                </label>
                <span className="tabular-nums">
                  {aiPrompt.trim().length}/{MAX_AI_ONBOARDING_PROMPT}
                </span>
              </div>
              <textarea
                id="ob-ai-prompt"
                rows={3}
                maxLength={MAX_AI_ONBOARDING_PROMPT}
                value={aiPrompt}
                onChange={(e) => {
                  setAiPrompt(e.target.value);
                  setAiPromptError(null);
                  setAiError(null);
                }}
                placeholder={`Describe your ${aiType.toLowerCase()} concept...`}
                className="w-full rounded-2xl border border-white/15 bg-white/[0.04] p-3 text-xs leading-relaxed outline-none focus:border-[#c084fc]"
              />
              {aiPromptError && (
                <p
                  className="text-[11.5px] font-medium text-rose-400"
                  role="alert"
                >
                  {aiPromptError}
                </p>
              )}
            </div>

            {aiError && (
              <MobileFeedbackBanner tone="warning" message={aiError} />
            )}

            <div className="flex gap-2">
              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                busy={aiBusy}
                leadingIcon={<Sparkles size={15} aria-hidden="true" />}
                onClick={handleGenerateAiSample}
              >
                {aiBusy ? aiProgressText || "Generating..." : "Preview AI Idea"}
              </MobileButton>
              {aiBusy ? (
                <MobileButton
                  type="button"
                  variant="secondary"
                  onClick={handleCancelAiGeneration}
                >
                  Cancel
                </MobileButton>
              ) : (
                aiPrompt.trim().length > 0 && (
                  <MobileButton
                    type="button"
                    variant="secondary"
                    onClick={() => {
                      setAiPrompt("");
                      setAiResult(null);
                      clearAiOnboardingDraft();
                    }}
                  >
                    Clear
                  </MobileButton>
                )
              )}
            </div>

            {aiResult && (
              <div
                className="flex items-center justify-between rounded-2xl border border-emerald-400/35 p-3 text-xs text-white"
                style={{ background: aiResult.gradient }}
                role="status"
              >
                <div>
                  <p className="font-bold">{aiResult.title}</p>
                  <p className="text-[11px] text-white/80">
                    Draft saved for when you sign in to AI Studio.
                  </p>
                </div>
                <Check size={18} aria-hidden="true" />
              </div>
            )}

            <p className="text-[11px] leading-snug opacity-70">
              AI Studio runs server-side with free-tier quotas and rate limits;
              no provider keys are ever shipped in the APK.
            </p>
          </section>
        )}

        {step === 3 && (
          <section
            aria-label="MOB-006 Get Started Summary"
            className="space-y-4"
          >
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-400/30 bg-emerald-500/15 px-3 py-0.5 text-[11px] font-semibold uppercase tracking-wider text-emerald-300">
                <CheckCircle2 size={12} aria-hidden="true" />
                Ready to Launch
              </span>
              <h1 className="mt-2 text-2xl font-extrabold tracking-tight">
                Your Vignify Setup is Ready
              </h1>
              <p className="mt-1 text-xs leading-relaxed opacity-80">
                Review your preferences below. You can change them anytime in
                Profile & Settings.
              </p>
            </div>

            <div className="space-y-2.5 rounded-2xl border border-purple-400/25 bg-white/[0.03] p-4 text-xs">
              <div className="flex items-center justify-between">
                <span className="opacity-70">Appearance Mode</span>
                <strong className="uppercase">{theme}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="opacity-70">Chosen Aesthetic</span>
                <strong>{activeAesthetic.name}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="opacity-70">Starting Category</span>
                <strong>{discoverCategory}</strong>
              </div>
              <div className="flex items-center justify-between">
                <span className="opacity-70">Saved AI Draft</span>
                <strong>
                  {aiPrompt.trim() ? `${aiType} draft saved` : "None yet"}
                </strong>
              </div>
            </div>

            <MobileFeedbackBanner
              tone="info"
              message="Choose Welcome to Sign In, Create an Account, or Browse as Guest right now."
            />

            <div className="space-y-2.5 pt-1">
              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                trailingIcon={<ArrowRight size={17} aria-hidden="true" />}
                onClick={() => finalizePreferencesAndGo("welcome")}
              >
                Get Started
              </MobileButton>
              <MobileButton
                type="button"
                variant="secondary"
                fullWidth
                onClick={() => finalizePreferencesAndGo("guest")}
              >
                Continue as Guest
              </MobileButton>
            </div>
          </section>
        )}

        {/* Bottom Step Pagination & Back / Next */}
        <footer className="flex items-center justify-between gap-3 pt-2">
          <button
            type="button"
            onClick={goPrevious}
            disabled={step === 0}
            aria-label="Previous onboarding step"
            className="vm-icon-btn disabled:opacity-35"
          >
            <ArrowLeft size={18} />
          </button>

          <div
            className="flex items-center gap-2"
            aria-label={`Onboarding progress: step ${step + 1} of ${TOTAL_STEPS}`}
          >
            {Array.from({ length: TOTAL_STEPS }).map((_, idx) => (
              <button
                key={idx}
                type="button"
                aria-label={`Go to onboarding step ${idx + 1}`}
                aria-current={idx === step ? "step" : undefined}
                onClick={() => setStep(idx)}
                className={`h-2.5 rounded-full transition-all ${
                  idx === step
                    ? "w-7 bg-gradient-to-r from-[#a855f7] to-[#22d3ee]"
                    : "w-2.5 bg-white/25"
                }`}
              />
            ))}
          </div>

          <button
            type="button"
            onClick={goNext}
            aria-label={
              step === TOTAL_STEPS - 1
                ? "Continue to welcome screen"
                : "Next onboarding step"
            }
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#ec4899] px-5 text-xs font-extrabold text-white shadow-[0_8px_22px_rgba(168,85,247,0.45)] transition active:scale-95"
          >
            <span>{step === TOTAL_STEPS - 1 ? "Start" : "Next"}</span>
            <ArrowRight size={16} />
          </button>
        </footer>
      </div>
    </main>
  );
}
