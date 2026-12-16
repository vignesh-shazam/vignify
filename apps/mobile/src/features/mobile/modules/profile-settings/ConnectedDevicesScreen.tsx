import { useCallback, useEffect, useState } from "react";
import type { Session } from "@supabase/supabase-js";
import { ArrowLeft, Info, LogOut, RefreshCw, Smartphone } from "lucide-react";
import type { ConnectedDeviceSession } from "../../core/domain/profileSettingsModels";
import {
  fetchConnectedDeviceSessions,
  revokeAllOtherDevices,
} from "../../core/services/mobileProfileSettingsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type ConnectedDevicesScreenProps = {
  session: Session | null;
  onBack: () => void;
  onSignedOutAll: () => void;
};

export function ConnectedDevicesScreen({
  session,
  onBack,
  onSignedOutAll,
}: ConnectedDevicesScreenProps) {
  const [devices, setDevices] = useState<ConnectedDeviceSession[]>([]);
  const [confirmGlobal, setConfirmGlobal] = useState(false);
  const [loading, setLoading] = useState(true);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  const loadDevices = useCallback(() => {
    setLoading(true);
    setDevices(fetchConnectedDeviceSessions(session));
    setLoading(false);
  }, [session]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadDevices();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDevices]);

  async function handleSignOutAll() {
    if (busy) return;
    setBusy(true);
    setBanner(null);
    const res = await revokeAllOtherDevices();
    setBusy(false);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      return;
    }
    onSignedOutAll();
  }

  return (
    <section className="mobile-content" aria-label="Connected Devices">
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
                Connected Devices
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Active sessions & global sign-out
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadDevices}
            aria-label="Refresh connected devices"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Info size={15} className="mt-0.5 shrink-0 text-cyan-400" />
          <span style={{ color: "var(--mobile-muted)" }}>
            Supabase client sessions verify the current device token directly. Use
            Global Sign-Out below to invalidate refresh tokens across all other
            logged-in devices.
          </span>
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Checking Active Sessions"
            description="Inspecting current session metadata..."
          />
        ) : devices.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No connected devices"
            description="Sign in to track active devices."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {devices.map((dev) => (
              <div
                key={dev.id}
                className="mobile-card flex items-start gap-3 p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/15 text-violet-300">
                  <Smartphone size={18} />
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="truncate text-sm font-bold">
                      {dev.deviceLabel}
                    </span>
                    {dev.isCurrentDevice && (
                      <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-[10px] font-bold text-emerald-300">
                        This Device
                      </span>
                    )}
                  </div>
                  <div
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {dev.platform} · {dev.locationHint}
                  </div>
                  <div
                    className="mt-0.5 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    Last checked:{" "}
                    {new Date(dev.lastActiveAt).toLocaleTimeString()}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {session &&
          (confirmGlobal ? (
            <div className="flex gap-2">
              <MobileButton
                variant="danger"
                busy={busy}
                disabled={busy}
                className="flex-1"
                onClick={() => void handleSignOutAll()}
              >
                <LogOut size={15} />
                <span>Confirm Global Sign-Out</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                onClick={() => setConfirmGlobal(false)}
              >
                <span>Cancel</span>
              </MobileButton>
            </div>
          ) : (
            <MobileButton
              variant="danger"
              fullWidth
              onClick={() => setConfirmGlobal(true)}
            >
              <LogOut size={15} />
              <span>Sign Out All Devices</span>
            </MobileButton>
          ))}
      </div>
    </section>
  );
}
