import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BatteryCharging,
  CheckCircle2,
  Crown,
  Eye,
  Flag,
  Heart,
  ShieldCheck,
  Smartphone,
  Sparkles,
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
      <section className="mobile-content" aria-busy="true">
        <div className="flex flex-col gap-4">
          <div className="vm-skeleton h-10 w-32 rounded-xl" />
          <div className="vm-skeleton h-56 w-full rounded-2xl" />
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
              aria-label={isSaved ? "Remove favorite" : "Save live wallpaper"}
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
              aria-label="Report live wallpaper"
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

        <LiveWallpaperPlayerCanvas wallpaper={detail} heightClass="h-60" />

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
            {detail.creatorHandle} · {detail.resolutionLabel} · {detail.qualityMode}
          </p>
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--mobile-muted)" }}
          >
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
              {detail.fpsTarget} FPS
            </strong>
            <span
              className="text-[10.5px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              {detail.loopDurationSeconds}s Loop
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
              {sizeMb} MB
            </strong>
            <span
              className="text-[10.5px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              {detail.containerFormat}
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
              {formatLiveWallpaperCount(detail.downloadsCount)}
            </strong>
            <span
              className="text-[10.5px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              Downloads
            </span>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenPreview(detail)}
          >
            <Eye size={16} />
            Screen Preview
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenDownload(detail)}
          >
            {entitlement.canDownloadDirect ? "Download" : entitlement.ctaLabel}
          </MobileButton>
        </div>

        <MobileButton
          variant="primary"
          fullWidth
          onClick={() => onOpenApply(detail)}
        >
          <Smartphone size={17} />
          Apply Live Wallpaper
        </MobileButton>

        <div
          className="space-y-2.5 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-extrabold">
              <BatteryCharging size={15} className="text-emerald-400" />
              Battery & Thermal Guidance
            </span>
            <span
              className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${battery.badgeClass}`}
            >
              {detail.batteryImpact}
            </span>
          </div>
          <p className="font-semibold">{battery.summary}</p>
          <p style={{ color: "var(--mobile-muted)" }}>{detail.batteryNote}</p>
          <p style={{ color: "var(--mobile-muted)" }}>{battery.tip}</p>
        </div>

        <div
          className="space-y-2 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <p className="flex items-center gap-2">
            <CheckCircle2 size={14} className="shrink-0 text-emerald-400" />
            <span>{compat.note}</span>
          </p>
          <p className="flex items-center gap-2">
            <Sparkles size={14} className="shrink-0 text-cyan-400" />
            <span>Codec: {detail.codecLabel}</span>
          </p>
          <p className="flex items-center gap-2">
            <ShieldCheck size={14} className="shrink-0 text-purple-300" />
            <span>
              {detail.licenseName} · {detail.sha256Digest}
            </span>
          </p>
          {reported && (
            <p className="text-[11px] font-bold text-amber-300">
              You previously flagged this live wallpaper for review.
            </p>
          )}
        </div>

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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Report live wallpaper"
        >
          <div
            className="w-full max-w-md space-y-3 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <strong className="block text-base font-extrabold">
              Report Live Wallpaper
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
