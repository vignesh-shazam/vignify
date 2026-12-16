import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  ChevronRight,
  KeyRound,
  LogOut,
  Shield,
  Smartphone,
  Trash2,
} from "lucide-react";
import type { SecurityPreferences } from "../../core/domain/profileSettingsModels";
import {
  revokeAllOtherDevices,
  updateSecuritySettings,
} from "../../core/services/mobileProfileSettingsService";
import { getSavedSecurityPreferences } from "../../core/services/profileSettingsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type SecuritySettingsScreenProps = {
  isAuthenticated: boolean;
  onBack: () => void;
  onOpenChangePassword: () => void;
  onOpenConnectedDevices: () => void;
  onOpenDeleteAccount: () => void;
  onSignedOutAll: () => void;
};

export function SecuritySettingsScreen({
  isAuthenticated,
  onBack,
  onOpenChangePassword,
  onOpenConnectedDevices,
  onOpenDeleteAccount,
  onSignedOutAll,
}: SecuritySettingsScreenProps) {
  const [prefs, setPrefs] = useState<SecurityPreferences>(() =>
    getSavedSecurityPreferences(),
  );
  const [confirmSignOutAll, setConfirmSignOutAll] = useState(false);
  const [busy, setBusy] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "error" | "warning";
    message: string;
  } | null>(null);

  function handleSave() {
    const res = updateSecuritySettings(prefs);
    setBanner({ tone: "success", message: res.message });
  }

  async function handleGlobalSignOut() {
    if (busy) return;
    setBusy(true);
    const res = await revokeAllOtherDevices();
    setBusy(false);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      return;
    }
    onSignedOutAll();
  }

  return (
    <section className="mobile-content" aria-label="Security Settings">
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
              Security Settings
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Credentials, app lock & active session governance
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-1.5 font-bold">
            <Shield size={15} className="text-emerald-400" />
            <span>Security Preferences</span>
          </div>

          <label className="flex items-center justify-between gap-3 font-semibold">
            <span>Require App Lock for Payout & Security screens</span>
            <input
              type="checkbox"
              checked={prefs.biometricAppLock}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, biometricAppLock: e.target.checked }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 font-semibold">
            <span>Notify on new sign-in or password updates</span>
            <input
              type="checkbox"
              checked={prefs.loginAlertsEnabled}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  loginAlertsEnabled: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          {prefs.lastPasswordChangeAt && (
            <div style={{ color: "var(--mobile-muted)" }}>
              Last password update:{" "}
              {new Date(prefs.lastPasswordChangeAt).toLocaleDateString()}
            </div>
          )}

          <MobileButton variant="primary" fullWidth onClick={handleSave}>
            <CheckCircle2 size={15} />
            <span>Save Security Preferences</span>
          </MobileButton>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex flex-col gap-2">
          <button
            type="button"
            onClick={onOpenChangePassword}
            className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold">
              <KeyRound size={17} className="text-violet-400" />
              Change Account Password
            </span>
            <ChevronRight size={17} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenConnectedDevices}
            className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold">
              <Smartphone size={17} className="text-cyan-400" />
              Manage Connected Devices
            </span>
            <ChevronRight size={17} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenDeleteAccount}
            className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
            style={{
              borderColor: "rgba(244, 63, 94, 0.35)",
              background: "rgba(244, 63, 94, 0.08)",
            }}
          >
            <span className="inline-flex items-center gap-2.5 text-sm font-bold text-rose-200">
              <Trash2 size={17} className="text-rose-400" />
              Delete Account
            </span>
            <ChevronRight size={17} className="text-rose-300" />
          </button>
        </div>

        {isAuthenticated &&
          (confirmSignOutAll ? (
            <div className="flex gap-2">
              <MobileButton
                variant="danger"
                busy={busy}
                disabled={busy}
                className="flex-1"
                onClick={() => void handleGlobalSignOut()}
              >
                <LogOut size={15} />
                <span>Confirm Global Sign-Out</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                onClick={() => setConfirmSignOutAll(false)}
              >
                <span>Cancel</span>
              </MobileButton>
            </div>
          ) : (
            <MobileButton
              variant="secondary"
              fullWidth
              onClick={() => setConfirmSignOutAll(true)}
            >
              <LogOut size={15} />
              <span>Sign Out All Active Sessions</span>
            </MobileButton>
          ))}
      </div>
    </section>
  );
}
