import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Crown,
  Download,
  Eye,
  Flag,
  Heart,
  Lock,
  Maximize2,
  Share2,
  ShieldCheck,
  Smartphone,
  Tag,
  X,
} from "lucide-react";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";
import {
  WALLPAPER_REPORT_REASONS,
  evaluateWallpaperEntitlement,
  formatFileSizeBytes,
  formatInrPrice,
  type ContentReportReason,
  type WallpaperDetailRecord,
} from "../../core/domain/wallpaperModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import {
  fetchRelatedWallpapers,
  fetchWallpaperDetailById,
  submitWallpaperReport,
} from "../../core/services/mobileWallpaperService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryAssetCard } from "../discovery/DiscoveryAssetCard.tsx";

type WallpaperDetailScreenProps = {
  wallpaperId: string;
  initialItem?: DiscoveryItem | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenFullscreen: (detail: WallpaperDetailRecord) => void;
  onOpenDownload: (detail: WallpaperDetailRecord) => void;
  onOpenApply: (detail: WallpaperDetailRecord) => void;
  onToggleSave: (id: string) => void;
  onSelectRelated: (item: DiscoveryItem) => void;
  onSearchTag: (tag: string) => void;
  onRequireSignIn: () => void;
  onStartCheckout?: (detail: WallpaperDetailRecord) => void;
};

export function WallpaperDetailScreen({
  wallpaperId,
  initialItem,
  currentUserId,
  savedIds,
  onBack,
  onOpenFullscreen,
  onOpenDownload,
  onOpenApply,
  onToggleSave,
  onSelectRelated,
  onSearchTag,
  onRequireSignIn,
  onStartCheckout,
}: WallpaperDetailScreenProps) {
  const [detail, setDetail] = useState<WallpaperDetailRecord | null>(null);
  const [related, setRelated] = useState<DiscoveryItem[]>([]);
  const [loading, setLoading] = useState(true);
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

  const loadDetail = useCallback(async () => {
    const res = await fetchWallpaperDetailById(
      wallpaperId,
      initialItem,
      currentUserId,
    );
    setDetail(res.detail);
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setLoading(false);

    if (res.detail) {
      const relatedItems = await fetchRelatedWallpapers(res.detail, 6);
      setRelated(relatedItems);
    }
  }, [currentUserId, initialItem, wallpaperId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDetail();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDetail]);

  async function handleShare() {
    if (!detail) return;
    setShareStatus(null);
    const shareText = `${detail.title} by ${detail.creatorHandle} on Vignify`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: detail.title,
          text: shareText,
          url: window.location.href,
        });
        setShareStatus("Shared wallpaper link.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareStatus("Wallpaper details copied to clipboard.");
        return;
      }
      setShareStatus("Ready to share.");
    } catch {
      // User dismissed share sheet silently.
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
    const res = await submitWallpaperReport({
      wallpaperId: detail.id,
      reporterId: currentUserId,
      reason: reportReason,
      details: reportDetails,
    });
    setReportFeedback(res);
    setReportSubmitting(false);
    if (res.ok) {
      setReportDetails("");
    }
  }

  if (loading && !detail) {
    return (
      <section className="mobile-content" aria-busy="true" aria-label="Loading wallpaper details">
        <div className="vm-skeleton h-10 w-32" />
        <div className="vm-skeleton aspect-[3/4] w-full rounded-3xl" />
        <div className="vm-skeleton h-24 w-full" />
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
          <ArrowLeft size={16} />
          Back
        </button>
        <MobileStatusView
          kind={networkStatus === "offline" ? "offline" : "error"}
          title="Wallpaper unavailable"
          description={
            errorMessage ||
            "This wallpaper could not be loaded right now."
          }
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
  const entitlement = evaluateWallpaperEntitlement({
    isFree: detail.isFree,
    priceInr: detail.priceInr,
    creatorId: detail.creatorId,
    currentUserId,
    isOwnedOrDownloaded: detail.isOwned || hasPaidLocalPurchase(detail.id),
  });
  const priceLabel = formatInrPrice(detail.isFree, detail.priceInr);

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label={`${detail.title} details`}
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
            aria-label="Share wallpaper"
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
            aria-label="Report wallpaper"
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

      <div className="relative overflow-hidden rounded-3xl border border-white/15">
        <button
          type="button"
          onClick={() => onOpenFullscreen(detail)}
          aria-label="Open fullscreen zoom preview"
          className="relative block aspect-[3/4] w-full overflow-hidden text-left"
          style={{ background: detail.accentGradient }}
        >
          <img
            src={detail.imageUrl}
            alt={detail.title}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/30" />
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/65 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            <Maximize2 size={13} aria-hidden="true" />
            Zoom Preview
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {detail.style || detail.category}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-md ${
              detail.isFree
                ? "bg-emerald-500/85"
                : "bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
            }`}
          >
            {!detail.isFree && <Crown size={11} aria-hidden="true" />}
            {priceLabel}
          </span>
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
              <span>Created by {detail.creatorHandle}</span>
              {detail.creatorVerified && (
                <BadgeCheck
                  size={13}
                  className="text-cyan-400"
                  aria-label="Verified creator"
                />
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(detail.id)}
            aria-label={isSaved ? "Remove from saved" : "Save wallpaper"}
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
        className="flex items-center justify-between gap-3 rounded-2xl border p-3.5"
        style={{
          background: "var(--mobile-surface-raised)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <div className="flex items-start gap-2.5">
          {entitlement.canDownloadDirect ? (
            <ShieldCheck size={18} className="mt-0.5 shrink-0 text-emerald-400" />
          ) : (
            <Lock size={18} className="mt-0.5 shrink-0 text-[#c084fc]" />
          )}
          <div>
            <strong className="block text-xs font-extrabold">
              {entitlement.canDownloadDirect ? "Unlocked & Ready" : `Premium Drop (${priceLabel})`}
            </strong>
            <span
              className="text-[11px] leading-snug"
              style={{ color: "var(--mobile-muted)" }}
            >
              {entitlement.explanation}
            </span>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={
            entitlement.canDownloadDirect ? (
              <Download size={16} aria-hidden="true" />
            ) : (
              <Crown size={16} aria-hidden="true" />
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
          leadingIcon={<Smartphone size={16} aria-hidden="true" />}
          onClick={() => {
            if (entitlement.canApplyDirect) {
              onOpenApply(detail);
            } else {
              setPurchaseSheetOpen(true);
            }
          }}
        >
          Apply Guide
        </MobileButton>
      </div>

      <div
        className="grid grid-cols-3 gap-2 rounded-2xl border p-3 text-center"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <div>
          <strong className="block text-sm font-extrabold">
            {formatCompactCount(detail.downloadsCount)}
          </strong>
          <span
            className="inline-flex items-center gap-1 text-[10.5px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <Download size={10} /> Downloads
          </span>
        </div>
        <div>
          <strong className="block text-sm font-extrabold">
            {formatCompactCount(detail.viewsCount)}
          </strong>
          <span
            className="inline-flex items-center gap-1 text-[10.5px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <Eye size={10} /> Views
          </span>
        </div>
        <div>
          <strong className="block text-sm font-extrabold">
            {formatCompactCount(detail.likesCount)}
          </strong>
          <span
            className="inline-flex items-center gap-1 text-[10.5px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <Heart size={10} /> Likes
          </span>
        </div>
      </div>

      <div
        className="grid grid-cols-2 gap-2 rounded-2xl border p-3.5 text-xs"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <div>
          <span className="block text-[10.5px] opacity-70">Resolution</span>
          <strong>{detail.resolution || "1440x3200"}</strong>
        </div>
        <div>
          <span className="block text-[10.5px] opacity-70">Aspect Ratio</span>
          <strong>{detail.aspectRatioLabel}</strong>
        </div>
        <div>
          <span className="block text-[10.5px] opacity-70">File Size</span>
          <strong>{formatFileSizeBytes(detail.fileSizeBytes)}</strong>
        </div>
        <div>
          <span className="block text-[10.5px] opacity-70">License</span>
          <strong>{detail.licenseName}</strong>
        </div>
      </div>

      {detail.tags.length > 0 && (
        <div className="flex flex-col gap-2">
          <span
            className="inline-flex items-center gap-1 text-xs font-bold"
            style={{ color: "var(--mobile-muted)" }}
          >
            <Tag size={13} aria-hidden="true" />
            Tags
          </span>
          <div className="flex flex-wrap gap-2">
            {detail.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSearchTag(tag)}
                className="min-h-[34px] rounded-full border px-3 text-xs font-semibold"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {related.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          <h2 className="text-sm font-extrabold">Related Wallpapers</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
            {related.map((item) => (
              <DiscoveryAssetCard
                key={item.id}
                item={item}
                variant="featured"
                isSaved={savedIds.includes(item.id)}
                onToggleSave={onToggleSave}
                onSelect={onSelectRelated}
              />
            ))}
          </div>
        </div>
      )}

      {purchaseSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Premium wallpaper unlock"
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
                Premium Unlock ({priceLabel})
              </strong>
              <button
                type="button"
                onClick={() => setPurchaseSheetOpen(false)}
                aria-label="Close premium unlock sheet"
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
              <strong>{detail.title}</strong> is a paid creator drop ({priceLabel}).
              Proceed to Vignify Payments &amp; Credits checkout to unlock full-resolution
              download and apply access immediately after verification.
            </p>
            <div className="grid grid-cols-2 gap-2 pt-1">
              <MobileButton
                type="button"
                variant="secondary"
                onClick={() => {
                  if (!isSaved) onToggleSave(detail.id);
                  setPurchaseSheetOpen(false);
                }}
              >
                {isSaved ? "Saved in Library" : "Save for Later"}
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
          aria-label="Report wallpaper"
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
                Report Wallpaper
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
              placeholder="Optional details for moderation review..."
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
