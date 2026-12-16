import { useMemo, useState } from "react";
import { ArrowLeft, CheckCircle2, Wand2 } from "lucide-react";
import {
  AI_CREATION_TYPES,
  MAX_AI_PROMPT_LENGTH,
  getAiTypeDescriptor,
  validateAiStudioPrompt,
  type AiCreationTypeId,
  type AiDraftRequest,
} from "../../core/domain/aiStudioModels";
import { saveAiDraft } from "../../core/services/aiStudioStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type AiPromptBuilderScreenProps = {
  initialDraft?: AiDraftRequest | null;
  onBack: () => void;
  onApplyPromptDraft: (draft: AiDraftRequest) => void;
};

const LIGHTING_OPTIONS = [
  "Cyber Neon Rim",
  "Soft Frosted Glass",
  "Golden Twilight",
  "Deep AMOLED Contrast",
];

const PALETTE_OPTIONS = [
  "Violet & Cyan",
  "Emerald & Teal",
  "Obsidian Gold",
  "Pastel Dawn",
];

const QUALITY_OPTIONS = [
  "crisp 4K detail",
  "minimalist layout",
  "clean symmetry",
  "seamless edge glow",
];

export function AiPromptBuilderScreen({
  initialDraft = null,
  onBack,
  onApplyPromptDraft,
}: AiPromptBuilderScreenProps) {
  const [creationType, setCreationType] = useState<AiCreationTypeId>(
    initialDraft?.creationType ?? "wallpaper",
  );
  const [subject, setSubject] = useState(
    initialDraft?.prompt || "Floating crystal monolith above quiet mountain lake",
  );
  const [lighting, setLighting] = useState(LIGHTING_OPTIONS[0]);
  const [palette, setPalette] = useState(PALETTE_OPTIONS[0]);
  const [qualityTags, setQualityTags] = useState<string[]>([
    QUALITY_OPTIONS[0],
  ]);
  const [negativePrompt, setNegativePrompt] = useState(
    initialDraft?.negativePrompt || "blurry, watermark, low contrast, distorted text",
  );
  const [banner, setBanner] = useState<{
    tone: "error" | "success";
    message: string;
  } | null>(null);

  const composedPrompt = useMemo(() => {
    const parts = [
      subject.trim(),
      lighting,
      palette,
      ...qualityTags,
    ].filter(Boolean);
    return parts.join(", ").slice(0, MAX_AI_PROMPT_LENGTH);
  }, [lighting, palette, qualityTags, subject]);

  function toggleQualityTag(tag: string) {
    setQualityTags((prev) =>
      prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag],
    );
  }

  function handleApply() {
    const check = validateAiStudioPrompt({
      prompt: composedPrompt,
      negativePrompt,
    });
    if (!check.valid) {
      setBanner({
        tone: "error",
        message: check.error || "Invalid composed prompt.",
      });
      return;
    }

    const desc = getAiTypeDescriptor(creationType);
    const draft: AiDraftRequest = {
      creationType,
      prompt: check.cleanPrompt,
      negativePrompt: negativePrompt.trim(),
      aspectRatio:
        initialDraft?.creationType === creationType
          ? initialDraft.aspectRatio
          : desc.defaultAspectRatio,
      stylePreset:
        initialDraft?.creationType === creationType
          ? initialDraft.stylePreset
          : desc.defaultStyle,
      typeSpecificOption:
        initialDraft?.creationType === creationType
          ? initialDraft.typeSpecificOption
          : desc.defaultOption,
      variationCount: initialDraft?.variationCount ?? 4,
    };

    saveAiDraft(draft);
    onApplyPromptDraft(draft);
  }

  return (
    <section className="mobile-content" aria-label="AI Prompt Builder">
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
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">
              AI Prompt Builder
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Compose structured lighting, palette & negative filters
            </p>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {AI_CREATION_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setCreationType(t.id)}
              className={`mobile-pill shrink-0 ${
                creationType === t.id ? "mobile-pill-active" : ""
              }`}
            >
              {t.shortLabel}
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
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Core Subject / Concept</span>
            <input
              type="text"
              value={subject}
              onChange={(e) => setSubject(e.target.value)}
              placeholder="Describe the central subject..."
              className="rounded-xl border px-3 py-2 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Lighting Mood</span>
            <div className="flex flex-wrap gap-1.5">
              {LIGHTING_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setLighting(opt)}
                  className={`mobile-pill ${lighting === opt ? "mobile-pill-active" : ""}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Color Palette</span>
            <div className="flex flex-wrap gap-1.5">
              {PALETTE_OPTIONS.map((opt) => (
                <button
                  key={opt}
                  type="button"
                  onClick={() => setPalette(opt)}
                  className={`mobile-pill ${palette === opt ? "mobile-pill-active" : ""}`}
                >
                  {opt}
                </button>
              ))}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Detail Enhancers</span>
            <div className="flex flex-wrap gap-1.5">
              {QUALITY_OPTIONS.map((tag) => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => toggleQualityTag(tag)}
                  className={`mobile-pill ${
                    qualityTags.includes(tag) ? "mobile-pill-active" : ""
                  }`}
                >
                  {tag}
                </button>
              ))}
            </div>
          </div>

          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Negative Exclusions</span>
            <input
              type="text"
              value={negativePrompt}
              onChange={(e) => setNegativePrompt(e.target.value)}
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>
        </div>

        <div
          className="mobile-card flex flex-col gap-1.5 p-3.5 text-xs"
          style={{
            borderColor: "rgba(139, 92, 246, 0.45)",
            background: "rgba(139, 92, 246, 0.10)",
          }}
        >
          <div className="flex items-center justify-between font-bold">
            <span className="inline-flex items-center gap-1.5">
              <Wand2 size={14} className="text-violet-400" />
              Live Prompt Preview
            </span>
            <span>
              {composedPrompt.length}/{MAX_AI_PROMPT_LENGTH}
            </span>
          </div>
          <p className="leading-relaxed">{composedPrompt}</p>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <MobileButton variant="primary" fullWidth onClick={handleApply}>
          <CheckCircle2 size={16} />
          <span>Use Prompt in {getAiTypeDescriptor(creationType).shortLabel}</span>
        </MobileButton>
      </div>
    </section>
  );
}
