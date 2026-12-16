import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Coins,
  History,
  Info,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Wand2,
} from "lucide-react";
import {
  AI_CREATION_TYPES,
  type AiCreationTypeId,
  type AiGenerationJob,
} from "../../core/domain/aiStudioModels";
import { getAiStudioOverview } from "../../core/services/mobileAiStudioService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type AiStudioDashboardScreenProps = {
  onBack: () => void;
  onSelectCreationTypeHub: () => void;
  onSelectTypeGenerator: (typeId: AiCreationTypeId) => void;
  onOpenPromptBuilder: () => void;
  onOpenAdvancedSettings: () => void;
  onOpenHistory: () => void;
  onOpenCreditsUsage: () => void;
  onOpenJob: (job: AiGenerationJob) => void;
};

export function AiStudioDashboardScreen({
  onBack,
  onSelectCreationTypeHub,
  onSelectTypeGenerator,
  onOpenPromptBuilder,
  onOpenAdvancedSettings,
  onOpenHistory,
  onOpenCreditsUsage,
  onOpenJob,
}: AiStudioDashboardScreenProps) {
  const [overview, setOverview] = useState(() => getAiStudioOverview());
  const [loading, setLoading] = useState(true);

  const reload = useCallback(() => {
    setLoading(true);
    setOverview(getAiStudioOverview());
    setLoading(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      reload();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [reload]);

  const freeRemaining = Math.max(
    0,
    overview.quota.dailyFreeLimit - overview.quota.freeQuotaUsedToday,
  );

  return (
    <section className="mobile-content" aria-label="AI Studio Dashboard">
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
                AI Creation Studio
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Free-tier synthesis & Android pack generator
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenAdvancedSettings}
              aria-label="AI Studio Settings"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <SlidersHorizontal size={16} />
            </button>
            <button
              type="button"
              onClick={reload}
              aria-label="Refresh AI Studio"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <RefreshCw size={16} />
            </button>
          </div>
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading AI Studio"
            description="Checking free quota, provider status, and recent jobs..."
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={onOpenCreditsUsage}
                className="mobile-card p-3.5 text-left"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <Sparkles size={14} className="text-violet-400" />
                  Free Quota Today
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {freeRemaining}/{overview.quota.dailyFreeLimit}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  Resets 00:00 UTC
                </div>
              </button>

              <button
                type="button"
                onClick={onOpenCreditsUsage}
                className="mobile-card p-3.5 text-left"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <Coins size={14} className="text-amber-400" />
                  Paid Credits
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {overview.quota.purchasedCreditsBalance}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  Tap for usage ledger
                </div>
              </button>
            </div>

            <div
              className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Info size={16} className="mt-0.5 shrink-0 text-cyan-400" />
              <div style={{ color: "var(--mobile-muted)" }}>
                <strong>
                  {overview.gatewayConfigured
                    ? "Vignify Server AI Gateway Connected"
                    : "Free Community Studio Mode"}
                </strong>{" "}
                · API keys never ship in this APK. Free-tier queues share daily
                rate limits and server storage caps separately from purchased
                credits.
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="primary"
                fullWidth
                onClick={onSelectCreationTypeHub}
              >
                <Sparkles size={15} />
                <span>Create New</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={onOpenPromptBuilder}
              >
                <Wand2 size={15} />
                <span>Prompt Builder</span>
              </MobileButton>
            </div>

            <div className="flex items-center justify-between pt-1">
              <h2 className="text-sm font-bold">Creation Studio Tools</h2>
              <button
                type="button"
                onClick={onSelectCreationTypeHub}
                className="text-xs font-semibold text-violet-400"
              >
                View All 7
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              {AI_CREATION_TYPES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectTypeGenerator(item.id)}
                  className="mobile-card flex flex-col gap-1.5 p-3 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-extrabold">
                      {item.shortLabel}
                    </span>
                    <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-300">
                      {item.freeQuotaUnitsCost}u Free
                    </span>
                  </div>
                  <p
                    className="line-clamp-2 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {item.description}
                  </p>
                </button>
              ))}
            </div>

            <div className="flex items-center justify-between pt-1">
              <h2 className="text-sm font-bold">
                Recent Jobs ({overview.jobs.length})
              </h2>
              <button
                type="button"
                onClick={onOpenHistory}
                className="inline-flex items-center gap-1 text-xs font-semibold text-violet-400"
              >
                <History size={13} />
                History
              </button>
            </div>

            {overview.jobs.length === 0 ? (
              <MobileStatusView
                kind="empty"
                title="No AI generations yet"
                description="Choose a creation type above to craft your first custom wallpaper, theme, icon set, widget, or sound."
                primaryActionLabel="Select Creation Type"
                onPrimaryAction={onSelectCreationTypeHub}
              />
            ) : (
              <div className="flex flex-col gap-2.5">
                {overview.jobs.slice(0, 4).map((job) => (
                  <button
                    key={job.id}
                    type="button"
                    onClick={() => onOpenJob(job)}
                    className="mobile-card flex items-center gap-3 p-3 text-left"
                    style={{
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }}
                  >
                    {job.variants[0] ? (
                      <img
                        src={job.variants[0].previewDataUrl}
                        alt={job.title}
                        className="h-12 w-12 shrink-0 rounded-xl object-cover"
                      />
                    ) : (
                      <div className="grid h-12 w-12 shrink-0 place-items-center rounded-xl bg-violet-500/20 text-violet-300">
                        <Sparkles size={18} />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <span className="truncate text-xs font-bold">
                          {job.title}
                        </span>
                        <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                          {job.status}
                        </span>
                      </div>
                      <div
                        className="mt-0.5 text-[11px]"
                        style={{ color: "var(--mobile-muted)" }}
                      >
                        {job.stylePreset} · {job.quotaUnitsCharged}u
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
