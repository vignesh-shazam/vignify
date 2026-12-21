import { useCallback, useEffect, useState } from "react";
import {
  Crown,
  Download,
  Flag,
  Grid2x2,
  Plus,
  Smartphone,
  X,
} from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  evaluateIconPackEntitlement,
  formatIconCountLabel,
  type IconPackDetailRecord,
  type MissingIconRequestRecord,
} from "../../core/domain/iconPackModels.ts";
import { formatPackageSize } from "../../core/domain/themeModels.ts";
import {
  WALLPAPER_REPORT_REASONS,
  formatInrPrice,
  type ContentReportReason,
} from "../../core/domain/wallpaperModels.ts";
import {
  getMissingIconRequests,
  saveMissingIconRequest,
} from "../../core/services/iconStorage.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import {
  fetchIconPackDetailById,
  fetchRelatedIconPacks,
  submitIconPackReport,
} from "../../core/services/mobileIconService.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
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
import { IconPackCatalogCard } from "./IconPackCatalogCard.tsx";
import { IconSampleGlyphs } from "./IconSampleGlyphs.tsx";

type IconPackDetailScreenProps = {
  packId: string;
  initialPack?: IconPackDetailRecord | null;
  currentUserId?: string | null;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenPreview: (detail: IconPackDetailRecord) => void;
  onOpenDownload: (detail: IconPackDetailRecord) => void;
  onOpenApplyInstructions: (detail: IconPackDetailRecord) => void;
  onToggleSave: (pack: IconPackDetailRecord) => void;
  onSelectRelated: (pack: IconPackDetailRecord) => void;
  onRequireSignIn: () => void;
  onStartCheckout?: (detail: IconPackDetailRecord) => void;
};

export function IconPackDetailScreen({
  packId,
  initialPack,
  currentUserId,
  savedIds,
  onOpenPreview,
  onOpenDownload,
  onOpenApplyInstructions,
  onToggleSave,
  onSelectRelated,
  onRequireSignIn,
  onStartCheckout,
}: IconPackDetailScreenProps) {
  const [detail, setDetail] = useState<IconPackDetailRecord | null>(
    initialPack ?? null,
  );
  const [related, setRelated] = useState<IconPackDetailRecord[]>([]);
  const [loading, setLoading] = useState(!initialPack);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [shareStatus, setShareStatus] = useState<string | null>(null);
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  const [missingRequests, setMissingRequests] = useState<
    MissingIconRequestRecord[]
  >(() => getMissingIconRequests(packId));
  const [missingAppName, setMissingAppName] = useState("");
  const [missingPackageName, setMissingPackageName] = useState("");
  const [missingFeedback, setMissingFeedback] = useState<{
    ok: boolean;
    message: string;
  } | null>(null);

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
    const res = await fetchIconPackDetailById(
      packId,
      initialPack,
      currentUserId,
    );
    setDetail(res.detail);
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setLoading(false);

    if (res.detail) {
      const relatedItems = await fetchRelatedIconPacks(res.detail, 4);
      setRelated(relatedItems);
    }
  }, [currentUserId, initialPack, packId]);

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
      kindLabel: "icon pack",
    });
    if (status) setShareStatus(status);
  }

  function handleQueueMissingIcon() {
    if (!detail) return;
    const res = saveMissingIconRequest({
      packId: detail.id,
      appName: missingAppName,
      packageName: missingPackageName,
    });
    setMissingFeedback({ ok: res.ok, message: res.message });
    if (res.ok && res.records) {
      setMissingRequests(res.records);
      setMissingAppName("");
      setMissingPackageName("");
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
    const res = await submitIconPackReport({
      packId: detail.id,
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
      <section className="mobile-content pt-9" aria-busy="true">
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
          title="Icon pack unavailable"
          description={errorMessage || "Could not load icon pack details."}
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
  const entitlement = evaluateIconPackEntitlement({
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
      aria-label={`${detail.title} icon pack details`}
    >
      <DetailTopActionsBar
        itemLabel="icon pack"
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

      <div
        className="vignify-detail-hero"
        style={{ background: detail.accentColors[0] }}
      >
        <LikeBurstOverlay kind={burstKind} />

        <button
          type="button"
          onClick={() => onOpenPreview(detail)}
          aria-label="Open full icon preview grid"
          className="relative flex w-full flex-col items-center gap-4 px-5 pt-11 pb-5 text-white"
        >
          <IconSampleGlyphs
            iconStyle={detail.iconStyle}
            shape={detail.shape}
            accentColors={detail.accentColors}
            count={12}
            showLabels
          />

          <span className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3.5 py-1.5 text-[11px] font-bold backdrop-blur-md">
            <Grid2x2 size={12} aria-hidden="true" />
            Inspect Adaptive Mask &amp; Icon Grid
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 z-10 flex items-center justify-between gap-2">
          <span className="rounded-full border border-white/20 bg-black/45 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {detail.version} · {detail.shape}
          </span>
          <CardPriceBadge isFree={detail.isFree} priceInr={detail.priceInr} />
        </div>
      </div>

      <DetailTitleHeader
        title={detail.title}
        creatorHandle={detail.creatorHandle}
        creatorVerified={detail.creatorVerified}
        metaSuffix={formatIconCountLabel(detail.iconCount)}
        description={detail.description}
        isSaved={isSaved}
        saveLabel="icon pack"
        onToggleSave={handleToggleFavorite}
      />

      <DetailEntitlementStrip
        unlocked={entitlement.canDownloadDirect}
        title={
          entitlement.canDownloadDirect
            ? "Unlocked Pack Manifest"
            : `Premium Icon Pack (${priceLabel})`
        }
        detail={entitlement.explanation}
      />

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
          Launcher Guide
        </MobileButton>
      </div>

      <DetailStatsBar
        stats={[
          {
            value: `${detail.iconCount.toLocaleString("en-US")}+`,
            label: "Total Icons",
            icon: <Grid2x2 size={11} className="text-cyan-400" aria-hidden="true" />,
          },
          {
            value: formatCompactCount(detail.downloadsCount),
            label: "Downloads",
            icon: <Download size={11} className="text-[#c084fc]" aria-hidden="true" />,
          },
          {
            value: formatPackageSize(detail.packageSizeBytes),
            label: "Pack Size",
          },
        ]}
      />

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">Included Icon Pack Manifest</h2>
        <div className="flex flex-col gap-2">
          {detail.manifestSections.map((sec, i) => (
            <div
              key={i}
              className="vignify-detail-spec-tile flex-row items-center justify-between gap-2"
            >
              <div className="min-w-0">
                <strong className="block truncate text-xs font-bold">
                  {sec.label}
                </strong>
                <span className="block truncate text-[11px] opacity-75">
                  {sec.detail}
                </span>
              </div>
              <span className="shrink-0 rounded-full bg-purple-500/20 px-2.5 py-1 text-[10px] font-bold text-[#d8b4fe]">
                {sec.kind}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">Supported Launchers</h2>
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
      </div>

      <div className="vm-cosmic-card flex flex-col gap-2.5 rounded-2xl p-3.5 text-xs">
        <div>
          <strong className="block text-sm font-extrabold">
            Missing-Icon Handling
          </strong>
          <span className="opacity-80">{detail.missingIconTurnaround}</span>
        </div>

        {missingFeedback && (
          <MobileFeedbackBanner
            tone={missingFeedback.ok ? "success" : "error"}
            message={missingFeedback.message}
          />
        )}

        <div className="grid grid-cols-2 gap-2">
          <input
            type="text"
            value={missingAppName}
            onChange={(e) => setMissingAppName(e.target.value)}
            placeholder="Missing app name"
            aria-label="Missing app name"
            className="min-h-[40px] rounded-xl border border-white/15 bg-black/25 px-3 text-xs text-white outline-none"
          />
          <input
            type="text"
            value={missingPackageName}
            onChange={(e) => setMissingPackageName(e.target.value)}
            placeholder="com.app.id (optional)"
            aria-label="Android package name"
            className="min-h-[40px] rounded-xl border border-white/15 bg-black/25 px-3 text-xs text-white outline-none"
          />
        </div>

        <MobileButton
          type="button"
          variant="secondary"
          leadingIcon={<Plus size={14} />}
          onClick={handleQueueMissingIcon}
        >
          Request Missing App Icon
        </MobileButton>

        {missingRequests.length > 0 && (
          <div className="flex flex-wrap gap-1.5 pt-1">
            {missingRequests.slice(0, 4).map((req) => (
              <span
                key={req.id}
                className="rounded-full bg-purple-500/20 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#d8b4fe]"
              >
                Queued: {req.appName}
              </span>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div className="flex flex-col gap-2.5 pt-1">
          <h2 className="text-sm font-extrabold">Similar Icon Packs</h2>
          <div className="vignify-carousel-strip">
            {related.map((item) => (
              <IconPackCatalogCard
                key={item.id}
                pack={item}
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
          aria-label="Unlock premium icon pack"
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
              Payments &amp; Credits checkout to download the adaptive icon pack
              manifest for your launcher.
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
                {isSaved ? "Saved in Library" : "Save Icon Pack"}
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
          aria-label="Report icon pack"
          onClick={() => setReportModalOpen(false)}
        >
          <div
            className="vignify-detail-dialog-card flex flex-col gap-3"
            onClick={(event) => event.stopPropagation()}
          >
            <div className="flex items-center justify-between">
              <strong className="inline-flex items-center gap-1.5 text-base font-extrabold">
                <Flag size={16} className="text-rose-400" />
                Report Icon Pack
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
