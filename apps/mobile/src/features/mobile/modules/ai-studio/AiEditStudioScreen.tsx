import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FolderHeart,
  RotateCcw,
  Upload,
} from "lucide-react";
import {
  DEFAULT_AI_EDIT_ADJUSTMENTS,
  type AiEditAdjustments,
  type AiGeneratedVariant,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import { applyVariantEditsToJob } from "../../core/services/mobileAiStudioService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { buildVariantFilterCss } from "./AiGenerationResultsScreen";

type AiEditStudioScreenProps = {
  job: AiGenerationJob;
  variant: AiGeneratedVariant;
  onBack: () => void;
  onJobUpdated: (job: AiGenerationJob) => void;
  onOpenSaveCollections: (
    job: AiGenerationJob,
    variant: AiGeneratedVariant,
  ) => void;
  onOpenPublishMarketplace: (
    job: AiGenerationJob,
    variant: AiGeneratedVariant,
  ) => void;
};

const TINT_OPTIONS = [
  { hex: "", label: "None" },
  { hex: "#8b5cf6", label: "Violet" },
  { hex: "#06b6d4", label: "Cyan" },
  { hex: "#ec4899", label: "Magenta" },
  { hex: "#10b981", label: "Emerald" },
];

export function AiEditStudioScreen({
  job,
  variant,
  onBack,
  onJobUpdated,
  onOpenSaveCollections,
  onOpenPublishMarketplace,
}: AiEditStudioScreenProps) {
  const [title, setTitle] = useState(job.title);
  const [edits, setEdits] = useState<AiEditAdjustments>(
    variant.edits ?? DEFAULT_AI_EDIT_ADJUSTMENTS,
  );
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  function handleSaveEdits(): { job: AiGenerationJob; variant: AiGeneratedVariant } | null {
    if (title.trim().length < 2 || title.trim().length > 80) {
      setBanner({
        tone: "error",
        message: "Title must be between 2 and 80 characters.",
      });
      return null;
    }

    const updatedJob = applyVariantEditsToJob({
      job,
      variantId: variant.id,
      title,
      edits,
    });
    const updatedVariant =
      updatedJob.variants.find((v) => v.id === variant.id) ?? {
        ...variant,
        edits,
      };
    onJobUpdated(updatedJob);
    setBanner({
      tone: "success",
      message: "Applied non-destructive visual edits cleanly.",
    });
    return { job: updatedJob, variant: updatedVariant };
  }

  function handleReset() {
    setEdits(DEFAULT_AI_EDIT_ADJUSTMENTS);
    setBanner({ tone: "info", message: "Reset adjustments to original render." });
  }

  return (
    <section className="mobile-content" aria-label="AI Edit Studio">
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
                AI Edit Studio
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Tune color grading, blur & title
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset edits"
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
          className="mobile-card relative h-56 overflow-hidden p-0"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <img
            src={variant.previewDataUrl}
            alt={title}
            className="h-full w-full object-cover"
            style={{ filter: buildVariantFilterCss(edits) }}
          />
          {edits.tintHex && (
            <div
              className="pointer-events-none absolute inset-0 opacity-25"
              style={{ background: edits.tintHex }}
            />
          )}
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Creation Title</span>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Brightness ({edits.brightnessPct}%)</span>
            <input
              type="range"
              min={70}
              max={130}
              value={edits.brightnessPct}
              onChange={(e) =>
                setEdits((p) => ({ ...p, brightnessPct: Number(e.target.value) }))
              }
              className="accent-violet-500"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Contrast ({edits.contrastPct}%)</span>
            <input
              type="range"
              min={70}
              max={130}
              value={edits.contrastPct}
              onChange={(e) =>
                setEdits((p) => ({ ...p, contrastPct: Number(e.target.value) }))
              }
              className="accent-violet-500"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Saturation ({edits.saturationPct}%)</span>
            <input
              type="range"
              min={50}
              max={150}
              value={edits.saturationPct}
              onChange={(e) =>
                setEdits((p) => ({ ...p, saturationPct: Number(e.target.value) }))
              }
              className="accent-violet-500"
            />
          </label>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Backdrop Soft Blur ({edits.blurPx}px)</span>
            <input
              type="range"
              min={0}
              max={16}
              value={edits.blurPx}
              onChange={(e) =>
                setEdits((p) => ({ ...p, blurPx: Number(e.target.value) }))
              }
              className="accent-violet-500"
            />
          </label>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Accent Tint</span>
            <div className="flex flex-wrap gap-1.5">
              {TINT_OPTIONS.map((opt) => (
                <button
                  key={opt.label}
                  type="button"
                  onClick={() => setEdits((p) => ({ ...p, tintHex: opt.hex }))}
                  className={`mobile-pill ${
                    edits.tintHex === opt.hex ? "mobile-pill-active" : ""
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <MobileButton variant="primary" fullWidth onClick={handleSaveEdits}>
          <CheckCircle2 size={15} />
          <span>Save Edited Variant</span>
        </MobileButton>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => {
              const saved = handleSaveEdits();
              if (saved) onOpenSaveCollections(saved.job, saved.variant);
            }}
          >
            <FolderHeart size={15} />
            <span>Save Collection</span>
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => {
              const saved = handleSaveEdits();
              if (saved) onOpenPublishMarketplace(saved.job, saved.variant);
            }}
          >
            <Upload size={15} />
            <span>Publish Market</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
