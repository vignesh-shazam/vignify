import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FolderDown,
  HardDrive,
  History,
  Pause,
  Play,
  RefreshCw,
  RotateCcw,
  Trash2,
  WifiOff,
  X,
} from "lucide-react";
import {
  formatStorageBytes,
  summarizeDownloadQueue,
  type DownloadQueueItem,
} from "../../core/domain/systemUtilityModels";
import {
  enqueueDownloadJob,
  fetchDownloadsManagerSnapshot,
  performDownloadQueueAction,
  purgeCompletedAndFailedQueueItems,
  type DeviceStorageEstimate,
} from "../../core/services/mobileSystemUtilityService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type DownloadsManagerScreenProps = {
  userId?: string | null;
  onBack: () => void;
  onOpenDownloadHistory: () => void;
  onOpenOfflineContent: () => void;
  onBrowseExplore: () => void;
};

type QueueFilter = "all" | "active" | "paused_failed" | "completed";

export function DownloadsManagerScreen({
  userId = null,
  onBack,
  onOpenDownloadHistory,
  onOpenOfflineContent,
  onBrowseExplore,
}: DownloadsManagerScreenProps) {
  const [queue, setQueue] = useState<DownloadQueueItem[]>([]);
  const [storage, setStorage] = useState<DeviceStorageEstimate>({
    usageBytes: null,
    quotaBytes: null,
    availableBytes: null,
  });
  const [offlineNow, setOfflineNow] = useState(false);
  const [filter, setFilter] = useState<QueueFilter>("all");
  const [loading, setLoading] = useState(true);
  const [busyJobId, setBusyJobId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    tone: "info" | "success" | "warning" | "error";
    message: string;
  } | null>(null);

  const loadSnapshot = useCallback(async () => {
    setLoading(true);
    const snap = await fetchDownloadsManagerSnapshot(userId);
    setQueue(snap.queue);
    setStorage(snap.storage);
    setOfflineNow(snap.offlineNow);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadSnapshot();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadSnapshot]);

  const summary = useMemo(() => summarizeDownloadQueue(queue), [queue]);

  const visibleJobs = useMemo(() => {
    return queue.filter((job) => {
      if (filter === "active") {
        return job.status === "queued" || job.status === "downloading";
      }
      if (filter === "paused_failed") {
        return (
          job.status === "paused" ||
          job.status === "failed" ||
          job.status === "canceled"
        );
      }
      if (filter === "completed") return job.status === "completed";
      return true;
    });
  }, [queue, filter]);

  async function handleJobAction(
    job: DownloadQueueItem,
    action: "pause" | "resume" | "cancel" | "retry" | "remove",
  ) {
    setBusyJobId(job.id);
    const updated = await performDownloadQueueAction({ job, action });
    setBusyJobId(null);
    // Re-sync completed exports too
    const snap = await fetchDownloadsManagerSnapshot(userId);
    setQueue(updated.length >= snap.queue.length ? updated : snap.queue);
    setBanner({
      tone: action === "cancel" ? "warning" : "info",
      message: `${job.title}: ${action} updated.`,
    });
  }

  async function handleQueueSamplePack() {
    setBusyJobId("new");
    const res = await enqueueDownloadJob({
      assetId: `starter-offline-${Date.now().toString(36)}`,
      assetType: "Wallpaper",
      title: "Midnight Sunset 4K Offline Bundle",
      imageUrl: "/images/vignify/wall-sunset.jpg",
      destination: "Pictures/Vignify",
      totalBytes: 3_420_000,
    });
    setBusyJobId(null);
    setBanner({
      tone: res.ok ? "success" : "warning",
      message: res.message,
    });
    await loadSnapshot();
  }

  function handleCleanQueue() {
    purgeCompletedAndFailedQueueItems();
    void loadSnapshot();
    setBanner({
      tone: "info",
      message: "Cleared completed queue tasks while keeping active transfers.",
    });
  }

  function badgeStyle(status: DownloadQueueItem["status"]) {
    if (status === "completed") return "bg-emerald-500/20 text-emerald-300";
    if (status === "downloading" || status === "queued") {
      return "bg-cyan-500/20 text-cyan-200";
    }
    if (status === "paused") return "bg-amber-500/20 text-amber-300";
    return "bg-rose-500/20 text-rose-300";
  }

  return (
    <section className="mobile-content" aria-label="Downloads Manager">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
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
              <h1 className="text-xl font-extrabold tracking-tight">
                Downloads Manager
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Queue recovery, storage usage &amp; cleanup
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadSnapshot()}
            aria-label="Refresh download queue"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {offlineNow && (
          <MobileFeedbackBanner
            tone="offline"
            message="Device offline: active remote downloads pause safely and resume automatically once Wi-Fi or mobile data reconnects."
          />
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card flex items-center justify-between gap-3 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-2.5">
            <HardDrive size={18} className="shrink-0 text-cyan-400" />
            <div>
              <div className="font-bold">
                Tracked Export Size: {formatStorageBytes(summary.totalBytesStored)}
              </div>
              <div style={{ color: "var(--mobile-muted)" }}>
                {storage.availableBytes !== null
                  ? `Estimated free app storage: ${formatStorageBytes(storage.availableBytes)}`
                  : "Exports saved to Pictures/Vignify & Music/Vignify"}
              </div>
            </div>
          </div>

          <button
            type="button"
            onClick={handleCleanQueue}
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1 rounded-xl border border-white/15 px-2.5 text-[11px] font-bold"
          >
            <Trash2 size={13} />
            <span>Cleanup</span>
          </button>
        </div>

        <div className="grid grid-cols-3 gap-2 text-center text-xs">
          <div
            className="mobile-card p-2.5"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="text-base font-extrabold text-cyan-300">
              {summary.activeCount}
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Active / Queued
            </div>
          </div>
          <div
            className="mobile-card p-2.5"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="text-base font-extrabold text-amber-300">
              {summary.pausedOrFailedCount}
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Paused / Failed
            </div>
          </div>
          <div
            className="mobile-card p-2.5"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="text-base font-extrabold text-emerald-300">
              {summary.completedCount}
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Completed
            </div>
          </div>
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All (${queue.length})` },
              { id: "active", label: "Active" },
              { id: "paused_failed", label: "Paused / Failed" },
              { id: "completed", label: "Completed" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilter(tab.id)}
              className={`mobile-pill ${
                filter === tab.id ? "mobile-pill-active" : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Inspecting Download Queue"
            description="Checking local storage exports and recovering any interrupted transfers..."
          />
        ) : visibleJobs.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Downloads In This View"
            description="Download wallpapers, themes, icons, audio, or queue a starter pack to inspect live progress and cleanup tools."
            primaryActionLabel="Download Starter 4K Bundle"
            onPrimaryAction={() => void handleQueueSamplePack()}
            secondaryActionLabel="Browse Storefront"
            onSecondaryAction={onBrowseExplore}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleJobs.map((job) => (
              <div
                key={job.id}
                className="mobile-card flex flex-col gap-2.5 p-3.5 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2.5">
                    <img
                      src={job.imageUrl}
                      alt={job.title}
                      className="h-11 w-11 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0">
                      <div className="truncate text-sm font-extrabold">
                        {job.title}
                      </div>
                      <div
                        className="truncate text-[11px]"
                        style={{ color: "var(--mobile-muted)" }}
                      >
                        {job.assetType} · {job.destination}
                      </div>
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${badgeStyle(
                      job.status,
                    )}`}
                  >
                    {job.status}
                  </span>
                </div>

                <div className="flex flex-col gap-1">
                  <div className="h-1.5 overflow-hidden rounded-full bg-white/10">
                    <div
                      className="h-full rounded-full bg-gradient-to-r from-violet-500 to-cyan-400"
                      style={{ width: `${job.progressPct}%` }}
                    />
                  </div>
                  <div
                    className="flex justify-between text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    <span>
                      {formatStorageBytes(job.downloadedBytes)} /{" "}
                      {formatStorageBytes(job.totalBytes)}
                    </span>
                    <span>{job.progressPct}%</span>
                  </div>
                </div>

                {job.errorMessage && (
                  <div className="flex items-center gap-1.5 text-[11px] text-amber-300">
                    <WifiOff size={12} className="shrink-0" />
                    <span>{job.errorMessage}</span>
                  </div>
                )}

                <div className="flex flex-wrap gap-1.5 pt-0.5">
                  {(job.status === "downloading" || job.status === "queued") && (
                    <button
                      type="button"
                      disabled={busyJobId === job.id}
                      onClick={() => void handleJobAction(job, "pause")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 font-bold text-amber-200"
                    >
                      <Pause size={13} />
                      <span>Pause</span>
                    </button>
                  )}

                  {job.status === "paused" && (
                    <button
                      type="button"
                      disabled={busyJobId === job.id}
                      onClick={() => void handleJobAction(job, "resume")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 font-bold text-cyan-200"
                    >
                      <Play size={13} />
                      <span>Resume</span>
                    </button>
                  )}

                  {(job.status === "failed" || job.status === "canceled") && (
                    <button
                      type="button"
                      disabled={busyJobId === job.id}
                      onClick={() => void handleJobAction(job, "retry")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 font-bold text-violet-200"
                    >
                      <RotateCcw size={13} />
                      <span>Retry</span>
                    </button>
                  )}

                  {job.status !== "completed" && (
                    <button
                      type="button"
                      disabled={busyJobId === job.id}
                      onClick={() => void handleJobAction(job, "cancel")}
                      className="inline-flex min-h-[34px] items-center gap-1 rounded-xl border border-rose-500/35 px-3 font-bold text-rose-300"
                    >
                      <X size={13} />
                      <span>Cancel</span>
                    </button>
                  )}

                  {job.status === "completed" && (
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300">
                      <CheckCircle2 size={13} />
                      <span>Verified on device</span>
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="secondary" onClick={onOpenDownloadHistory}>
            <History size={15} />
            <span>Download History</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenOfflineContent}>
            <FolderDown size={15} />
            <span>Offline Content</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
