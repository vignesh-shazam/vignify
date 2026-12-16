import type {
  CreatorReviewItem,
  CreatorUploadDraft,
} from "../domain/creatorModels";

const FOLLOWED_CREATORS_KEY = "vignify-followed-creators-v1";
const CREATOR_REVIEWS_KEY = "vignify-creator-reviews-v1";
const CREATOR_UPLOAD_DRAFT_KEY = "vignify-creator-upload-draft-v1";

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

export function getFollowedCreatorIds(): string[] {
  const list = safeReadJson<string[]>(FOLLOWED_CREATORS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function setCreatorFollowedLocal(
  creatorIdOrSlug: string,
  followed: boolean,
): string[] {
  const current = getFollowedCreatorIds();
  const next = followed
    ? Array.from(new Set([creatorIdOrSlug, ...current]))
    : current.filter((id) => id !== creatorIdOrSlug);
  safeWriteJson(FOLLOWED_CREATORS_KEY, next);
  return next;
}

export function getLocalCreatorReviews(
  creatorId?: string,
): CreatorReviewItem[] {
  const all = safeReadJson<CreatorReviewItem[]>(CREATOR_REVIEWS_KEY, []);
  if (!Array.isArray(all)) return [];
  return creatorId ? all.filter((r) => r.creatorId === creatorId) : all;
}

export function appendLocalCreatorReview(
  review: CreatorReviewItem,
): CreatorReviewItem[] {
  const all = getLocalCreatorReviews();
  const next = [review, ...all].slice(0, 100);
  safeWriteJson(CREATOR_REVIEWS_KEY, next);
  return next;
}

export function getSavedCreatorUploadDraft(): CreatorUploadDraft | null {
  return safeReadJson<CreatorUploadDraft | null>(
    CREATOR_UPLOAD_DRAFT_KEY,
    null,
  );
}

export function saveCreatorUploadDraft(
  draft: CreatorUploadDraft | null,
): void {
  if (!draft) {
    try {
      window.localStorage.removeItem(CREATOR_UPLOAD_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(CREATOR_UPLOAD_DRAFT_KEY, draft);
}

export function clearCreatorLocalData(): void {
  try {
    window.localStorage.removeItem(FOLLOWED_CREATORS_KEY);
    window.localStorage.removeItem(CREATOR_REVIEWS_KEY);
    window.localStorage.removeItem(CREATOR_UPLOAD_DRAFT_KEY);
  } catch {
    /* ignore */
  }
}
