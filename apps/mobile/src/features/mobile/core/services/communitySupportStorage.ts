import {
  DEFAULT_CREATE_POST_DRAFT,
  STARTER_COMMUNITY_COMMENTS,
  STARTER_COMMUNITY_POSTS,
  STARTER_FEEDBACK_ITEMS,
  type CommunityCommentRecord,
  type CommunityPostRecord,
  type ContentSafetyReportRecord,
  type CreatePostDraftInput,
  type FeedbackItemRecord,
  type SupportTicketRecord,
} from "../domain/communitySupportModels";

const POSTS_KEY = "vignify-community-posts-v1";
const COMMENTS_KEY = "vignify-community-comments-v1";
const LIKED_POST_IDS_KEY = "vignify-community-liked-posts-v1";
const SAVED_POST_IDS_KEY = "vignify-community-saved-posts-v1";
const LIKED_COMMENT_IDS_KEY = "vignify-community-liked-comments-v1";
const HIDDEN_POST_IDS_KEY = "vignify-community-hidden-posts-v1";
const POST_DRAFT_KEY = "vignify-community-post-draft-v1";
const SUPPORT_TICKETS_KEY = "vignify-support-tickets-v1";
const FAQ_HELPFUL_KEY = "vignify-faq-helpful-v1";
const CONTENT_REPORTS_KEY = "vignify-content-reports-v1";
const FEEDBACK_ITEMS_KEY = "vignify-feedback-items-v1";
const FEEDBACK_VOTES_KEY = "vignify-feedback-voted-ids-v1";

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

export function getSavedCommunityPosts(): CommunityPostRecord[] {
  const custom = safeReadJson<CommunityPostRecord[]>(POSTS_KEY, []);
  const customList = Array.isArray(custom) ? custom : [];
  const customIds = new Set(customList.map((p) => p.id));
  const merged = [
    ...customList,
    ...STARTER_COMMUNITY_POSTS.filter((p) => !customIds.has(p.id)),
  ];
  return merged;
}

export function upsertSavedCommunityPost(
  post: CommunityPostRecord,
): CommunityPostRecord[] {
  const current = safeReadJson<CommunityPostRecord[]>(POSTS_KEY, []);
  const clean = Array.isArray(current) ? current : [];
  const idx = clean.findIndex((p) => p.id === post.id);
  const next =
    idx >= 0
      ? clean.map((p, i) => (i === idx ? post : p))
      : [post, ...clean];
  safeWriteJson(POSTS_KEY, next.slice(0, 100));
  return getSavedCommunityPosts();
}

export function getSavedCommunityComments(
  postId?: string,
): CommunityCommentRecord[] {
  const custom = safeReadJson<CommunityCommentRecord[]>(COMMENTS_KEY, []);
  const customList = Array.isArray(custom) ? custom : [];
  const customIds = new Set(customList.map((c) => c.id));
  const all = [
    ...customList,
    ...STARTER_COMMUNITY_COMMENTS.filter((c) => !customIds.has(c.id)),
  ];
  return postId ? all.filter((c) => c.postId === postId) : all;
}

export function prependCommunityComment(
  comment: CommunityCommentRecord,
): CommunityCommentRecord[] {
  const current = safeReadJson<CommunityCommentRecord[]>(COMMENTS_KEY, []);
  const clean = Array.isArray(current) ? current : [];
  const next = [comment, ...clean.filter((c) => c.id !== comment.id)];
  safeWriteJson(COMMENTS_KEY, next.slice(0, 200));
  return getSavedCommunityComments(comment.postId);
}

export function getLikedPostIds(): string[] {
  const list = safeReadJson<string[]>(LIKED_POST_IDS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveLikedPostIds(ids: readonly string[]): void {
  safeWriteJson(LIKED_POST_IDS_KEY, ids);
}

export function getSavedPostBookmarkIds(): string[] {
  const list = safeReadJson<string[]>(SAVED_POST_IDS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function savePostBookmarkIds(ids: readonly string[]): void {
  safeWriteJson(SAVED_POST_IDS_KEY, ids);
}

export function getLikedCommentIds(): string[] {
  const list = safeReadJson<string[]>(LIKED_COMMENT_IDS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveLikedCommentIds(ids: readonly string[]): void {
  safeWriteJson(LIKED_COMMENT_IDS_KEY, ids);
}

export function getHiddenCommunityIds(): string[] {
  const list = safeReadJson<string[]>(HIDDEN_POST_IDS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function addHiddenCommunityId(targetId: string): string[] {
  const next = Array.from(new Set([targetId, ...getHiddenCommunityIds()]));
  safeWriteJson(HIDDEN_POST_IDS_KEY, next);
  return next;
}

export function getSavedCreatePostDraft(): CreatePostDraftInput {
  const saved = safeReadJson<Partial<CreatePostDraftInput> | null>(
    POST_DRAFT_KEY,
    null,
  );
  return saved ? { ...DEFAULT_CREATE_POST_DRAFT, ...saved } : DEFAULT_CREATE_POST_DRAFT;
}

export function saveCreatePostDraft(draft: CreatePostDraftInput | null): void {
  if (!draft) {
    try {
      window.localStorage.removeItem(POST_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(POST_DRAFT_KEY, draft);
}

export function getSavedSupportTickets(): SupportTicketRecord[] {
  const list = safeReadJson<SupportTicketRecord[]>(SUPPORT_TICKETS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function prependSupportTicket(
  ticket: SupportTicketRecord,
): SupportTicketRecord[] {
  const next = [
    ticket,
    ...getSavedSupportTickets().filter((t) => t.ticketId !== ticket.ticketId),
  ];
  safeWriteJson(SUPPORT_TICKETS_KEY, next.slice(0, 50));
  return next;
}

export function getVotedFaqIds(): string[] {
  const list = safeReadJson<string[]>(FAQ_HELPFUL_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function toggleVotedFaqId(faqId: string): string[] {
  const current = getVotedFaqIds();
  const next = current.includes(faqId)
    ? current.filter((id) => id !== faqId)
    : [...current, faqId];
  safeWriteJson(FAQ_HELPFUL_KEY, next);
  return next;
}

export function getSavedContentReports(): ContentSafetyReportRecord[] {
  const list = safeReadJson<ContentSafetyReportRecord[]>(CONTENT_REPORTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function prependContentReport(
  report: ContentSafetyReportRecord,
): ContentSafetyReportRecord[] {
  const next = [
    report,
    ...getSavedContentReports().filter((r) => r.reportId !== report.reportId),
  ];
  safeWriteJson(CONTENT_REPORTS_KEY, next.slice(0, 100));
  return next;
}

export function getSavedFeedbackItems(): FeedbackItemRecord[] {
  const custom = safeReadJson<FeedbackItemRecord[]>(FEEDBACK_ITEMS_KEY, []);
  const customList = Array.isArray(custom) ? custom : [];
  const customIds = new Set(customList.map((item) => item.id));
  return [
    ...customList,
    ...STARTER_FEEDBACK_ITEMS.filter((item) => !customIds.has(item.id)),
  ];
}

export function upsertSavedFeedbackItem(
  item: FeedbackItemRecord,
): FeedbackItemRecord[] {
  const current = safeReadJson<FeedbackItemRecord[]>(FEEDBACK_ITEMS_KEY, []);
  const clean = Array.isArray(current) ? current : [];
  const idx = clean.findIndex((entry) => entry.id === item.id);
  const next =
    idx >= 0
      ? clean.map((entry, pos) => (pos === idx ? item : entry))
      : [item, ...clean];
  safeWriteJson(FEEDBACK_ITEMS_KEY, next.slice(0, 100));
  return getSavedFeedbackItems();
}

export function getUpvotedFeedbackIds(): string[] {
  const list = safeReadJson<string[]>(FEEDBACK_VOTES_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveUpvotedFeedbackIds(ids: readonly string[]): void {
  safeWriteJson(FEEDBACK_VOTES_KEY, ids);
}

export function clearCommunitySupportStorage(): void {
  for (const key of [
    POSTS_KEY,
    COMMENTS_KEY,
    LIKED_POST_IDS_KEY,
    SAVED_POST_IDS_KEY,
    LIKED_COMMENT_IDS_KEY,
    HIDDEN_POST_IDS_KEY,
    POST_DRAFT_KEY,
    SUPPORT_TICKETS_KEY,
    FAQ_HELPFUL_KEY,
    CONTENT_REPORTS_KEY,
    FEEDBACK_ITEMS_KEY,
    FEEDBACK_VOTES_KEY,
  ]) {
    try {
      window.localStorage.removeItem(key);
    } catch {
      /* ignore */
    }
  }
}
