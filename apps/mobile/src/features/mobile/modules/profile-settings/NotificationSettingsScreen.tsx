import { useState } from "react";
import { ArrowLeft, Bell, CheckCircle2, RotateCcw } from "lucide-react";
import type { NotificationPreferences } from "../../core/domain/profileSettingsModels";
import {
  resetNotificationSettings,
  updateNotificationSettings,
} from "../../core/services/mobileProfileSettingsService";
import { getSavedNotificationPreferences } from "../../core/services/profileSettingsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type NotificationSettingsScreenProps = {
  onBack: () => void;
};

const CHANNELS: {
  key: keyof Omit<
    NotificationPreferences,
    "quietHoursEnabled" | "quietStart" | "quietEnd"
  >;
  label: string;
  desc: string;
}[] = [
  {
    key: "creatorDrops",
    label: "Followed Creator Drops",
    desc: "New wallpapers, themes & packs from followed artists",
  },
  {
    key: "moderationUpdates",
    label: "Submission Moderation Alerts",
    desc: "Status changes when your uploads go live or need edits",
  },
  {
    key: "aiJobCompletion",
    label: "AI Studio Job Alerts",
    desc: "Notify when queued generations finish rendering",
  },
  {
    key: "collectionsActivity",
    label: "Collections & Downloads",
    desc: "Sync confirmations and offline pack notifications",
  },
  {
    key: "securityAlerts",
    label: "Account Security Alerts",
    desc: "Password changes, sign-ins and recovery notifications",
  },
  {
    key: "marketingDigest",
    label: "Weekly Featured Highlights",
    desc: "Optional curated pack roundups",
  },
];

export function NotificationSettingsScreen({
  onBack,
}: NotificationSettingsScreenProps) {
  const [prefs, setPrefs] = useState<NotificationPreferences>(() =>
    getSavedNotificationPreferences(),
  );
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  function handleSave() {
    const res = updateNotificationSettings(prefs);
    setBanner({
      tone: res.ok ? "success" : "error",
      message: res.message,
    });
  }

  function handleReset() {
    const defaults = resetNotificationSettings();
    setPrefs(defaults);
    setBanner({
      tone: "info",
      message: "Restored default notification preferences.",
    });
  }

  return (
    <section className="mobile-content" aria-label="Notification Settings">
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
                Notification Settings
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Alerts, channels & quiet hours
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset notification defaults"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Bell size={15} className="text-violet-400" />
            <span>Notification Channels</span>
          </div>

          {CHANNELS.map((ch) => (
            <label
              key={ch.key}
              className="flex items-center justify-between gap-3 border-b pb-2.5 last:border-b-0 last:pb-0"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <div className="min-w-0">
                <div className="text-xs font-bold">{ch.label}</div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {ch.desc}
                </div>
              </div>
              <input
                type="checkbox"
                checked={prefs[ch.key]}
                onChange={(e) =>
                  setPrefs((p) => ({ ...p, [ch.key]: e.target.checked }))
                }
                className="h-4 w-4 shrink-0 accent-violet-500"
              />
            </label>
          ))}
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex items-center justify-between gap-3 text-xs font-bold">
            <span>Enable Quiet Hours</span>
            <input
              type="checkbox"
              checked={prefs.quietHoursEnabled}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  quietHoursEnabled: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          {prefs.quietHoursEnabled && (
            <div className="grid grid-cols-2 gap-2.5 text-xs font-semibold">
              <label className="flex flex-col gap-1">
                <span>Start (HH:MM)</span>
                <input
                  type="time"
                  value={prefs.quietStart}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, quietStart: e.target.value }))
                  }
                  className="rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>
              <label className="flex flex-col gap-1">
                <span>End (HH:MM)</span>
                <input
                  type="time"
                  value={prefs.quietEnd}
                  onChange={(e) =>
                    setPrefs((p) => ({ ...p, quietEnd: e.target.value }))
                  }
                  className="rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>
            </div>
          )}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex gap-2">
          <MobileButton
            variant="primary"
            className="flex-1"
            onClick={handleSave}
          >
            <CheckCircle2 size={15} />
            <span>Save Notifications</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onBack}>
            <span>Cancel</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
