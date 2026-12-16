import type {
  CreatorContentSubmissionInput,
  CreatorLedgerTransaction,
  CreatorOnboardingProfile,
  CreatorSubmissionRecord,
  PayoutBeneficiaryRecord,
} from "../domain/creatorDashboardModels";

const CREATOR_ONBOARDING_KEY = "vignify-creator-onboarding-v1";
const CREATOR_SUBMISSIONS_KEY = "vignify-creator-submissions-v1";
const CREATOR_WIZARD_DRAFT_KEY = "vignify-creator-wizard-draft-v1";
const CREATOR_PAYOUT_ACCOUNT_KEY = "vignify-creator-payout-account-v1";
const CREATOR_LEDGER_KEY = "vignify-creator-ledger-v1";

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

export function getSavedCreatorOnboarding(): CreatorOnboardingProfile | null {
  return safeReadJson<CreatorOnboardingProfile | null>(
    CREATOR_ONBOARDING_KEY,
    null,
  );
}

export function saveCreatorOnboarding(
  profile: CreatorOnboardingProfile | null,
): void {
  if (!profile) {
    try {
      window.localStorage.removeItem(CREATOR_ONBOARDING_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(CREATOR_ONBOARDING_KEY, profile);
}

export function getSavedCreatorWizardDraft():
  CreatorContentSubmissionInput | null {
  return safeReadJson<CreatorContentSubmissionInput | null>(
    CREATOR_WIZARD_DRAFT_KEY,
    null,
  );
}

export function saveCreatorWizardDraft(
  draft: CreatorContentSubmissionInput | null,
): void {
  if (!draft) {
    try {
      window.localStorage.removeItem(CREATOR_WIZARD_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(CREATOR_WIZARD_DRAFT_KEY, draft);
}

export function getLocalCreatorSubmissions(): CreatorSubmissionRecord[] {
  const list = safeReadJson<CreatorSubmissionRecord[]>(
    CREATOR_SUBMISSIONS_KEY,
    [],
  );
  return Array.isArray(list) ? list : [];
}

export function saveLocalCreatorSubmissions(
  items: readonly CreatorSubmissionRecord[],
): void {
  safeWriteJson(CREATOR_SUBMISSIONS_KEY, items.slice(0, 80));
}

export function upsertLocalCreatorSubmission(
  record: CreatorSubmissionRecord,
): CreatorSubmissionRecord[] {
  const current = getLocalCreatorSubmissions();
  const idx = current.findIndex((i) => i.id === record.id);
  const next =
    idx >= 0
      ? current.map((i, pos) => (pos === idx ? record : i))
      : [record, ...current];
  saveLocalCreatorSubmissions(next);
  return next;
}

export function deleteLocalCreatorSubmission(id: string): CreatorSubmissionRecord[] {
  const next = getLocalCreatorSubmissions().filter((i) => i.id !== id);
  saveLocalCreatorSubmissions(next);
  return next;
}

export function getSavedPayoutAccount(): PayoutBeneficiaryRecord | null {
  return safeReadJson<PayoutBeneficiaryRecord | null>(
    CREATOR_PAYOUT_ACCOUNT_KEY,
    null,
  );
}

export function savePayoutAccount(
  account: PayoutBeneficiaryRecord | null,
): void {
  if (!account) {
    try {
      window.localStorage.removeItem(CREATOR_PAYOUT_ACCOUNT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(CREATOR_PAYOUT_ACCOUNT_KEY, account);
}

export function getLocalCreatorLedger(): CreatorLedgerTransaction[] {
  const list = safeReadJson<CreatorLedgerTransaction[]>(
    CREATOR_LEDGER_KEY,
    [],
  );
  return Array.isArray(list) ? list : [];
}

export function saveLocalCreatorLedger(
  items: readonly CreatorLedgerTransaction[],
): void {
  safeWriteJson(CREATOR_LEDGER_KEY, items.slice(0, 120));
}

export function clearCreatorDashboardStorage(): void {
  const keys = [
    CREATOR_ONBOARDING_KEY,
    CREATOR_SUBMISSIONS_KEY,
    CREATOR_WIZARD_DRAFT_KEY,
    CREATOR_PAYOUT_ACCOUNT_KEY,
    CREATOR_LEDGER_KEY,
  ];
  for (const key of keys) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
