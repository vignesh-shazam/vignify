import { useState } from "react";
import { ArrowLeft, CheckCircle2, Lock, Trash2 } from "lucide-react";
import type {
  PrivacyPreferences,
  ProfileVisibility,
} from "../../core/domain/profileSettingsModels";
import {
  clearLocalActivityCaches,
  updatePrivacySettings,
} from "../../core/services/mobileProfileSettingsService";
import { getSavedPrivacyPreferences } from "../../core/services/profileSettingsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type PrivacySettingsScreenProps = {
  onBack: () => void;
};

const VISIBILITY_OPTIONS: {
  id: ProfileVisibility;
  label: string;
  desc: string;
}[] = [
  {
    id: "public",
    label: "Public",
    desc: "Anyone on Vignify can view your profile and public collections.",
  },
  {
    id: "followers_only",
    label: "Followers Only",
    desc: "Restrict activity feed metadata to approved followers.",
  },
  {
    id: "private",
    label: "Private",
    desc: "Hide profile collections and activity statistics from public search.",
  },
];

export function PrivacySettingsScreen({ onBack }: PrivacySettingsScreenProps) {
  const [prefs, setPrefs] = useState<PrivacyPreferences>(() =>
    getSavedPrivacyPreferences(),
  );
  const [confirmClearCache, setConfirmClearCache] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "success" | "info" | "warning";
    message: string;
  } | null>(null);

  function handleSave() {
    const res = updatePrivacySettings(prefs);
    setBanner({ tone: "success", message: res.message });
  }

  function handleClearHistory() {
    const res = clearLocalActivityCaches();
    setConfirmClearCache(false);
    setBanner({ tone: "info", message: res.message });
  }

  return (
    <section className="mobile-content" aria-label="Privacy Settings">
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
              Privacy Settings
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Visibility, personalization & history cleanup
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-2.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Lock size={15} className="text-violet-400" />
            <span>Profile Visibility</span>
          </div>

          {VISIBILITY_OPTIONS.map((opt) => {
            const active = prefs.profileVisibility === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                onClick={() =>
                  setPrefs((p) => ({ ...p, profileVisibility: opt.id }))
                }
                className="rounded-xl border p-3 text-left"
                style={{
                  borderColor: active ? "#8b5cf6" : "var(--mobile-border)",
                  background: active
                    ? "rgba(139, 92, 246, 0.14)"
                    : "var(--mobile-surface-strong)",
                }}
              >
                <div className="text-xs font-extrabold">{opt.label}</div>
                <div
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {opt.desc}
                </div>
              </button>
            );
          })}
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex items-center justify-between gap-3 font-semibold">
            <span>Show liked & saved activity counters</span>
            <input
              type="checkbox"
              checked={prefs.showSavedActivity}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, showSavedActivity: e.target.checked }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 font-semibold">
            <span>Display download counts on public profile</span>
            <input
              type="checkbox"
              checked={prefs.showDownloadCounts}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  showDownloadCounts: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 font-semibold">
            <span>Personalized Explore feed recommendations</span>
            <input
              type="checkbox"
              checked={prefs.allowPersonalizedFeed}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  allowPersonalizedFeed: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 font-semibold">
            <span>Anonymous diagnostic telemetry opt-in</span>
            <input
              type="checkbox"
              checked={prefs.crashTelemetryOptIn}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  crashTelemetryOptIn: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>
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
            <span>Save Privacy Settings</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onBack}>
            <span>Cancel</span>
          </MobileButton>
        </div>

        {confirmClearCache ? (
          <div className="flex gap-2">
            <MobileButton
              variant="danger"
              className="flex-1"
              onClick={handleClearHistory}
            >
              <Trash2 size={15} />
              <span>Confirm Clear History</span>
            </MobileButton>
            <MobileButton
              variant="secondary"
              onClick={() => setConfirmClearCache(false)}
            >
              <span>Keep</span>
            </MobileButton>
          </div>
        ) : (
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => setConfirmClearCache(true)}
          >
            <Trash2 size={15} />
            <span>Clear Recent Search History</span>
          </MobileButton>
        )}
      </div>
    </section>
  );
}
