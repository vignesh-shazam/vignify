import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  FolderCheck,
  HardDriveDownload,
  History,
  Lock,
  RefreshCw,
  ShieldAlert,
  Smartphone,
} from "lucide-react";
import {
  downloadWallpaperImage,
  isNativeAndroid,
} from "@/lib/native-wallpaper";
import { recordWallpaperDownload } from "@/lib/wallpapers";
import { formatRelativeTimestamp } from "../../core/domain/discoveryModels.ts";
import {
  evaluateWallpaperEntitlement,
  formatInrPrice,
  type DownloadHistoryEntry,
  type WallpaperDetailRecord,
} from "../../core/domain/wallpaperModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { fetchUserDownloadHistory } from "../../core/services/mobileWallpaperService.ts";
import { recordLocalDownloadHistory } from "../../core/services/wallpaperStorage.ts";
import { isDeviceOffline } from "../../core/services/mobileAuthService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";

type WallpaperDownloadScreenProps = {
  wallpaper: WallpaperDetailRecord | null;
  initialTab?: "current" | "history";
  currentUserId?: string | null;
  onBack: () => void;
  onOpenApply: (detail: WallpaperDetailRecord) => void;
  onSelectHistoryWallpaper: (entry: DownloadHistoryEntry) => void;
  onStartCheckout?: (detail: WallpaperDetailRecord) => void;
};

type DownloadStage =
  | "idle"
  | "preparing"
  | "downloading"
  | "saving"
  | "success"
  | "error";

export function WallpaperDownloadScreen({
  wallpaper,
  initialTab = "current",
  currentUserId,
  onBack,
  onOpenApply,
  onSelectHistoryWallpaper,
  onStartCheckout,
}: WallpaperDownloadScreenProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">(
    wallpaper ? initialTab : "history",
  );
  const [stage, setStage] = useState<DownloadStage>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [savedPath, setSavedPath] = useState<string | null>(null);
  const [history, setHistory] = useState<DownloadHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    const list = await fetchUserDownloadHistory(currentUserId);
    setHistory(list);
    setHistoryLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const entitlement = wallpaper
    ? evaluateWallpaperEntitlement({
        isFree: wallpaper.isFree,
        priceInr: wallpaper.priceInr,
        creatorId: wallpaper.creatorId,
        currentUserId,
        isOwnedOrDownloaded:
          wallpaper.isOwned || hasPaidLocalPurchase(wallpaper.id),
      })
    : null;

  async function handleStartDownload() {
    if (!wallpaper || !entitlement) return;
    if (!entitlement.canDownloadDirect) {
      if (onStartCheckout) {
        onStartCheckout(wallpaper);
        return;
      }
      setStage("error");
      setStatusMessage(
        `This wallpaper is premium (${formatInrPrice(wallpaper.isFree, wallpaper.priceInr)}). Complete purchase checkout first to unlock download.`,
      );
      return;
    }

    const isBundled = wallpaper.imageUrl.startsWith("/images/");
    if (!isBundled && isDeviceOffline()) {
      setStage("error");
      setStatusMessage(
        "No internet connection detected. Reconnect and tap Retry Download.",
      );
      return;
    }

    setStage("preparing");
    setStatusMessage("Checking file integrity and storage access...");

    setStage("downloading");
    setStatusMessage("Fetching high-resolution artwork...");

    const result = await downloadWallpaperImage(
      wallpaper.imageUrl,
      wallpaper.title,
    );

    if (!result.ok) {
      setStage("error");
      setStatusMessage(result.message);
      return;
    }

    setStage("saving");
    const destination = result.savedTo || "Pictures/Vignify";
    const nextHistory = recordLocalDownloadHistory({
      wallpaperId: wallpaper.id,
      title: wallpaper.title,
      category: wallpaper.style || wallpaper.category,
      imageUrl: wallpaper.imageUrl,
      resolution: wallpaper.resolution,
      savedLocation: destination,
      isFree: wallpaper.isFree,
      priceInr: wallpaper.priceInr,
    });
    setHistory(nextHistory);
    setSavedPath(destination);
    setStage("success");
    setStatusMessage(result.message);
    void recordWallpaperDownload(wallpaper.id);
  }

  const progressPercent =
    stage === "preparing"
      ? 25
      : stage === "downloading"
        ? 65
        : stage === "saving"
          ? 90
          : stage === "success"
            ? 100
            : 0;

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Wallpaper Download and History"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              Downloads
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Save wallpapers locally & review history
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadHistory()}
          aria-label="Refresh download history"
          className="grid h-10 w-10 place-items-center rounded-xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {wallpaper && (
        <div
          className="grid grid-cols-2 gap-1.5 rounded-2xl border p-1"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
          role="tablist"
        >
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "current"}
            onClick={() => setActiveTab("current")}
            className={`min-h-[38px] rounded-xl text-xs font-bold ${
              activeTab === "current"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
          >
            Save Selected
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={activeTab === "history"}
            onClick={() => setActiveTab("history")}
            className={`inline-flex min-h-[38px] items-center justify-center gap-1 rounded-xl text-xs font-bold ${
              activeTab === "history"
                ? "bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
          >
            <History size={13} />
            History ({history.length})
          </button>
        </div>
      )}

      {activeTab === "current" && wallpaper && entitlement ? (
        <div className="flex flex-col gap-3">
          <div
            className="flex items-center gap-3 rounded-2xl border p-3"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <img
              src={wallpaper.imageUrl}
              alt={wallpaper.title}
              className="h-20 w-16 shrink-0 rounded-xl object-cover"
            />
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-extrabold">
                {wallpaper.title}
              </strong>
              <span
                className="block text-xs"
                style={{ color: "var(--mobile-muted)" }}
              >
                {wallpaper.creatorHandle} · {wallpaper.resolution || "1440x3200"}
              </span>
              <span className="mt-1 inline-block rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-[#e9d5ff]">
                {formatInrPrice(wallpaper.isFree, wallpaper.priceInr)} ·{" "}
                {wallpaper.orientation}
              </span>
            </div>
          </div>

          <div
            className="flex items-start gap-2.5 rounded-2xl border p-3.5 text-xs"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            {entitlement.canDownloadDirect ? (
              <HardDriveDownload
                size={18}
                className="mt-0.5 shrink-0 text-cyan-400"
              />
            ) : (
              <Lock size={18} className="mt-0.5 shrink-0 text-rose-400" />
            )}
            <div className="space-y-1">
              <strong className="block font-extrabold">
                {isNativeAndroid()
                  ? "Android Scoped Gallery Save"
                  : "Browser Download Mode"}
              </strong>
              <p className="leading-relaxed opacity-80">
                {isNativeAndroid()
                  ? "Saves directly to Pictures/Vignify via Android MediaStore on Android 10+ with no broad media-library scan required. Android 7-9 devices use standard external storage permissions."
                  : "Web preview saves the image to your device browser downloads folder."}
              </p>
            </div>
          </div>

          {progressPercent > 0 && (
            <div className="flex flex-col gap-1.5">
              <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
                <div
                  className="h-full rounded-full bg-gradient-to-r from-[#8b5cf6] to-[#22d3ee] transition-all duration-300"
                  style={{ width: `${progressPercent}%` }}
                />
              </div>
              <span
                className="text-[11px] font-semibold"
                style={{ color: "var(--mobile-muted)" }}
              >
                {progressPercent}% complete
              </span>
            </div>
          )}

          {statusMessage && (
            <MobileFeedbackBanner
              tone={
                stage === "success"
                  ? "success"
                  : stage === "error"
                    ? "error"
                    : "info"
              }
              message={statusMessage}
            />
          )}

          {stage === "success" && (
            <div
              className="flex flex-col gap-2.5 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5"
              role="status"
            >
              <div className="flex items-center gap-2 text-xs font-extrabold text-emerald-300">
                <CheckCircle2 size={17} />
                <span>Saved Successfully</span>
              </div>
              {savedPath && (
                <p className="inline-flex items-center gap-1.5 text-[11px] opacity-85">
                  <FolderCheck size={14} />
                  <span>Location: {savedPath}</span>
                </p>
              )}
              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                leadingIcon={<Smartphone size={16} />}
                onClick={() => onOpenApply(wallpaper)}
              >
                Proceed to Apply Wallpaper
              </MobileButton>
            </div>
          )}

          <MobileButton
            type="button"
            variant={stage === "success" ? "secondary" : "primary"}
            fullWidth
            busy={
              stage === "preparing" ||
              stage === "downloading" ||
              stage === "saving"
            }
            disabled={
              stage === "preparing" ||
              stage === "downloading" ||
              stage === "saving"
            }
            leadingIcon={
              stage === "error" ? (
                <ShieldAlert size={16} />
              ) : (
                <Download size={16} />
              )
            }
            onClick={() => void handleStartDownload()}
          >
            {stage === "error"
              ? "Retry Download"
              : stage === "success"
                ? "Download Copy Again"
                : entitlement.ctaLabel}
          </MobileButton>
        </div>
      ) : historyLoading ? (
        <div className="flex flex-col gap-2.5" aria-busy="true">
          {Array.from({ length: 4 }).map((_, idx) => (
            <div key={idx} className="vm-skeleton h-20 w-full" />
          ))}
        </div>
      ) : history.length === 0 ? (
        <MobileStatusView
          kind="empty"
          customIcon={<History size={24} />}
          title="No downloads yet"
          description="Wallpapers you save to your device gallery will appear here for quick re-apply."
          primaryActionLabel="Explore Wallpapers"
          onPrimaryAction={onBack}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {history.map((entry) => (
            <article
              key={`${entry.id}-${entry.wallpaperId}`}
              className="flex items-center gap-3 rounded-2xl border p-2.5"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <img
                src={entry.imageUrl}
                alt={entry.title}
                className="h-16 w-14 shrink-0 rounded-xl object-cover"
              />
              <div className="min-w-0 flex-1">
                <strong className="block truncate text-xs font-extrabold">
                  {entry.title}
                </strong>
                <span
                  className="block truncate text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {entry.savedLocation} ·{" "}
                  {formatRelativeTimestamp(entry.downloadedAt)}
                </span>
                <span className="mt-1 inline-block rounded-full bg-emerald-500/15 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                  {entry.resolution || "High-Res"}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectHistoryWallpaper(entry)}
                className="min-h-[38px] shrink-0 rounded-xl border px-3 text-xs font-bold text-[#c084fc]"
                style={{
                  background: "var(--mobile-surface-raised)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                Open
              </button>
            </article>
          ))}
        </div>
      )}
    </section>
  );
}
