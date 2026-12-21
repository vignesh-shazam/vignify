import { useCallback, useEffect, useState } from "react";
import {
  Crown,
  Download,
  Eye,
  Flag,
  Heart,
  Maximize2,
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
import {
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";
import {
  DetailEntitlementStrip,
  DetailSpecsGrid,
  DetailStatsBar,
  DetailTitleHeader,
  DetailTopActionsBar,
  shareMobileItem,
} from "../../shared/ui/ItemDetailPrimitives.tsx";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryAssetCard } from "../discovery/DiscoveryAssetCard.tsx";

type WallpaperDetailScreenProps = {
  wallpaperId: string;
  initialItem?: DiscoveryItem | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack?: () => void;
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
  const { burstKind, triggerLikeBurst } = useLikeBurst();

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
    const status = await shareMobileItem({
      title: detail.title,
      creatorHandle: detail.creatorHandle,
      kindLabel: "wallpaper",
    });
    if (status) setShareStatus(status);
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
      <section className="mobile-content pt-9" aria-busy="true" aria-label="Loading wallpaper details">
        <div className="vm-skeleton aspect-[4/5] w-full rounded-3xl" />
        <div className="vm-skeleton mt-3 h-24 w-full" />
      </section>
    );
  }

  if (!detail) {
    return (
      <section className="mobile-content pt-9">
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

  function handleToggleFavorite() {
    if (!detail) return;
    triggerLikeBurst(!isSaved);
    onToggleSave(detail.id);
  }

  return (
    <section
      className="mobile-content flex flex-col gap-3.5 pb-8"
      aria-label={`${detail.title} details`}
    >
      <DetailTopActionsBar
        itemLabel="wallpaper"
        onShare={() => void handleShare()}
        onReport={() => {
          setReportFeedback(null);
          setReportModalOpen(true);
        }}
      />

      {errorMessage && (
        <MobileFeedbackBanner
          tone={networkStatus === "offline" ? "offline" : "warning"}
          message={errorMessage}
        />
      )}

      {shareStatus && <MobileFeedbackBanner tone="info" message={shareStatus} />}

      <div className="vignify-detail-hero">
        <LikeBurstOverlay kind={burstKind} />

        <button
          type="button"
          onClick={() => onOpenFullscreen(detail)}
          aria-label="Open fullscreen zoom preview"
          className="relative block aspect-[4/5] w-full overflow-hidden text-left"
          style={{ background: detail.accentGradient }}
        >
          <img
            src={detail.imageUrl}
            alt={detail.title}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050510]/85 via-transparent to-black/35" />
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/60 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
            <Maximize2 size={12} aria-hidden="true" />
            Zoom Preview
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {detail.style || detail.category}
          </span>
          <CardPriceBadge isFree={detail.isFree} priceInr={detail.priceInr} />
        </div>
      </div>

      <DetailTitleHeader
        title={detail.title}
        creatorHandle={detail.creatorHandle}
        creatorVerified={detail.creatorVerified}
        metaSuffix={detail.resolution || "4K UHD"}
        description={detail.description}
        isSaved={isSaved}
        saveLabel="wallpaper"
        onToggleSave={handleToggleFavorite}
      />

      <DetailEntitlementStrip
        unlocked={entitlement.canDownloadDirect}
        title={
          entitlement.canDownloadDirect
            ? "Unlocked & Ready"
            : `Premium Drop (${priceLabel})`
        }
        detail={
          entitlement.canDownloadDirect
            ? "Unlimited downloads & direct apply"
            : entitlement.explanation
        }
      />

      <div className="grid grid-cols-[1.3fr_1fr] gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={
            entitlement.canDownloadDirect ? (
              <Download size={15} aria-hidden="true" />
            ) : (
              <Crown size={15} aria-hidden="true" />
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
          leadingIcon={<Smartphone size={15} aria-hidden="true" />}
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

      <DetailStatsBar
        stats={[
          {
            value: formatCompactCount(detail.downloadsCount),
            label: "Downloads",
            icon: <Download size={11} className="text-[#c084fc]" aria-hidden="true" />,
          },
          {
            value: formatCompactCount(detail.viewsCount),
            label: "Views",
            icon: <Eye size={11} className="text-cyan-400" aria-hidden="true" />,
          },
          {
            value: formatCompactCount(detail.likesCount + (isSaved ? 1 : 0)),
            label: "Likes",
            icon: <Heart size={11} className="text-pink-400" aria-hidden="true" />,
          },
        ]}
      />

      <DetailSpecsGrid
        specs={[
          { label: "Resolution", value: detail.resolution || "1440x3200" },
          { label: "Aspect Ratio", value: detail.aspectRatioLabel },
          { label: "File Size", value: formatFileSizeBytes(detail.fileSizeBytes) },
          { label: "License", value: detail.licenseName },
        ]}
      />

      {detail.tags.length > 0 && (
        <div className="flex flex-col gap-2">
          <span
            className="inline-flex items-center gap-1.5 text-xs font-bold"
            style={{ color: "var(--mobile-muted)" }}
          >
            <Tag size={12} className="text-[#c084fc]" aria-hidden="true" />
            Tags
          </span>
          <div className="flex flex-wrap gap-1.5">
            {detail.tags.map((tag) => (
              <button
                key={tag}
                type="button"
                onClick={() => onSearchTag(tag)}
                className="vm-cosmic-pill rounded-full px-3 py-1.5 text-[11px] font-semibold"
              >
                #{tag}
              </button>
            ))}
          </div>
        </div>
      )}

      {related.length > 0 && (
        <div className="flex flex-col gap-2.5 pt-1">
          <h2 className="text-sm font-extrabold">Related Wallpapers</h2>
          <div className="vignify-carousel-strip">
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
          className="vignify-detail-dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Premium wallpaper unlock"
          onClick={() => setPurchaseSheetOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card flex flex-col gap-3"
            onClick={(event) => event.stopPropagation()}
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
          className="vignify-detail-dialog-backdrop"
          role="dialog"
          aria-modal="true"
          aria-label="Report wallpaper"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card flex flex-col gap-3"
            onClick={(event) => event.stopPropagation()}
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
