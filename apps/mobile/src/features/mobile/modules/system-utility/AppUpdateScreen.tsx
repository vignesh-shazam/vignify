import { useCallback, useEffect, useState } from "react";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowUpCircle,
  CheckCircle2,
  ExternalLink,
  RefreshCw,
} from "lucide-react";
import type { AppUpdateManifest } from "../../core/domain/systemUtilityModels";
import { fetchAppUpdateManifest } from "../../core/services/mobileSystemUtilityService";
import {
  getDismissedUpdateVersion,
  saveDismissedUpdateVersion,
} from "../../core/services/systemUtilityStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type AppUpdateScreenProps = {
  onBack: () => void;
};

export function AppUpdateScreen({ onBack }: AppUpdateScreenProps) {
  const [manifest, setManifest] = useState<AppUpdateManifest | null>(null);
  const [loading, setLoading] = useState(true);
  const [checking, setChecking] = useState(false);
  const [dismissedVersion, setDismissedVersion] = useState<string | null>(() =>
    getDismissedUpdateVersion(),
  );
  const [notice, setNotice] = useState<string | null>(null);

  const checkUpdates = useCallback(async (isRefresh = false) => {
    if (isRefresh) setChecking(true);
    else setLoading(true);
    const res = await fetchAppUpdateManifest();
    setManifest(res);
    setLoading(false);
    setChecking(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void checkUpdates(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [checkUpdates]);

  function handleSkipOptionalUpdate() {
    if (!manifest) return;
    saveDismissedUpdateVersion(manifest.latestVersion);
    setDismissedVersion(manifest.latestVersion);
    setNotice(`Optional update ${manifest.latestVersion} snoozed cleanly.`);
  }

  function handleOpenReleasePage() {
    if (!manifest) return;
    window.open(manifest.updateUrl, "_blank", "noopener,noreferrer");
  }

  return (
    <section className="mobile-content" aria-label="App Update Screen">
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
                App Updates
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Installed APK version, release notes &amp; compatibility policy
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void checkUpdates(true)}
            aria-label="Re-check app updates"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} className={checking ? "vm-spin" : undefined} />
          </button>
        </div>

        {notice && <MobileFeedbackBanner tone="info" message={notice} />}

        {loading || !manifest ? (
          <MobileStatusView
            kind="loading"
            title="Checking Release Version"
            description="Comparing installed package version with minimum supported version..."
          />
        ) : (
          <>
            <div
              className="mobile-card flex flex-col items-center gap-2.5 p-6 text-center"
              style={{
                borderColor:
                  manifest.status === "forced_update_required"
                    ? "rgba(244, 63, 94, 0.55)"
                    : manifest.status === "update_available"
                      ? "rgba(139, 92, 246, 0.55)"
                      : "rgba(16, 185, 129, 0.5)",
                background:
                  manifest.status === "forced_update_required"
                    ? "rgba(244, 63, 94, 0.1)"
                    : manifest.status === "update_available"
                      ? "rgba(139, 92, 246, 0.1)"
                      : "rgba(16, 185, 129, 0.08)",
              }}
            >
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-white/10">
                {manifest.status === "forced_update_required" ? (
                  <AlertTriangle size={28} className="text-rose-300" />
                ) : manifest.status === "update_available" ? (
                  <ArrowUpCircle size={28} className="text-violet-300" />
                ) : (
                  <CheckCircle2 size={28} className="text-emerald-300" />
                )}
              </div>

              <h2 className="text-base font-extrabold">
                {manifest.status === "forced_update_required"
                  ? "Required Minimum Version Update"
                  : manifest.status === "update_available"
                    ? `Update Available (v${manifest.latestVersion})`
                    : "Vignify Is Up to Date"}
              </h2>

              <p className="text-xs leading-relaxed opacity-85">
                Installed: <strong>v{manifest.installedVersion}</strong> ·
                Latest: <strong>v{manifest.latestVersion}</strong> · Minimum
                Required: <strong>v{manifest.minSupportedVersion}</strong>
              </p>

              {dismissedVersion === manifest.latestVersion &&
                manifest.status === "update_available" && (
                  <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-bold">
                    Reminder Snoozed
                  </span>
                )}
            </div>

            <MobileFeedbackBanner
              tone="info"
              message={
                manifest.sourceMode === "remote_manifest"
                  ? "Verified against live VITE_APP_UPDATE_MANIFEST_URL release feed."
                  : "Using installed APK / build metadata (configure VITE_APP_UPDATE_MANIFEST_URL for remote release enforcement)."
              }
            />

            <div
              className="mobile-card flex flex-col gap-2 p-4 text-xs"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="text-sm font-extrabold">What&apos;s Included</div>
              <ul className="list-disc space-y-1.5 pl-4 opacity-85">
                {manifest.releaseNotes.map((note) => (
                  <li key={note}>{note}</li>
                ))}
              </ul>
            </div>

            <div className="flex flex-col gap-2">
              <MobileButton
                variant="primary"
                fullWidth
                onClick={handleOpenReleasePage}
              >
                <ExternalLink size={15} />
                <span>
                  {manifest.status === "up_to_date"
                    ? "View Vignify Release Portal"
                    : `Update to v${manifest.latestVersion}`}
                </span>
              </MobileButton>

              {manifest.status === "update_available" && (
                <MobileButton
                  variant="secondary"
                  fullWidth
                  onClick={handleSkipOptionalUpdate}
                >
                  <span>Remind Me Later</span>
                </MobileButton>
              )}

              <MobileButton
                variant="ghost"
                fullWidth
                busy={checking}
                onClick={() => void checkUpdates(true)}
              >
                <RefreshCw size={15} />
                <span>Re-check Version</span>
              </MobileButton>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
