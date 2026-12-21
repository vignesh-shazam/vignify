import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  Layers,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  Sparkles,
  X,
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
import {
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay";
import {
  DetailEntitlementStrip,
  DetailStatsBar,
  DetailTitleHeader,
  DetailTopActionsBar,
  shareMobileItem,
} from "../../shared/ui/ItemDetailPrimitives";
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
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const { burstKind, triggerLikeBurst } = useLikeBurst();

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
      <section className="mobile-content pt-9" aria-busy="true">
        <div className="flex flex-col gap-4">
          <div className="vm-skeleton h-40 w-full rounded-3xl" />
          <div className="vm-skeleton h-28 w-full rounded-2xl" />
        </div>
      </section>
    );
  }

  if (!detail) {
    return (
      <section className="mobile-content pt-9">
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

  const priceLabel = detail.isFree ? "Free" : `₹${Math.round(detail.priceInr)}`;

  async function handleShare() {
    if (!detail) return;
    setShareStatus(null);
    const status = await shareMobileItem({
      title: detail.title,
      creatorHandle: detail.creatorHandle,
      kindLabel: "widget",
    });
    if (status) setShareStatus(status);
  }

  function handleToggleFavorite() {
    if (!detail) return;
    triggerLikeBurst(!isSaved);
    onToggleSave(detail);
  }

  return (
    <section className="mobile-content" aria-label={detail.title}>
      <div className="flex flex-col gap-3.5 pb-8">
        <DetailTopActionsBar
          itemLabel="widget"
          reported={reported}
          onShare={() => void handleShare()}
          onReport={() => {
            if (!currentUserId) {
              onRequireSignIn();
              return;
            }
            setReportOpen(true);
          }}
        />

        {shareStatus && <MobileFeedbackBanner tone="info" message={shareStatus} />}

        <div className="vignify-detail-hero p-3">
          <LikeBurstOverlay kind={burstKind} />
          <div className="mb-2 flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/15 bg-black/45 px-2.5 py-0.5 text-[10.5px] font-bold text-white">
              {detail.widgetStyle} · {effectiveConfig.size}
            </span>
            <CardPriceBadge isFree={detail.isFree} priceInr={detail.priceInr} />
          </div>
          <WidgetLivePreviewCanvas
            widget={detail}
            config={effectiveConfig}
            interactive
          />
        </div>

        {reportStatus && (
          <MobileFeedbackBanner
            tone={reportStatus.tone}
            message={reportStatus.message}
          />
        )}

        <DetailTitleHeader
          title={detail.title}
          creatorHandle={detail.creatorHandle}
          metaSuffix={`${detail.widgetStyle} · ${detail.version}`}
          description={detail.description}
          isSaved={isSaved}
          saveLabel="widget"
          onToggleSave={handleToggleFavorite}
        />

        <DetailEntitlementStrip
          unlocked={entitlement.canExportDirect}
          title={
            entitlement.canExportDirect
              ? "Unlocked Widget Preset"
              : `Premium Widget (${priceLabel})`
          }
          detail={detail.compatNote}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            leadingIcon={<Eye size={15} />}
            onClick={() => onOpenPreview(detail, effectiveConfig)}
          >
            Home Preview
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            leadingIcon={<SlidersHorizontal size={15} />}
            onClick={() => onOpenCustomize(detail, effectiveConfig)}
          >
            Customize
          </MobileButton>
        </div>

        <MobileButton
          variant="primary"
          fullWidth
          leadingIcon={<Smartphone size={16} />}
          onClick={() => onOpenAddInstructions(detail, effectiveConfig)}
        >
          {entitlement.canExportDirect
            ? "Add Widget to Home Screen"
            : entitlement.ctaLabel}
        </MobileButton>

        <DetailStatsBar
          stats={[
            {
              value: formatWidgetLikes(detail.downloadsCount),
              label: "Downloads",
              icon: <Download size={11} className="text-[#c084fc]" aria-hidden="true" />,
            },
            {
              value: effectiveConfig.size,
              label: "Active Grid",
            },
            {
              value: detail.nativePinSupported ? "Direct Pin" : "KWGT",
              label: "Host Mode",
            },
          ]}
        />

        <div className="vm-cosmic-card space-y-2.5 rounded-2xl p-3.5 text-xs">
          <div className="flex items-center gap-2 font-extrabold">
            <Layers size={15} className="text-purple-400" />
            <span>Compatibility &amp; Properties</span>
          </div>
          <p className="flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
            <span>{detail.compatNote}</span>
          </p>
          <p className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-cyan-400" />
            <span>Supported sizes: {detail.supportedSizes.join(", ")}</span>
          </p>
          <p className="flex items-center gap-2" style={{ color: "var(--mobile-muted)" }}>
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
          className="vignify-detail-dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Report widget issue"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card space-y-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">Report Widget</strong>
              <button
                type="button"
                onClick={() => setReportOpen(false)}
                aria-label="Close report dialog"
                className="grid h-8 w-8 place-items-center rounded-xl border border-white/15 bg-white/10"
              >
                <X size={15} />
              </button>
            </div>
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
