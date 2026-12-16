import { useState } from "react";
import {
  ArrowLeft,
  Check,
  CheckCircle2,
  Download,
  Palette,
  RotateCcw,
} from "lucide-react";
import {
  THEME_LAUNCHER_GUIDES,
  evaluateThemeEntitlement,
  type ThemeDetailRecord,
} from "../../core/domain/themeModels.ts";
import type { VignitiThemeV1 } from "../../themes/types.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";

type ApplyThemeScreenProps = {
  theme: ThemeDetailRecord;
  currentUserId?: string | null;
  isAppliedLive: boolean;
  onBack: () => void;
  onApplyLiveTheme: (themeId: string, manifest: VignitiThemeV1) => void;
  onRemoveLiveTheme: () => void;
  onOpenDownload: (detail: ThemeDetailRecord) => void;
};

export function ApplyThemeScreen({
  theme,
  currentUserId,
  isAppliedLive,
  onBack,
  onApplyLiveTheme,
  onRemoveLiveTheme,
  onOpenDownload,
}: ApplyThemeScreenProps) {
  const [expandedGuideId, setExpandedGuideId] =
    useState<string>("vignify-shell");
  const [feedback, setFeedback] = useState<string | null>(null);

  const entitlement = evaluateThemeEntitlement({
    isFree: theme.isFree,
    priceInr: theme.priceInr,
    creatorId: theme.creatorId,
    currentUserId,
    isOwnedOrDownloaded: theme.isOwned || hasPaidLocalPurchase(theme.id),
  });

  function handleLiveApplyToggle() {
    if (!theme.themeJson) return;
    if (isAppliedLive) {
      onRemoveLiveTheme();
      setFeedback("Reverted Vignify appearance to your base theme.");
    } else {
      onApplyLiveTheme(theme.id, theme.themeJson);
      setFeedback(`Applied "${theme.title}" live across the Vignify shell.`);
    }
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Apply Theme Instructions"
    >
      <div className="flex items-center gap-2.5">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 className="text-xl font-extrabold tracking-tight">Apply Theme</h1>
          <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
            Live app skin + Android launcher setup
          </p>
        </div>
      </div>

      <div
        className="flex items-center gap-3 rounded-2xl border p-3"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <img
          src={theme.imageUrl}
          alt={theme.title}
          className="h-20 w-16 shrink-0 rounded-xl object-cover"
        />
        <div className="min-w-0 flex-1">
          <strong className="block truncate text-sm font-extrabold">
            {theme.title}
          </strong>
          <span
            className="block text-xs"
            style={{ color: "var(--mobile-muted)" }}
          >
            {theme.version} · {theme.minAndroidVersion}
          </span>
          <div className="mt-1.5 flex items-center gap-1" aria-hidden="true">
            {theme.paletteColors.map((hex, i) => (
              <span
                key={i}
                className="h-3.5 w-3.5 rounded-full border border-white/30"
                style={{ background: hex }}
              />
            ))}
          </div>
        </div>
      </div>

      {feedback && <MobileFeedbackBanner tone="success" message={feedback} />}

      {theme.themeJson && (
        <div
          className="flex flex-col gap-3 rounded-2xl border p-4"
          style={{
            background: "var(--mobile-surface-raised)",
            borderColor: isAppliedLive
              ? "var(--mobile-accent)"
              : "var(--mobile-border)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <strong className="inline-flex items-center gap-1.5 text-sm font-extrabold">
              <Palette size={16} className="text-[#c084fc]" />
              Vignify Live Theme
            </strong>
            {isAppliedLive && (
              <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[11px] font-bold text-emerald-300">
                <CheckCircle2 size={12} /> Active
              </span>
            )}
          </div>
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--mobile-muted)" }}
          >
            Instantly applies all colors, surfaces, gradients, and backdrop blur
            inside Vignify with persistent storage.
          </p>
          <MobileButton
            type="button"
            variant={isAppliedLive ? "secondary" : "primary"}
            fullWidth
            leadingIcon={
              isAppliedLive ? <RotateCcw size={15} /> : <Check size={15} />
            }
            onClick={handleLiveApplyToggle}
          >
            {isAppliedLive ? "Remove Active Theme" : "Apply Inside Vignify"}
          </MobileButton>
        </div>
      )}

      <MobileButton
        type="button"
        variant={theme.themeJson ? "secondary" : "primary"}
        fullWidth
        disabled={!entitlement.canDownloadDirect}
        leadingIcon={<Download size={16} />}
        onClick={() => onOpenDownload(theme)}
      >
        {entitlement.canDownloadDirect
          ? "Download Verified Theme Package"
          : entitlement.ctaLabel}
      </MobileButton>

      <div className="flex flex-col gap-2 pt-1">
        <h2 className="text-sm font-extrabold">
          Android Launcher & OEM Instructions
        </h2>

        {THEME_LAUNCHER_GUIDES.map((guide) => {
          const open = expandedGuideId === guide.id;
          return (
            <div
              key={guide.id}
              className="overflow-hidden rounded-2xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <button
                type="button"
                aria-expanded={open}
                onClick={() => setExpandedGuideId(open ? "" : guide.id)}
                className="flex min-h-[48px] w-full items-center justify-between gap-2 px-3.5 text-left"
              >
                <div className="min-w-0">
                  <strong className="block truncate text-xs font-extrabold">
                    {guide.title}
                  </strong>
                  <span className="text-[10.5px] font-semibold text-[#c084fc]">
                    {guide.badge}
                  </span>
                </div>
                <span className="shrink-0 text-xs font-bold text-[#c084fc]">
                  {open ? "Hide" : "Steps"}
                </span>
              </button>

              {open && (
                <div className="flex flex-col gap-2 border-t border-white/10 px-3.5 py-3 text-xs">
                  <ol className="list-decimal space-y-1.5 pl-4 leading-relaxed opacity-90">
                    {guide.steps.map((step, idx) => (
                      <li key={idx}>{step}</li>
                    ))}
                  </ol>
                  <p
                    className="rounded-xl bg-black/25 p-2 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {guide.compatibilityNote}
                  </p>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
