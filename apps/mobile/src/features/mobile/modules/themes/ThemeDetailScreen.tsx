import { useCallback, useEffect, useState } from "react";
import {
  Check,
  Crown,
  Download,
  Eye,
  Flag,
  Layers,
  Palette,
  Smartphone,
  X,
} from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  evaluateThemeEntitlement,
  formatPackageSize,
  type ThemeDetailRecord,
} from "../../core/domain/themeModels.ts";
import {
  WALLPAPER_REPORT_REASONS,
  formatInrPrice,
  type ContentReportReason,
} from "../../core/domain/wallpaperModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import {
  fetchRelatedThemes,
  fetchThemeDetailById,
  submitThemeReport,
} from "../../core/services/mobileThemeCatalogService.ts";
import type { VignitiThemeV1 } from "../../themes/types.ts";
import {
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";
import {
  DetailEntitlementStrip,
  DetailStatsBar,
  DetailTitleHeader,
  DetailTopActionsBar,
  shareMobileItem,
} from "../../shared/ui/ItemDetailPrimitives.tsx";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { ThemeCatalogCard } from "./ThemeCatalogCard.tsx";

type ThemeDetailScreenProps = {
  themeId: string;
  initialTheme?: ThemeDetailRecord | null;
  currentUserId?: string | null;
  activeCustomThemeId?: string | null;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenPreviewGallery: (detail: ThemeDetailRecord) => void;
  onOpenDownload: (detail: ThemeDetailRecord) => void;
  onOpenApplyInstructions: (detail: ThemeDetailRecord) => void;
  onApplyLiveTheme: (themeId: string, manifest: VignitiThemeV1) => void;
  onRemoveLiveTheme: () => void;
  onToggleSave: (theme: ThemeDetailRecord) => void;
  onSelectRelated: (theme: ThemeDetailRecord) => void;
  onRequireSignIn: () => void;
  onStartCheckout?: (detail: ThemeDetailRecord) => void;
};

export function ThemeDetailScreen({
  themeId,
  initialTheme,
  currentUserId,
  activeCustomThemeId,
  savedIds,
  onOpenPreviewGallery,
  onOpenDownload,
  onOpenApplyInstructions,
  onApplyLiveTheme,
  onRemoveLiveTheme,
  onToggleSave,
  onSelectRelated,
  onRequireSignIn,
  onStartCheckout,
}: ThemeDetailScreenProps) {
  const [detail, setDetail] = useState<ThemeDetailRecord | null>(
    initialTheme ?? null,
  );
  const [related, setRelated] = useState<ThemeDetailRecord[]>([]);
  const [loading, setLoading] = useState(!initialTheme);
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
    const res = await fetchThemeDetailById(
      themeId,
      initialTheme,
      currentUserId,
    );
    setDetail(res.detail);
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setLoading(false);

    if (res.detail) {
      const relatedItems = await fetchRelatedThemes(res.detail, 4);
      setRelated(relatedItems);
    }
  }, [currentUserId, initialTheme, themeId]);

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
      kindLabel: "theme package",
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
    const res = await submitThemeReport({
      themeId: detail.id,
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
      <section className="mobile-content pt-9" aria-busy="true" aria-label="Loading theme details">
        <div className="vm-skeleton aspect-[4/3] w-full rounded-3xl" />
        <div className="vm-skeleton mt-3 h-28 w-full" />
      </section>
    );
  }

  if (!detail) {
    return (
      <section className="mobile-content pt-9">
        <MobileStatusView
          kind={networkStatus === "offline" ? "offline" : "error"}
          title="Theme unavailable"
          description={errorMessage || "This theme package could not be loaded."}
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
  const isAppliedLive = activeCustomThemeId === detail.id;
  const priceLabel = formatInrPrice(detail.isFree, detail.priceInr);
  const entitlement = evaluateThemeEntitlement({
    isFree: detail.isFree,
    priceInr: detail.priceInr,
    creatorId: detail.creatorId,
    currentUserId,
    isOwnedOrDownloaded: detail.isOwned || hasPaidLocalPurchase(detail.id),
  });

  function handleToggleFavorite() {
    if (!detail) return;
    triggerLikeBurst(!isSaved);
    onToggleSave(detail);
  }

  return (
    <section
      className="mobile-content flex flex-col gap-3.5 pb-8"
      aria-label={`${detail.title} theme details`}
    >
      <DetailTopActionsBar
        itemLabel="theme"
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
          onClick={() => onOpenPreviewGallery(detail)}
          aria-label="Open multi-screen theme preview"
          className="relative block aspect-[4/3] w-full overflow-hidden text-left"
          style={{ background: detail.accentGradient }}
        >
          <img
            src={detail.imageUrl}
            alt={detail.title}
            className="h-full w-full object-cover"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050510]/85 via-transparent to-black/35" />
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/65 px-3 py-1.5 text-[11px] font-bold text-white backdrop-blur-md">
            <Layers size={12} aria-hidden="true" />
            Interactive Preview ({detail.screenshots.length})
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/20 bg-black/55 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {detail.version} · {detail.minAndroidVersion}
          </span>
          <CardPriceBadge isFree={detail.isFree} priceInr={detail.priceInr} />
        </div>
      </div>

      <DetailTitleHeader
        title={detail.title}
        creatorHandle={detail.creatorHandle}
        creatorVerified={detail.creatorVerified}
        metaSuffix={detail.themeMode}
        description={detail.description}
        isSaved={isSaved}
        saveLabel="theme"
        onToggleSave={handleToggleFavorite}
      >
        <div className="flex flex-wrap items-center gap-1.5 pt-0.5">
          <span
            className="text-[11px] font-bold"
            style={{ color: "var(--mobile-muted)" }}
          >
            Palette
          </span>
          {detail.paletteColors.map((hex, idx) => (
            <span
              key={idx}
              className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/[0.06] px-2 py-0.5 text-[10px] font-mono font-bold text-white"
            >
              <span
                className="h-2.5 w-2.5 rounded-full border border-white/30"
                style={{ background: hex }}
                aria-hidden="true"
              />
              {hex}
            </span>
          ))}
        </div>
      </DetailTitleHeader>

      <DetailEntitlementStrip
        unlocked={entitlement.canDownloadDirect}
        title={
          entitlement.canDownloadDirect
            ? "Verified Package"
            : `Premium Theme (${priceLabel})`
        }
        detail={entitlement.explanation}
      />

      {detail.themeJson && (
        <div
          className="vm-cosmic-card flex items-center justify-between gap-3 rounded-2xl p-3"
          style={
            isAppliedLive
              ? { borderColor: "rgba(192, 132, 252, 0.72)" }
              : undefined
          }
        >
          <div className="min-w-0">
            <strong className="inline-flex items-center gap-1.5 text-xs font-extrabold">
              <Palette size={14} className="text-[#c084fc]" aria-hidden="true" />
              {isAppliedLive
                ? "Active Inside Vignify App"
                : "Live In-App Theme Preview"}
            </strong>
            <span
              className="block truncate text-[11px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              Test colors &amp; surfaces across Vignify
            </span>
          </div>

          <MobileButton
            type="button"
            variant={isAppliedLive ? "secondary" : "primary"}
            leadingIcon={isAppliedLive ? <Check size={14} /> : <Palette size={14} />}
            onClick={() => {
              if (isAppliedLive) {
                onRemoveLiveTheme();
              } else if (detail.themeJson) {
                onApplyLiveTheme(detail.id, detail.themeJson);
              }
            }}
          >
            {isAppliedLive ? "Revert" : "Try Live"}
          </MobileButton>
        </div>
      )}

      <div className="grid grid-cols-[1.3fr_1fr] gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={
            entitlement.canDownloadDirect ? (
              <Download size={15} />
            ) : (
              <Crown size={15} />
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
          leadingIcon={<Smartphone size={15} />}
          onClick={() => onOpenApplyInstructions(detail)}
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
            value: formatPackageSize(detail.packageSizeBytes),
            label: "Package Size",
          },
        ]}
      />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">Included Asset Manifest</h2>
        <div className="flex flex-col gap-2">
          {detail.includedAssets.map((asset, idx) => (
            <div
              key={idx}
              className="vignify-detail-spec-tile flex-row items-center justify-between gap-3"
            >
              <div className="min-w-0">
                <strong className="block truncate text-xs font-bold">
                  {asset.label}
                </strong>
                <span className="block truncate text-[11px] opacity-75">
                  {asset.detail}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-purple-500/20 px-2.5 py-1 text-[10px] font-bold text-[#d8b4fe]">
                {asset.kind}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">
          Compatible Launchers &amp; Devices
        </h2>
        <div className="flex flex-wrap gap-1.5">
          {detail.supportedLaunchers.map((launcher) => (
            <span
              key={launcher}
              className="vm-cosmic-pill rounded-full px-3 py-1 text-[11px] font-semibold"
            >
              {launcher}
            </span>
          ))}
        </div>
        <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
          Integrity digest: {detail.sha256Digest} · {detail.licenseName}
        </span>
      </div>

      {related.length > 0 && (
        <div className="flex flex-col gap-2.5 pt-1">
          <h2 className="text-sm font-extrabold">Similar Themes</h2>
          <div className="vignify-carousel-strip">
            {related.map((item) => (
              <ThemeCatalogCard
                key={item.id}
                theme={item}
                variant="featured"
                isSaved={savedIds.includes(item.id)}
                isApplied={activeCustomThemeId === item.id}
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
          aria-label="Unlock premium theme"
          onClick={() => setPurchaseSheetOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card flex flex-col gap-3"
            onClick={(event) => event.stopPropagation()}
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
              Payments &amp; Credits checkout to access the full manifest download
              and live theme package apply.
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
                {isSaved ? "Saved in Library" : "Save Theme"}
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
          aria-label="Report theme"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card flex flex-col gap-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <strong className="inline-flex items-center gap-1.5 text-base font-extrabold">
                <Flag size={16} className="text-rose-400" />
                Report Theme Package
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
