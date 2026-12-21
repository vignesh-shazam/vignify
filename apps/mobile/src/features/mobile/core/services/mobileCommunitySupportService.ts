import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid } from "@/lib/wallpapers";
import {
  REPORT_CONTENT_REASONS,
  filterAndSortCommunityPosts,
  filterAndSortFeedbackItems,
  validateCommunityCommentInput,
  validateCommunityPostDraft,
  validateFeedbackSubmissionInput,
  validateSupportTicketInput,
  type CommunityCommentRecord,
  type CommunityPostCategory,
  type CommunityPostRecord,
  type CommunityPostSort,
  type ContentSafetyReportRecord,
  type CreatePostDraftInput,
  type FeedbackCategory,
  type FeedbackItemRecord,
  type FeedbackSortMode,
  type ReportTargetType,
  type SupportTicketRecord,
  type SupportTicketTopic,
} from "../domain/communitySupportModels";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";
import { isDeviceOffline, withTimeout } from "./mobileAuthService";
import {
  addHiddenCommunityId,
  getHiddenCommunityIds,
  getLikedCommentIds,
  getLikedPostIds,
  getSavedCommunityComments,
  getSavedCommunityPosts,
  getSavedContentReports,
  getSavedFeedbackItems,
  getSavedPostBookmarkIds,
  getUpvotedFeedbackIds,
  prependCommunityComment,
  prependContentReport,
  prependSupportTicket,
  saveCreatePostDraft,
  saveLikedCommentIds,
  saveLikedPostIds,
  savePostBookmarkIds,
  saveUpvotedFeedbackIds,
  upsertSavedCommunityPost,
  upsertSavedFeedbackItem,
} from "./communitySupportStorage";

const CONFIGURED_SUPPORT_API = (() => {
  const raw =
    typeof import.meta !== "undefined"
      ? (import.meta.env?.VITE_SUPPORT_API_URL as string | undefined)
      : undefined;
  if (!raw || typeof raw !== "string") return null;
  const clean = raw.trim().replace(/\/$/, "");
  return clean.startsWith("https://") ? clean : null;
})();

export function hasConfiguredLiveSupportEndpoint(): boolean {
  return CONFIGURED_SUPPORT_API !== null;
}

export async function fetchCommunityFeedPage(params: {
  category: CommunityPostCategory;
  query: string;
  sort: CommunityPostSort;
  page: number;
  pageSize: number;
}): Promise<{
  posts: CommunityPostRecord[];
  totalCount: number;
  hasMore: boolean;
  likedIds: string[];
  savedIds: string[];
  hiddenCount: number;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
}> {
  const hiddenIds = getHiddenCommunityIds();
  const likedIds = getLikedPostIds();
  const savedIds = getSavedPostBookmarkIds();
  const allPosts = getSavedCommunityPosts();

  const filtered = filterAndSortCommunityPosts(allPosts, {
    category: params.category,
    query: params.query,
    sort: params.sort,
    hiddenIds,
  });

  const end = Math.max(1, params.page) * params.pageSize;
  const sliced = filtered.slice(0, end);

  if (isDeviceOffline()) {
    return {
      posts: sliced,
      totalCount: filtered.length,
      hasMore: end < filtered.length,
      likedIds,
      savedIds,
      hiddenCount: hiddenIds.length,
      networkStatus: "offline",
      errorMessage: "Offline mode: showing cached & saved community posts.",
    };
  }

  return {
    posts: sliced,
    totalCount: filtered.length,
    hasMore: end < filtered.length,
    likedIds,
    savedIds,
    hiddenCount: hiddenIds.length,
    networkStatus: "ok",
    errorMessage: null,
  };
}

export function fetchCommunityPostDetail(postId: string): {
  post: CommunityPostRecord | null;
  comments: CommunityCommentRecord[];
  isLiked: boolean;
  isSaved: boolean;
  isHidden: boolean;
} {
  const posts = getSavedCommunityPosts();
  const post = posts.find((p) => p.id === postId) ?? null;
  const hidden = getHiddenCommunityIds().includes(postId);
  const comments = getSavedCommunityComments(postId);
  const isLiked = getLikedPostIds().includes(postId);
  const isSaved = getSavedPostBookmarkIds().includes(postId);
  return {
    post: post && post.moderationStatus !== "removed" && !hidden ? post : null,
    comments,
    isLiked,
    isSaved,
    isHidden: hidden,
  };
}

export function togglePostReactionState(params: {
  postId: string;
  kind: "like" | "bookmark";
}): { active: boolean; updatedPost: CommunityPostRecord | null } {
  const posts = getSavedCommunityPosts();
  const target = posts.find((p) => p.id === params.postId) ?? null;
  if (!target) return { active: false, updatedPost: null };

  if (params.kind === "like") {
    const current = getLikedPostIds();
    const exists = current.includes(params.postId);
    const next = exists
      ? current.filter((id) => id !== params.postId)
      : [...current, params.postId];
    saveLikedPostIds(next);
    const updated: CommunityPostRecord = {
      ...target,
      likesCount: Math.max(0, target.likesCount + (exists ? -1 : 1)),
    };
    upsertSavedCommunityPost(updated);
    return { active: !exists, updatedPost: updated };
  }

  const currentBookmarks = getSavedPostBookmarkIds();
  const exists = currentBookmarks.includes(params.postId);
  const next = exists
    ? currentBookmarks.filter((id) => id !== params.postId)
    : [...currentBookmarks, params.postId];
  savePostBookmarkIds(next);
  const updated: CommunityPostRecord = {
    ...target,
    bookmarksCount: Math.max(0, target.bookmarksCount + (exists ? -1 : 1)),
  };
  upsertSavedCommunityPost(updated);
  return { active: !exists, updatedPost: updated };
}

export async function publishCommunityPost(params: {
  draft: CreatePostDraftInput;
  userId?: string | null;
  authorHandle?: string;
  authorName?: string;
  authorAvatarUrl?: string;
}): Promise<
  | { ok: true; post: CommunityPostRecord; message: string }
  | { ok: false; error: string }
> {
  if (!params.userId) {
    return {
      ok: false,
      error: "Sign in required before publishing to the community feed.",
    };
  }
  if (isDeviceOffline()) {
    return {
      ok: false,
      error: "Connect to the internet before publishing. Your draft stays saved.",
    };
  }

  const validated = validateCommunityPostDraft(params.draft);
  if (!validated.valid) {
    return { ok: false, error: validated.error };
  }

  const now = new Date().toISOString();
  const handle = params.authorHandle?.trim() || "@vignifymember";
  const post: CommunityPostRecord = {
    id: `post-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`,
    title: validated.normalized.title,
    body: validated.normalized.body,
    category: validated.normalized.category,
    authorId: params.userId,
    authorHandle: handle.startsWith("@") ? handle : `@${handle}`,
    authorName: params.authorName?.trim() || "Vignify Member",
    authorAvatarUrl:
      params.authorAvatarUrl?.trim() || "/images/vignify/splash-cosmos-bg.jpg",
    verifiedCreator: false,
    imageUrl: validated.normalized.imageUrl || undefined,
    deviceTag: validated.normalized.deviceTag,
    linkedAssetType: validated.normalized.category,
    likesCount: 1,
    commentsCount: 0,
    bookmarksCount: 0,
    moderationStatus: "published",
    isPinned: false,
    createdAt: now,
  };

  upsertSavedCommunityPost(post);
  saveLikedPostIds(Array.from(new Set([post.id, ...getLikedPostIds()])));
  saveCreatePostDraft(null);

  return {
    ok: true,
    post,
    message:
      "Community post published cleanly! It is visible in your device community feed.",
  };
}

export async function submitCommunityComment(params: {
  postId: string;
  rawBody: string;
  parentId?: string;
  userId?: string | null;
  authorHandle?: string;
  authorName?: string;
}): Promise<
  | { ok: true; comments: CommunityCommentRecord[]; updatedPost: CommunityPostRecord | null }
  | { ok: false; error: string }
> {
  if (!params.userId) {
    return { ok: false, error: "Sign in required to post comments." };
  }
  if (isDeviceOffline()) {
    return {
      ok: false,
      error: "No internet connection. Your comment text has been preserved.",
    };
  }

  const validated = validateCommunityCommentInput(params.rawBody);
  if (!validated.valid) {
    return { ok: false, error: validated.error };
  }

  const handle = params.authorHandle?.trim() || "@vignifymember";
  const comment: CommunityCommentRecord = {
    id: `cmt-${Date.now().toString(36)}-${Math.floor(100 + Math.random() * 900)}`,
    postId: params.postId,
    parentId: params.parentId,
    authorId: params.userId,
    authorHandle: handle.startsWith("@") ? handle : `@${handle}`,
    authorName: params.authorName?.trim() || "Vignify Member",
    verifiedCreator: false,
    body: validated.body,
    likesCount: 0,
    moderationStatus: "published",
    createdAt: new Date().toISOString(),
  };

  const updatedComments = prependCommunityComment(comment);

  const targetPost =
    getSavedCommunityPosts().find((p) => p.id === params.postId) ?? null;
  let updatedPost: CommunityPostRecord | null = null;
  if (targetPost) {
    updatedPost = {
      ...targetPost,
      commentsCount: updatedComments.length,
    };
    upsertSavedCommunityPost(updatedPost);
  }

  return {
    ok: true,
    comments: updatedComments,
    updatedPost,
  };
}

export function toggleCommentHelpfulReaction(
  commentId: string,
): { active: boolean; likedIds: string[] } {
  const current = getLikedCommentIds();
  const exists = current.includes(commentId);
  const next = exists
    ? current.filter((id) => id !== commentId)
    : [...current, commentId];
  saveLikedCommentIds(next);
  return { active: !exists, likedIds: next };
}

export async function submitSupportTicket(params: {
  topic: SupportTicketTopic;
  subject: string;
  description: string;
  contactEmail: string;
  orderRefId?: string;
  userId?: string | null;
}): Promise<
  | { ok: true; ticket: SupportTicketRecord; message: string }
  | { ok: false; error: string }
> {
  if (isDeviceOffline()) {
    return {
      ok: false,
      error: "Offline detected. Connect to submit your support request; form text is kept.",
    };
  }

  const validated = validateSupportTicketInput(params);
  if (!validated.valid) {
    return { ok: false, error: validated.error };
  }

  const now = new Date().toISOString();
  const ticketId = `SUP-${Date.now().toString(36).toUpperCase().slice(-6)}-${Math.floor(
    100 + Math.random() * 900,
  )}`;

  if (CONFIGURED_SUPPORT_API && params.userId) {
    try {
      const supabase = createMobileSupabaseClient();
      const {
        data: { session },
      } = await supabase.auth.getSession();

      if (session?.access_token) {
        const res = await fetch(`${CONFIGURED_SUPPORT_API}/tickets`, {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${session.access_token}`,
          },
          body: JSON.stringify({
            ticketId,
            ...validated.normalized,
          }),
        });
        if (!res.ok) {
          return {
            ok: false,
            error: `Support service returned HTTP ${res.status}. Your message was preserved.`,
          };
        }
      }
    } catch {
      return {
        ok: false,
        error: "Could not reach support server. Your message was preserved.",
      };
    }
  }

  const ticket: SupportTicketRecord = {
    ticketId,
    topic: validated.normalized.topic,
    subject: validated.normalized.subject,
    description: validated.normalized.description,
    contactEmail: validated.normalized.contactEmail,
    orderRefId: validated.normalized.orderRefId,
    status: CONFIGURED_SUPPORT_API ? "submitted" : "sandbox_queued",
    verificationMode: CONFIGURED_SUPPORT_API ? "server_api" : "sandbox_local",
    createdAt: now,
    updatedAt: now,
  };

  prependSupportTicket(ticket);

  return {
    ok: true,
    ticket,
    message: CONFIGURED_SUPPORT_API
      ? `Support ticket ${ticket.ticketId} created and assigned.`
      : `Ticket ${ticket.ticketId} saved to your device support queue (sandbox mode — live dispatch requires server webhook).`,
  };
}

export async function submitUnifiedContentReport(params: {
  targetType: ReportTargetType;
  targetId: string;
  targetTitle: string;
  reason: string;
  details: string;
  hideLocally: boolean;
  reporterId?: string | null;
}): Promise<
  | { ok: true; report: ContentSafetyReportRecord; message: string }
  | { ok: false; error: string }
> {
  if (!params.reporterId) {
    return { ok: false, error: "Sign in to submit moderation safety reports." };
  }
  if (isDeviceOffline()) {
    return { ok: false, error: "Internet connection required to submit a report." };
  }
  if (!REPORT_CONTENT_REASONS.includes(params.reason as (typeof REPORT_CONTENT_REASONS)[number])) {
    return { ok: false, error: "Choose a valid moderation report reason." };
  }

  const cleanDetails = params.details.trim();
  if (cleanDetails.length < 10 || cleanDetails.length > 500) {
    return {
      ok: false,
      error: "Provide 10 to 500 characters explaining why this item should be reviewed.",
    };
  }

  const existing = getSavedContentReports().find(
    (r) =>
      r.targetId === params.targetId &&
      r.targetType === params.targetType,
  );
  if (existing) {
    return {
      ok: false,
      error: `Already reported under reference ${existing.reportId}.`,
    };
  }

  let submittedToLiveDb = false;
  if (
    (params.targetType === "wallpaper" || params.targetType === "content") &&
    isUuid(params.targetId)
  ) {
    try {
      const supabase = createMobileSupabaseClient();
      const { error } = await withTimeout(
        Promise.resolve(
          supabase.from("reports").insert({
            reporter_id: params.reporterId,
            wallpaper_id:
              params.targetType === "wallpaper" ? params.targetId : null,
            content_id: params.targetType === "content" ? params.targetId : null,
            reason: params.reason,
            details: cleanDetails,
          }),
        ),
        9000,
        "Report submission timeout",
      ).then((r) => {
        if (!r.ok) throw new Error(r.error.message);
        return r.value;
      });

      if (error) {
        return {
          ok: false,
          error: "Unable to submit live moderation report right now. Retry soon.",
        };
      }
      submittedToLiveDb = true;
    } catch {
      return {
        ok: false,
        error: "Network timeout submitting report. Input has been kept.",
      };
    }
  }

  const report: ContentSafetyReportRecord = {
    reportId: `RPT-${Date.now().toString(36).toUpperCase().slice(-6)}`,
    targetType: params.targetType,
    targetId: params.targetId,
    targetTitle: params.targetTitle,
    reason: params.reason,
    details: cleanDetails,
    hideLocally: params.hideLocally,
    status: submittedToLiveDb ? "submitted" : "open",
    submittedAt: new Date().toISOString(),
  };

  prependContentReport(report);
  if (params.hideLocally) {
    addHiddenCommunityId(params.targetId);
  }

  return {
    ok: true,
    report,
    message: submittedToLiveDb
      ? `Moderation report ${report.reportId} recorded in Supabase reports queue.`
      : `Safety report ${report.reportId} logged for moderation review.${
          params.hideLocally ? " Item hidden from your feed." : ""
        }`,
  };
}

export function fetchFeedbackBoardPage(params: {
  category: FeedbackCategory;
  query: string;
  sort: FeedbackSortMode;
  page: number;
  pageSize: number;
}): {
  items: FeedbackItemRecord[];
  totalCount: number;
  hasMore: boolean;
  upvotedIds: string[];
  networkStatus: DiscoveryNetworkStatus;
} {
  const all = getSavedFeedbackItems();
  const filtered = filterAndSortFeedbackItems(all, {
    category: params.category,
    query: params.query,
    sort: params.sort,
  });
  const end = Math.max(1, params.page) * params.pageSize;
  return {
    items: filtered.slice(0, end),
    totalCount: filtered.length,
    hasMore: end < filtered.length,
    upvotedIds: getUpvotedFeedbackIds(),
    networkStatus: isDeviceOffline() ? "offline" : "ok",
  };
}

export function toggleFeedbackVote(feedbackId: string): {
  upvotedIds: string[];
  updatedItem: FeedbackItemRecord | null;
} {
  const target =
    getSavedFeedbackItems().find((f) => f.id === feedbackId) ?? null;
  if (!target) {
    return { upvotedIds: getUpvotedFeedbackIds(), updatedItem: null };
  }
  const current = getUpvotedFeedbackIds();
  const exists = current.includes(feedbackId);
  const nextIds = exists
    ? current.filter((id) => id !== feedbackId)
    : [...current, feedbackId];
  saveUpvotedFeedbackIds(nextIds);

  const updatedItem: FeedbackItemRecord = {
    ...target,
    votesCount: Math.max(0, target.votesCount + (exists ? -1 : 1)),
  };
  upsertSavedFeedbackItem(updatedItem);

  return { upvotedIds: nextIds, updatedItem };
}

export async function submitFeedbackSuggestion(params: {
  category: Exclude<FeedbackCategory, "All">;
  title: string;
  details: string;
  rating: number;
  userId?: string | null;
  authorHandle?: string;
}): Promise<
  | { ok: true; item: FeedbackItemRecord; message: string }
  | { ok: false; error: string }
> {
  if (!params.userId) {
    return { ok: false, error: "Sign in to submit product feedback." };
  }
  if (isDeviceOffline()) {
    return {
      ok: false,
      error: "Connect to submit feedback. Your draft text stays intact.",
    };
  }

  const validated = validateFeedbackSubmissionInput({
    category: params.category,
    title: params.title,
    details: params.details,
    rating: params.rating,
  });
  if (!validated.valid) {
    return { ok: false, error: validated.error };
  }

  const handle = params.authorHandle?.trim() || "@vignifymember";
  const created: FeedbackItemRecord = {
    id: `fb-${Date.now().toString(36)}`,
    category: validated.normalized.category,
    title: validated.normalized.title,
    details: validated.normalized.details,
    rating: validated.normalized.rating,
    authorHandle: handle.startsWith("@") ? handle : `@${handle}`,
    votesCount: 1,
    status: "Submitted",
    createdAt: new Date().toISOString(),
  };

  upsertSavedFeedbackItem(created);
  saveUpvotedFeedbackIds(
    Array.from(new Set([created.id, ...getUpvotedFeedbackIds()])),
  );

  return {
    ok: true,
    item: created,
    message: "Feedback submitted and added to the Community Feedback board.",
  };
}
