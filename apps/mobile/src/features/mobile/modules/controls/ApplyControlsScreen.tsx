import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Layers,
  RotateCcw,
  ShieldAlert,
  SlidersHorizontal,
  Sun,
  Volume2,
  Wifi,
} from "lucide-react";
import {
  CONTROL_OEM_GUIDES,
  checkControlCompatibility,
  createDefaultControlConfig,
  evaluateControlEntitlement,
  type ControlPackConfig,
  type ControlPackDetailRecord,
} from "../../core/domain/controlsModels";
import {
  exportControlPackManifest,
  getActiveControlStyleId,
  resetActiveControlStyleToSystemDefault,
} from "../../core/services/mobileControlsService";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import { openAndroidSystemControlPanel } from "@/lib/native-wallpaper";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { ControlCenterPreviewCanvas } from "./ControlCenterPreviewCanvas";

type ApplyControlsScreenProps = {
  pack: ControlPackDetailRecord;
  config: ControlPackConfig | null;
  currentUserId?: string | null;
  onBack: () => void;
  onOpenCustomize: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
  onStartCheckout?: (pack: ControlPackDetailRecord) => void;
};

export function ApplyControlsScreen({
  pack,
  config,
  currentUserId = null,
  onBack,
  onOpenCustomize,
  onStartCheckout,
}: ApplyControlsScreenProps) {
  const effectiveConfig = config ?? createDefaultControlConfig(pack);
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    pack.deviceTarget === "Xiaomi"
      ? "hyperos"
      : pack.deviceTarget === "Samsung"
        ? "oneui"
        : "stock_android",
  );
  const [exporting, setExporting] = useState(false);
  const [activePackId, setActivePackId] = useState<string | null>(() =>
    getActiveControlStyleId(),
  );
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const entitlement = evaluateControlEntitlement({
    isFree: pack.isFree,
    priceInr: pack.priceInr,
    creatorId: pack.creatorId,
    currentUserId,
    isOwnedOrExported: pack.isOwned || hasPaidLocalPurchase(pack.id),
  });
  const compat = checkControlCompatibility(pack);
  const activeGuide =
    CONTROL_OEM_GUIDES.find((g) => g.id === selectedGuideId) ??
    CONTROL_OEM_GUIDES[0];

  async function handleExportAndApply() {
    if (!entitlement.canExportDirect) {
      setCheckoutOpen(true);
      return;
    }
    setExporting(true);
    setFeedback(null);
    const res = await exportControlPackManifest({
      pack,
      config: effectiveConfig,
      currentUserId,
    });
    setExporting(false);
    setActivePackId(getActiveControlStyleId());
    setFeedback({
      tone: res.ok ? "success" : "error",
      message: res.message,
    });
  }

  function handleResetDefault() {
    const res = resetActiveControlStyleToSystemDefault();
    setActivePackId(null);
    setFeedback({
      tone: "success",
      message: res.message,
    });
  }

  async function handleOpenPanel(panel: "volume" | "internet" | "display") {
    const res = await openAndroidSystemControlPanel(panel);
    setFeedback({
      tone: res.opened ? "success" : "warning",
      message: res.message,
    });
  }

  return (
    <section
      className="mobile-content"
      aria-label="Apply and reset control pack instructions"
    >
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
                Apply Controls
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {pack.title} · Safe Setup & Reset
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenCustomize(pack, effectiveConfig)}
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <SlidersHorizontal size={14} />
            <span>Edit</span>
          </button>
        </div>

        <ControlCenterPreviewCanvas
          pack={pack}
          config={effectiveConfig}
          compact
        />

        {feedback && (
          <MobileFeedbackBanner
            tone={feedback.tone}
            message={feedback.message}
          />
        )}

        <div
          className="space-y-2 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-300">
              <ShieldAlert size={15} />
              System Access Limitations
            </span>
            <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
              {compat.badge}
            </span>
          </div>
          <p style={{ color: "var(--mobile-muted)" }}>{compat.note}</p>
          <p style={{ color: "var(--mobile-muted)" }}>
            {pack.systemLimitationNote}
          </p>
        </div>

        <div className="space-y-2">
          <MobileButton
            variant="primary"
            fullWidth
            disabled={exporting}
            onClick={() => void handleExportAndApply()}
          >
            {entitlement.canExportDirect ? (
              <ArrowDownToLine size={16} />
            ) : (
              <Crown size={16} />
            )}
            {exporting
              ? "Exporting Preset..."
              : entitlement.canExportDirect
                ? activePackId === pack.id
                  ? "Active Preset Saved — Re-Export (.vignify-controls.json)"
                  : "Export & Activate Control Preset (.vignify-controls.json)"
                : entitlement.ctaLabel}
          </MobileButton>

          {activePackId && (
            <MobileButton
              variant="secondary"
              fullWidth
              onClick={handleResetDefault}
            >
              <RotateCcw size={15} />
              Reset Active Control Style to System Default
            </MobileButton>
          )}
        </div>

        <div
          className="space-y-2 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <strong className="block font-extrabold">
            Launch Android Native Control Panels
          </strong>
          <div className="grid grid-cols-3 gap-1.5">
            <button
              type="button"
              onClick={() => void handleOpenPanel("volume")}
              className="flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-bold"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <Volume2 size={15} className="text-cyan-300" />
              Volume
            </button>
            <button
              type="button"
              onClick={() => void handleOpenPanel("internet")}
              className="flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-bold"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <Wifi size={15} className="text-purple-300" />
              Internet
            </button>
            <button
              type="button"
              onClick={() => void handleOpenPanel("display")}
              className="flex flex-col items-center gap-1 rounded-xl border py-2.5 text-[11px] font-bold"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <Sun size={15} className="text-amber-300" />
              Display
            </button>
          </div>
        </div>

        <div className="space-y-2.5 pt-1">
          <span className="block text-xs font-extrabold uppercase opacity-80">
            OEM Setup Instructions
          </span>
          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {CONTROL_OEM_GUIDES.map((guide) => (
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
              <span>Reversible at any time without root or ADB changes.</span>
            </p>
          </div>
        </div>
      </div>

      {checkoutOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Premium control pack checkout notice"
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
                Unlock Control Pack (₹{Math.round(pack.priceInr)})
              </strong>
            </div>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--mobile-muted)" }}
            >
              Proceed to Vignify Payments &amp; Credits checkout to unlock{" "}
              {pack.title} for full Quick Settings tile export and activation.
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
                  onStartCheckout?.(pack);
                }}
              >
                Unlock (₹{Math.round(pack.priceInr)})
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
