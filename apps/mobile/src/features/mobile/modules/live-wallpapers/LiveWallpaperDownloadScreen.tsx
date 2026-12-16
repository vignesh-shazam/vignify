import { useCallback, useEffect, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  CheckCircle2,
  Crown,
  History,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  checkLiveWallpaperCompatibility,
  evaluateLiveWallpaperEntitlement,
  type LiveWallpaperDetailRecord,
  type LiveWallpaperDownloadHistoryEntry,
} from "../../core/domain/liveWallpaperModels";
import {
  downloadLiveWallpaperMedia,
  fetchLiveWallpaperDownloadHistory,
} from "../../core/services/mobileLiveWallpaperService";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type LiveWallpaperDownloadScreenProps = {
  wallpaper: LiveWallpaperDetailRecord | null;
  initialTab?: "current" | "history";
  currentUserId?: string | null;
  onBack: () => void;
  onOpenApply: (detail: LiveWallpaperDetailRecord) => void;
  onSelectHistoryWallpaper: (entry: LiveWallpaperDownloadHistoryEntry) => void;
  onStartCheckout?: (detail: LiveWallpaperDetailRecord) => void;
};

export function LiveWallpaperDownloadScreen({
  wallpaper,
  initialTab = "current",
  currentUserId = null,
  onBack,
  onOpenApply,
  onSelectHistoryWallpaper,
  onStartCheckout,
}: LiveWallpaperDownloadScreenProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">(
    wallpaper ? initialTab : "history",
  );
  const [downloading, setDownloading] = useState(false);
  const [checkoutOpen, setCheckoutOpen] = useState(false);
  const [statusBanner, setStatusBanner] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);
  const [history, setHistory] = useState<LiveWallpaperDownloadHistoryEntry[]>(
    [],
  );
  const [loadingHistory, setLoadingHistory] = useState(false);

  const loadHistory = useCallback(async () => {
    setLoadingHistory(true);
    const entries = await fetchLiveWallpaperDownloadHistory(currentUserId);
    setHistory(entries);
    setLoadingHistory(false);
  }, [currentUserId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  async function handleDownload() {
    if (!wallpaper) return;
    const entitlement = evaluateLiveWallpaperEntitlement({
      isFree: wallpaper.isFree,
      priceInr: wallpaper.priceInr,
      creatorId: wallpaper.creatorId,
      currentUserId,
      isOwnedOrDownloaded:
        wallpaper.isOwned || hasPaidLocalPurchase(wallpaper.id),
    });
    if (!entitlement.canDownloadDirect) {
      setCheckoutOpen(true);
      return;
    }

    setDownloading(true);
    setStatusBanner(null);
    const res = await downloadLiveWallpaperMedia({
      wallpaper,
      currentUserId,
    });
    setDownloading(false);
    setStatusBanner({
      tone: res.ok ? "success" : "error",
      message: res.message,
    });
    if (res.ok) {
      await loadHistory();
    }
  }

  const entitlement = wallpaper
    ? evaluateLiveWallpaperEntitlement({
        isFree: wallpaper.isFree,
        priceInr: wallpaper.priceInr,
        creatorId: wallpaper.creatorId,
        currentUserId,
        isOwnedOrDownloaded:
          wallpaper.isOwned || hasPaidLocalPurchase(wallpaper.id),
      })
    : null;
  const compat = wallpaper ? checkLiveWallpaperCompatibility(wallpaper) : null;

  return (
    <section
      className="mobile-content"
      aria-label="Live wallpaper downloads"
    >
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center gap-2.5">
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
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">
              Live Loop Downloads
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              MediaStore saving & saved live loops
            </p>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          {wallpaper && (
            <button
              type="button"
              onClick={() => setActiveTab("current")}
              className={`min-h-[40px] rounded-xl border text-xs font-bold ${
                activeTab === "current"
                  ? "border-purple-400 bg-purple-600 text-white"
                  : ""
              }`}
              style={
                activeTab === "current"
                  ? undefined
                  : {
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }
              }
            >
              Selected Loop
            </button>
          )}
          <button
            type="button"
            onClick={() => setActiveTab("history")}
            className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-xl border text-xs font-bold ${
              wallpaper ? "" : "col-span-2"
            } ${
              activeTab === "history"
                ? "border-purple-400 bg-purple-600 text-white"
                : ""
            }`}
            style={
              activeTab === "history"
                ? undefined
                : {
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }
            }
          >
            <History size={14} />
            History ({history.length})
          </button>
        </div>

        {activeTab === "current" && wallpaper && entitlement && compat ? (
          <div className="flex flex-col gap-3">
            <div
              className="flex items-center gap-3 rounded-2xl border p-3"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <img
                src={wallpaper.imageUrl}
                alt={wallpaper.title}
                className="h-16 w-16 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-sm font-extrabold">
                  {wallpaper.title}
                </strong>
                <span
                  className="block truncate text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {wallpaper.resolutionLabel} · {wallpaper.containerFormat}
                </span>
                <span className="mt-1 inline-block text-[10.5px] font-bold text-purple-300">
                  {(wallpaper.fileSizeBytes / (1024 * 1024)).toFixed(1)} MB ·{" "}
                  {compat.badge}
                </span>
              </div>
            </div>

            {statusBanner && (
              <MobileFeedbackBanner
                tone={statusBanner.tone}
                message={statusBanner.message}
              />
            )}

            <div
              className="space-y-1.5 rounded-2xl border p-3.5 text-xs"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <p className="flex items-center gap-1.5 font-extrabold">
                <ShieldCheck size={15} className="text-emerald-400" />
                <span>{entitlement.ctaLabel}</span>
              </p>
              <p style={{ color: "var(--mobile-muted)" }}>
                {entitlement.explanation}
              </p>
              <p style={{ color: "var(--mobile-muted)" }}>{compat.note}</p>
            </div>

            <MobileButton
              variant="primary"
              fullWidth
              disabled={downloading}
              onClick={() => void handleDownload()}
            >
              {entitlement.canDownloadDirect ? (
                <ArrowDownToLine size={16} />
              ) : (
                <Crown size={16} />
              )}
              {downloading
                ? "Saving to device..."
                : entitlement.canDownloadDirect
                  ? "Download to Pictures/Vignify"
                  : entitlement.ctaLabel}
            </MobileButton>

            <MobileButton
              variant="secondary"
              fullWidth
              onClick={() => onOpenApply(wallpaper)}
            >
              <Smartphone size={16} />
              Continue to Apply Live Wallpaper
            </MobileButton>
          </div>
        ) : loadingHistory ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
          </div>
        ) : history.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No live downloads yet"
            description="Downloaded video loops and animated keyframes will appear here for fast re-apply."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {history.map((entry) => (
              <button
                key={entry.id}
                type="button"
                onClick={() => onSelectHistoryWallpaper(entry)}
                className="flex items-center gap-3 rounded-2xl border p-3 text-left"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <img
                  src={entry.imageUrl}
                  alt={entry.title}
                  className="h-14 w-14 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <strong className="block truncate text-sm font-extrabold">
                    {entry.title}
                  </strong>
                  <span
                    className="block truncate text-xs"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {entry.resolutionLabel} · {entry.savedLocation}
                  </span>
                </div>
                <CheckCircle2 size={16} className="shrink-0 text-emerald-400" />
              </button>
            ))}
          </div>
        )}
      </div>

      {checkoutOpen && wallpaper && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Premium live wallpaper unlock notice"
        >
          <div
            className="w-full max-w-md space-y-3 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <div className="flex items-center gap-2 text-fuchsia-300">
              <Crown size={18} />
              <strong className="text-base font-extrabold">
                Unlock Live Loop (₹{Math.round(wallpaper.priceInr)})
              </strong>
            </div>
            <p
              className="text-xs leading-relaxed"
              style={{ color: "var(--mobile-muted)" }}
            >
              Complete Vignify Payments &amp; Credits checkout to unlock loop
              downloads and wallpaper installation, or keep previewing animations
              live now.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                onClick={() => setCheckoutOpen(false)}
              >
                Close
              </MobileButton>
              <MobileButton
                variant="primary"
                onClick={() => {
                  setCheckoutOpen(false);
                  onStartCheckout?.(wallpaper);
                }}
              >
                Unlock (₹{Math.round(wallpaper.priceInr)})
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
