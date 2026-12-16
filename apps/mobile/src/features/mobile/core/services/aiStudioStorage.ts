import {
  DAILY_FREE_AI_QUOTA_UNITS,
  DEFAULT_AI_ADVANCED_SETTINGS,
  normalizeQuotaForDate,
  type AiAdvancedSettings,
  type AiDraftRequest,
  type AiGenerationJob,
  type AiQuotaLedgerState,
} from "../domain/aiStudioModels";

const AI_DRAFT_KEY = "vignify-ai-draft-v1";
const AI_SETTINGS_KEY = "vignify-ai-settings-v1";
const AI_JOBS_KEY = "vignify-ai-jobs-v1";
const AI_QUOTA_KEY = "vignify-ai-quota-v1";

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getTodayUtcDateKey(): string {
  return new Date().toISOString().slice(0, 10);
}

export function getSavedAiDraft(): AiDraftRequest | null {
  return safeReadJson<AiDraftRequest | null>(AI_DRAFT_KEY, null);
}

export function saveAiDraft(draft: AiDraftRequest | null): void {
  if (!draft) {
    try {
      window.localStorage.removeItem(AI_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(AI_DRAFT_KEY, draft);
}

export function getSavedAiSettings(): AiAdvancedSettings {
  const saved = safeReadJson<Partial<AiAdvancedSettings> | null>(
    AI_SETTINGS_KEY,
    null,
  );
  return saved
    ? { ...DEFAULT_AI_ADVANCED_SETTINGS, ...saved }
    : DEFAULT_AI_ADVANCED_SETTINGS;
}

export function saveAiSettings(settings: AiAdvancedSettings): void {
  safeWriteJson(AI_SETTINGS_KEY, settings);
}

export function getSavedAiJobs(): AiGenerationJob[] {
  const list = safeReadJson<AiGenerationJob[]>(AI_JOBS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveAiJobs(jobs: readonly AiGenerationJob[]): void {
  safeWriteJson(AI_JOBS_KEY, jobs.slice(0, 50));
}

export function upsertAiJob(job: AiGenerationJob): AiGenerationJob[] {
  const current = getSavedAiJobs();
  const idx = current.findIndex((j) => j.id === job.id);
  const next =
    idx >= 0
      ? current.map((j, pos) => (pos === idx ? job : j))
      : [job, ...current];
  saveAiJobs(next);
  return next;
}

export function deleteAiJobById(jobId: string): AiGenerationJob[] {
  const next = getSavedAiJobs().filter((j) => j.id !== jobId);
  saveAiJobs(next);
  return next;
}

export function getSavedAiQuota(): AiQuotaLedgerState {
  const today = getTodayUtcDateKey();
  const stored = safeReadJson<AiQuotaLedgerState | null>(AI_QUOTA_KEY, null);
  const base: AiQuotaLedgerState = stored ?? {
    dailyFreeLimit: DAILY_FREE_AI_QUOTA_UNITS,
    freeQuotaUsedToday: 0,
    freeQuotaResetDate: today,
    purchasedCreditsBalance: 0,
    totalJobsSubmitted: 0,
    usageHistory: [],
  };
  const normalized = normalizeQuotaForDate(base, today);
  if (normalized !== base) {
    safeWriteJson(AI_QUOTA_KEY, normalized);
  }
  return normalized;
}

export function saveAiQuota(quota: AiQuotaLedgerState): void {
  safeWriteJson(AI_QUOTA_KEY, quota);
}

export function clearAiStudioStorage(): void {
  for (const key of [AI_DRAFT_KEY, AI_SETTINGS_KEY, AI_JOBS_KEY, AI_QUOTA_KEY]) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
