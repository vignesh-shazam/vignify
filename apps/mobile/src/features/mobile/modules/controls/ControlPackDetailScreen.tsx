import { useCallback, useEffect, useState } from "react";
import {
  CheckCircle2,
  Download,
  Eye,
  ShieldAlert,
  ShieldCheck,
  SlidersHorizontal,
  Smartphone,
  X,
} from "lucide-react";
import { WALLPAPER_REPORT_REASONS } from "../../core/domain/wallpaperModels";
import {
  checkControlCompatibility,
  createDefaultControlConfig,
  evaluateControlEntitlement,
  type ControlPackConfig,
  type ControlPackDetailRecord,
} from "../../core/domain/controlsModels";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import {
  fetchControlDetailById,
  fetchRelatedControlPacks,
  formatControlPackCount,
  isControlPackReported,
  submitControlPackReport,
} from "../../core/services/mobileControlsService";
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
import { ControlCenterPreviewCanvas } from "./ControlCenterPreviewCanvas";
import { ControlPackCard } from "./ControlPackCard";

type ControlPackDetailScreenProps = {
  packId: string;
  initialPack?: ControlPackDetailRecord | null;
  activeConfig?: ControlPackConfig | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenPreview: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
  onOpenCustomize: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
  onOpenApply: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
  onToggleSave: (pack: ControlPackDetailRecord) => void;
  onSelectRelated: (pack: ControlPackDetailRecord) => void;
  onRequireSignIn: () => void;
};

export function ControlPackDetailScreen({
  packId,
  initialPack = null,
  activeConfig = null,
  currentUserId = null,
  savedIds,
  onBack,
  onOpenPreview,
  onOpenCustomize,
  onOpenApply,
  onToggleSave,
  onSelectRelated,
  onRequireSignIn,
}: ControlPackDetailScreenProps) {
  const [detail, setDetail] = useState<ControlPackDetailRecord | null>(initialPack);
  const [config, setConfig] = useState<ControlPackConfig | null>(
    activeConfig ?? (initialPack ? createDefaultControlConfig(initialPack) : null),
  );
  const [related, setRelated] = useState<ControlPackDetailRecord[]>([]);
  const [loading, setLoading] = useState(!initialPack);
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
  const [reported, setReported] = useState(() => isControlPackReported(packId));
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    const res = await fetchControlDetailById({
      packId,
      fallbackRecord: initialPack,
      currentUserId,
    });
    if (res.detail) {
      setDetail(res.detail);
      setConfig(
        activeConfig ??
          res.savedConfig ??
          createDefaultControlConfig(res.detail),
      );
      const relatedItems = await fetchRelatedControlPacks(res.detail, 4);
      setRelated(relatedItems);
    } else {
      setErrorMessage(res.errorMessage || "Unable to load control pack details.");
    }
    setLoading(false);
  }, [activeConfig, currentUserId, initialPack, packId]);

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
    const res = await submitControlPackReport({
      packId: detail.id,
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
          <div className="vm-skeleton h-52 w-full rounded-3xl" />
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
          title="Control pack unavailable"
          description={errorMessage || "Could not load this control center pack."}
          primaryActionLabel="Go back"
          onPrimaryAction={onBack}
        />
      </section>
    );
  }

  const effectiveConfig = config ?? createDefaultControlConfig(detail);
  const isSaved = savedIds.includes(detail.id);
  const entitlement = evaluateControlEntitlement({
    isFree: detail.isFree,
    priceInr: detail.priceInr,
    creatorId: detail.creatorId,
    currentUserId,
    isOwnedOrExported: detail.isOwned || hasPaidLocalPurchase(detail.id),
  });
  const compat = checkControlCompatibility(detail);
  const priceLabel = detail.isFree ? "Free" : `₹${Math.round(detail.priceInr)}`;

  async function handleShare() {
    if (!detail) return;
    setShareStatus(null);
    const status = await shareMobileItem({
      title: detail.title,
      creatorHandle: detail.creatorHandle,
      kindLabel: "control pack",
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
          itemLabel="control pack"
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
              {detail.deviceTarget} · {effectiveConfig.shape}
            </span>
            <CardPriceBadge isFree={detail.isFree} priceInr={detail.priceInr} />
          </div>
          <ControlCenterPreviewCanvas
            pack={detail}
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
          metaSuffix={`${detail.deviceTarget} · ${detail.version}`}
          description={detail.description}
          isSaved={isSaved}
          saveLabel="control pack"
          onToggleSave={handleToggleFavorite}
        />

        <DetailEntitlementStrip
          unlocked={entitlement.canExportDirect}
          title={
            entitlement.canExportDirect
              ? "Unlocked Control Pack"
              : `Premium Control Pack (${priceLabel})`
          }
          detail={compat.badge}
        />

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            leadingIcon={<Eye size={15} />}
            onClick={() => onOpenPreview(detail, effectiveConfig)}
          >
            Shade Preview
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
          onClick={() => onOpenApply(detail, effectiveConfig)}
        >
          {entitlement.canExportDirect
            ? "Apply Control Pack"
            : entitlement.ctaLabel}
        </MobileButton>

        <DetailStatsBar
          stats={[
            {
              value: `Android ${detail.minAndroidVersion}+`,
              label: "Min Version",
            },
            {
              value: `${effectiveConfig.enabledTiles.length} Tiles`,
              label: effectiveConfig.shape,
            },
            {
              value: formatControlPackCount(detail.downloadsCount),
              label: "Downloads",
              icon: <Download size={11} className="text-[#c084fc]" aria-hidden="true" />,
            },
          ]}
        />

        <div className="vm-cosmic-card space-y-2 rounded-2xl p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-extrabold text-amber-300">
              <ShieldAlert size={15} />
              Permissions &amp; System Limitations
            </span>
            <span className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold text-[#d8b4fe]">
              {compat.badge}
            </span>
          </div>
          <p style={{ color: "var(--mobile-muted)" }}>
            {detail.systemLimitationNote}
          </p>
          <ul className="space-y-1">
            {detail.requiredPermissions.map((perm) => (
              <li key={perm} className="flex items-center gap-1.5 font-semibold">
                <CheckCircle2 size={13} className="shrink-0 text-emerald-400" />
                <span>{perm}</span>
              </li>
            ))}
          </ul>
          <p
            className="flex items-center gap-1.5 pt-1 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <ShieldCheck size={13} className="shrink-0 text-purple-300" />
            <span>
              {detail.licenseName} · {detail.sha256Digest}
            </span>
          </p>
          {reported && (
            <p className="text-[11px] font-bold text-amber-300">
              You previously flagged this control pack for review.
            </p>
          )}
        </div>

        {related.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <h2 className="text-sm font-extrabold">Similar Control Packs</h2>
            <div className="flex flex-col gap-3">
              {related.map((item) => (
                <ControlPackCard
                  key={item.id}
                  pack={item}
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
          aria-label="Report control pack"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card space-y-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">
                Report Control Pack
              </strong>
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
              placeholder="Optional details (misleading permissions, broken manifest, copyright)..."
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
