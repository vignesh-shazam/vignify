import { useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, Save } from "lucide-react";
import {
  AVAILABLE_CONTROL_TILES,
  createDefaultControlConfig,
  type ControlPackConfig,
  type ControlPackDetailRecord,
  type ControlShapeId,
} from "../../core/domain/controlsModels";
import { saveControlPackConfiguration } from "../../core/services/mobileControlsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { ControlCenterPreviewCanvas } from "./ControlCenterPreviewCanvas";

type ControlCustomizationScreenProps = {
  pack: ControlPackDetailRecord;
  initialConfig: ControlPackConfig | null;
  onBack: () => void;
  onConfigSaved: (nextConfig: ControlPackConfig) => void;
  onOpenApply: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
};

const ACCENT_SWATCHES = [
  "#22d3ee",
  "#c084fc",
  "#818cf8",
  "#34d399",
  "#fb7185",
  "#f59e0b",
] as const;

export function ControlCustomizationScreen({
  pack,
  initialConfig,
  onBack,
  onConfigSaved,
  onOpenApply,
}: ControlCustomizationScreenProps) {
  const [draft, setDraft] = useState<ControlPackConfig>(
    () => initialConfig ?? createDefaultControlConfig(pack),
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  function toggleTile(tile: string) {
    setDraft((prev) => {
      const exists = prev.enabledTiles.includes(tile);
      const nextTiles = exists
        ? prev.enabledTiles.filter((t) => t !== tile)
        : [...prev.enabledTiles, tile];
      return { ...prev, enabledTiles: nextTiles };
    });
  }

  async function handleSave() {
    setSaving(true);
    setFeedback(null);
    const res = await saveControlPackConfiguration(draft);
    setSaving(false);

    if (!res.ok) {
      // Preserve draft inputs cleanly on validation/storage error
      setFeedback({ tone: "error", message: res.message });
      return;
    }

    setDraft(res.config);
    onConfigSaved(res.config);
    setFeedback({ tone: "success", message: res.message });
  }

  function handleResetDefaults() {
    setDraft(createDefaultControlConfig(pack));
    setFeedback(null);
  }

  return (
    <section className="mobile-content" aria-label="Customize control pack">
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
              <h1 className="text-lg font-extrabold tracking-tight">
                Customize Controls
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {pack.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetDefaults}
            aria-label="Reset control defaults"
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RotateCcw size={14} />
            <span>Reset</span>
          </button>
        </div>

        <ControlCenterPreviewCanvas
          pack={pack}
          config={draft}
          interactive
        />

        {feedback && (
          <MobileFeedbackBanner
            tone={feedback.tone}
            message={feedback.message}
          />
        )}

        <div
          className="space-y-4 rounded-2xl border p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase opacity-80">
              Tile Shape
            </span>
            <div className="grid grid-cols-4 gap-1.5">
              {(["Rounded", "Pill", "Square", "Circle"] as const).map(
                (shapeOpt) => (
                  <button
                    key={shapeOpt}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({
                        ...prev,
                        shape: shapeOpt as ControlShapeId,
                      }))
                    }
                    className={`min-h-[36px] rounded-xl border text-[11px] font-bold ${
                      draft.shape === shapeOpt
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      draft.shape === shapeOpt
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {shapeOpt}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase opacity-80">
              Accent Glow Color ({draft.accentHex})
            </span>
            <div className="flex flex-wrap items-center gap-2">
              {ACCENT_SWATCHES.map((hex) => (
                <button
                  key={hex}
                  type="button"
                  aria-label={`Select accent ${hex}`}
                  onClick={() =>
                    setDraft((prev) => ({ ...prev, accentHex: hex }))
                  }
                  className={`h-8 w-8 rounded-full border-2 ${
                    draft.accentHex.toLowerCase() === hex
                      ? "scale-110 border-white"
                      : "border-transparent"
                  }`}
                  style={{ backgroundColor: hex }}
                />
              ))}
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Blur & Panel Density</span>
              <span>{draft.blurIntensityPercent}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={draft.blurIntensityPercent}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  blurIntensityPercent: Number(e.target.value),
                }))
              }
              aria-label="Blur intensity percentage"
              className="w-full accent-purple-500"
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase opacity-80">
              Quick Tiles ({draft.enabledTiles.length}/8 selected · min 2)
            </span>
            <div className="grid grid-cols-2 gap-1.5">
              {AVAILABLE_CONTROL_TILES.map((tile) => {
                const enabled = draft.enabledTiles.includes(tile);
                return (
                  <button
                    key={tile}
                    type="button"
                    onClick={() => toggleTile(tile)}
                    className={`flex items-center justify-between rounded-xl border px-3 py-2 text-xs font-bold ${
                      enabled
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : ""
                    }`}
                    style={
                      enabled ? undefined : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    <span>{tile}</span>
                    {enabled && <CheckCircle2 size={14} />}
                  </button>
                );
              })}
            </div>
          </div>

          <div className="space-y-2">
            {(
              [
                { key: "showMediaCard", label: "Show Compact Media Card" },
                {
                  key: "showBrightnessSlider",
                  label: "Show Brightness Slider",
                },
                { key: "showVolumeSlider", label: "Show Media Volume Slider" },
              ] as const
            ).map(({ key, label }) => (
              <button
                key={key}
                type="button"
                onClick={() =>
                  setDraft((prev) => ({ ...prev, [key]: !prev[key] }))
                }
                className="flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold"
                style={{ borderColor: "var(--mobile-border)" }}
              >
                <span>{label}</span>
                <span
                  className={
                    draft[key] ? "text-emerald-400" : "opacity-60"
                  }
                >
                  {draft[key] ? "Enabled" : "Hidden"}
                </span>
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            disabled={saving}
            onClick={() => void handleSave()}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Config"}
          </MobileButton>
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenApply(pack, draft)}
          >
            Apply / Reset
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
