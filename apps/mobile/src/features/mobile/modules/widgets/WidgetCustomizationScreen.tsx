import { useState } from "react";
import { ArrowLeft, CheckCircle2, RotateCcw, Save, Sparkles } from "lucide-react";
import {
  WIDGET_ACCENT_HEX,
  createDefaultWidgetConfig,
  type WidgetAccentPalette,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
  type WidgetSizeId,
} from "../../core/domain/widgetModels";
import { saveWidgetConfiguration } from "../../core/services/mobileWidgetService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { WidgetLivePreviewCanvas } from "./WidgetLivePreviewCanvas";

type WidgetCustomizationScreenProps = {
  widget: WidgetDetailRecord;
  initialConfig: WidgetCustomizationConfig | null;
  onBack: () => void;
  onConfigSaved: (nextConfig: WidgetCustomizationConfig) => void;
  onOpenAddInstructions: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
};

const ACCENT_OPTIONS: readonly {
  id: WidgetAccentPalette;
  label: string;
}[] = [
  { id: "violet", label: "Violet" },
  { id: "cyan", label: "Cyan" },
  { id: "indigo", label: "Indigo" },
  { id: "purple", label: "Purple" },
  { id: "emerald", label: "Emerald" },
  { id: "rose", label: "Crimson" },
  { id: "sky", label: "Sky" },
  { id: "teal", label: "Teal" },
];

export function WidgetCustomizationScreen({
  widget,
  initialConfig,
  onBack,
  onConfigSaved,
  onOpenAddInstructions,
}: WidgetCustomizationScreenProps) {
  const [draft, setDraft] = useState<WidgetCustomizationConfig>(
    () => initialConfig ?? createDefaultWidgetConfig(widget),
  );
  const [saving, setSaving] = useState(false);
  const [feedback, setFeedback] = useState<{
    tone: "success" | "error";
    message: string;
  } | null>(null);

  const labelTooLong = draft.customLabel.trim().length > 32;

  async function handleSave() {
    setSaving(true);
    setFeedback(null);

    const res = await saveWidgetConfiguration({
      widget,
      config: draft,
    });

    setSaving(false);
    if (!res.ok) {
      setFeedback({ tone: "error", message: res.message });
      return;
    }

    setDraft(res.config);
    onConfigSaved(res.config);
    setFeedback({ tone: "success", message: res.message });
  }

  function handleReset() {
    const cleanDefault = createDefaultWidgetConfig(widget);
    setDraft(cleanDefault);
    setFeedback(null);
  }

  return (
    <section className="mobile-content" aria-label="Customize widget">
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
                Customize Widget
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {widget.title}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset widget defaults"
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

        <WidgetLivePreviewCanvas widget={widget} config={draft} interactive />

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
            <label
              htmlFor="widget-custom-label"
              className="flex items-center justify-between text-xs font-extrabold uppercase opacity-80"
            >
              <span>Widget Header Label</span>
              <span className={labelTooLong ? "text-rose-400" : undefined}>
                {draft.customLabel.trim().length}/32
              </span>
            </label>
            <input
              id="widget-custom-label"
              type="text"
              value={draft.customLabel}
              onChange={(e) =>
                setDraft((prev) => ({ ...prev, customLabel: e.target.value }))
              }
              placeholder="e.g. Vignify Studio"
              className="w-full rounded-xl border bg-transparent px-3 py-2.5 text-sm font-semibold"
              style={{
                borderColor: labelTooLong
                  ? "#fb7185"
                  : "var(--mobile-border)",
              }}
            />
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase opacity-80">
              Widget Grid Size
            </span>
            <div className="flex flex-wrap gap-2">
              {widget.supportedSizes.map((sizeOpt) => (
                <button
                  key={sizeOpt}
                  type="button"
                  onClick={() =>
                    setDraft((prev) => ({
                      ...prev,
                      size: sizeOpt as WidgetSizeId,
                    }))
                  }
                  className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold ${
                    draft.size === sizeOpt
                      ? "border-purple-400 bg-purple-600 text-white"
                      : ""
                  }`}
                  style={
                    draft.size === sizeOpt
                      ? undefined
                      : { borderColor: "var(--mobile-border)" }
                  }
                >
                  {sizeOpt}
                </button>
              ))}
            </div>
          </div>

          <div className="space-y-1.5">
            <span className="text-xs font-extrabold uppercase opacity-80">
              Accent Palette
            </span>
            <div className="grid grid-cols-4 gap-2">
              {ACCENT_OPTIONS.map((opt) => {
                const selected = draft.accent === opt.id;
                return (
                  <button
                    key={opt.id}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, accent: opt.id }))
                    }
                    className={`flex items-center gap-1.5 rounded-xl border px-2 py-2 text-[11px] font-bold ${
                      selected ? "border-white bg-white/10" : ""
                    }`}
                    style={
                      selected ? undefined : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    <span
                      className="h-3.5 w-3.5 shrink-0 rounded-full"
                      style={{ backgroundColor: WIDGET_ACCENT_HEX[opt.id] }}
                    />
                    <span className="truncate">{opt.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase opacity-80">
                Clock Format
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(["12h", "24h"] as const).map((fmt) => (
                  <button
                    key={fmt}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, timeFormat: fmt }))
                    }
                    className={`min-h-[36px] rounded-xl border text-xs font-bold ${
                      draft.timeFormat === fmt
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      draft.timeFormat === fmt
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {fmt.toUpperCase()}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-extrabold uppercase opacity-80">
                Temperature
              </span>
              <div className="grid grid-cols-2 gap-1.5">
                {(["C", "F"] as const).map((unit) => (
                  <button
                    key={unit}
                    type="button"
                    onClick={() =>
                      setDraft((prev) => ({ ...prev, temperatureUnit: unit }))
                    }
                    className={`min-h-[36px] rounded-xl border text-xs font-bold ${
                      draft.temperatureUnit === unit
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : ""
                    }`}
                    style={
                      draft.temperatureUnit === unit
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    °{unit}
                  </button>
                ))}
              </div>
            </div>
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Glass Opacity</span>
              <span>{draft.glassOpacityPercent}%</span>
            </div>
            <input
              type="range"
              min={20}
              max={100}
              value={draft.glassOpacityPercent}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  glassOpacityPercent: Number(e.target.value),
                }))
              }
              aria-label="Glass opacity percentage"
              className="w-full accent-purple-500"
            />
          </div>

          <div className="space-y-1">
            <div className="flex items-center justify-between text-xs font-bold">
              <span>Corner Radius</span>
              <span>{draft.cornerRadiusPx}px</span>
            </div>
            <input
              type="range"
              min={8}
              max={32}
              value={draft.cornerRadiusPx}
              onChange={(e) =>
                setDraft((prev) => ({
                  ...prev,
                  cornerRadiusPx: Number(e.target.value),
                }))
              }
              aria-label="Corner radius pixels"
              className="w-full accent-purple-500"
            />
          </div>

          <button
            type="button"
            onClick={() =>
              setDraft((prev) => ({
                ...prev,
                showSecondsOrSubtitle: !prev.showSecondsOrSubtitle,
              }))
            }
            className="flex w-full items-center justify-between rounded-xl border px-3 py-2.5 text-xs font-bold"
            style={{ borderColor: "var(--mobile-border)" }}
          >
            <span className="inline-flex items-center gap-2">
              <Sparkles size={14} className="text-purple-400" />
              Show Subtitle / Date Metadata
            </span>
            <span className="inline-flex items-center gap-1 text-emerald-400">
              <CheckCircle2 size={14} />
              {draft.showSecondsOrSubtitle ? "On" : "Hidden"}
            </span>
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            disabled={saving || labelTooLong}
            onClick={() => void handleSave()}
          >
            <Save size={16} />
            {saving ? "Saving..." : "Save Config"}
          </MobileButton>
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenAddInstructions(widget, draft)}
          >
            Add to Home
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
