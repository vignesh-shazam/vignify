import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Crown,
  Eye,
  Flag,
  Heart,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
} from "lucide-react";
import { WALLPAPER_REPORT_REASONS } from "../../core/domain/wallpaperModels";
import {
  createDefaultWidgetConfig,
  evaluateWidgetEntitlement,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
} from "../../core/domain/widgetModels";
import {
  fetchRelatedWidgets,
  fetchWidgetDetailById,
  formatWidgetLikes,
  submitWidgetReport,
} from "../../core/services/mobileWidgetService";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import { getReportedWidgetIds } from "../../core/services/widgetStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { WidgetCatalogCard } from "./WidgetCatalogCard";
import { WidgetLivePreviewCanvas } from "./WidgetLivePreviewCanvas";

type WidgetDetailScreenProps = {
  widgetId: string;
  initialWidget?: WidgetDetailRecord | null;
  activeConfig?: WidgetCustomizationConfig | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenPreview: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
  onOpenCustomize: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
  onOpenAddInstructions: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
  onToggleSave: (widget: WidgetDetailRecord) => void;
  onSelectRelated: (widget: WidgetDetailRecord) => void;
  onRequireSignIn: () => void;
};

export function WidgetDetailScreen({
  widgetId,
  initialWidget = null,
  activeConfig = null,
  currentUserId = null,
  savedIds,
  onBack,
  onOpenPreview,
  onOpenCustomize,
  onOpenAddInstructions,
  onToggleSave,
  onSelectRelated,
  onRequireSignIn,
}: WidgetDetailScreenProps) {
  const [detail, setDetail] = useState<WidgetDetailRecord | null>(
    initialWidget,
  );
  const [savedConfig, setSavedConfig] = useState<WidgetCustomizationConfig | null>(
    activeConfig ??
      (initialWidget ? createDefaultWidgetConfig(initialWidget) : null),
  );
  const [related, setRelated] = useState<WidgetDetailRecord[]>([]);
  const [loading, setLoading] = useState(!initialWidget);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [reportOpen, setReportOpen] = useState(false);
  const [reportReason, setReportReason] = useState<string>(
    WALLPAPER_REPORT_REASONS[0],
  );
  const [reportDetails, setReportDetails] = useState("");
  const [reportStatus, setReportStatus] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [submittingReport, setSubmittingReport] = useState(false);
  const [reported, setReported] = useState(() =>
    getReportedWidgetIds().includes(widgetId),
  );

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    const res = await fetchWidgetDetailById({
      widgetId,
      fallbackRecord: initialWidget,
      currentUserId,
    });
    if (res.detail) {
      setDetail(res.detail);
      setSavedConfig(
        activeConfig ??
          res.savedConfig ??
          createDefaultWidgetConfig(res.detail),
      );
      const relatedItems = await fetchRelatedWidgets(res.detail, 4);
      setRelated(relatedItems);
    } else {
      setErrorMessage(res.errorMessage || "Unable to load widget details.");
    }
    setLoading(false);
  }, [activeConfig, currentUserId, initialWidget, widgetId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDetail]);

  async function handleSubmitReport() {
    if (!currentUserId) {
      setReportOpen(false);
      onRequireSignIn();
      return;
    }
    if (!detail) return;
    setSubmittingReport(true);
    const res = await submitWidgetReport({
      widgetId: detail.id,
      reporterId: currentUserId,
      reason: reportReason,
      details: reportDetails,
    });
    setSubmittingReport(false);
    setReportStatus({
      tone: res.ok ? "success" : "error",
      message: res.message,
    });
    if (res.ok) {
      setReported(true);
      setReportOpen(false);
      setReportDetails("");
    }
  }

  if (loading && !detail) {
    return (
      <section className="mobile-content" aria-busy="true">
        <div className="flex flex-col gap-4">
          <div className="vm-skeleton h-10 w-32 rounded-xl" />
          <div className="vm-skeleton h-40 w-full rounded-2xl" />
          <div className="vm-skeleton h-28 w-full rounded-2xl" />
        </div>
      </section>
    );
  }

  if (!detail) {
    return (
      <section className="mobile-content">
        <MobileStatusView
          kind="error"
          title="Widget unavailable"
          description={errorMessage || "Could not find this widget preset."}
          primaryActionLabel="Go back"
          onPrimaryAction={onBack}
        />
      </section>
    );
  }

  const effectiveConfig = savedConfig ?? createDefaultWidgetConfig(detail);
  const isSaved = savedIds.includes(detail.id);
  const entitlement = evaluateWidgetEntitlement({
    isFree: detail.isFree,
    priceInr: detail.priceInr,
    creatorId: detail.creatorId,
    currentUserId,
    isOwnedOrExported: detail.isOwned || hasPaidLocalPurchase(detail.id),
  });

  return (
    <section className="mobile-content" aria-label={detail.title}>
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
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

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onToggleSave(detail)}
              aria-label={isSaved ? "Remove favorite" : "Save widget"}
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Heart
                size={17}
                className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
              />
            </button>
            <button
              type="button"
              onClick={() => {
                if (!currentUserId) {
                  onRequireSignIn();
                  return;
                }
                setReportOpen(true);
              }}
              aria-label="Report widget"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Flag size={16} />
            </button>
          </div>
        </div>

        <WidgetLivePreviewCanvas
          widget={detail}
          config={effectiveConfig}
          interactive
        />

        {reportStatus && (
          <MobileFeedbackBanner
            tone={reportStatus.tone}
            message={reportStatus.message}
          />
        )}

        <div className="space-y-1.5">
          <div className="flex items-center justify-between gap-2">
            <h1 className="text-xl font-extrabold tracking-tight">
              {detail.title}
            </h1>
            <span
              className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-1 text-xs font-extrabold ${
                detail.isFree
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-fuchsia-500/20 text-fuchsia-300"
              }`}
            >
              {!detail.isFree && <Crown size={12} />}
              {detail.isFree ? "Free" : `₹${Math.round(detail.priceInr)}`}
            </span>
          </div>
          <p className="text-xs font-bold text-purple-300">
            {detail.creatorHandle} · {detail.widgetStyle} · {detail.version}
          </p>
          <p className="text-xs leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            {detail.description}
          </p>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <div
            className="rounded-2xl border p-2.5 text-center"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <strong className="block text-sm font-extrabold">
              {formatWidgetLikes(detail.downloadsCount)}
            </strong>
            <span className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
              Downloads
            </span>
          </div>
          <div
            className="rounded-2xl border p-2.5 text-center"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <strong className="block text-sm font-extrabold">
              {effectiveConfig.size}
            </strong>
            <span className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
              Active Grid
            </span>
          </div>
          <div
            className="rounded-2xl border p-2.5 text-center"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <strong className="block text-sm font-extrabold">
              {detail.nativePinSupported ? "Direct Pin" : "KWGT"}
            </strong>
            <span className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
              Host Mode
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenPreview(detail, effectiveConfig)}
          >
            <Eye size={16} />
            Home Preview
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenCustomize(detail, effectiveConfig)}
          >
            <SlidersHorizontal size={16} />
            Customize
          </MobileButton>
        </div>

        <MobileButton
          variant="primary"
          fullWidth
          onClick={() => onOpenAddInstructions(detail, effectiveConfig)}
        >
          <Smartphone size={17} />
          {entitlement.canExportDirect
            ? "Add Widget to Home Screen"
            : entitlement.ctaLabel}
        </MobileButton>

        <div
          className="space-y-2.5 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-2 font-extrabold">
            <Layers size={15} className="text-purple-400" />
            <span>Compatibility & Properties</span>
          </div>
          <p className="flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
            <span>{detail.compatNote}</span>
          </p>
          <p className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-cyan-400" />
            <span>Supported sizes: {detail.supportedSizes.join(", ")}</span>
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck size={14} className="shrink-0 text-purple-300" />
            <span>
              {detail.licenseName} · {detail.sha256Digest}
            </span>
          </p>
          {reported && (
            <p className="text-[11px] font-bold text-amber-300">
              You previously flagged this widget for moderation review.
            </p>
          )}
        </div>

        {related.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <h2 className="text-sm font-extrabold">Similar Widgets</h2>
            <div className="flex flex-col gap-3">
              {related.map((item) => (
                <WidgetCatalogCard
                  key={item.id}
                  widget={item}
                  isSaved={savedIds.includes(item.id)}
                  onSelect={onSelectRelated}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>
          </div>
        )}
      </div>

      {reportOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Report widget issue"
        >
          <div
            className="w-full max-w-md space-y-3 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <strong className="block text-base font-extrabold">
              Report Widget
            </strong>
            <div className="flex flex-wrap gap-1.5">
              {WALLPAPER_REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                    reportReason === reason
                      ? "border-rose-400 bg-rose-500/20 text-rose-200"
                      : ""
                  }`}
                  style={
                    reportReason === reason
                      ? undefined
                      : { borderColor: "var(--mobile-border)" }
                  }
                >
                  {reason}
                </button>
              ))}
            </div>
            <textarea
              rows={3}
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              placeholder="Optional details (broken preset, copyright, misleading layout)..."
              className="w-full rounded-xl border bg-transparent p-2.5 text-xs"
              style={{ borderColor: "var(--mobile-border)" }}
            />
            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => setReportOpen(false)}
              >
                Cancel
              </MobileButton>
              <MobileButton
                variant="primary"
                fullWidth
                disabled={submittingReport}
                onClick={() => void handleSubmitReport()}
              >
                {submittingReport ? "Sending..." : "Submit Report"}
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
