import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Crown,
  Download,
  Flag,
  Heart,
  Lock,
  Maximize2,
  Pause,
  Play,
  Share2,
  ShieldCheck,
  Volume2,
  X,
} from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  evaluateRingtoneEntitlement,
  formatAudioDuration,
  type RingtoneDetailRecord,
} from "../../core/domain/ringtoneModels.ts";
import {
  WALLPAPER_REPORT_REASONS,
  formatFileSizeBytes,
  formatInrPrice,
  type ContentReportReason,
} from "../../core/domain/wallpaperModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import {
  fetchRelatedRingtones,
  fetchRingtoneDetailById,
  submitRingtoneReport,
} from "../../core/services/mobileRingtoneService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { RingtoneCatalogCard } from "./RingtoneCatalogCard.tsx";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { useRingtonePlayer } from "./useRingtonePlayer.ts";

type RingtoneDetailScreenProps = {
  ringtoneId: string;
  initialRingtone?: RingtoneDetailRecord | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenPlayer: (detail: RingtoneDetailRecord) => void;
  onOpenDownload: (detail: RingtoneDetailRecord) => void;
  onOpenSetInstructions: (detail: RingtoneDetailRecord) => void;
  onToggleSave: (ringtone: RingtoneDetailRecord) => void;
  onSelectRelated: (ringtone: RingtoneDetailRecord) => void;
  onRequireSignIn: () => void;
  onStartCheckout?: (detail: RingtoneDetailRecord) => void;
};

export function RingtoneDetailScreen({
  ringtoneId,
  initialRingtone,
  currentUserId,
  savedIds,
  onBack,
  onOpenPlayer,
  onOpenDownload,
  onOpenSetInstructions,
  onToggleSave,
  onSelectRelated,
  onRequireSignIn,
  onStartCheckout,
}: RingtoneDetailScreenProps) {
  const [detail, setDetail] = useState<RingtoneDetailRecord | null>(
    initialRingtone ?? null,
  );
  const [related, setRelated] = useState<RingtoneDetailRecord[]>([]);
  const [loading, setLoading] = useState(!initialRingtone);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);

  const [purchaseSheetOpen, setPurchaseSheetOpen] = useState(false);
  const [reportModalOpen, setReportModalOpen] = useState(false);
  const [reportReason, setReportReason] = useState<ContentReportReason>(
    WALLPAPER_REPORT_REASONS[0],
  );
  const [reportDetails, setReportDetails] = useState("");
  const [reportSubmitting, setReportSubmitting] = useState(false);
  const [reportFeedback, setReportFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

  const player = useRingtonePlayer();

  const loadDetail = useCallback(async () => {
    const res = await fetchRingtoneDetailById(
      ringtoneId,
      initialRingtone,
      currentUserId,
    );
    setDetail(res.detail);
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setLoading(false);

    if (res.detail) {
      const relatedItems = await fetchRelatedRingtones(res.detail, 4);
      setRelated(relatedItems);
    }
  }, [currentUserId, initialRingtone, ringtoneId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDetail]);

  async function handleShare() {
    if (!detail) return;
    setShareStatus(null);
    const text = `${detail.title} (${formatAudioDuration(detail.durationSeconds)}) ringtone by ${detail.creatorHandle} on Vignify`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: detail.title,
          text,
          url: window.location.href,
        });
        setShareStatus("Shared ringtone link.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setShareStatus("Copied ringtone details to clipboard.");
        return;
      }
      setShareStatus("Ready to share.");
    } catch {
      // Dismissed share sheet cleanly
    }
  }

  async function handleSubmitReport() {
    if (!detail) return;
    if (!currentUserId) {
      setReportModalOpen(false);
      onRequireSignIn();
      return;
    }
    if (reportSubmitting) return;
    setReportSubmitting(true);
    setReportFeedback(null);
    const res = await submitRingtoneReport({
      ringtoneId: detail.id,
      reporterId: currentUserId,
      reason: reportReason,
      details: reportDetails,
    });
    setReportFeedback(res);
    setReportSubmitting(false);
    if (res.ok) setReportDetails("");
  }

  if (loading && !detail) {
    return (
      <section className="mobile-content" aria-busy="true">
        <div className="vm-skeleton h-10 w-32" />
        <div className="vm-skeleton h-48 w-full rounded-3xl" />
        <div className="vm-skeleton h-28 w-full" />
      </section>
    );
  }

  if (!detail) {
    return (
      <section className="mobile-content">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[40px] items-center gap-1.5 text-xs font-bold text-[#c084fc]"
        >
          <ArrowLeft size={16} /> Back
        </button>
        <MobileStatusView
          kind={networkStatus === "offline" ? "offline" : "error"}
          title="Ringtone unavailable"
          description={errorMessage || "Could not load ringtone details."}
          primaryActionLabel="Retry"
          onPrimaryAction={() => {
            setLoading(true);
            void loadDetail();
          }}
        />
      </section>
    );
  }

  const isSaved = savedIds.includes(detail.id);
  const priceLabel = formatInrPrice(detail.isFree, detail.priceInr);
  const entitlement = evaluateRingtoneEntitlement({
    isFree: detail.isFree,
    priceInr: detail.priceInr,
    creatorId: detail.creatorId,
    currentUserId,
    isOwnedOrDownloaded: detail.isOwned || hasPaidLocalPurchase(detail.id),
  });

  const isCurrentActive = player.isTrackActive(detail.id);
  const isCurrentPlaying = player.isTrackPlaying(detail.id);
  const currentProgress =
    isCurrentActive && player.snapshot.durationSec > 0
      ? player.snapshot.currentTimeSec / player.snapshot.durationSec
      : 0;

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label={`${detail.title} ringtone details`}
    >
      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={onBack}
          className="inline-flex min-h-[42px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ArrowLeft size={16} />
          <span>Back</span>
        </button>

        <div className="flex items-center gap-1.5">
          <button
            type="button"
            onClick={() => void handleShare()}
            aria-label="Share ringtone"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <Share2 size={16} />
          </button>
          <button
            type="button"
            onClick={() => {
              setReportFeedback(null);
              setReportModalOpen(true);
            }}
            aria-label="Report ringtone"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <Flag size={16} />
          </button>
        </div>
      </div>

      {errorMessage && (
        <MobileFeedbackBanner
          tone={networkStatus === "offline" ? "offline" : "warning"}
          message={errorMessage}
        />
      )}
      {shareStatus && <MobileFeedbackBanner tone="info" message={shareStatus} />}

      <div
        className="flex flex-col gap-4 rounded-3xl border border-white/15 p-5 text-white shadow-xl"
        style={{ background: detail.accentGradient }}
      >
        <div className="flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/35 px-2.5 py-1 text-[11px] font-bold">
            {detail.ringtoneCategory} · {detail.mood}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold ${
              detail.isFree ? "bg-emerald-500/85" : "bg-black/45"
            }`}
          >
            {!detail.isFree && <Crown size={11} />}
            {priceLabel}
          </span>
        </div>

        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => void player.togglePlay(detail)}
            aria-label={isCurrentPlaying ? "Pause preview" : "Play preview"}
            className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-white text-[#140e2e] shadow-lg transition-transform active:scale-95"
          >
            {isCurrentPlaying ? (
              <Pause size={24} fill="currentColor" />
            ) : (
              <Play size={24} fill="currentColor" />
            )}
          </button>

          <div className="flex flex-1 items-end gap-1 pt-2">
            {detail.waveformPeaks.map((peak, index) => {
              const frac = (index + 1) / detail.waveformPeaks.length;
              const filled = isCurrentActive && frac <= currentProgress;
              return (
                <span
                  key={index}
                  className="flex-1 rounded-full"
                  style={{
                    height: `${Math.max(10, Math.round(peak * 0.42))}px`,
                    background: filled
                      ? "#ffffff"
                      : "rgba(255, 255, 255, 0.35)",
                  }}
                />
              );
            })}
          </div>
        </div>

        <div className="flex items-center justify-between text-xs font-bold">
          <span>
            {isCurrentActive
              ? `${formatAudioDuration(player.snapshot.currentTimeSec)} / ${formatAudioDuration(player.snapshot.durationSec)}`
              : `Duration: ${formatAudioDuration(detail.durationSeconds)}`}
          </span>

          <button
            type="button"
            onClick={() => onOpenPlayer(detail)}
            className="inline-flex min-h-[34px] items-center gap-1.5 rounded-xl bg-black/35 px-3 text-xs font-bold backdrop-blur-md"
          >
            <Maximize2 size={12} />
            Open Full Player
          </button>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <div className="flex items-start justify-between gap-3">
          <div className="min-w-0">
            <h1 className="text-xl font-extrabold tracking-tight">
              {detail.title}
            </h1>
            <p
              className="mt-0.5 inline-flex items-center gap-1 text-xs font-semibold"
              style={{ color: "var(--mobile-muted)" }}
            >
              <span>By {detail.creatorHandle}</span>
              {detail.creatorVerified && (
                <BadgeCheck size={13} className="text-cyan-400" />
              )}
              <span>· {formatCompactCount(detail.downloadsCount)} downloads</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(detail)}
            aria-label={isSaved ? "Remove ringtone from saved" : "Save ringtone"}
            aria-pressed={isSaved}
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 rounded-2xl border px-3.5 text-xs font-bold"
            style={{
              background: isSaved
                ? "rgba(236, 72, 153, 0.16)"
                : "var(--mobile-surface)",
              borderColor: isSaved
                ? "rgba(236, 72, 153, 0.5)"
                : "var(--mobile-border)",
            }}
          >
            <Heart
              size={15}
              className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
            />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </button>
        </div>

        {detail.description && (
          <p
            className="text-xs leading-relaxed"
            style={{ color: "var(--mobile-muted)" }}
          >
            {detail.description}
          </p>
        )}
      </div>

      <div
        className="flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs"
        style={{
          background: "var(--mobile-surface-raised)",
          borderColor: "var(--mobile-border)",
        }}
      >
        {entitlement.canDownloadDirect ? (
          <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" />
        ) : (
          <Lock size={18} className="mt-0.5 shrink-0 text-[#c084fc]" />
        )}
        <div>
          <strong className="block font-extrabold">
            {entitlement.canDownloadDirect
              ? "Unlocked Audio Track"
              : `Premium Tone (${priceLabel})`}
          </strong>
          <span className="opacity-80">{entitlement.explanation}</span>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={
            entitlement.canDownloadDirect ? (
              <Download size={16} />
            ) : (
              <Crown size={16} />
            )
          }
          onClick={() => {
            if (entitlement.canDownloadDirect) {
              onOpenDownload(detail);
            } else {
              setPurchaseSheetOpen(true);
            }
          }}
        >
          {entitlement.ctaLabel}
        </MobileButton>

        <MobileButton
          type="button"
          variant="secondary"
          fullWidth
          leadingIcon={<Volume2 size={16} />}
          onClick={() => onOpenSetInstructions(detail)}
        >
          Set Guide
        </MobileButton>
      </div>

      <div
        className="grid grid-cols-2 gap-2 rounded-2xl border p-3.5 text-xs"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <div>
          <span className="block text-[10.5px] opacity-70">Format & Bitrate</span>
          <strong>
            {detail.formatLabel} · {detail.bitrateKbps} kbps
          </strong>
        </div>
        <div>
          <span className="block text-[10.5px] opacity-70">Sample Rate</span>
          <strong>{(detail.sampleRateHz / 1000).toFixed(1)} kHz</strong>
        </div>
        <div>
          <span className="block text-[10.5px] opacity-70">Duration</span>
          <strong>{formatAudioDuration(detail.durationSeconds)}</strong>
        </div>
        <div>
          <span className="block text-[10.5px] opacity-70">File Size</span>
          <strong>{formatFileSizeBytes(detail.fileSizeBytes)}</strong>
        </div>
      </div>

      {related.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          <h2 className="text-sm font-extrabold">Similar Sounds</h2>
          <div className="flex flex-col gap-2.5">
            {related.map((item) => {
              const active = player.isTrackActive(item.id);
              const progressRatio =
                active && player.snapshot.durationSec > 0
                  ? player.snapshot.currentTimeSec / player.snapshot.durationSec
                  : 0;
              return (
                <RingtoneCatalogCard
                  key={item.id}
                  ringtone={item}
                  isSaved={savedIds.includes(item.id)}
                  isActiveTrack={active}
                  isPlaying={player.isTrackPlaying(item.id)}
                  isLoadingAudio={player.snapshot.status === "loading"}
                  progressRatio={progressRatio}
                  onTogglePlay={(track) => void player.togglePlay(track)}
                  onToggleSave={onToggleSave}
                  onSelect={onSelectRelated}
                />
              );
            })}
          </div>
        </div>
      )}

      {purchaseSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Unlock premium ringtone"
        >
          <div
            className="flex w-full max-w-[440px] flex-col gap-3 rounded-3xl border p-5 shadow-2xl"
            style={{
              background: "var(--mobile-bg)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
          >
            <div className="flex items-center justify-between">
              <strong className="inline-flex items-center gap-1.5 text-base font-extrabold">
                <Crown size={18} className="text-[#c084fc]" />
                Unlock {detail.title} ({priceLabel})
              </strong>
              <button
                type="button"
                onClick={() => setPurchaseSheetOpen(false)}
                aria-label="Close purchase modal"
                className="grid h-9 w-9 place-items-center rounded-xl border"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <X size={16} />
              </button>
            </div>
            <p className="text-xs leading-relaxed opacity-85">
              Unlock <strong>{detail.title}</strong> ({priceLabel}) via Vignify
              Payments &amp; Credits checkout to export high-bitrate audio for
              Android ringtones, alarms, and notifications.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                type="button"
                variant="secondary"
                onClick={() => {
                  if (!isSaved) onToggleSave(detail);
                  setPurchaseSheetOpen(false);
                }}
              >
                {isSaved ? "Saved in Library" : "Save Ringtone"}
              </MobileButton>
              <MobileButton
                type="button"
                variant="primary"
                onClick={() => {
                  setPurchaseSheetOpen(false);
                  onStartCheckout?.(detail);
                }}
              >
                Unlock ({priceLabel})
              </MobileButton>
            </div>
          </div>
        </div>
      )}

      {reportModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Report ringtone"
        >
          <div
            className="flex w-full max-w-[440px] flex-col gap-3 rounded-3xl border p-5 shadow-2xl"
            style={{
              background: "var(--mobile-bg)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
          >
            <div className="flex items-center justify-between">
              <strong className="inline-flex items-center gap-1.5 text-base font-extrabold">
                <Flag size={16} className="text-rose-400" />
                Report Ringtone
              </strong>
              <button
                type="button"
                onClick={() => setReportModalOpen(false)}
                aria-label="Close report dialog"
                className="grid h-9 w-9 place-items-center rounded-xl border"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            {reportFeedback && (
              <MobileFeedbackBanner
                tone={reportFeedback.ok ? "success" : "error"}
                message={reportFeedback.message}
              />
            )}

            <div className="flex flex-wrap gap-1.5">
              {WALLPAPER_REPORT_REASONS.map((reason) => (
                <button
                  key={reason}
                  type="button"
                  onClick={() => setReportReason(reason)}
                  className={`min-h-[34px] rounded-xl border px-2.5 text-xs font-semibold ${
                    reportReason === reason
                      ? "border-rose-400 bg-rose-500/20 text-rose-200"
                      : ""
                  }`}
                  style={
                    reportReason === reason
                      ? undefined
                      : {
                          background: "var(--mobile-surface)",
                          borderColor: "var(--mobile-border)",
                        }
                  }
                >
                  {reason}
                </button>
              ))}
            </div>

            <textarea
              value={reportDetails}
              onChange={(e) => setReportDetails(e.target.value)}
              maxLength={1000}
              rows={3}
              placeholder="Optional details..."
              aria-label="Report details"
              className="w-full rounded-2xl border p-3 text-xs outline-none"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
                color: "var(--mobile-text)",
              }}
            />

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                type="button"
                variant="secondary"
                onClick={() => setReportModalOpen(false)}
              >
                Cancel
              </MobileButton>
              <MobileButton
                type="button"
                variant="danger"
                busy={reportSubmitting}
                disabled={reportSubmitting}
                onClick={() => void handleSubmitReport()}
              >
                {reportSubmitting ? "Submitting..." : "Submit Report"}
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
