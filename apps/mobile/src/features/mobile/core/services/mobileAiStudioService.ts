import { createMobileSupabaseClient } from "@/lib/supabase";
import {
  DEFAULT_AI_EDIT_ADJUSTMENTS,
  estimateAiGenerationCost,
  getAiTypeDescriptor,
  validateAiAdvancedSettings,
  validateAiStudioPrompt,
  type AiAdvancedSettings,
  type AiCreationTypeId,
  type AiDraftRequest,
  type AiEditAdjustments,
  type AiGeneratedVariant,
  type AiGenerationJob,
  type AiQuotaLedgerState,
  type AiUsageLedgerEntry,
} from "../domain/aiStudioModels";
import {
  deleteAiJobById,
  getSavedAiJobs,
  getSavedAiQuota,
  getSavedAiSettings,
  saveAiDraft,
  saveAiQuota,
  saveAiSettings,
  upsertAiJob,
} from "./aiStudioStorage";

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function hashSeed(text: string): number {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) {
    h ^= text.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return Math.abs(h);
}

const PALETTE_SETS: readonly [string, string, string][] = [
  ["#1e1b4b", "#7c3aed", "#ec4899"],
  ["#082f49", "#0284c7", "#22d3ee"],
  ["#022c22", "#059669", "#34d399"],
  ["#2e1065", "#9333ea", "#f43f5e"],
  ["#0f172a", "#4f46e5", "#38bdf8"],
];

function escapeXml(raw: string): string {
  return raw
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&apos;");
}

function buildProceduralSvgPreview(params: {
  creationType: AiCreationTypeId;
  prompt: string;
  stylePreset: string;
  palette: readonly [string, string, string];
  seed: number;
}): string {
  const [c1, c2, c3] = params.palette;
  const cx1 = 90 + (params.seed % 140);
  const cy1 = 140 + (params.seed % 210);
  const cx2 = 220 + ((params.seed >> 3) % 120);
  const cy2 = 340 + ((params.seed >> 5) % 180);
  const badge = escapeXml(getAiTypeDescriptor(params.creationType).shortLabel);
  const label = escapeXml(params.prompt.slice(0, 34));

  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="420" height="720" viewBox="0 0 420 720">
    <defs>
      <linearGradient id="bg" x1="0" y1="0" x2="1" y2="1">
        <stop offset="0%" stop-color="${c1}"/>
        <stop offset="55%" stop-color="${c2}"/>
        <stop offset="100%" stop-color="${c3}"/>
      </linearGradient>
      <radialGradient id="orb1" cx="50%" cy="50%" r="50%">
        <stop offset="0%" stop-color="${c3}" stop-opacity="0.72"/>
        <stop offset="100%" stop-color="${c3}" stop-opacity="0"/>
      </radialGradient>
    </defs>
    <rect width="420" height="720" fill="url(#bg)"/>
    <circle cx="${cx1}" cy="${cy1}" r="160" fill="url(#orb1)"/>
    <circle cx="${cx2}" cy="${cy2}" r="185" fill="${c1}" fill-opacity="0.45"/>
    <path d="M0 540 Q140 ${470 + (params.seed % 60)} 280 540 T420 520 L420 720 L0 720 Z" fill="#090910" fill-opacity="0.58"/>
    <rect x="24" y="28" width="136" height="30" rx="15" fill="rgba(9,10,18,0.65)" stroke="rgba(255,255,255,0.22)"/>
    <text x="92" y="47" font-family="sans-serif" font-size="12" font-weight="700" fill="#ffffff" text-anchor="middle">${badge}</text>
    <text x="26" y="655" font-family="sans-serif" font-size="14" font-weight="700" fill="#f8fafc">${label}</text>
    <text x="26" y="678" font-family="sans-serif" font-size="11" fill="#cbd5e1">${escapeXml(params.stylePreset)} · Seed ${params.seed}</text>
  </svg>`;

  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(svg)}`;
}

function buildVariantsForJob(params: {
  jobId: string;
  draft: AiDraftRequest;
  baseSeed: number;
}): AiGeneratedVariant[] {
  const count = Math.max(1, Math.min(4, Math.round(params.draft.variationCount)));
  const variants: AiGeneratedVariant[] = [];

  for (let i = 0; i < count; i += 1) {
    const seed = params.baseSeed + i * 137;
    const palette = PALETTE_SETS[(seed + i) % PALETTE_SETS.length];
    variants.push({
      id: `${params.jobId}-var-${i + 1}`,
      label: `Variation ${i + 1}`,
      previewDataUrl: buildProceduralSvgPreview({
        creationType: params.draft.creationType,
        prompt: params.draft.prompt,
        stylePreset: params.draft.stylePreset,
        palette,
        seed,
      }),
      seed,
      paletteHexes: palette,
      metadataSummary: `${params.draft.stylePreset} · ${params.draft.aspectRatio} · ${params.draft.typeSpecificOption}`,
      edits: { ...DEFAULT_AI_EDIT_ADJUSTMENTS },
    });
  }

  return variants;
}

export function getAiStudioOverview(): {
  quota: AiQuotaLedgerState;
  settings: AiAdvancedSettings;
  jobs: AiGenerationJob[];
  gatewayConfigured: boolean;
} {
  const gatewayUrl = import.meta.env.VITE_AI_GATEWAY_URL as string | undefined;
  return {
    quota: getSavedAiQuota(),
    settings: getSavedAiSettings(),
    jobs: getSavedAiJobs(),
    gatewayConfigured: Boolean(gatewayUrl && gatewayUrl.trim().length > 0),
  };
}

export function saveAiStudioSettings(
  next: AiAdvancedSettings,
): { ok: boolean; settings?: AiAdvancedSettings; message: string } {
  const check = validateAiAdvancedSettings(next);
  if (!check.valid) {
    return { ok: false, message: check.error || "Invalid studio settings." };
  }
  saveAiSettings(next);
  return { ok: true, settings: next, message: "AI Studio settings saved." };
}

export function submitAiGenerationJob(params: {
  draft: AiDraftRequest;
  settings: AiAdvancedSettings;
}): { ok: boolean; job?: AiGenerationJob; message: string } {
  if (isOfflineNow()) {
    saveAiDraft(params.draft);
    return {
      ok: false,
      message:
        "You appear to be offline. Connect to generate assets; your prompt draft is preserved.",
    };
  }

  const promptCheck = validateAiStudioPrompt({
    prompt: params.draft.prompt,
    negativePrompt: params.draft.negativePrompt,
    strictSafetyFilter: params.settings.strictSafetyFilter,
  });

  if (!promptCheck.valid) {
    saveAiDraft(params.draft);
    return {
      ok: false,
      message: promptCheck.error || "Invalid AI generation prompt.",
    };
  }

  const quota = getSavedAiQuota();
  const estimate = estimateAiGenerationCost({
    creationType: params.draft.creationType,
    settings: params.settings,
    quota,
    variationCount: params.draft.variationCount,
  });

  if (!estimate.hasSufficientBalance) {
    saveAiDraft(params.draft);
    return {
      ok: false,
      message: estimate.blockingReason || "Insufficient quota for this job.",
    };
  }

  const nowIso = new Date().toISOString();
  const jobId = `ai-job-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
  const desc = getAiTypeDescriptor(params.draft.creationType);
  const gatewayUrl = import.meta.env.VITE_AI_GATEWAY_URL as string | undefined;
  const executionMode =
    gatewayUrl && gatewayUrl.trim()
      ? "server_gateway"
      : "local_deterministic_free_preview";

  const newJob: AiGenerationJob = {
    id: jobId,
    creationType: params.draft.creationType,
    title: promptCheck.cleanPrompt.slice(0, 48),
    prompt: promptCheck.cleanPrompt,
    negativePrompt: params.draft.negativePrompt.trim(),
    aspectRatio: params.draft.aspectRatio,
    stylePreset: params.draft.stylePreset,
    typeSpecificOption: params.draft.typeSpecificOption,
    providerTier: params.settings.providerTier,
    providerLabel: estimate.providerLabel,
    executionMode,
    supportsExactProgress: desc.supportsExactProgress,
    status: "queued",
    quotaUnitsCharged: estimate.freeUnitsRequired,
    creditsCharged: estimate.paidCreditsRequired,
    refunded: false,
    createdAt: nowIso,
    updatedAt: nowIso,
    parentJobId: params.draft.parentJobId,
    variants: [],
  };

  upsertAiJob(newJob);

  const debitEntry = {
    id: `ai-use-${Date.now()}`,
    jobId,
    kind: (estimate.usesFreeQuota
      ? "free_quota_debit"
      : "credit_debit") as "free_quota_debit" | "credit_debit",
    title: `${desc.shortLabel}: ${newJob.title}`,
    freeQuotaDelta: -estimate.freeUnitsRequired,
    creditDelta: -estimate.paidCreditsRequired,
    createdAt: nowIso,
    note: `${estimate.providerLabel} (${params.draft.variationCount} variations)`,
  };

  saveAiQuota({
    ...quota,
    freeQuotaUsedToday: quota.freeQuotaUsedToday + estimate.freeUnitsRequired,
    purchasedCreditsBalance:
      quota.purchasedCreditsBalance - estimate.paidCreditsRequired,
    totalJobsSubmitted: quota.totalJobsSubmitted + 1,
    usageHistory: [debitEntry, ...quota.usageHistory].slice(0, 60),
  });

  saveAiDraft(null);

  return {
    ok: true,
    job: newJob,
    message: `Generation job queued via ${estimate.providerLabel}.`,
  };
}

export async function advanceAiJobExecution(params: {
  job: AiGenerationJob;
  settings: AiAdvancedSettings;
}): Promise<AiGenerationJob> {
  if (
    params.job.status === "completed" ||
    params.job.status === "failed" ||
    params.job.status === "canceled"
  ) {
    return params.job;
  }

  if (isOfflineNow()) {
    return refundFailedAiJob(
      params.job,
      "Network lost during generation. Quota refunded automatically.",
    );
  }

  const gatewayUrl = import.meta.env.VITE_AI_GATEWAY_URL as string | undefined;
  if (gatewayUrl && gatewayUrl.trim()) {
    try {
      const supabase = createMobileSupabaseClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();
      const controller = new AbortController();
      const timer = window.setTimeout(() => controller.abort(), 18000);
      const response = await fetch(gatewayUrl.trim(), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(session?.access_token
            ? { Authorization: `Bearer ${session.access_token}` }
            : {}),
        },
        body: JSON.stringify({
          jobId: params.job.id,
          creationType: params.job.creationType,
          prompt: params.job.prompt,
          negativePrompt: params.job.negativePrompt,
          aspectRatio: params.job.aspectRatio,
          stylePreset: params.job.stylePreset,
          option: params.job.typeSpecificOption,
        }),
        signal: controller.signal,
      });
      window.clearTimeout(timer);

      if (response.ok) {
        const json = (await response.json()) as {
          variants?: AiGeneratedVariant[];
        };
        if (Array.isArray(json.variants) && json.variants.length > 0) {
          const completed: AiGenerationJob = {
            ...params.job,
            status: "completed",
            variants: json.variants,
            selectedVariantId: json.variants[0].id,
            updatedAt: new Date().toISOString(),
            completedAt: new Date().toISOString(),
          };
          upsertAiJob(completed);
          return completed;
        }
      }
    } catch {
      // Fall through cleanly to local deterministic free studio synthesis if gateway unreachable
    }
  }

  const nextStatus =
    params.job.status === "queued"
      ? "running"
      : params.job.status === "running"
        ? "processing"
        : "completed";

  if (nextStatus !== "completed") {
    const intermediate: AiGenerationJob = {
      ...params.job,
      status: nextStatus,
      updatedAt: new Date().toISOString(),
    };
    upsertAiJob(intermediate);
    return intermediate;
  }

  const baseSeed =
    params.settings.seedMode === "locked"
      ? params.settings.lockedSeed
      : hashSeed(`${params.job.prompt}-${params.job.id}`);

  const draft: AiDraftRequest = {
    creationType: params.job.creationType,
    prompt: params.job.prompt,
    negativePrompt: params.job.negativePrompt,
    aspectRatio: params.job.aspectRatio,
    stylePreset: params.job.stylePreset,
    typeSpecificOption: params.job.typeSpecificOption,
    variationCount: 4,
  };

  const variants = buildVariantsForJob({
    jobId: params.job.id,
    draft,
    baseSeed,
  });

  const completed: AiGenerationJob = {
    ...params.job,
    status: "completed",
    variants,
    selectedVariantId: variants[0]?.id,
    updatedAt: new Date().toISOString(),
    completedAt: new Date().toISOString(),
  };
  upsertAiJob(completed);
  return completed;
}

function applyJobRefundToLedger(
  job: AiGenerationJob,
  prefix: string,
  title: string,
  note: string,
  nowIso: string,
): void {
  const quota = getSavedAiQuota();
  const entry: AiUsageLedgerEntry = {
    id: `${prefix}-${Date.now()}`,
    jobId: job.id,
    kind: "failed_job_refund",
    title,
    freeQuotaDelta: job.quotaUnitsCharged,
    creditDelta: job.creditsCharged,
    createdAt: nowIso,
    note,
  };
  saveAiQuota({
    ...quota,
    freeQuotaUsedToday: Math.max(
      0,
      quota.freeQuotaUsedToday - job.quotaUnitsCharged,
    ),
    purchasedCreditsBalance: quota.purchasedCreditsBalance + job.creditsCharged,
    usageHistory: [entry, ...quota.usageHistory].slice(0, 60),
  });
}

export function refundFailedAiJob(
  job: AiGenerationJob,
  reason: string,
): AiGenerationJob {
  if (job.refunded) return job;
  const nowIso = new Date().toISOString();
  const updated: AiGenerationJob = {
    ...job,
    status: "failed",
    refunded: true,
    errorMessage: reason,
    updatedAt: nowIso,
  };
  upsertAiJob(updated);
  applyJobRefundToLedger(
    job,
    "ai-ref",
    `Auto-refund: ${job.title}`,
    reason,
    nowIso,
  );
  return updated;
}

export function cancelAiJob(job: AiGenerationJob): AiGenerationJob {
  const nowIso = new Date().toISOString();
  const updated: AiGenerationJob = {
    ...job,
    status: "canceled",
    refunded: true,
    errorMessage: "Canceled by user. Used units refunded.",
    updatedAt: nowIso,
  };
  upsertAiJob(updated);

  if (!job.refunded) {
    applyJobRefundToLedger(
      job,
      "ai-can",
      `Canceled refund: ${job.title}`,
      "Canceled job refund.",
      nowIso,
    );
  }
  return updated;
}

export function applyVariantEditsToJob(params: {
  job: AiGenerationJob;
  variantId: string;
  title?: string;
  edits: AiEditAdjustments;
}): AiGenerationJob {
  const updated: AiGenerationJob = {
    ...params.job,
    title: params.title?.trim() ? params.title.trim() : params.job.title,
    selectedVariantId: params.variantId,
    variants: params.job.variants.map((v) =>
      v.id === params.variantId ? { ...v, edits: params.edits } : v,
    ),
    updatedAt: new Date().toISOString(),
  };
  upsertAiJob(updated);
  return updated;
}

export function removeAiJobFromHistory(jobId: string): AiGenerationJob[] {
  return deleteAiJobById(jobId);
}
