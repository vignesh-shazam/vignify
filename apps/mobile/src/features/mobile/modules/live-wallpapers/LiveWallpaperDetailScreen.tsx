import { useCallback, useEffect, useState } from "react";
import {
  BatteryCharging,
  CheckCircle2,
  Crown,
  Download,
  Eye,
  ShieldCheck,
  Smartphone,
  Sparkles,
  X,
} from "lucide-react";
import { WALLPAPER_REPORT_REASONS } from "../../core/domain/wallpaperModels";
import {
  checkLiveWallpaperCompatibility,
  evaluateLiveWallpaperEntitlement,
  getBatteryImpactGuidance,
  type LiveWallpaperDetailRecord,
} from "../../core/domain/liveWallpaperModels";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import {
  fetchLiveWallpaperDetailById,
  fetchRelatedLiveWallpapers,
  formatLiveWallpaperCount,
  isLiveWallpaperReported,
  submitLiveWallpaperReport,
} from "../../core/services/mobileLiveWallpaperService";
import {
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay";
import {
  DetailEntitlementStrip,
  DetailSpecsGrid,
  DetailStatsBar,
  DetailTitleHeader,
  DetailTopActionsBar,
  shareMobileItem,
} from "../../shared/ui/ItemDetailPrimitives";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { LiveWallpaperCatalogCard } from "./LiveWallpaperCatalogCard";
import { LiveWallpaperPlayerCanvas } from "./LiveWallpaperPlayerCanvas";

type LiveWallpaperDetailScreenProps = {
  wallpaperId: string;
  initialWallpaper?: LiveWallpaperDetailRecord | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenPreview: (detail: LiveWallpaperDetailRecord) => void;
  onOpenDownload: (detail: LiveWallpaperDetailRecord) => void;
  onOpenApply: (detail: LiveWallpaperDetailRecord) => void;
  onToggleSave: (wallpaper: LiveWallpaperDetailRecord) => void;
  onSelectRelated: (wallpaper: LiveWallpaperDetailRecord) => void;
  onRequireSignIn: () => void;
};

export function LiveWallpaperDetailScreen({
  wallpaperId,
  initialWallpaper = null,
  currentUserId = null,
  savedIds,
  onBack,
  onOpenPreview,
  onOpenDownload,
  onOpenApply,
  onToggleSave,
  onSelectRelated,
  onRequireSignIn,
}: LiveWallpaperDetailScreenProps) {
  const [detail, setDetail] = useState<LiveWallpaperDetailRecord | null>(
    initialWallpaper,
  );
  const [related, setRelated] = useState<LiveWallpaperDetailRecord[]>([]);
  const [loading, setLoading] = useState(!initialWallpaper);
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
    isLiveWallpaperReported(wallpaperId),
  );
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  const loadDetail = useCallback(async () => {
    setLoading(true);
    setErrorMessage(null);
    const res = await fetchLiveWallpaperDetailById({
      wallpaperId,
      fallbackRecord: initialWallpaper,
      currentUserId,
    });
    if (res.detail) {
      setDetail(res.detail);
      const relatedItems = await fetchRelatedLiveWallpapers(res.detail, 4);
      setRelated(relatedItems);
    } else {
      setErrorMessage(
        res.errorMessage || "Unable to load live wallpaper details.",
      );
    }
    setLoading(false);
  }, [currentUserId, initialWallpaper, wallpaperId]);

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
    const res = await submitLiveWallpaperReport({
      wallpaperId: detail.id,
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
          <div className="vm-skeleton h-56 w-full rounded-3xl" />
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
          title="Live wallpaper unavailable"
          description={errorMessage || "Could not load this animated loop."}
          primaryActionLabel="Go back"
          onPrimaryAction={onBack}
        />
      </section>
    );
  }

  const isSaved = savedIds.includes(detail.id);
  const entitlement = evaluateLiveWallpaperEntitlement({
    isFree: detail.isFree,
    priceInr: detail.priceInr,
    creatorId: detail.creatorId,
    currentUserId,
    isOwnedOrDownloaded: detail.isOwned || hasPaidLocalPurchase(detail.id),
  });
  const battery = getBatteryImpactGuidance(detail.batteryImpact);
  const compat = checkLiveWallpaperCompatibility(detail);
  const sizeMb = (detail.fileSizeBytes / (1024 * 1024)).toFixed(1);
  const priceLabel = detail.isFree ? "Free" : `₹${Math.round(detail.priceInr)}`;

  async function handleShare() {
    if (!detail) return;
    setShareStatus(null);
    const status = await shareMobileItem({
      title: detail.title,
      creatorHandle: detail.creatorHandle,
      kindLabel: "live wallpaper",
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
          itemLabel="live wallpaper"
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

        <div className="vignify-detail-hero">
          <LikeBurstOverlay kind={burstKind} />
          <LiveWallpaperPlayerCanvas
            wallpaper={detail}
            heightClass="h-64 border-0 rounded-none"
          />
          <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
            <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
              {detail.fpsTarget} FPS · {detail.qualityMode}
            </span>
            <CardPriceBadge isFree={detail.isFree} priceInr={detail.priceInr} />
          </div>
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
          metaSuffix={`${detail.resolutionLabel} · ${detail.loopDurationSeconds}s Loop`}
          description={detail.description}
          isSaved={isSaved}
          saveLabel="live wallpaper"
          onToggleSave={handleToggleFavorite}
        />

        <DetailEntitlementStrip
          unlocked={entitlement.canDownloadDirect}
          title={
            entitlement.canDownloadDirect
              ? "Unlocked Live Loop"
              : `Premium Live Drop (${priceLabel})`
          }
          detail={compat.note}
        />

        <div className="grid grid-cols-[1.2fr_1fr] gap-2.5">
          <MobileButton
            variant="primary"
            fullWidth
            leadingIcon={
              entitlement.canDownloadDirect ? (
                <Download size={15} />
              ) : (
                <Crown size={15} />
              )
            }
            onClick={() => onOpenDownload(detail)}
          >
            {entitlement.canDownloadDirect ? "Download Loop" : entitlement.ctaLabel}
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            leadingIcon={<Eye size={15} />}
            onClick={() => onOpenPreview(detail)}
          >
            Preview
          </MobileButton>
        </div>

        <MobileButton
          variant="secondary"
          fullWidth
          leadingIcon={<Smartphone size={16} />}
          onClick={() => onOpenApply(detail)}
        >
          Apply Live Wallpaper
        </MobileButton>

        <DetailStatsBar
          stats={[
            {
              value: `${detail.fpsTarget} FPS`,
              label: `${detail.loopDurationSeconds}s Loop`,
              icon: <Sparkles size={11} className="text-cyan-400" aria-hidden="true" />,
            },
            {
              value: `${sizeMb} MB`,
              label: detail.containerFormat,
            },
            {
              value: formatLiveWallpaperCount(detail.downloadsCount),
              label: "Downloads",
              icon: <Download size={11} className="text-[#c084fc]" aria-hidden="true" />,
            },
          ]}
        />

        <div className="vm-cosmic-card space-y-2 rounded-2xl p-3.5 text-xs">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-extrabold">
              <BatteryCharging size={15} className="text-emerald-400" />
              Battery &amp; Thermal Guidance
            </span>
            <span
              className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold ${battery.badgeClass}`}
            >
              {detail.batteryImpact}
            </span>
          </div>
          <p className="font-semibold">{battery.summary}</p>
          <p style={{ color: "var(--mobile-muted)" }}>{detail.batteryNote}</p>
          <p style={{ color: "var(--mobile-muted)" }}>{battery.tip}</p>
        </div>

        <DetailSpecsGrid
          specs={[
            { label: "Codec", value: detail.codecLabel },
            { label: "Battery Tier", value: detail.batteryImpact },
            { label: "Compatibility", value: compat.note },
            { label: "License", value: detail.licenseName },
          ]}
        />

        <div
          className="vignify-detail-spec-tile flex-row items-center gap-2 text-xs"
          style={{ color: "var(--mobile-muted)" }}
        >
          <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
          <ShieldCheck size={14} className="shrink-0 text-[#c084fc]" />
          <span className="truncate">
            Digest: {detail.sha256Digest}
          </span>
        </div>

        {reported && (
          <p className="text-[11px] font-bold text-amber-300">
            You previously flagged this live wallpaper for review.
          </p>
        )}

        {related.length > 0 && (
          <div className="space-y-2.5 pt-1">
            <h2 className="text-sm font-extrabold">Similar Live Loops</h2>
            <div className="flex flex-col gap-3">
              {related.map((item) => (
                <LiveWallpaperCatalogCard
                  key={item.id}
                  wallpaper={item}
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
          aria-label="Report live wallpaper"
          onClick={() => setReportOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card space-y-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">
                Report Live Wallpaper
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
              placeholder="Describe stutter, broken video loop, or copyright concern..."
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
