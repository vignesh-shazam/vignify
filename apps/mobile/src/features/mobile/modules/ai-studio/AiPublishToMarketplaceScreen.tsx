import { useState } from "react";
import { ArrowLeft, CheckCircle2, Info, ShieldAlert, Upload } from "lucide-react";
import {
  getAiTypeDescriptor,
  type AiGeneratedVariant,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import { submitCreatorDashboardUpload } from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { buildVariantFilterCss } from "./AiGenerationResultsScreen";

type AiPublishToMarketplaceScreenProps = {
  job: AiGenerationJob;
  variant: AiGeneratedVariant;
  userId?: string | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onPublishedToDashboard: () => void;
};

export function AiPublishToMarketplaceScreen({
  job,
  variant,
  userId = null,
  isAuthenticated,
  onBack,
  onRequireAuth,
  onPublishedToDashboard,
}: AiPublishToMarketplaceScreenProps) {
  const desc = getAiTypeDescriptor(job.creationType);
  const [title, setTitle] = useState(job.title);
  const [description, setDescription] = useState(
    `AI-assisted ${desc.shortLabel} crafted in Vignify AI Studio (${job.stylePreset}, ${job.aspectRatio}). Prompt: ${job.prompt}`,
  );
  const [isFree, setIsFree] = useState(true);
  const [priceInr, setPriceInr] = useState(49);
  const [confirmedOriginality, setConfirmedOriginality] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [published, setPublished] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "warning";
    message: string;
  } | null>(null);

  async function handlePublish() {
    if (submitting || published) return;
    if (!isAuthenticated) {
      onRequireAuth(
        "Sign in to publish your AI creation to the Vignify Marketplace.",
      );
      return;
    }
    if (!confirmedOriginality) {
      setBanner({
        tone: "error",
        message:
          "Please confirm AI disclosure and Vignify community safety compliance.",
      });
      return;
    }

    setSubmitting(true);
    setBanner(null);

    const res = await submitCreatorDashboardUpload({
      userId,
      input: {
        category: desc.creatorCategory,
        title: title.trim(),
        description: description.trim(),
        style: job.stylePreset || "Minimal",
        tags: ["AI Studio", job.stylePreset],
        isFree,
        priceInr: isFree ? 0 : priceInr,
      },
      saveAsDraft: false,
    });

    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSubmitting(false);
      return;
    }

    setPublished(true);
    setSubmitting(false);
    setBanner({
      tone: "success",
      message: `${res.message} Visible in Creator Dashboard -> My Published Content.`,
    });
  }

  return (
    <section className="mobile-content" aria-label="AI Publish to Marketplace">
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
              Publish to Marketplace
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Submit {desc.shortLabel} for creator review
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex items-center gap-3 p-3.5"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <img
            src={variant.previewDataUrl}
            alt={title}
            className="h-16 w-16 shrink-0 rounded-xl object-cover"
            style={{ filter: buildVariantFilterCss(variant.edits) }}
          />
          <div className="min-w-0 text-xs">
            <div className="truncate text-sm font-bold">{title}</div>
            <div style={{ color: "var(--mobile-muted)" }}>
              {desc.creatorCategory} · Seed {variant.seed}
            </div>
          </div>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Info size={16} className="mt-0.5 shrink-0 text-cyan-400" />
          <span style={{ color: "var(--mobile-muted)" }}>
            Submissions enter moderation review before appearing publicly on the
            storefront and never auto-publish without your explicit confirmation.
          </span>
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <label className="flex flex-col gap-1 text-xs font-semibold">
            <span>Public Listing Title</span>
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
            <span>Description</span>
            <textarea
              rows={3}
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              className="rounded-xl border px-3 py-2 text-xs outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface-strong)",
              }}
            />
          </label>

          <div className="flex flex-wrap items-center gap-2">
            <button
              type="button"
              onClick={() => setIsFree(true)}
              className={`mobile-pill ${isFree ? "mobile-pill-active" : ""}`}
            >
              Free Release
            </button>
            <button
              type="button"
              onClick={() => setIsFree(false)}
              className={`mobile-pill ${!isFree ? "mobile-pill-active" : ""}`}
            >
              Premium (INR)
            </button>
            {!isFree && (
              <input
                type="number"
                min={9}
                max={9999}
                value={priceInr}
                onChange={(e) => setPriceInr(Number(e.target.value) || 0)}
                aria-label="Listing price INR"
                className="w-24 rounded-xl border px-2.5 py-1.5 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            )}
          </div>

          <label className="flex items-start gap-2.5 text-xs">
            <input
              type="checkbox"
              checked={confirmedOriginality}
              onChange={(e) => setConfirmedOriginality(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-violet-500"
            />
            <span style={{ color: "var(--mobile-muted)" }}>
              I confirm this listing will be tagged as AI-assisted studio output
              and complies with Vignify content guidelines.
            </span>
          </label>
        </div>

        {!isAuthenticated && (
          <div className="flex items-center gap-2 rounded-xl border border-amber-400/40 bg-amber-500/10 p-3 text-xs text-amber-200">
            <ShieldAlert size={16} className="shrink-0" />
            <span>Sign in required to publish under your creator profile.</span>
          </div>
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {published ? (
          <MobileButton
            variant="primary"
            fullWidth
            onClick={onPublishedToDashboard}
          >
            <CheckCircle2 size={15} />
            <span>Open Creator Content Manager</span>
          </MobileButton>
        ) : (
          <MobileButton
            variant="primary"
            busy={submitting}
            disabled={submitting}
            fullWidth
            onClick={() => void handlePublish()}
          >
            <Upload size={15} />
            <span>Confirm & Submit Listing</span>
          </MobileButton>
        )}
      </div>
    </section>
  );
}
