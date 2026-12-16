import { useState } from "react";
import { ArrowLeft, SlidersHorizontal, Smartphone, Volume2, Wifi } from "lucide-react";
import {
  createDefaultControlConfig,
  type ControlPackConfig,
  type ControlPackDetailRecord,
} from "../../core/domain/controlsModels";
import { openAndroidSystemControlPanel } from "@/lib/native-wallpaper";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { ControlCenterPreviewCanvas } from "./ControlCenterPreviewCanvas";

type ControlCenterPreviewScreenProps = {
  pack: ControlPackDetailRecord;
  config: ControlPackConfig | null;
  onBack: () => void;
  onOpenCustomize: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
  onOpenApply: (pack: ControlPackDetailRecord, config: ControlPackConfig) => void;
};

export function ControlCenterPreviewScreen({
  pack,
  config,
  onBack,
  onOpenCustomize,
  onOpenApply,
}: ControlCenterPreviewScreenProps) {
  const [draftConfig, setDraftConfig] = useState<ControlPackConfig>(
    () => config ?? createDefaultControlConfig(pack),
  );
  const [panelNotice, setPanelNotice] = useState<{
    tone: "success" | "warning";
    message: string;
  } | null>(null);

  async function handleTestSystemPanel(panel: "volume" | "internet" | "display") {
    const res = await openAndroidSystemControlPanel(panel);
    setPanelNotice({
      tone: res.opened ? "success" : "warning",
      message: res.message,
    });
  }

  return (
    <section
      className="mobile-content"
      aria-label="Interactive Control Center preview"
    >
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
                Control Center Preview
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {pack.title} · Tap tiles & sliders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() =>
              setDraftConfig((prev) => ({
                ...prev,
                tileColumns: prev.tileColumns === 4 ? 3 : 4,
              }))
            }
            className="min-h-[38px] rounded-xl border px-3 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            {draftConfig.tileColumns}-Col Grid
          </button>
        </div>

        <div
          className="space-y-3 rounded-[28px] border border-white/15 p-3.5 shadow-2xl"
          style={{
            background:
              "radial-gradient(circle at 20% 20%, rgba(34,211,238,0.28), transparent 55%), radial-gradient(circle at 80% 70%, rgba(168,85,247,0.32), transparent 55%), #07091b",
          }}
        >
          <div className="flex items-center justify-between px-1 text-[11px] font-bold text-white/80">
            <span>10:08 · Shade Simulation</span>
            <span>Wi-Fi · 5G · 84%</span>
          </div>

          <ControlCenterPreviewCanvas
            pack={pack}
            config={draftConfig}
            interactive
          />
        </div>

        {panelNotice && (
          <MobileFeedbackBanner
            tone={panelNotice.tone}
            message={panelNotice.message}
          />
        )}

        <div
          className="space-y-2 rounded-2xl border p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <strong className="block font-extrabold">
            Test Native Android System Panels
          </strong>
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => void handleTestSystemPanel("volume")}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 font-bold"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <Volume2 size={14} className="text-cyan-300" />
              Volume Panel
            </button>
            <button
              type="button"
              onClick={() => void handleTestSystemPanel("internet")}
              className="inline-flex min-h-[38px] items-center justify-center gap-1.5 rounded-xl border px-3 font-bold"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <Wifi size={14} className="text-purple-300" />
              Internet Panel
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenCustomize(pack, draftConfig)}
          >
            <SlidersHorizontal size={16} />
            Customize
          </MobileButton>
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenApply(pack, draftConfig)}
          >
            <Smartphone size={16} />
            Apply / Export
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
