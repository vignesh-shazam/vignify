import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  BatteryCharging,
  CheckCircle2,
  Crown,
  Layers,
  Smartphone,
  Sparkles,
} from "lucide-react";
import {
  LIVE_WALLPAPER_OEM_GUIDES,
  checkLiveWallpaperCompatibility,
  evaluateLiveWallpaperEntitlement,
  type LiveWallpaperDetailRecord,
} from "../../core/domain/liveWallpaperModels";
import {
  openSystemLiveWallpaperPicker,
  setDeviceWallpaper,
  type WallpaperTarget,
} from "@/lib/native-wallpaper";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type ApplyLiveWallpaperScreenProps = {
  wallpaper: LiveWallpaperDetailRecord;
  currentUserId?: string | null;
  onBack: () => void;
  onOpenDownload: (detail: LiveWallpaperDetailRecord) => void;
  onStartCheckout?: (detail: LiveWallpaperDetailRecord) => void;
};

export function ApplyLiveWallpaperScreen({
  wallpaper,
  currentUserId = null,
  onBack,
  onOpenDownload,
  onStartCheckout,
}: ApplyLiveWallpaperScreenProps) {
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    "android_live_picker",
  );
  const [selectedTarget, setSelectedTarget] = useState<WallpaperTarget>("both");
  const [applyingKeyframe, setApplyingKeyframe] = useState(false);
  const [openingPicker, setOpeningPicker] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const entitlement = evaluateLiveWallpaperEntitlement({
    isFree: wallpaper.isFree,
    priceInr: wallpaper.priceInr,
    creatorId: wallpaper.creatorId,
    currentUserId,
    isOwnedOrDownloaded:
      wallpaper.isOwned || hasPaidLocalPurchase(wallpaper.id),
  });
  const compat = checkLiveWallpaperCompatibility(wallpaper);
  const activeGuide =
    LIVE_WALLPAPER_OEM_GUIDES.find((g) => g.id === selectedGuideId) ??
    LIVE_WALLPAPER_OEM_GUIDES[0];

  async function handleOpenLivePicker() {
    if (!entitlement.canDownloadDirect) {
      setCheckoutOpen(true);
      return;
    }
    setOpeningPicker(true);
    setFeedback(null);
    const res = await openSystemLiveWallpaperPicker();
    setOpeningPicker(false);
    setFeedback({
      tone: res.opened ? "success" : "warning",
      message: res.message,
    });
  }

  async function handleApplyStaticKeyframe() {
    if (!entitlement.canDownloadDirect) {
      setCheckoutOpen(true);
      return;
    }
    setApplyingKeyframe(true);
    setFeedback(null);
    const res = await setDeviceWallpaper(wallpaper.imageUrl, selectedTarget);
    setApplyingKeyframe(false);
    setFeedback({
      tone: res.ok ? "success" : "warning",
      message: res.message,
    });
  }

  return (
    <section className="mobile-content" aria-label="Apply live wallpaper">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <div>
              <h1 className="text-lg font-extrabold tracking-tight">
                Apply Live Wallpaper
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {wallpaper.title} · {wallpaper.fpsTarget} FPS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenDownload(wallpaper)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <ArrowDownToLine size={14} />
            <span>Save File</span>
          </button>
        </div>

        <div
          className="flex items-center gap-3 rounded-2xl border p-3"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <img
            src={wallpaper.imageUrl}
            alt={wallpaper.title}
            className="h-16 w-16 shrink-0 rounded-xl object-cover"
          />
          <div className="min-w-0 flex-1 text-xs">
            <strong className="block truncate text-sm font-extrabold">
              {wallpaper.title}
            </strong>
            <span className="mt-0.5 inline-flex items-center gap-1 font-semibold text-emerald-300">
              <BatteryCharging size={13} />
              {wallpaper.batteryImpact} · {compat.badge}
            </span>
          </div>
        </div>

        {feedback && (
          <MobileFeedbackBanner
            tone={feedback.tone}
            message={feedback.message}
          />
        )}

        <div className="space-y-2">
          <MobileButton
            variant="primary"
            fullWidth
            disabled={openingPicker}
            onClick={() => void handleOpenLivePicker()}
          >
            {entitlement.canDownloadDirect ? (
              <Sparkles size={16} />
            ) : (
              <Crown size={16} />
            )}
            {openingPicker
              ? "Opening System Chooser..."
              : entitlement.canDownloadDirect
                ? "Open Android Live Wallpaper Picker"
                : entitlement.ctaLabel}
          </MobileButton>

          <div
            className="space-y-2.5 rounded-2xl border p-3.5"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center justify-between text-xs font-extrabold">
              <span>Zero-Battery Static Keyframe Mode</span>
              <span className="text-cyan-300">Instant Apply</span>
            </div>
            <div className="grid grid-cols-3 gap-1.5">
              {(["home", "lock", "both"] as const).map((target) => (
                <button
                  key={target}
                  type="button"
                  onClick={() => setSelectedTarget(target)}
                  className={`min-h-[36px] rounded-xl border text-xs font-bold capitalize ${
                    selectedTarget === target
                      ? "border-purple-400 bg-purple-600 text-white"
                      : ""
                  }`}
                  style={
                    selectedTarget === target
                      ? undefined
                      : { borderColor: "var(--mobile-border)" }
                  }
                >
                  {target}
                </button>
              ))}
            </div>
            <MobileButton
              variant="secondary"
              fullWidth
              disabled={applyingKeyframe}
              onClick={() => void handleApplyStaticKeyframe()}
            >
              <Smartphone size={16} />
              {applyingKeyframe
                ? "Applying Keyframe..."
                : "Apply Keyframe Directly"}
            </MobileButton>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <span className="block text-xs font-extrabold uppercase opacity-80">
            OEM Setup Instructions
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {LIVE_WALLPAPER_OEM_GUIDES.map((guide) => (
              <button
                key={guide.id}
                type="button"
                onClick={() => setSelectedGuideId(guide.id)}
                className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
                  selectedGuideId === guide.id
                    ? "border-purple-400 bg-purple-600 text-white"
                    : ""
                }`}
                style={
                  selectedGuideId === guide.id
                    ? undefined
                    : {
                        borderColor: "var(--mobile-border)",
                        background: "var(--mobile-surface)",
                      }
                }
              >
                {guide.oem.split(" ")[0]} ({guide.badge})
              </button>
            ))}
          </div>

          <div
            className="space-y-3 rounded-2xl border p-4 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <strong className="text-sm font-extrabold">
                {activeGuide.oem}
              </strong>
              <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                {activeGuide.badge}
              </span>
            </div>
            <p
              className="flex items-start gap-2 text-[11.5px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              <Layers size={14} className="mt-0.5 shrink-0 text-purple-300" />
              <span>{activeGuide.limitationNote}</span>
            </p>
            <ol className="space-y-2">
              {activeGuide.steps.map((step, idx) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-purple-600/30 text-[10px] font-extrabold text-purple-200">
                    {idx + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
            <p className="flex items-center gap-1.5 pt-1 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 size={13} />
              <span>{compat.note}</span>
            </p>
          </div>
        </div>
      </div>

      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Premium live wallpaper unlock notice"
        >
          <div
            className="w-full max-w-md space-y-3 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <div className="flex items-center gap-2 text-fuchsia-300">
              <Crown size={18} />
              <strong className="text-base font-extrabold">
                Unlock Live Loop (₹{Math.round(wallpaper.priceInr)})
              </strong>
            </div>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--mobile-muted)" }}
            >
              Proceed to Vignify Payments &amp; Credits checkout to unlock{" "}
              {wallpaper.title} for native Android Live Wallpaper picker installation.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                onClick={() => setCheckoutOpen(false)}
              >
                Close
              </MobileButton>
              <MobileButton
                variant="primary"
                onClick={() => {
                  setCheckoutOpen(false);
                  onStartCheckout?.(wallpaper);
                }}
              >
                Unlock (₹{Math.round(wallpaper.priceInr)})
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
