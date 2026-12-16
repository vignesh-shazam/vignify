import { useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  CheckCircle2,
  Crown,
  Info,
  Layers,
  Pin,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  WIDGET_ACCENT_HEX,
  WIDGET_OEM_GUIDES,
  checkWidgetLauncherCompatibility,
  createDefaultWidgetConfig,
  evaluateWidgetEntitlement,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
} from "../../core/domain/widgetModels";
import {
  exportWidgetPresetFile,
  saveWidgetConfiguration,
} from "../../core/services/mobileWidgetService";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import { requestPinNativeWidget } from "@/lib/native-wallpaper";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { WidgetLivePreviewCanvas } from "./WidgetLivePreviewCanvas";

type AddWidgetScreenProps = {
  widget: WidgetDetailRecord;
  config: WidgetCustomizationConfig | null;
  currentUserId?: string | null;
  onBack: () => void;
  onOpenCustomize: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
  onStartCheckout?: (detail: WidgetDetailRecord) => void;
};

export function AddWidgetScreen({
  widget,
  config,
  currentUserId = null,
  onBack,
  onOpenCustomize,
  onStartCheckout,
}: AddWidgetScreenProps) {
  const effectiveConfig = config ?? createDefaultWidgetConfig(widget);
  const [selectedGuideId, setSelectedGuideId] = useState<string>(
    widget.nativePinSupported ? "pin_direct" : "kwgt",
  );
  const [pinning, setPinning] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [checkoutSheetOpen, setCheckoutSheetOpen] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "warning" | "error";
    title: string;
    message: string;
  } | null>(null);

  const entitlement = evaluateWidgetEntitlement({
    isFree: widget.isFree,
    priceInr: widget.priceInr,
    creatorId: widget.creatorId,
    currentUserId,
    isOwnedOrExported: widget.isOwned || hasPaidLocalPurchase(widget.id),
  });

  const compat = checkWidgetLauncherCompatibility(
    widget.androidCompat,
    selectedGuideId === "hyperos"
      ? "HyperOS"
      : selectedGuideId === "oneui"
        ? "One UI"
        : "Android",
  );

  const activeGuide =
    WIDGET_OEM_GUIDES.find((g) => g.id === selectedGuideId) ??
    WIDGET_OEM_GUIDES[0];

  async function handlePinLiveWidget() {
    if (!entitlement.canExportDirect) {
      setCheckoutSheetOpen(true);
      return;
    }

    setPinning(true);
    setFeedback(null);

    await saveWidgetConfiguration({
      widget,
      config: effectiveConfig,
    });

    const result = await requestPinNativeWidget({
      widgetTitle: widget.title,
      customLabel: effectiveConfig.customLabel || widget.title,
      accentHex: WIDGET_ACCENT_HEX[effectiveConfig.accent],
      timeFormat: effectiveConfig.timeFormat,
      size: effectiveConfig.size,
    });

    setPinning(false);
    setFeedback({
      tone: result.requested ? "success" : "warning",
      title: result.requested
        ? "Pin Request Dispatched"
        : result.supported
          ? "Manual Widget Picker Recommended"
          : "Launcher / Runtime Notice",
      message: result.message,
    });
  }

  async function handleExportPreset() {
    if (!entitlement.canExportDirect) {
      setCheckoutSheetOpen(true);
      return;
    }

    setExporting(true);
    setFeedback(null);
    const res = await exportWidgetPresetFile({
      widget,
      config: effectiveConfig,
      currentUserId,
    });
    setExporting(false);

    setFeedback({
      tone: res.ok ? "success" : "error",
      title: res.ok ? "Preset Exported" : "Export Failed",
      message: res.message,
    });
  }

  return (
    <section className="mobile-content" aria-label="Add widget to home screen">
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
                Add to Home Screen
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {widget.title} · {effectiveConfig.size}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenCustomize(widget, effectiveConfig)}
            className="min-h-[38px] rounded-xl border px-3 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            Edit Config
          </button>
        </div>

        <WidgetLivePreviewCanvas widget={widget} config={effectiveConfig} compact />

        {feedback && (
          <MobileFeedbackBanner
            tone={feedback.tone}
            message={`${feedback.title}: ${feedback.message}`}
          />
        )}

        <div
          className="space-y-2 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-extrabold">
              <ShieldCheck size={15} className="text-emerald-400" />
              Compatibility & Access
            </span>
            <span className="rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-purple-200">
              {compat.badge}
            </span>
          </div>
          <p style={{ color: "var(--mobile-muted)" }}>{compat.detail}</p>
          <p className="flex items-center gap-1.5 text-[11px] font-semibold">
            <Info size={13} className="shrink-0 text-cyan-400" />
            <span>{entitlement.explanation}</span>
          </p>
        </div>

        <div className="space-y-2">
          <MobileButton
            variant="primary"
            fullWidth
            disabled={pinning}
            onClick={() => void handlePinLiveWidget()}
          >
            {entitlement.canExportDirect ? (
              <Pin size={16} />
            ) : (
              <Crown size={16} />
            )}
            {pinning
              ? "Requesting Android Pin..."
              : entitlement.canExportDirect
                ? "Pin Live Vignify Widget to Home"
                : entitlement.ctaLabel}
          </MobileButton>

          <MobileButton
            variant="secondary"
            fullWidth
            disabled={exporting}
            onClick={() => void handleExportPreset()}
          >
            <ArrowDownToLine size={16} />
            {exporting
              ? "Preparing Preset..."
              : "Export Preset (.vignify-widget.json)"}
          </MobileButton>
        </div>

        <div className="space-y-2.5 pt-1">
          <div className="flex items-center gap-2 text-xs font-extrabold uppercase opacity-80">
            <Smartphone size={14} className="text-purple-400" />
            <span>Launcher Setup Instructions</span>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {WIDGET_OEM_GUIDES.map((guide) => (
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
                {guide.title.split(" ")[0]} ({guide.badge})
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
                {activeGuide.title}
              </strong>
              <span className="rounded-full bg-cyan-500/20 px-2 py-0.5 text-[10px] font-bold text-cyan-200">
                {activeGuide.badge}
              </span>
            </div>
            <p className="flex items-start gap-2 text-[11.5px]" style={{ color: "var(--mobile-muted)" }}>
              <Layers size={14} className="mt-0.5 shrink-0 text-purple-300" />
              <span>{activeGuide.notes}</span>
            </p>
            <ol className="space-y-2">
              {activeGuide.steps.map((step, index) => (
                <li key={step} className="flex items-start gap-2">
                  <span className="grid h-5 w-5 shrink-0 place-items-center rounded-full bg-purple-600/30 text-[10px] font-extrabold text-purple-200">
                    {index + 1}
                  </span>
                  <span className="leading-relaxed">{step}</span>
                </li>
              ))}
            </ol>
            <p className="flex items-center gap-1.5 pt-1 text-[11px] font-semibold text-emerald-300">
              <CheckCircle2 size={13} />
              <span>Active configuration automatically syncs with Vignify home widgets.</span>
            </p>
          </div>
        </div>
      </div>

      {checkoutSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Premium widget checkout notice"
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
                Premium Widget Unlock (₹{Math.round(widget.priceInr)})
              </strong>
            </div>
            <p className="text-xs leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
              Proceed to Vignify Payments &amp; Credits checkout to unlock{" "}
              {widget.title} for home-screen pinning and KWGT preset export.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                onClick={() => setCheckoutSheetOpen(false)}
              >
                Close
              </MobileButton>
              <MobileButton
                variant="primary"
                onClick={() => {
                  setCheckoutSheetOpen(false);
                  onStartCheckout?.(widget);
                }}
              >
                Unlock (₹{Math.round(widget.priceInr)})
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
