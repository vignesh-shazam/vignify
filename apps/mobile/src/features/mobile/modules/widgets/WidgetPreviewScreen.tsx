import { useState } from "react";
import { ArrowLeft, SlidersHorizontal, Sparkles, Smartphone } from "lucide-react";
import {
  createDefaultWidgetConfig,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
  type WidgetSizeId,
} from "../../core/domain/widgetModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { WidgetLivePreviewCanvas } from "./WidgetLivePreviewCanvas";

type WidgetPreviewScreenProps = {
  widget: WidgetDetailRecord;
  config: WidgetCustomizationConfig | null;
  onBack: () => void;
  onOpenCustomize: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
  onOpenAddInstructions: (
    detail: WidgetDetailRecord,
    config: WidgetCustomizationConfig,
  ) => void;
};

const BACKDROPS = [
  {
    id: "aurora",
    label: "Aurora Night",
    background:
      "radial-gradient(circle at 20% 20%, rgba(168,85,247,0.45), transparent 55%), radial-gradient(circle at 80% 70%, rgba(34,211,238,0.35), transparent 50%), #07091b",
  },
  {
    id: "amoled",
    label: "AMOLED Pure",
    background: "#020308",
  },
  {
    id: "crimson",
    label: "Crimson Dusk",
    background:
      "radial-gradient(circle at 30% 25%, rgba(244,63,94,0.42), transparent 52%), #110716",
  },
  {
    id: "daylight",
    label: "Soft Daylight",
    background:
      "linear-gradient(135deg, #312e81 0%, #4c1d95 48%, #0f172a 100%)",
  },
] as const;

export function WidgetPreviewScreen({
  widget,
  config,
  onBack,
  onOpenCustomize,
  onOpenAddInstructions,
}: WidgetPreviewScreenProps) {
  const [draftConfig, setDraftConfig] = useState<WidgetCustomizationConfig>(
    () => config ?? createDefaultWidgetConfig(widget),
  );
  const [backdropId, setBackdropId] = useState<string>("aurora");
  const [gridDensity, setGridDensity] = useState<"4x5" | "5x6">("4x5");

  const activeBackdrop =
    BACKDROPS.find((b) => b.id === backdropId) ?? BACKDROPS[0];

  const handleSelectSize = (nextSize: WidgetSizeId) => {
    setDraftConfig((prev) => ({ ...prev, size: nextSize }));
  };

  return (
    <section className="mobile-content" aria-label="Widget home-screen preview">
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
                Widget Preview
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {widget.title} · {draftConfig.size}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setGridDensity((prev) => (prev === "4x5" ? "5x6" : "4x5"))
            }
            className="inline-flex min-h-[38px] items-center gap-1 rounded-xl border px-3 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <Smartphone size={14} />
            <span>Grid {gridDensity}</span>
          </button>
        </div>

        <div
          className="flex flex-col gap-3 rounded-[28px] border border-white/15 p-4 shadow-xl"
          style={{ background: activeBackdrop.background }}
        >
          <div className="flex items-center justify-between text-[11px] font-bold text-white/75">
            <span>Android Home Mockup</span>
            <span>Interactive Preview</span>
          </div>

          <div className="mx-auto w-full max-w-[360px] py-2">
            <WidgetLivePreviewCanvas
              widget={widget}
              config={draftConfig}
              interactive
            />
          </div>

          <div
            className={`grid gap-2.5 pt-2 ${
              gridDensity === "5x6" ? "grid-cols-5" : "grid-cols-4"
            }`}
          >
            {Array.from({ length: gridDensity === "5x6" ? 5 : 4 }).map(
              (_, idx) => (
                <div
                  key={idx}
                  className="mx-auto grid h-11 w-11 place-items-center rounded-2xl border border-white/15 bg-white/10 text-[10px] font-bold text-white/70"
                >
                  <Sparkles size={14} />
                </div>
              ),
            )}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-extrabold tracking-wide uppercase opacity-75">
            Size Variants
          </span>
          <div className="flex flex-wrap gap-2">
            {widget.supportedSizes.map((sizeOpt) => {
              const active = draftConfig.size === sizeOpt;
              return (
                <button
                  key={sizeOpt}
                  type="button"
                  onClick={() => handleSelectSize(sizeOpt)}
                  className={`min-h-[38px] rounded-xl border px-3.5 text-xs font-bold ${
                    active ? "border-purple-400 bg-purple-600 text-white" : ""
                  }`}
                  style={
                    active
                      ? undefined
                      : {
                          borderColor: "var(--mobile-border)",
                          background: "var(--mobile-surface)",
                        }
                  }
                >
                  {sizeOpt}
                </button>
              );
            })}
          </div>
        </div>

        <div className="space-y-2">
          <span className="text-xs font-extrabold tracking-wide uppercase opacity-75">
            Wallpaper Backdrop Test
          </span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {BACKDROPS.map((bg) => (
              <button
                key={bg.id}
                type="button"
                onClick={() => setBackdropId(bg.id)}
                className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
                  backdropId === bg.id
                    ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                    : ""
                }`}
                style={
                  backdropId === bg.id
                    ? undefined
                    : {
                        borderColor: "var(--mobile-border)",
                        background: "var(--mobile-surface)",
                      }
                }
              >
                {bg.label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5 pt-1">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenCustomize(widget, draftConfig)}
          >
            <SlidersHorizontal size={16} />
            Customize
          </MobileButton>
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenAddInstructions(widget, draftConfig)}
          >
            Add to Home
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
