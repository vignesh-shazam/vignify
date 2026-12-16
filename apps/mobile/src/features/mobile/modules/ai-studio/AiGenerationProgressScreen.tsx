import { useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  Loader2,
  RefreshCw,
  ShieldAlert,
  Sparkles,
  X,
} from "lucide-react";
import type { AiGenerationJob } from "../../core/domain/aiStudioModels";
import {
  getSavedAiJobs,
  getSavedAiSettings,
} from "../../core/services/aiStudioStorage";
import {
  advanceAiJobExecution,
  cancelAiJob,
  submitAiGenerationJob,
} from "../../core/services/mobileAiStudioService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type AiGenerationProgressScreenProps = {
  jobId: string;
  initialJob?: AiGenerationJob | null;
  onBack: () => void;
  onJobUpdated: (job: AiGenerationJob) => void;
  onOpenResults: (job: AiGenerationJob) => void;
};

const STEP_LABELS: Record<AiGenerationJob["status"], string> = {
  queued: "Step 1 of 3 · Queued in Studio pipeline",
  running: "Step 2 of 3 · Synthesizing variations",
  processing: "Step 3 of 3 · Finalizing preview & metadata",
  completed: "Completed · Outputs ready",
  failed: "Failed · Units refunded",
  canceled: "Canceled · Units refunded",
};

export function AiGenerationProgressScreen({
  jobId,
  initialJob = null,
  onBack,
  onJobUpdated,
  onOpenResults,
}: AiGenerationProgressScreenProps) {
  const [job, setJob] = useState<AiGenerationJob | null>(
    () =>
      initialJob ??
      getSavedAiJobs().find((j) => j.id === jobId) ??
      null,
  );
  const [elapsedSeconds, setElapsedSeconds] = useState(0);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  useEffect(() => {
    if (!job) return;
    if (
      job.status === "completed" ||
      job.status === "failed" ||
      job.status === "canceled"
    ) {
      return;
    }

    let cancelled = false;
    const elapsedInterval = window.setInterval(() => {
      setElapsedSeconds((s) => s + 1);
    }, 1000);

    const stepTimer = window.setTimeout(() => {
      void advanceAiJobExecution({
        job,
        settings: getSavedAiSettings(),
      }).then((nextJob) => {
        if (cancelled) return;
        setJob(nextJob);
        onJobUpdated(nextJob);
      });
    }, 550);

    return () => {
      cancelled = true;
      window.clearInterval(elapsedInterval);
      window.clearTimeout(stepTimer);
    };
  }, [job, onJobUpdated]);

  if (!job) {
    return (
      <section className="mobile-content" aria-label="AI Generation Progress">
        <div className="flex flex-col gap-4 pb-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <h1 className="text-xl font-extrabold">AI Job Progress</h1>
          </div>
          <MobileStatusView
            kind="empty"
            title="Job not found"
            description="Unable to locate this AI generation job in saved history."
            primaryActionLabel="Back"
            onPrimaryAction={onBack}
          />
        </div>
      </section>
    );
  }

  function handleCancel() {
    if (!job) return;
    const canceled = cancelAiJob(job);
    setJob(canceled);
    onJobUpdated(canceled);
    setBanner({
      tone: "warning",
      message: "Generation canceled and units refunded.",
    });
  }

  function handleRetry() {
    if (!job) return;
    const settings = getSavedAiSettings();
    const res = submitAiGenerationJob({
      draft: {
        creationType: job.creationType,
        prompt: job.prompt,
        negativePrompt: job.negativePrompt,
        aspectRatio: job.aspectRatio,
        stylePreset: job.stylePreset,
        typeSpecificOption: job.typeSpecificOption,
        variationCount: 4,
      },
      settings,
    });
    if (!res.ok || !res.job) {
      setBanner({ tone: "error", message: res.message });
      return;
    }
    setElapsedSeconds(0);
    setBanner({ tone: "info", message: "Retrying generation job..." });
    setJob(res.job);
    onJobUpdated(res.job);
  }

  const inProgress =
    job.status === "queued" ||
    job.status === "running" ||
    job.status === "processing";

  return (
    <section className="mobile-content" aria-label="AI Generation Progress">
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
              AI Generation Progress
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              {job.providerLabel}
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col items-center gap-3 p-6 text-center"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          {inProgress ? (
            <Loader2 size={42} className="vm-spin text-violet-400" />
          ) : job.status === "completed" ? (
            <CheckCircle2 size={42} className="text-emerald-400" />
          ) : (
            <ShieldAlert size={42} className="text-rose-400" />
          )}

          <div className="text-base font-extrabold">{STEP_LABELS[job.status]}</div>
          <p className="text-xs leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            Prompt: &ldquo;{job.prompt}&rdquo;
          </p>

          <div
            className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold"
            style={{ background: "var(--mobile-surface-strong)" }}
          >
            <Clock size={13} />
            <span>Elapsed: {elapsedSeconds}s · Persisted for resume</span>
          </div>

          {!job.supportsExactProgress && inProgress && (
            <p className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Discrete stage tracking active — adapter reports step transitions
              instead of artificial percentage bars.
            </p>
          )}

          {job.errorMessage && (
            <p className="text-xs font-semibold text-amber-300">
              {job.errorMessage}
            </p>
          )}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {inProgress && (
          <MobileButton variant="danger" fullWidth onClick={handleCancel}>
            <X size={16} />
            <span>Cancel Generation</span>
          </MobileButton>
        )}

        {job.status === "completed" && (
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenResults(job)}
          >
            <Sparkles size={16} />
            <span>View {job.variants.length} Generated Variations</span>
          </MobileButton>
        )}

        {(job.status === "failed" || job.status === "canceled") && (
          <MobileButton variant="primary" fullWidth onClick={handleRetry}>
            <RefreshCw size={16} />
            <span>Retry Generation</span>
          </MobileButton>
        )}
      </div>
    </section>
  );
}
