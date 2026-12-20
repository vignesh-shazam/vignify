import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Bell,
  CheckCircle2,
  FolderCheck,
  RefreshCw,
  Settings2,
  ShieldCheck,
  Volume2,
} from "lucide-react";
import { openAndroidSystemControlPanel } from "@/lib/native-wallpaper";
import {
  inspectAndroidPermissionStates,
  type RuntimePermissionStatus,
} from "../../core/services/mobileSystemUtilityService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type PermissionRequestsScreenProps = {
  onBack: () => void;
  onOpenPrivacySettings: () => void;
};

export function PermissionRequestsScreen({
  onBack,
  onOpenPrivacySettings,
}: PermissionRequestsScreenProps) {
  const [permissions, setPermissions] = useState<RuntimePermissionStatus[]>([]);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    tone: "info" | "success" | "warning";
    message: string;
  } | null>(null);

  const loadPermissions = useCallback(async () => {
    setLoading(true);
    const list = await inspectAndroidPermissionStates();
    setPermissions(list);
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPermissions();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadPermissions]);

  async function handleAction(perm: RuntimePermissionStatus) {
    if (perm.id === "notifications") {
      if (
        typeof Notification !== "undefined" &&
        typeof Notification.requestPermission === "function"
      ) {
        try {
          const result = await Notification.requestPermission();
          setBanner({
            tone: result === "granted" ? "success" : "warning",
            message:
              result === "granted"
                ? "Notification permission enabled."
                : "Notifications remain off; you can always view alerts inside the Notifications tab.",
          });
          await loadPermissions();
          return;
        } catch {
          /* fall through cleanly */
        }
      }
      setBanner({
        tone: "info",
        message: "Use Android App Info -> Notifications to configure push alerts on native APK.",
      });
      return;
    }

    if (perm.id === "write_settings") {
      const res = await openAndroidSystemControlPanel("volume");
      setBanner({
        tone: res.opened ? "success" : "info",
        message: res.message,
      });
      return;
    }

    if (perm.id === "internet") {
      const res = await openAndroidSystemControlPanel("internet");
      setBanner({
        tone: res.opened ? "success" : "info",
        message: res.message,
      });
      return;
    }

    setBanner({
      tone: "info",
      message: `${perm.title}: ${perm.fallbackBehavior}`,
    });
  }

  function statusBadgeColor(status: RuntimePermissionStatus["status"]) {
    if (status === "granted") return "bg-emerald-500/20 text-emerald-300";
    if (status === "denied") return "bg-rose-500/20 text-rose-300";
    if (status === "intent_gated") return "bg-cyan-500/20 text-cyan-200";
    return "bg-amber-500/20 text-amber-300";
  }

  return (
    <section className="mobile-content" aria-label="Permission Requests">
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
                Permission Requests
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Least-privilege Android manifest permissions &amp; rationale
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadPermissions()}
            aria-label="Refresh permissions"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <MobileFeedbackBanner
          tone="info"
          message="Vignify minimizes Android permissions: no broad READ_MEDIA gallery permission is requested, and Android 10+ uses Scoped MediaStore automatically."
        />

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Inspecting Android Permissions"
            description="Checking runtime capabilities and Scoped Storage fallbacks..."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {permissions.map((perm) => (
              <div
                key={perm.id}
                className="mobile-card flex flex-col gap-2 p-4 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <div className="text-sm font-extrabold">{perm.title}</div>
                    <div
                      className="font-mono text-[10px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {perm.manifestName}
                    </div>
                  </div>
                  <span
                    className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${statusBadgeColor(
                      perm.status,
                    )}`}
                  >
                    {perm.statusLabel}
                  </span>
                </div>

                <p className="leading-relaxed opacity-90">{perm.rationale}</p>

                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <div>Scope: {perm.scopeLabel}</div>
                  <div>Compatibility: {perm.minMaxSdkNote}</div>
                  <div className="text-cyan-300">
                    Fallback: {perm.fallbackBehavior}
                  </div>
                </div>

                {(perm.id === "notifications" ||
                  perm.id === "write_settings" ||
                  perm.id === "internet") && (
                  <MobileButton
                    variant="secondary"
                    onClick={() => void handleAction(perm)}
                  >
                    {perm.id === "notifications" ? (
                      <Bell size={14} />
                    ) : perm.id === "write_settings" ? (
                      <Volume2 size={14} />
                    ) : (
                      <Settings2 size={14} />
                    )}
                    <span>
                      {perm.id === "notifications"
                        ? "Configure Alert Permission"
                        : perm.id === "write_settings"
                          ? "Open Android Sound Panel"
                          : "Open Android Internet Panel"}
                    </span>
                  </MobileButton>
                )}

                {perm.id === "write_external_storage" && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                    <FolderCheck size={13} />
                    <span>Scoped Pictures/Vignify write active</span>
                  </div>
                )}

                {perm.id === "set_wallpaper" && (
                  <div className="inline-flex items-center gap-1.5 text-[11px] font-bold text-emerald-300">
                    <CheckCircle2 size={13} />
                    <span>Direct WallpaperManager + Chooser ready</span>
                  </div>
                )}
              </div>
            ))}
          </div>
        )}

        <MobileButton variant="ghost" fullWidth onClick={onOpenPrivacySettings}>
          <ShieldCheck size={15} />
          <span>Open Privacy Settings</span>
        </MobileButton>
      </div>
    </section>
  );
}
