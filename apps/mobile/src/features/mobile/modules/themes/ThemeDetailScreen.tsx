import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Check,
  Crown,
  Download,
  Eye,
  Flag,
  Heart,
  Layers,
  Lock,
  Palette,
  Share2,
  ShieldCheck,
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
  onBack: () => void;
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
  onBack,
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
    const shareText = `${detail.title} (${detail.version}) theme by ${detail.creatorHandle} on Vignify`;
    try {
      if (typeof navigator !== "undefined" && typeof navigator.share === "function") {
        await navigator.share({
          title: detail.title,
          text: shareText,
          url: window.location.href,
        });
        setShareStatus("Shared theme package.");
        return;
      }
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(shareText);
        setShareStatus("Theme details copied to clipboard.");
        return;
      }
      setShareStatus("Ready to share.");
    } catch {
      // Dismissed share sheet.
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
      <section className="mobile-content" aria-busy="true" aria-label="Loading theme details">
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
          <ArrowLeft size={16} />
          Back
        </button>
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

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label={`${detail.title} theme details`}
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
            aria-label="Share theme"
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
            aria-label="Report theme"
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
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-black/30" />
          <span className="absolute right-3 bottom-3 inline-flex items-center gap-1.5 rounded-full bg-black/70 px-3 py-1.5 text-xs font-bold text-white backdrop-blur-md">
            <Layers size={13} />
            Interactive Preview ({detail.screenshots.length})
          </span>
        </button>

        <div className="pointer-events-none absolute inset-x-3 top-3 flex items-center justify-between gap-2">
          <span className="rounded-full bg-black/60 px-2.5 py-1 text-[11px] font-bold text-white backdrop-blur-md">
            {detail.version} · {detail.minAndroidVersion}
          </span>
          <span
            className={`inline-flex items-center gap-1 rounded-full px-3 py-1 text-[11px] font-extrabold text-white backdrop-blur-md ${
              detail.isFree
                ? "bg-emerald-500/85"
                : "bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
            }`}
          >
            {!detail.isFree && <Crown size={11} />}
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
              <span>By {detail.creatorHandle}</span>
              {detail.creatorVerified && (
                <BadgeCheck size={13} className="text-cyan-400" />
              )}
            </p>
          </div>

          <button
            type="button"
            onClick={() => onToggleSave(detail)}
            aria-label={isSaved ? "Remove theme from saved" : "Save theme"}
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

        <div className="flex items-center gap-2 pt-0.5">
          <span className="text-[11px] font-bold opacity-75">Palette:</span>
          <div className="flex items-center gap-1.5">
            {detail.paletteColors.map((hex, idx) => (
              <span
                key={idx}
                className="inline-flex h-5 items-center rounded-full border border-white/25 px-2 text-[10px] font-mono font-bold text-white"
                style={{ background: hex }}
              >
                {hex}
              </span>
            ))}
          </div>
        </div>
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
              ? "Unlocked Package & Verified Checksum"
              : `Premium Theme (${priceLabel})`}
          </strong>
          <span className="opacity-80">{entitlement.explanation}</span>
        </div>
      </div>

      {detail.themeJson && (
        <div
          className="flex items-center justify-between gap-3 rounded-2xl border p-3.5"
          style={{
            background: "var(--mobile-surface)",
            borderColor: isAppliedLive
              ? "var(--mobile-accent)"
              : "var(--mobile-border)",
          }}
        >
          <div className="min-w-0">
            <strong className="inline-flex items-center gap-1.5 text-xs font-extrabold">
              <Palette size={14} className="text-[#c084fc]" />
              {isAppliedLive
                ? "Active Inside Vignify App"
                : "Supports Live In-App Theme"}
            </strong>
            <span
              className="block text-[11px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              Preview all colors and cards live across Vignify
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
          <span className="inline-flex items-center gap-1 text-[10.5px] opacity-75">
            <Download size={10} /> Downloads
          </span>
        </div>
        <div>
          <strong className="block text-sm font-extrabold">
            {formatCompactCount(detail.viewsCount)}
          </strong>
          <span className="inline-flex items-center gap-1 text-[10.5px] opacity-75">
            <Eye size={10} /> Views
          </span>
        </div>
        <div>
          <strong className="block text-sm font-extrabold">
            {formatPackageSize(detail.packageSizeBytes)}
          </strong>
          <span className="text-[10.5px] opacity-75">Package Size</span>
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">Included Asset Manifest</h2>
        <div className="flex flex-col gap-2">
          {detail.includedAssets.map((asset, idx) => (
            <div
              key={idx}
              className="flex items-center justify-between gap-3 rounded-2xl border p-3 text-xs"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <div>
                <strong className="block font-bold">{asset.label}</strong>
                <span className="text-[11px] opacity-75">{asset.detail}</span>
              </div>
              <span className="shrink-0 rounded-full bg-purple-500/15 px-2.5 py-1 text-[10px] font-bold text-[#c084fc]">
                {asset.kind}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-2">
        <h2 className="text-sm font-extrabold">
          Compatible Launchers & Devices
        </h2>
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
        <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
          Integrity digest: {detail.sha256Digest} · {detail.licenseName}
        </span>
      </div>

      {related.length > 0 && (
        <div className="flex flex-col gap-2 pt-1">
          <h2 className="text-sm font-extrabold">Similar Themes</h2>
          <div className="flex gap-3 overflow-x-auto pb-1">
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Unlock premium theme"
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Report theme"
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
