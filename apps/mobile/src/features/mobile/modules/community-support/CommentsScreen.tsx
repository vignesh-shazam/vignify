import { useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Flag,
  Heart,
  Reply,
  Send,
} from "lucide-react";
import {
  type CommunityCommentRecord,
  type CommunityPostRecord,
} from "../../core/domain/communitySupportModels";
import { formatRelativeTimestamp } from "../../core/domain/discoveryModels";
import {
  getLikedCommentIds,
  getSavedCommunityComments,
} from "../../core/services/communitySupportStorage";
import {
  submitCommunityComment,
  toggleCommentHelpfulReaction,
} from "../../core/services/mobileCommunitySupportService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CommentsScreenProps = {
  post: CommunityPostRecord;
  userId?: string | null;
  authorHandle?: string;
  authorName?: string;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
  onReportComment: (comment: CommunityCommentRecord) => void;
  onCommentsUpdated?: (updatedPost: CommunityPostRecord) => void;
};

export function CommentsScreen({
  post,
  userId = null,
  authorHandle,
  authorName,
  isAuthenticated,
  onBack,
  onRequireSignIn,
  onReportComment,
  onCommentsUpdated,
}: CommentsScreenProps) {
  const [comments, setComments] = useState<CommunityCommentRecord[]>(() =>
    getSavedCommunityComments(post.id),
  );
  const [likedIds, setLikedIds] = useState<string[]>(() =>
    getLikedCommentIds(),
  );
  const [sort, setSort] = useState<"newest" | "helpful">("newest");
  const [draftText, setDraftText] = useState("");
  const [replyTo, setReplyTo] = useState<CommunityCommentRecord | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "warning";
    message: string;
  } | null>(null);

  const sortedComments = useMemo(() => {
    return [...comments].sort((a, b) =>
      sort === "helpful"
        ? b.likesCount - a.likesCount
        : b.createdAt.localeCompare(a.createdAt),
    );
  }, [comments, sort]);

  async function handleSubmitComment() {
    if (submitting) return;
    if (!isAuthenticated) {
      setBanner({
        tone: "warning",
        message: "Sign in to reply to community posts.",
      });
      onRequireSignIn();
      return;
    }

    setSubmitting(true);
    setBanner(null);
    const res = await submitCommunityComment({
      postId: post.id,
      rawBody: draftText,
      parentId: replyTo?.id,
      userId,
      authorHandle,
      authorName,
    });
    setSubmitting(false);

    if (!res.ok) {
      // Preserve draftText on validation or network error
      setBanner({ tone: "error", message: res.error });
      return;
    }

    setComments(res.comments);
    setDraftText("");
    setReplyTo(null);
    if (res.updatedPost && onCommentsUpdated) {
      onCommentsUpdated(res.updatedPost);
    }
    setBanner({ tone: "success", message: "Comment posted cleanly." });
  }

  function handleToggleLike(commentId: string) {
    const res = toggleCommentHelpfulReaction(commentId);
    setLikedIds(res.likedIds);
  }

  return (
    <section className="mobile-content" aria-label="Comments">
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
            <div className="min-w-0">
              <h1 className="text-xl font-extrabold tracking-tight">
                Comments ({comments.length})
              </h1>
              <p className="truncate text-xs" style={{ color: "var(--mobile-muted)" }}>
                {post.title}
              </p>
            </div>
          </div>
        </div>

        <div className="flex gap-1.5">
          {(
            [
              { id: "newest", label: "Newest" },
              { id: "helpful", label: "Most Helpful" },
            ] as const
          ).map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => setSort(opt.id)}
              className={`mobile-pill ${sort === opt.id ? "mobile-pill-active" : ""}`}
            >
              {opt.label}
            </button>
          ))}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card flex flex-col gap-2.5 p-3.5"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          {replyTo && (
            <div className="flex items-center justify-between rounded-xl bg-violet-500/15 px-3 py-1.5 text-xs text-violet-200">
              <span>Replying to {replyTo.authorHandle}</span>
              <button
                type="button"
                onClick={() => setReplyTo(null)}
                className="font-bold"
              >
                Cancel
              </button>
            </div>
          )}

          <textarea
            rows={2}
            value={draftText}
            onChange={(e) => setDraftText(e.target.value)}
            placeholder="Write a helpful reply or question (2–500 chars)..."
            aria-label="Comment input"
            maxLength={500}
            className="w-full rounded-xl border bg-transparent p-2.5 text-sm outline-none"
            style={{
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              {draftText.trim().length}/500
            </span>
            <MobileButton
              variant="primary"
              busy={submitting}
              onClick={() => void handleSubmitComment()}
            >
              <Send size={14} />
              <span>{isAuthenticated ? "Post Comment" : "Sign In to Reply"}</span>
            </MobileButton>
          </div>
        </div>

        {sortedComments.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Comments Yet"
            description="Start the discussion or ask about launcher and widget settings."
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {sortedComments.map((c) => {
              const liked = likedIds.includes(c.id);
              const baseLikes = c.likesCount + (liked ? 1 : 0);
              return (
                <div
                  key={c.id}
                  className="mobile-card flex flex-col gap-2 p-3.5 text-xs"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-1.5 font-bold">
                      <span>{c.authorName}</span>
                      {c.verifiedCreator && (
                        <BadgeCheck size={13} className="text-violet-400" />
                      )}
                      <span style={{ color: "var(--mobile-muted)" }}>
                        {c.authorHandle} · {formatRelativeTimestamp(c.createdAt)}
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => onReportComment(c)}
                      aria-label="Report comment"
                      className="text-rose-300 opacity-80"
                    >
                      <Flag size={13} />
                    </button>
                  </div>

                  {c.parentId && (
                    <div className="text-[11px] text-violet-300">
                      ↳ Reply in thread
                    </div>
                  )}

                  <p className="text-sm leading-relaxed opacity-90">{c.body}</p>

                  <div className="flex items-center gap-4 pt-1">
                    <button
                      type="button"
                      onClick={() => handleToggleLike(c.id)}
                      className={`inline-flex items-center gap-1 font-bold ${
                        liked ? "text-rose-400" : "opacity-75"
                      }`}
                    >
                      <Heart size={14} fill={liked ? "currentColor" : "none"} />
                      <span>{baseLikes}</span>
                    </button>
                    <button
                      type="button"
                      onClick={() => setReplyTo(c)}
                      className="inline-flex items-center gap-1 font-bold opacity-80"
                    >
                      <Reply size={14} />
                      <span>Reply</span>
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
