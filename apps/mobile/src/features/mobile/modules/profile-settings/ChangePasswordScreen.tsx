import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Eye, EyeOff, KeyRound } from "lucide-react";
import { evaluatePasswordPolicy } from "../../core/domain/authValidation";
import { changeMyAccountPassword } from "../../core/services/mobileProfileSettingsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type ChangePasswordScreenProps = {
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenConnectedDevices: () => void;
};

export function ChangePasswordScreen({
  isAuthenticated,
  onBack,
  onRequireAuth,
  onOpenConnectedDevices,
}: ChangePasswordScreenProps) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [busy, setBusy] = useState(false);
  const [updated, setUpdated] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success";
    message: string;
  } | null>(null);

  const policy = useMemo(
    () => evaluatePasswordPolicy(newPassword, confirmPassword),
    [confirmPassword, newPassword],
  );

  async function handleSubmit() {
    if (busy) return;
    if (!isAuthenticated) {
      onRequireAuth("Sign in to update your Vignify account password.");
      return;
    }

    setBusy(true);
    setBanner(null);

    const res = await changeMyAccountPassword({
      newPassword,
      confirmPassword,
    });

    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setBusy(false);
      return;
    }

    setNewPassword("");
    setConfirmPassword("");
    setUpdated(true);
    setBanner({ tone: "success", message: res.message });
    setBusy(false);
  }

  return (
    <section className="mobile-content" aria-label="Change Password">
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
              Change Password
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Set a strong unique password for your account
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-3.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>New Password</span>
            <div className="flex items-center gap-2">
              <input
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="At least 8 characters"
                className="flex-1 rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
              <button
                type="button"
                onClick={() => setShowPassword((p) => !p)}
                aria-label={showPassword ? "Hide passwords" : "Show passwords"}
                className="grid h-10 w-10 place-items-center rounded-xl border"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              >
                {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Confirm New Password</span>
            <input
              type={showPassword ? "text" : "password"}
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              placeholder="Re-enter password"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <div className="flex flex-col gap-1 text-xs">
            <div className="flex items-center justify-between">
              <span style={{ color: "var(--mobile-muted)" }}>Strength</span>
              <span className="font-bold text-violet-300">
                {policy.scoreLabel || "Too Short"}
              </span>
            </div>
            {policy.checks.map((chk) => (
              <div
                key={chk.id}
                className={`flex items-center gap-1.5 ${
                  chk.valid ? "text-emerald-300" : "opacity-65"
                }`}
              >
                <CheckCircle2 size={13} />
                <span>{chk.label}</span>
              </div>
            ))}
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex gap-2">
          <MobileButton
            variant="primary"
            busy={busy}
            disabled={busy}
            className="flex-1"
            onClick={() => void handleSubmit()}
          >
            <KeyRound size={15} />
            <span>Update Password</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onBack}>
            <span>Cancel</span>
          </MobileButton>
        </div>

        {updated && (
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={onOpenConnectedDevices}
          >
            <span>Review Active Sessions</span>
          </MobileButton>
        )}
      </div>
    </section>
  );
}
