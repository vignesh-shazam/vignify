import { useState } from "react";
import {
  ArrowLeft,
  Download,
  Eye,
  FolderHeart,
  Info,
  Palette,
  RefreshCw,
  Upload,
} from "lucide-react";
import type {
  AiEditAdjustments,
  AiGeneratedVariant,
  AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type AiGenerationResultsScreenProps = {
  job: AiGenerationJob;
  onBack: () => void;
  onOpenPreview: (job: AiGenerationJob, variant: AiGeneratedVariant) => void;
  onOpenRefine: (job: AiGenerationJob) => void;
  onOpenEditStudio: (job: AiGenerationJob, variant: AiGeneratedVariant) => void;
  onOpenSaveCollections: (
    job: AiGenerationJob,
    variant: AiGeneratedVariant,
  ) => void;
  onOpenPublishMarketplace: (
    job: AiGenerationJob,
    variant: AiGeneratedVariant,
  ) => void;
};

export function buildVariantFilterCss(edits?: AiEditAdjustments): string {
  if (!edits) return "none";
  return `brightness(${edits.brightnessPct}%) contrast(${edits.contrastPct}%) saturate(${edits.saturationPct}%) blur(${edits.blurPx}px)`;
}

export function AiGenerationResultsScreen({
  job,
  onBack,
  onOpenPreview,
  onOpenRefine,
  onOpenEditStudio,
  onOpenSaveCollections,
  onOpenPublishMarketplace,
}: AiGenerationResultsScreenProps) {
  const [selectedId, setSelectedId] = useState(
    job.selectedVariantId || job.variants[0]?.id || "",
  );
  const [banner, setBanner] = useState<{
    tone: "success" | "info";
    message: string;
  } | null>(null);

  const activeVariant =
    job.variants.find((v) => v.id === selectedId) ?? job.variants[0] ?? null;

  function handleDownloadVariant() {
    if (!activeVariant) return;
    try {
      const link = document.createElement("a");
      link.href = activeVariant.previewDataUrl;
      link.download = `vignify-ai-${job.creationType}-${activeVariant.seed}.svg`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      setBanner({
        tone: "success",
        message: `Downloaded ${activeVariant.label} (${activeVariant.seed}).`,
      });
    } catch {
      setBanner({
        tone: "info",
        message: "Saved export preview ready inside device viewer.",
      });
    }
  }

  return (
    <section className="mobile-content" aria-label="AI Generation Results">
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
            <div className="min-w-0">
              <h1 className="truncate text-xl font-extrabold tracking-tight">
                AI Generation Results
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {job.stylePreset} · {job.variants.length} variations
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => onOpenRefine(job)}
            className="inline-flex h-10 items-center gap-1 rounded-xl border px-3 text-xs font-semibold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={14} />
            <span>Refine</span>
          </button>
        </div>

        {!activeVariant ? (
          <MobileStatusView
            kind="empty"
            title="No variations generated"
            description="Retry or refine the prompt to generate outputs."
            primaryActionLabel="Refine Prompt"
            onPrimaryAction={() => onOpenRefine(job)}
          />
        ) : (
          <>
            <div
              className="mobile-card relative overflow-hidden p-0"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="relative h-72 w-full overflow-hidden">
                <img
                  src={activeVariant.previewDataUrl}
                  alt={activeVariant.label}
                  className="h-full w-full object-cover"
                  style={{ filter: buildVariantFilterCss(activeVariant.edits) }}
                />
                {activeVariant.edits?.tintHex && (
                  <div
                    className="pointer-events-none absolute inset-0 opacity-25"
                    style={{ background: activeVariant.edits.tintHex }}
                  />
                )}
              </div>
              <div className="p-3.5 text-xs">
                <div className="flex items-center justify-between">
                  <span className="text-sm font-extrabold">
                    {activeVariant.label} · Seed {activeVariant.seed}
                  </span>
                  <button
                    type="button"
                    onClick={() => onOpenPreview(job, activeVariant)}
                    className="inline-flex items-center gap-1 font-bold text-violet-400"
                  >
                    <Eye size={14} />
                    Full Preview
                  </button>
                </div>
                <div
                  className="mt-1"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {activeVariant.metadataSummary}
                </div>
              </div>
            </div>

            {job.variants.length > 1 && (
              <div className="grid grid-cols-4 gap-2">
                {job.variants.map((variant) => {
                  const selected = variant.id === activeVariant.id;
                  return (
                    <button
                      key={variant.id}
                      type="button"
                      onClick={() => setSelectedId(variant.id)}
                      className="overflow-hidden rounded-xl border-2"
                      style={{
                        borderColor: selected
                          ? "#8b5cf6"
                          : "var(--mobile-border)",
                      }}
                    >
                      <img
                        src={variant.previewDataUrl}
                        alt={variant.label}
                        className="h-20 w-full object-cover"
                        style={{ filter: buildVariantFilterCss(variant.edits) }}
                      />
                    </button>
                  );
                })}
              </div>
            )}

            <div
              className="mobile-card flex items-start gap-2 p-3 text-[11px]"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Info size={14} className="mt-0.5 shrink-0 text-cyan-400" />
              <span style={{ color: "var(--mobile-muted)" }}>
                Usage: {job.quotaUnitsCharged} free units · {job.creditsCharged}{" "}
                credits ({job.executionMode.replaceAll("_", " ")}). Outputs
                remain private until you explicitly publish.
              </span>
            </div>

            {banner && (
              <MobileFeedbackBanner
                tone={banner.tone}
                message={banner.message}
              />
            )}

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="primary"
                fullWidth
                onClick={() => onOpenPreview(job, activeVariant)}
              >
                <Eye size={15} />
                <span>Stage Preview</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => onOpenEditStudio(job, activeVariant)}
              >
                <Palette size={15} />
                <span>Edit Studio</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => onOpenSaveCollections(job, activeVariant)}
              >
                <FolderHeart size={15} />
                <span>Save Collection</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={handleDownloadVariant}
              >
                <Download size={15} />
                <span>Download File</span>
              </MobileButton>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => onOpenRefine(job)}
              >
                <RefreshCw size={15} />
                <span>Refine / Regenerate</span>
              </MobileButton>
              <MobileButton
                variant="primary"
                fullWidth
                onClick={() => onOpenPublishMarketplace(job, activeVariant)}
              >
                <Upload size={15} />
                <span>Publish Market</span>
              </MobileButton>
            </div>
          </>
        )}
      </div>
    </section>
  );
}
