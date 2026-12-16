import { useState } from "react";
import {
  ArrowLeft,
  FolderHeart,
  Palette,
  RefreshCw,
  ShieldCheck,
  Upload,
} from "lucide-react";
import {
  getAiTypeDescriptor,
  type AiGeneratedVariant,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { buildVariantFilterCss } from "./AiGenerationResultsScreen";

type AiPreviewScreenProps = {
  job: AiGenerationJob;
  variant: AiGeneratedVariant;
  onBack: () => void;
  onOpenEditStudio: (job: AiGenerationJob, variant: AiGeneratedVariant) => void;
  onOpenRefine: (job: AiGenerationJob) => void;
  onOpenSaveCollections: (
    job: AiGenerationJob,
    variant: AiGeneratedVariant,
  ) => void;
  onOpenPublishMarketplace: (
    job: AiGenerationJob,
    variant: AiGeneratedVariant,
  ) => void;
};

type StageView = "lock" | "home" | "card";

export function AiPreviewScreen({
  job,
  variant,
  onBack,
  onOpenEditStudio,
  onOpenRefine,
  onOpenSaveCollections,
  onOpenPublishMarketplace,
}: AiPreviewScreenProps) {
  const [stage, setStage] = useState<StageView>("lock");
  const desc = getAiTypeDescriptor(job.creationType);

  return (
    <section className="mobile-content" aria-label="AI Preview">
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
          <div className="min-w-0">
            <h1 className="truncate text-xl font-extrabold tracking-tight">
              AI Preview
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              {job.title} · {variant.label}
            </p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "lock", label: "Lock Screen" },
              { id: "home", label: "Home Grid" },
              { id: "card", label: "Storefront Card" },
            ] as const
          ).map((mode) => (
            <button
              key={mode.id}
              type="button"
              onClick={() => setStage(mode.id)}
              className={`mobile-pill shrink-0 ${
                stage === mode.id ? "mobile-pill-active" : ""
              }`}
            >
              {mode.label}
            </button>
          ))}
        </div>

        <div className="mx-auto w-full max-w-[290px]">
          <div
            className="relative h-[430px] overflow-hidden rounded-[2rem] border-4 shadow-2xl"
            style={{ borderColor: "#27273a" }}
          >
            <img
              src={variant.previewDataUrl}
              alt={job.title}
              className="h-full w-full object-cover"
              style={{ filter: buildVariantFilterCss(variant.edits) }}
            />
            {variant.edits?.tintHex && (
              <div
                className="pointer-events-none absolute inset-0 opacity-25"
                style={{ background: variant.edits.tintHex }}
              />
            )}

            {stage === "lock" && (
              <div className="absolute inset-0 flex flex-col items-center justify-between bg-black/25 px-5 py-8 text-white">
                <div className="text-center">
                  <div className="text-5xl font-extrabold tracking-tight">
                    10:08
                  </div>
                  <div className="mt-1 text-xs font-medium opacity-90">
                    AI Preview Stage · {desc.shortLabel}
                  </div>
                </div>
                <span className="rounded-full bg-black/65 px-3 py-1 text-[11px] font-semibold">
                  Seed {variant.seed}
                </span>
              </div>
            )}

            {stage === "home" && (
              <div className="absolute inset-0 flex flex-col justify-between bg-black/20 p-5">
                <div className="rounded-2xl bg-black/45 px-3 py-2 text-xs text-white backdrop-blur-md">
                  <div className="font-bold">{desc.shortLabel} Concept</div>
                  <div className="text-[11px] opacity-85">
                    {variant.metadataSummary}
                  </div>
                </div>
                <div className="grid grid-cols-4 gap-3 pb-2">
                  {[1, 2, 3, 4].map((slot) => (
                    <div
                      key={slot}
                      className="h-12 rounded-2xl border border-white/25 bg-white/15 backdrop-blur-md"
                    />
                  ))}
                </div>
              </div>
            )}

            {stage === "card" && (
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/75 to-transparent p-4 text-white">
                <span className="rounded-full bg-violet-500/80 px-2.5 py-0.5 text-[10px] font-bold">
                  AI Generated · {desc.shortLabel}
                </span>
                <div className="mt-1.5 text-base font-extrabold">{job.title}</div>
                <div className="text-xs text-slate-300">
                  {job.stylePreset} · {job.aspectRatio}
                </div>
              </div>
            )}
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-1.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-1.5 font-bold text-emerald-300">
            <ShieldCheck size={15} />
            AI Ownership & Licensing Notice
          </div>
          <p style={{ color: "var(--mobile-muted)" }}>
            Generated via {job.providerLabel} for {desc.outputFormatLabel}.
            Creator disclosures apply when published to the Vignify
            Marketplace.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenEditStudio(job, variant)}
          >
            <Palette size={15} />
            <span>Edit Studio</span>
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenRefine(job)}
          >
            <RefreshCw size={15} />
            <span>Refine Prompt</span>
          </MobileButton>
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenSaveCollections(job, variant)}
          >
            <FolderHeart size={15} />
            <span>Save Folder</span>
          </MobileButton>
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenPublishMarketplace(job, variant)}
          >
            <Upload size={15} />
            <span>Publish</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
