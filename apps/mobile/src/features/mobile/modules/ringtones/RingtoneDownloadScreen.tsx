import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Download,
  HardDriveDownload,
  History,
  Lock,
  RefreshCw,
  ShieldAlert,
  Volume2,
} from "lucide-react";
import { formatRelativeTimestamp } from "../../core/domain/discoveryModels.ts";
import {
  evaluateRingtoneEntitlement,
  formatAudioDuration,
  type RingtoneDetailRecord,
  type RingtoneDownloadHistoryEntry,
} from "../../core/domain/ringtoneModels.ts";
import {
  formatFileSizeBytes,
  formatInrPrice,
} from "../../core/domain/wallpaperModels.ts";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage.ts";
import { isDeviceOffline } from "../../core/services/mobileAuthService.ts";
import {
  exportRingtoneAudioFile,
  fetchRingtoneDownloadHistory,
} from "../../core/services/mobileRingtoneService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";

type RingtoneDownloadScreenProps = {
  ringtone: RingtoneDetailRecord | null;
  initialTab?: "current" | "history";
  currentUserId?: string | null;
  onBack: () => void;
  onOpenSetInstructions: (detail: RingtoneDetailRecord) => void;
  onSelectHistoryRingtone: (entry: RingtoneDownloadHistoryEntry) => void;
  onStartCheckout?: (detail: RingtoneDetailRecord) => void;
};

type DownloadStage = "idle" | "preparing" | "downloading" | "success" | "error";

export function RingtoneDownloadScreen({
  ringtone,
  initialTab = "current",
  currentUserId,
  onBack,
  onOpenSetInstructions,
  onSelectHistoryRingtone,
  onStartCheckout,
}: RingtoneDownloadScreenProps) {
  const [activeTab, setActiveTab] = useState<"current" | "history">(
    ringtone ? initialTab : "history",
  );
  const [stage, setStage] = useState<DownloadStage>("idle");
  const [statusMessage, setStatusMessage] = useState<string | null>(null);
  const [savedPath, setSavedPath] = useState<string | null>(null);
  const [history, setHistory] = useState<RingtoneDownloadHistoryEntry[]>([]);
  const [historyLoading, setHistoryLoading] = useState(true);

  const loadHistory = useCallback(async () => {
    const list = await fetchRingtoneDownloadHistory(currentUserId);
    setHistory(list);
    setHistoryLoading(false);
  }, [currentUserId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHistory();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const entitlement = ringtone
    ? evaluateRingtoneEntitlement({
        isFree: ringtone.isFree,
        priceInr: ringtone.priceInr,
        creatorId: ringtone.creatorId,
        currentUserId,
        isOwnedOrDownloaded:
          ringtone.isOwned || hasPaidLocalPurchase(ringtone.id),
      })
    : null;

  async function handleDownloadAudio() {
    if (!ringtone || !entitlement) return;
    if (!entitlement.canDownloadDirect) {
      if (onStartCheckout) {
        onStartCheckout(ringtone);
        return;
      }
      setStage("error");
      setStatusMessage(
        `Paid track (${formatInrPrice(ringtone.isFree, ringtone.priceInr)}). Complete checkout first to export the audio file.`,
      );
      return;
    }

    if (ringtone.sourceTable !== "curated" && isDeviceOffline()) {
      setStage("error");
      setStatusMessage("Offline mode detected. Reconnect and tap Retry.");
      return;
    }

    setStage("preparing");
    setStatusMessage("Checking audio format and Android Music storage...");

    setStage("downloading");
    const res = await exportRingtoneAudioFile(ringtone);

    if (!res.ok) {
      setStage("error");
      setStatusMessage(res.message);
      return;
    }

    setSavedPath(res.savedTo ?? "Music/Vignify/ringtone.wav");
    setStage("success");
    setStatusMessage(res.message);
    void loadHistory();
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Ringtone Download and History"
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
              Audio Downloads
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Save playable tracks locally & view history
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => void loadHistory()}
          aria-label="Refresh audio download history"
          className="grid h-10 w-10 place-items-center rounded-xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <RefreshCw size={15} />
        </button>
      </div>

      {ringtone && (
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
            Save Track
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

      {activeTab === "current" && ringtone && entitlement ? (
        <div className="flex flex-col gap-3">
          <div
            className="flex items-center gap-3 rounded-2xl border p-3"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <div
              className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl text-white"
              style={{ background: ringtone.accentGradient }}
            >
              <Volume2 size={24} />
            </div>
            <div className="min-w-0 flex-1">
              <strong className="block truncate text-sm font-extrabold">
                {ringtone.title}
              </strong>
              <span
                className="block text-xs"
                style={{ color: "var(--mobile-muted)" }}
              >
                {ringtone.formatLabel} ·{" "}
                {formatAudioDuration(ringtone.durationSeconds)} ·{" "}
                {formatFileSizeBytes(ringtone.fileSizeBytes)}
              </span>
              <span className="mt-1 inline-block rounded-full bg-purple-500/20 px-2 py-0.5 text-[10px] font-bold text-[#e9d5ff]">
                {formatInrPrice(ringtone.isFree, ringtone.priceInr)}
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
                Android Audio Compatibility & Storage Rationale
              </strong>
              <p className="leading-relaxed opacity-80">
                Android 7–16 plays {ringtone.formatLabel} cleanly across Phone,
                Notification, and Alarm pickers. Files are saved to Music /
                Downloads for local ringtone selection.
              </p>
            </div>
          </div>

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
              className="flex flex-col gap-2 rounded-2xl border border-emerald-400/35 bg-emerald-500/10 p-3.5 text-xs"
              role="status"
            >
              <strong className="inline-flex items-center gap-1.5 font-extrabold text-emerald-300">
                <CheckCircle2 size={16} />
                Ringtone Audio Saved
              </strong>
              {savedPath && <span className="opacity-85">Path: {savedPath}</span>}
              <MobileButton
                type="button"
                variant="primary"
                fullWidth
                leadingIcon={<Volume2 size={16} />}
                onClick={() => onOpenSetInstructions(ringtone)}
              >
                Open Set Ringtone Guide
              </MobileButton>
            </div>
          )}

          <MobileButton
            type="button"
            variant={stage === "success" ? "secondary" : "primary"}
            fullWidth
            busy={stage === "preparing" || stage === "downloading"}
            disabled={stage === "preparing" || stage === "downloading"}
            leadingIcon={
              stage === "error" ? (
                <ShieldAlert size={16} />
              ) : (
                <Download size={16} />
              )
            }
            onClick={() => void handleDownloadAudio()}
          >
            {stage === "error"
              ? "Retry Download"
              : stage === "success"
                ? "Save Track Copy Again"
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
          title="No ringtones downloaded yet"
          description="Tracks you save to your phone for ringtones or alarms appear here."
          primaryActionLabel="Browse Ringtones"
          onPrimaryAction={onBack}
        />
      ) : (
        <div className="flex flex-col gap-2.5">
          {history.map((entry) => (
            <article
              key={`${entry.id}-${entry.ringtoneId}`}
              className="flex items-center gap-3 rounded-2xl border p-2.5"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-purple-500/20 text-[#c084fc]">
                <Volume2 size={20} />
              </div>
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
                  {entry.formatLabel} ·{" "}
                  {formatAudioDuration(entry.durationSeconds)}
                </span>
              </div>
              <button
                type="button"
                onClick={() => onSelectHistoryRingtone(entry)}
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
