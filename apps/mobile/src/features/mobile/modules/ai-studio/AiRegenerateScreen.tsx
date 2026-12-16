import { useState } from "react";
import { ArrowLeft, RefreshCw, Sparkles } from "lucide-react";
import {
  validateAiRefineRequest,
  type AiDraftRequest,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import { saveAiDraft } from "../../core/services/aiStudioStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type AiRegenerateScreenProps = {
  parentJob: AiGenerationJob;
  onBack: () => void;
  onReviewRefinedCost: (draft: AiDraftRequest) => void;
};

const QUICK_DELTAS = [
  "more vivid neon lighting",
  "darker AMOLED true black background",
  "clean minimalist composition",
  "softer frosted glass reflection",
];

export function AiRegenerateScreen({
  parentJob,
  onBack,
  onReviewRefinedCost,
}: AiRegenerateScreenProps) {
  const [refineDelta, setRefineDelta] = useState("");
  const [strength, setStrength] = useState(0.55);
  const [variationCount, setVariationCount] = useState(4);
  const [banner, setBanner] = useState<{
    tone: "error" | "info";
    message: string;
  } | null>(null);

  function handleContinue() {
    const check = validateAiRefineRequest({
      parentPrompt: parentJob.prompt,
      refineDelta,
      refineStrength: strength,
    });
    if (!check.valid) {
      setBanner({
        tone: "error",
        message: check.error || "Invalid refine parameters.",
      });
      return;
    }

    const nextDraft: AiDraftRequest = {
      creationType: parentJob.creationType,
      prompt: check.combinedPrompt,
      negativePrompt: parentJob.negativePrompt,
      aspectRatio: parentJob.aspectRatio,
      stylePreset: parentJob.stylePreset,
      typeSpecificOption: parentJob.typeSpecificOption,
      variationCount,
      parentJobId: parentJob.id,
      refineStrength: strength,
    };

    saveAiDraft(nextDraft);
    onReviewRefinedCost(nextDraft);
  }

  return (
    <section className="mobile-content" aria-label="AI Regenerate / Refine">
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
              AI Regenerate / Refine
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Iterate on &ldquo;{parentJob.title}&rdquo;
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-2 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <span style={{ color: "var(--mobile-muted)" }}>Original Prompt</span>
          <p className="text-sm font-bold">{parentJob.prompt}</p>
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>What should change? (Refinement instruction)</span>
            <input
              type="text"
              value={refineDelta}
              onChange={(e) => setRefineDelta(e.target.value)}
              placeholder="e.g., brighter magenta sky glow, sharper horizon"
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_DELTAS.map((chip) => (
              <button
                key={chip}
                type="button"
                onClick={() => setRefineDelta(chip)}
                className="mobile-pill text-[11px]"
              >
                + {chip}
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>
              Variation Strength ({Math.round(strength * 100)}% deviation)
            </span>
            <input
              type="range"
              min={0.15}
              max={0.9}
              step={0.05}
              value={strength}
              onChange={(e) => setStrength(Number(e.target.value))}
              className="accent-violet-500"
            />
          </label>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Output Variations</span>
            <div className="flex gap-2">
              {[2, 4].map((c) => (
                <button
                  key={c}
                  type="button"
                  onClick={() => setVariationCount(c)}
                  className={`mobile-pill ${
                    variationCount === c ? "mobile-pill-active" : ""
                  }`}
                >
                  {c} Outputs
                </button>
              ))}
            </div>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <MobileButton variant="primary" fullWidth onClick={handleContinue}>
          <RefreshCw size={15} />
          <Sparkles size={15} />
          <span>Review Quota & Regenerate</span>
        </MobileButton>
      </div>
    </section>
  );
}
