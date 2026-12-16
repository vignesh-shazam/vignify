import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Crown,
  Download,
  Flag,
  Grid2x2,
  Heart,
  Lock,
  Plus,
  Share2,
  ShieldCheck,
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
  onBack: () => void;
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
  onBack,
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
    const text = `${detail.title} (${formatIconCountLabel(detail.iconCount)}) by ${detail.creatorHandle} on Vignify`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: detail.title,
          text,
          url: window.location.href,
        });
        setShareStatus("Shared icon pack link.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(text);
        setShareStatus("Copied icon pack summary to clipboard.");
        return;
      }
      setShareStatus("Ready to share.");
    } catch {
      // Dismissed share sheet cleanly
    }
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
      <section className="mobile-content" aria-busy="true">
        <div className="vm-skeleton h-10 w-32" />
        <div className="vm-skeleton aspect-[4/3] w-full rounded-3xl" />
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

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label={`${detail.title} icon pack details`}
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
            aria-label="Share icon pack"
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
            aria-label="Report icon pack"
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

      <button
        type="button"
        onClick={() => onOpenPreview(detail)}
        aria-label="Open full icon preview grid"
        className="relative flex flex-col items-center gap-4 overflow-hidden rounded-3xl border border-white/15 p-5 text-white shadow-xl"
        style={{ background: detail.accentColors[0] }}
      >
        <div className="flex w-full items-center justify-between">
          <span className="rounded-full bg-white/15 px-2.5 py-1 text-[11px] font-bold">
            {detail.version} · {detail.shape}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold ${
              detail.isFree
                ? "bg-emerald-500/85"
                : "bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
            }`}
          >
            {!detail.isFree && <Crown size={11} />}
            {priceLabel}
          </span>
        </div>

        <IconSampleGlyphs
          iconStyle={detail.iconStyle}
          shape={detail.shape}
          accentColors={detail.accentColors}
          count={12}
          showLabels
        />

        <span className="inline-flex items-center gap-1.5 rounded-full bg-white/15 px-3.5 py-1.5 text-xs font-extrabold">
          <Grid2x2 size={13} />
          Inspect Adaptive Mask & Icon Grid
        </span>
      </button>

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
              <span>· {formatIconCountLabel(detail.iconCount)}</span>
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(detail)}
            aria-label={isSaved ? "Unsave icon pack" : "Save icon pack"}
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
              ? "Unlocked Pack Manifest"
              : `Premium Icon Pack (${priceLabel})`}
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
          leadingIcon={<Smartphone size={16} />}
          onClick={() => onOpenApplyInstructions(detail)}
        >
          Launcher Guide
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
            {detail.iconCount.toLocaleString("en-US")}+
          </strong>
          <span className="text-[10.5px] opacity-75">Total Icons</span>
        </div>
        <div>
          <strong className="block text-sm font-extrabold">
            {formatCompactCount(detail.downloadsCount)}
          </strong>
          <span className="text-[10.5px] opacity-75">Downloads</span>
        </div>
        <div>
          <strong className="block text-sm font-extrabold">
            {formatPackageSize(detail.packageSizeBytes)}
          </strong>
          <span className="text-[10.5px] opacity-75">Pack Size</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">Included Icon Pack Manifest</h2>
        <div className="flex flex-col gap-2">
          {detail.manifestSections.map((sec, i) => (
            <div
              key={i}
              className="flex items-center justify-between gap-2 rounded-2xl border p-3 text-xs"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <div>
                <strong className="block font-bold">{sec.label}</strong>
                <span className="text-[11px] opacity-75">{sec.detail}</span>
              </div>
              <span className="shrink-0 rounded-full bg-purple-500/15 px-2.5 py-1 text-[10px] font-bold text-[#c084fc]">
                {sec.kind}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">Supported Launchers</h2>
        <div className="flex flex-wrap gap-2">
          {detail.supportedLaunchers.map((launcher) => (
            <span
              key={launcher}
              className="rounded-full border px-3 py-1 text-xs font-semibold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              {launcher}
            </span>
          ))}
        </div>
      </div>

      <div
        className="flex flex-col gap-2.5 rounded-2xl border p-3.5 text-xs"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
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
            className="min-h-[40px] rounded-xl border px-3 text-xs outline-none"
            style={{
              background: "var(--mobile-surface-raised)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
          />
          <input
            type="text"
            value={missingPackageName}
            onChange={(e) => setMissingPackageName(e.target.value)}
            placeholder="com.app.id (optional)"
            aria-label="Android package name"
            className="min-h-[40px] rounded-xl border px-3 text-xs outline-none"
            style={{
              background: "var(--mobile-surface-raised)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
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
                className="rounded-full bg-purple-500/15 px-2.5 py-0.5 text-[10.5px] font-semibold text-[#c084fc]"
              >
                Queued: {req.appName}
              </span>
            ))}
          </div>
        )}
      </div>

      {related.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          <h2 className="text-sm font-extrabold">Similar Icon Packs</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Unlock premium icon pack"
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Report icon pack"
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
