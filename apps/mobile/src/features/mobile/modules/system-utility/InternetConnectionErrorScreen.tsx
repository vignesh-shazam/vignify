import { useEffect, useState } from "react";
import {
  ArrowLeft,
  FolderDown,
  RefreshCw,
  Settings2,
  Wifi,
  WifiOff,
} from "lucide-react";
import { openAndroidSystemControlPanel } from "@/lib/native-wallpaper";
import { calculateRetryBackoffMs } from "../../core/domain/systemUtilityModels";
import { probeNetworkConnectivity } from "../../core/services/mobileSystemUtilityService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type InternetConnectionErrorScreenProps = {
  onBack: () => void;
  onConnectionRestored: () => void;
  onOpenOfflineContent: () => void;
  onOpenDownloadsManager: () => void;
};

export function InternetConnectionErrorScreen({
  onBack,
  onConnectionRestored,
  onOpenOfflineContent,
  onOpenDownloadsManager,
}: InternetConnectionErrorScreenProps) {
  const [attemptCount, setAttemptCount] = useState(0);
  const [checking, setChecking] = useState(false);
  const [probeResult, setProbeResult] = useState<{
    reachable: boolean;
    latencyMs: number | null;
    detail: string;
  } | null>(null);
  const [panelNote, setPanelNote] = useState<string | null>(null);

  const nextBackoffSec = Math.round(calculateRetryBackoffMs(attemptCount) / 1000);

  useEffect(() => {
    function handleOnline() {
      setProbeResult({
        reachable: true,
        latencyMs: 1,
        detail: "Device network reconnected!",
      });
    }
    window.addEventListener("online", handleOnline);
    return () => window.removeEventListener("online", handleOnline);
  }, []);

  async function handleRetryConnection() {
    if (checking) return;
    setChecking(true);
    const nextAttempt = attemptCount + 1;
    setAttemptCount(nextAttempt);
    const res = await probeNetworkConnectivity();
    setChecking(false);
    setProbeResult(res);
    if (res.reachable) {
      onConnectionRestored();
    }
  }

  async function handleOpenAndroidInternetPanel() {
    const res = await openAndroidSystemControlPanel("internet");
    setPanelNote(res.message);
  }

  return (
    <section className="mobile-content" aria-label="Internet Connection Error">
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
            <h1 className="text-xl font-extrabold tracking-tight">
              Connection Recovery
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Network check, backoff diagnostics &amp; offline access
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col items-center gap-3 p-6 text-center"
          style={{
            borderColor: probeResult?.reachable
              ? "rgba(16, 185, 129, 0.5)"
              : "rgba(245, 158, 11, 0.5)",
            background: probeResult?.reachable
              ? "rgba(16, 185, 129, 0.1)"
              : "rgba(245, 158, 11, 0.08)",
          }}
        >
          <div
            className={`grid h-14 w-14 place-items-center rounded-2xl ${
              probeResult?.reachable
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-amber-500/20 text-amber-300"
            }`}
          >
            {probeResult?.reachable ? <Wifi size={28} /> : <WifiOff size={28} />}
          </div>
          <h2 className="text-base font-extrabold">
            {probeResult?.reachable
              ? "Internet Connection Restored"
              : "No Active Internet Connection"}
          </h2>
          <p className="text-xs leading-relaxed opacity-85">
            {probeResult?.detail ??
              "Vignify cannot reach live catalog servers right now. Saved downloads and cached feeds stay accessible offline."}
          </p>
          <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
            Retry attempts: {attemptCount} · Suggested backoff window: {nextBackoffSec}s
          </div>
        </div>

        {panelNote && <MobileFeedbackBanner tone="info" message={panelNote} />}

        <div className="flex flex-col gap-2">
          <MobileButton
            variant="primary"
            fullWidth
            busy={checking}
            onClick={() => void handleRetryConnection()}
          >
            <RefreshCw size={15} />
            <span>Retry Connection Now</span>
          </MobileButton>

          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => void handleOpenAndroidInternetPanel()}
          >
            <Settings2 size={15} />
            <span>Open Android Internet Panel</span>
          </MobileButton>

          <div className="grid grid-cols-2 gap-2">
            <MobileButton variant="secondary" onClick={onOpenOfflineContent}>
              <span>Offline Content</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={onOpenDownloadsManager}>
              <FolderDown size={15} />
              <span>Downloads</span>
            </MobileButton>
          </div>
        </div>
      </div>
    </section>
  );
}
