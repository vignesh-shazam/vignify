import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  FolderDown,
  Headphones,
  RefreshCw,
  Wrench,
} from "lucide-react";
import type { SystemMaintenanceState } from "../../core/domain/systemUtilityModels";
import {
  fetchSystemMaintenanceStatus,
  toggleMaintenancePreviewMode,
} from "../../core/services/mobileSystemUtilityService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type MaintenanceScreenProps = {
  onBack: () => void;
  onOpenOfflineContent: () => void;
  onOpenContactSupport: () => void;
};

export function MaintenanceScreen({
  onBack,
  onOpenOfflineContent,
  onOpenContactSupport,
}: MaintenanceScreenProps) {
  const [status, setStatus] = useState<SystemMaintenanceState | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);

  const loadStatus = useCallback(async (isRefresh = false) => {
    if (isRefresh) setChecking(true);
    else setLoading(true);
    const res = await fetchSystemMaintenanceStatus();
    setStatus(res);
    setLoading(false);
    setChecking(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStatus(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadStatus]);

  function handleTogglePreview() {
    if (!status) return;
    toggleMaintenancePreviewMode(!status.isUnderMaintenance);
    void loadStatus(true);
  }

  return (
    <section className="mobile-content" aria-label="Maintenance Screen">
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
                Service Maintenance
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Backend status check &amp; offline continuity access
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadStatus(true)}
            aria-label="Re-check server status"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} className={checking ? "vm-spin" : undefined} />
          </button>
        </div>

        {loading || !status ? (
          <MobileStatusView
            kind="loading"
            title="Checking Cloud Service Status"
            description="Verifying maintenance flags and cached offline continuity..."
          />
        ) : (
          <>
            <div
              className="mobile-card flex flex-col items-center gap-3 p-6 text-center"
              style={{
                borderColor: status.isUnderMaintenance
                  ? "rgba(245, 158, 11, 0.55)"
                  : "rgba(16, 185, 129, 0.5)",
                background: status.isUnderMaintenance
                  ? "rgba(245, 158, 11, 0.1)"
                  : "rgba(16, 185, 129, 0.08)",
              }}
            >
              <div
                className={`grid h-14 w-14 place-items-center rounded-2xl ${
                  status.isUnderMaintenance
                    ? "bg-amber-500/20 text-amber-300"
                    : "bg-emerald-500/20 text-emerald-300"
                }`}
              >
                {status.isUnderMaintenance ? (
                  <Wrench size={26} />
                ) : (
                  <CheckCircle2 size={28} />
                )}
              </div>

              <h2 className="text-base font-extrabold">{status.windowLabel}</h2>
              <p className="text-xs leading-relaxed opacity-85">
                {status.reason}
              </p>

              <div className="inline-flex items-center gap-1.5 rounded-full bg-white/10 px-3 py-1 text-[11px] font-bold">
                <Clock size={12} />
                <span>Estimated Recovery: {status.estimatedRecoveryAt}</span>
              </div>
            </div>

            <MobileFeedbackBanner
              tone="info"
              message={
                status.sourceMode === "remote_status"
                  ? "Live system status fetched from configured backend health endpoint."
                  : "No live maintenance outage active. You can preview the maintenance banner using Diagnostics Preview below."
              }
            />

            {status.sourceMode === "local_diagnostics" && (
              <MobileButton variant="secondary" fullWidth onClick={handleTogglePreview}>
                <span>
                  {status.isUnderMaintenance
                    ? "Exit Maintenance Preview Mode"
                    : "Simulate Maintenance Notice Preview"}
                </span>
              </MobileButton>
            )}

            <div className="grid grid-cols-2 gap-2">
              <MobileButton variant="primary" onClick={() => void loadStatus(true)}>
                <RefreshCw size={15} />
                <span>Re-check Status</span>
              </MobileButton>
              <MobileButton variant="secondary" onClick={onOpenOfflineContent}>
                <FolderDown size={15} />
                <span>Offline Content</span>
              </MobileButton>
            </div>

            <MobileButton
              variant="ghost"
              fullWidth
              onClick={onOpenContactSupport}
            >
              <Headphones size={15} />
              <span>Contact Support</span>
            </MobileButton>
          </>
        )}
      </div>
    </section>
  );
}
