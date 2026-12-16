import { useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, ShieldCheck } from "lucide-react";
import {
  DEFAULT_AI_ADVANCED_SETTINGS,
  type AiAdvancedSettings,
  type AiProviderTier,
  type AiQualityPreset,
} from "../../core/domain/aiStudioModels";
import { getSavedAiSettings } from "../../core/services/aiStudioStorage";
import { saveAiStudioSettings } from "../../core/services/mobileAiStudioService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type AiAdvancedSettingsScreenProps = {
  onBack: () => void;
};

const TIER_OPTIONS: { id: AiProviderTier; label: string; desc: string }[] = [
  {
    id: "free_community",
    label: "Free Community Tier",
    desc: "Daily free quota units with shared queue & zero credit charge.",
  },
  {
    id: "free_edge_gateway",
    label: "Vignify Server Gateway",
    desc: "Routes generation via Vignify HTTPS backend (requires deployed proxy).",
  },
  {
    id: "credit_priority",
    label: "Paid Credit Priority",
    desc: "Uses purchased credits balance instead of daily free quota.",
  },
];

export function AiAdvancedSettingsScreen({
  onBack,
}: AiAdvancedSettingsScreenProps) {
  const [settings, setSettings] = useState<AiAdvancedSettings>(() =>
    getSavedAiSettings(),
  );
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  function handleSave() {
    const res = saveAiStudioSettings(settings);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      return;
    }
    setBanner({ tone: "success", message: res.message });
  }

  function handleReset() {
    setSettings(DEFAULT_AI_ADVANCED_SETTINGS);
    saveAiStudioSettings(DEFAULT_AI_ADVANCED_SETTINGS);
    setBanner({ tone: "info", message: "Restored default AI Studio settings." });
  }

  return (
    <section className="mobile-content" aria-label="AI Advanced Settings">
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
                AI Advanced Settings
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Provider routing, seed determinism & credit guards
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset defaults"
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
          className="mobile-card flex flex-col gap-2.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <span className="text-xs font-bold">Provider Tier</span>
          {TIER_OPTIONS.map((tier) => (
            <button
              key={tier.id}
              type="button"
              onClick={() =>
                setSettings((p) => ({ ...p, providerTier: tier.id }))
              }
              className="rounded-xl border p-3 text-left"
              style={{
                borderColor:
                  settings.providerTier === tier.id
                    ? "#8b5cf6"
                    : "var(--mobile-border)",
                background:
                  settings.providerTier === tier.id
                    ? "rgba(139, 92, 246, 0.14)"
                    : "var(--mobile-surface-strong)",
              }}
            >
              <div className="text-xs font-extrabold">{tier.label}</div>
              <div
                className="mt-0.5 text-[11px]"
                style={{ color: "var(--mobile-muted)" }}
              >
                {tier.desc}
              </div>
            </button>
          ))}
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Quality Preset</span>
            <div className="flex gap-2">
              {(["fast", "balanced", "ultra"] as AiQualityPreset[]).map((q) => (
                <button
                  key={q}
                  type="button"
                  onClick={() => setSettings((p) => ({ ...p, qualityPreset: q }))}
                  className={`mobile-pill capitalize ${
                    settings.qualityPreset === q ? "mobile-pill-active" : ""
                  }`}
                >
                  {q}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Guidance Strength ({settings.guidanceScale})</span>
            <input
              type="range"
              min={3}
              max={15}
              step={0.5}
              value={settings.guidanceScale}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  guidanceScale: Number(e.target.value),
                }))
              }
              className="accent-violet-500"
            />
          </label>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Seed Behavior</span>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setSettings((p) => ({ ...p, seedMode: "random" }))}
                className={`mobile-pill ${
                  settings.seedMode === "random" ? "mobile-pill-active" : ""
                }`}
              >
                Random Seed
              </button>
              <button
                type="button"
                onClick={() => setSettings((p) => ({ ...p, seedMode: "locked" }))}
                className={`mobile-pill ${
                  settings.seedMode === "locked" ? "mobile-pill-active" : ""
                }`}
              >
                Lock Seed
              </button>
            </div>
            {settings.seedMode === "locked" && (
              <input
                type="number"
                min={1}
                max={999999999}
                value={settings.lockedSeed}
                onChange={(e) =>
                  setSettings((p) => ({
                    ...p,
                    lockedSeed: Number(e.target.value) || 0,
                  }))
                }
                aria-label="Locked numeric seed"
                className="rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            )}
          </div>

          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="inline-flex items-center gap-1.5 font-semibold">
              <ShieldCheck size={15} className="text-emerald-400" />
              Strict Community Safety Filter
            </span>
            <input
              type="checkbox"
              checked={settings.strictSafetyFilter}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  strictSafetyFilter: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold">
              Require confirmation before spending paid credits
            </span>
            <input
              type="checkbox"
              checked={settings.confirmBeforeCreditSpend}
              onChange={(e) =>
                setSettings((p) => ({
                  ...p,
                  confirmBeforeCreditSpend: e.target.checked,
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
          <MobileButton variant="primary" onClick={handleSave} className="flex-1">
            <CheckCircle2 size={15} />
            <span>Save Preferences</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onBack}>
            <span>Cancel</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
