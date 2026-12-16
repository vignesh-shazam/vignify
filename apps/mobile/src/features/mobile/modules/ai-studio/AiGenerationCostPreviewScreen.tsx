import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Coins,
  Info,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  estimateAiGenerationCost,
  getAiTypeDescriptor,
  type AiDraftRequest,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import {
  getSavedAiQuota,
  getSavedAiSettings,
} from "../../core/services/aiStudioStorage";
import { submitAiGenerationJob } from "../../core/services/mobileAiStudioService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type AiGenerationCostPreviewScreenProps = {
  draft: AiDraftRequest;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenCreditsUsage: () => void;
  onOpenSettings: () => void;
  onJobQueued: (job: AiGenerationJob) => void;
};

export function AiGenerationCostPreviewScreen({
  draft,
  isAuthenticated,
  onBack,
  onRequireAuth,
  onOpenCreditsUsage,
  onOpenSettings,
  onJobQueued,
}: AiGenerationCostPreviewScreenProps) {
  const settings = getSavedAiSettings();
  const quota = getSavedAiQuota();
  const desc = getAiTypeDescriptor(draft.creationType);
  const estimate = estimateAiGenerationCost({
    creationType: draft.creationType,
    settings,
    quota,
    variationCount: draft.variationCount,
  });

  const [confirmedSpend, setConfirmedSpend] = useState(
    estimate.paidCreditsRequired === 0 || !settings.confirmBeforeCreditSpend,
  );
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning";
    message: string;
  } | null>(null);

  function handleStartGeneration() {
    if (submitting) return;
    if (!isAuthenticated) {
      onRequireAuth(
        "Sign in to queue AI generation jobs and reconcile your free quota.",
      );
      return;
    }
    if (!estimate.hasSufficientBalance) {
      setBanner({
        tone: "error",
        message: estimate.blockingReason || "Insufficient balance for this job.",
      });
      return;
    }
    if (estimate.paidCreditsRequired > 0 && !confirmedSpend) {
      setBanner({
        tone: "error",
        message: "Confirm credit deduction before submitting this paid priority job.",
      });
      return;
    }

    setSubmitting(true);
    setBanner(null);

    const res = submitAiGenerationJob({ draft, settings });
    if (!res.ok || !res.job) {
      setBanner({ tone: "error", message: res.message });
      setSubmitting(false);
      return;
    }

    setSubmitting(false);
    onJobQueued(res.job);
  }

  const freeNow = Math.max(0, quota.dailyFreeLimit - quota.freeQuotaUsedToday);

  return (
    <section className="mobile-content" aria-label="AI Generation Cost Preview">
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
              Generation Cost Preview
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Review quota impact before starting generation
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
          <div className="font-bold text-violet-300">{desc.label}</div>
          <p className="text-sm font-bold leading-snug">{draft.prompt}</p>
          <div style={{ color: "var(--mobile-muted)" }}>
            Format: {draft.aspectRatio} · Style: {draft.stylePreset} · Option:{" "}
            {draft.typeSpecificOption} · {draft.variationCount} variations
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Provider Adapter</span>
            <strong className="text-right">{estimate.providerLabel}</strong>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Estimated Units</span>
            <strong>{estimate.estimatedUnits} studio units</strong>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>
              Free Daily Quota Impact
            </span>
            <strong>
              {estimate.freeUnitsRequired}u ({freeNow} {"-> "}
              {estimate.freeQuotaRemainingAfter}u left)
            </strong>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>
              Paid Credits Charge
            </span>
            <strong className="inline-flex items-center gap-1">
              <Coins size={13} className="text-amber-400" />
              {estimate.paidCreditsRequired} credits ({estimate.creditsRemainingAfter}{" "}
              remaining)
            </strong>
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
            {estimate.uncertaintyNote}
          </span>
        </div>

        {!estimate.hasSufficientBalance && estimate.blockingReason && (
          <div
            className="mobile-card flex flex-col gap-2 p-3.5 text-xs"
            style={{
              borderColor: "rgba(244, 63, 94, 0.45)",
              background: "rgba(244, 63, 94, 0.10)",
            }}
          >
            <div className="flex items-center gap-2 font-bold text-rose-300">
              <ShieldAlert size={16} />
              <span>Quota / Balance Insufficient</span>
            </div>
            <p className="text-rose-200/80">{estimate.blockingReason}</p>
            <div className="flex gap-2">
              <MobileButton variant="secondary" onClick={onOpenSettings}>
                Switch Provider Tier
              </MobileButton>
              <MobileButton variant="secondary" onClick={onOpenCreditsUsage}>
                View Credits & Reset
              </MobileButton>
            </div>
          </div>
        )}

        {estimate.paidCreditsRequired > 0 && (
          <label className="flex items-start gap-2.5 text-xs">
            <input
              type="checkbox"
              checked={confirmedSpend}
              onChange={(e) => setConfirmedSpend(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-violet-500"
            />
            <span>
              Confirm consuming {estimate.paidCreditsRequired} paid credits (server
              auto-refunds on failed jobs).
            </span>
          </label>
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex gap-2">
          <MobileButton
            variant="primary"
            busy={submitting}
            disabled={submitting || !estimate.hasSufficientBalance}
            onClick={handleStartGeneration}
            className="flex-1"
          >
            {estimate.paidCreditsRequired > 0 ? (
              <CheckCircle2 size={16} />
            ) : (
              <Sparkles size={16} />
            )}
            <span>Confirm & Start Generation</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onBack}>
            <span>Edit Prompt</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
