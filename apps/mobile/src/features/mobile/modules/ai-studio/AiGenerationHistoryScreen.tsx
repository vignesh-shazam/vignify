import { useMemo, useState } from "react";
import {
  ArrowLeft,
  RefreshCw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  AI_CREATION_TYPES,
  type AiCreationTypeId,
  type AiDraftRequest,
  type AiGenerationJob,
  type AiJobStatus,
} from "../../core/domain/aiStudioModels";
import {
  getSavedAiJobs,
  getSavedAiSettings,
} from "../../core/services/aiStudioStorage";
import {
  removeAiJobFromHistory,
  submitAiGenerationJob,
} from "../../core/services/mobileAiStudioService";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type AiGenerationHistoryScreenProps = {
  onBack: () => void;
  onStartNewCreation: () => void;
  onOpenJob: (job: AiGenerationJob) => void;
  onReusePrompt: (draft: AiDraftRequest) => void;
};

export function AiGenerationHistoryScreen({
  onBack,
  onStartNewCreation,
  onOpenJob,
  onReusePrompt,
}: AiGenerationHistoryScreenProps) {
  const [jobs, setJobs] = useState<AiGenerationJob[]>(() => getSavedAiJobs());
  const [typeFilter, setTypeFilter] = useState<"all" | AiCreationTypeId>("all");
  const [statusFilter, setStatusFilter] = useState<"all" | AiJobStatus>("all");
  const [query, setQuery] = useState("");
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "info";
    message: string;
  } | null>(null);

  const visibleJobs = useMemo(() => {
    const q = query.trim().toLowerCase();
    return jobs.filter((job) => {
      if (typeFilter !== "all" && job.creationType !== typeFilter) return false;
      if (statusFilter !== "all" && job.status !== statusFilter) return false;
      if (q) {
        const hay = `${job.title} ${job.prompt} ${job.stylePreset}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [jobs, query, statusFilter, typeFilter]);

  function handleRetryJob(job: AiGenerationJob) {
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
      settings: getSavedAiSettings(),
    });
    if (!res.ok || !res.job) {
      setBanner({ tone: "error", message: res.message });
      return;
    }
    setJobs(getSavedAiJobs());
    onOpenJob(res.job);
  }

  function handleDelete(jobId: string) {
    const next = removeAiJobFromHistory(jobId);
    setJobs(next);
    setBanner({ tone: "info", message: "Removed entry from AI generation history." });
  }

  return (
    <section className="mobile-content" aria-label="AI Generation History">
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
                AI Generation History
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {jobs.length} persisted studio jobs
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onStartNewCreation}
            className="inline-flex h-10 items-center gap-1 rounded-xl bg-violet-600 px-3 text-xs font-semibold text-white"
          >
            <Sparkles size={14} />
            <span>New</span>
          </button>
        </div>

        <div
          className="flex items-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Search
            size={16}
            className="shrink-0"
            style={{ color: "var(--mobile-muted)" }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search prompts or styles..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setTypeFilter("all")}
            className={`mobile-pill shrink-0 ${
              typeFilter === "all" ? "mobile-pill-active" : ""
            }`}
          >
            All Types
          </button>
          {AI_CREATION_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`mobile-pill shrink-0 ${
                typeFilter === t.id ? "mobile-pill-active" : ""
              }`}
            >
              {t.shortLabel}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "all", label: "All Status" },
              { id: "completed", label: "Completed" },
              { id: "queued", label: "Queued" },
              { id: "failed", label: "Failed" },
              { id: "canceled", label: "Canceled" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`mobile-pill shrink-0 ${
                statusFilter === s.id ? "mobile-pill-active" : ""
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {visibleJobs.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No AI generation records"
            description="Start creating wallpapers, themes, icons, widgets, controls, or audio in AI Studio."
            primaryActionLabel="Select Creation Type"
            onPrimaryAction={onStartNewCreation}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleJobs.map((job) => (
              <div
                key={job.id}
                className="mobile-card flex flex-col gap-2.5 p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <button
                  type="button"
                  onClick={() => onOpenJob(job)}
                  className="flex items-center gap-3 text-left"
                >
                  {job.variants[0] ? (
                    <img
                      src={job.variants[0].previewDataUrl}
                      alt={job.title}
                      className="h-14 w-14 shrink-0 rounded-xl object-cover"
                    />
                  ) : (
                    <div className="grid h-14 w-14 shrink-0 place-items-center rounded-xl bg-violet-500/20 text-violet-300">
                      <Sparkles size={18} />
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="truncate text-sm font-bold">
                        {job.title}
                      </span>
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                        {job.status}
                      </span>
                    </div>
                    <div
                      className="mt-0.5 line-clamp-2 text-xs"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {job.prompt}
                    </div>
                  </div>
                </button>

                <div
                  className="flex items-center justify-between border-t pt-2 text-xs"
                  style={{ borderColor: "var(--mobile-border)" }}
                >
                  <button
                    type="button"
                    onClick={() =>
                      onReusePrompt({
                        creationType: job.creationType,
                        prompt: job.prompt,
                        negativePrompt: job.negativePrompt,
                        aspectRatio: job.aspectRatio,
                        stylePreset: job.stylePreset,
                        typeSpecificOption: job.typeSpecificOption,
                        variationCount: 4,
                      })
                    }
                    className="font-semibold text-violet-400"
                  >
                    Reuse Prompt
                  </button>

                  <div className="flex items-center gap-3">
                    {(job.status === "failed" || job.status === "canceled") && (
                      <button
                        type="button"
                        onClick={() => handleRetryJob(job)}
                        className="inline-flex items-center gap-1 font-semibold text-cyan-400"
                      >
                        <RefreshCw size={12} />
                        Retry
                      </button>
                    )}
                    <button
                      type="button"
                      onClick={() => handleDelete(job.id)}
                      aria-label={`Delete ${job.title}`}
                      className="inline-flex items-center gap-1 font-semibold text-rose-400"
                    >
                      <Trash2 size={12} />
                      Remove
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
