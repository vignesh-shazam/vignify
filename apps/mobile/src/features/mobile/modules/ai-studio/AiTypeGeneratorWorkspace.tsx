import { useState } from "react";
import {
  ArrowLeft,
  SlidersHorizontal,
  Sparkles,
  Trash2,
  Wand2,
} from "lucide-react";
import {
  AI_PROMPT_TEMPLATES,
  MAX_AI_PROMPT_LENGTH,
  getAiTypeDescriptor,
  validateAiStudioPrompt,
  type AiCreationTypeId,
  type AiDraftRequest,
} from "../../core/domain/aiStudioModels";
import {
  getSavedAiDraft,
  getSavedAiQuota,
  saveAiDraft,
} from "../../core/services/aiStudioStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

export type AiGeneratorScreenSharedProps = {
  externalPromptDraft?: AiDraftRequest | null;
  onBack: () => void;
  onOpenPromptBuilder: (draft: AiDraftRequest) => void;
  onOpenAdvancedSettings: () => void;
  onReviewCostAndGenerate: (draft: AiDraftRequest) => void;
};

type AiTypeGeneratorWorkspaceProps = AiGeneratorScreenSharedProps & {
  creationType: AiCreationTypeId;
};

function createInitialDraft(
  creationType: AiCreationTypeId,
  external?: AiDraftRequest | null,
): AiDraftRequest {
  const desc = getAiTypeDescriptor(creationType);
  if (external && external.creationType === creationType) {
    return external;
  }
  const saved = getSavedAiDraft();
  if (saved && saved.creationType === creationType) {
    return saved;
  }
  return {
    creationType,
    prompt: "",
    negativePrompt: "",
    aspectRatio: desc.defaultAspectRatio,
    stylePreset: desc.defaultStyle,
    typeSpecificOption: desc.defaultOption,
    variationCount: 4,
  };
}

export function AiTypeGeneratorWorkspace({
  creationType,
  externalPromptDraft = null,
  onBack,
  onOpenPromptBuilder,
  onOpenAdvancedSettings,
  onReviewCostAndGenerate,
}: AiTypeGeneratorWorkspaceProps) {
  const desc = getAiTypeDescriptor(creationType);
  const [draft, setDraft] = useState<AiDraftRequest>(() =>
    createInitialDraft(creationType, externalPromptDraft),
  );
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "info";
    message: string;
  } | null>(null);

  const quota = getSavedAiQuota();
  const freeRemaining = Math.max(
    0,
    quota.dailyFreeLimit - quota.freeQuotaUsedToday,
  );
  const templates = AI_PROMPT_TEMPLATES[creationType];

  function updateDraft(patch: Partial<AiDraftRequest>) {
    setDraft((prev) => {
      const next = { ...prev, ...patch };
      saveAiDraft(next);
      return next;
    });
  }

  function handleResetDraft() {
    saveAiDraft(null);
    setDraft({
      creationType,
      prompt: "",
      negativePrompt: "",
      aspectRatio: desc.defaultAspectRatio,
      stylePreset: desc.defaultStyle,
      typeSpecificOption: desc.defaultOption,
      variationCount: 4,
    });
    setBanner({ tone: "info", message: "Reset generator prompt and settings." });
  }

  function handleProceedToCost() {
    if (submitting) return;
    setSubmitting(true);
    setBanner(null);

    const check = validateAiStudioPrompt({
      prompt: draft.prompt,
      negativePrompt: draft.negativePrompt,
    });
    if (!check.valid) {
      saveAiDraft(draft);
      setBanner({
        tone: "error",
        message: check.error || "Enter a valid creation prompt.",
      });
      setSubmitting(false);
      return;
    }

    const cleanDraft: AiDraftRequest = {
      ...draft,
      prompt: check.cleanPrompt,
    };
    saveAiDraft(cleanDraft);
    setSubmitting(false);
    onReviewCostAndGenerate(cleanDraft);
  }

  return (
    <section className="mobile-content" aria-label={desc.label}>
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
                {desc.label}
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {desc.outputFormatLabel} · Free quota: {freeRemaining}/
                {quota.dailyFreeLimit}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onOpenAdvancedSettings}
            aria-label="AI Advanced Settings"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <SlidersHorizontal size={17} />
          </button>
        </div>

        <div className="vm-cosmic-hero relative overflow-hidden p-4 text-xs text-white">
          <img
            src="/images/live-wallpapers/digital-tunnel.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-36 object-cover opacity-50 [mask-image:linear-gradient(to_left,black_40%,transparent_100%)]"
          />
          <div className="relative z-10 max-w-[78%] space-y-1">
            <span className="inline-flex items-center gap-1 rounded-full border border-white/20 bg-white/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider">
              <Sparkles size={11} aria-hidden="true" />
              {desc.providerModelLabel}
            </span>
            <p className="text-white/90">{desc.description}</p>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="vm-cosmic-card flex flex-col gap-3 rounded-2xl p-4">
          <div className="flex items-center justify-between gap-2">
            <span className="text-xs font-bold">Describe Your Creation</span>
            <button
              type="button"
              onClick={() => onOpenPromptBuilder(draft)}
              className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400"
            >
              <Wand2 size={13} />
              Prompt Builder
            </button>
          </div>

          <textarea
            rows={3}
            maxLength={MAX_AI_PROMPT_LENGTH}
            value={draft.prompt}
            onChange={(e) => updateDraft({ prompt: e.target.value })}
            placeholder={`Describe your ${desc.shortLabel.toLowerCase()} (colors, mood, composition)...`}
            className="rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface-strong)",
            }}
          />

          <div
            className="flex items-center justify-between text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span>
              {draft.prompt.trim().length}/{MAX_AI_PROMPT_LENGTH} chars
            </span>
            <button
              type="button"
              onClick={handleResetDraft}
              className="inline-flex items-center gap-1 text-rose-400"
            >
              <Trash2 size={12} />
              Clear Draft
            </button>
          </div>

          <div className="flex gap-1.5 overflow-x-auto pb-1">
            {templates.map((tpl) => (
              <button
                key={tpl}
                type="button"
                onClick={() => updateDraft({ prompt: tpl })}
                className="mobile-pill shrink-0 text-[11px]"
              >
                + {tpl.slice(0, 28)}...
              </button>
            ))}
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Negative Prompt (optional exclusions)</span>
            <input
              type="text"
              value={draft.negativePrompt}
              onChange={(e) => updateDraft({ negativePrompt: e.target.value })}
              placeholder="e.g., blurry, watermark, text, noisy"
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>
        </div>

        <div className="vm-cosmic-card flex flex-col gap-3 rounded-2xl p-4">
          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Format / Aspect Ratio</span>
            <div className="grid grid-cols-3 gap-2">
              {desc.aspectRatios.map((ar) => {
                const selected = draft.aspectRatio === ar;
                const boxClass =
                  ar.startsWith("16") || ar.includes("x")
                    ? "h-4 w-6"
                    : ar.startsWith("1:1")
                      ? "h-5 w-5"
                      : "h-6 w-4";
                return (
                  <button
                    key={ar}
                    type="button"
                    onClick={() => updateDraft({ aspectRatio: ar })}
                    className={`vm-cosmic-pill flex flex-col items-center justify-center gap-1.5 rounded-2xl py-2.5 text-[11px] font-bold ${
                      selected ? "is-active" : ""
                    }`}
                  >
                    <span
                      className={`rounded border-2 ${boxClass} ${
                        selected ? "border-white bg-white/20" : "border-purple-300/60"
                      }`}
                      aria-hidden="true"
                    />
                    <span>{ar}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Visual / Audio Style Preset</span>
            <div className="flex flex-wrap gap-1.5">
              {desc.styles.map((style) => (
                <button
                  key={style}
                  type="button"
                  onClick={() => updateDraft({ stylePreset: style })}
                  className={`vm-cosmic-pill rounded-full px-3 py-1.5 text-[11px] font-bold ${
                    draft.stylePreset === style ? "is-active" : ""
                  }`}
                >
                  {style}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>{desc.optionLabel}</span>
            <div className="flex flex-wrap gap-1.5">
              {desc.options.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => updateDraft({ typeSpecificOption: opt })}
                  className={`mobile-pill ${
                    draft.typeSpecificOption === opt ? "mobile-pill-active" : ""
                  }`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Variations ({draft.variationCount})</span>
            <div className="flex gap-2">
              {[1, 2, 4].map((count) => (
                <button
                  key={count}
                  type="button"
                  onClick={() => updateDraft({ variationCount: count })}
                  className={`mobile-pill ${
                    draft.variationCount === count ? "mobile-pill-active" : ""
                  }`}
                >
                  {count} {count === 1 ? "Output" : "Outputs"}
                </button>
              ))}
            </div>
          </div>
        </div>

        <MobileButton
          variant="primary"
          fullWidth
          busy={submitting}
          disabled={submitting}
          onClick={handleProceedToCost}
        >
          <Sparkles size={16} />
          <span>Review Cost & Generate</span>
        </MobileButton>
      </div>
    </section>
  );
}
