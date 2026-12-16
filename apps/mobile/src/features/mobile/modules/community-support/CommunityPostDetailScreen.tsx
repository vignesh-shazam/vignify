import { useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Flag,
  Heart,
  MessageCircle,
  Share2,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  type CommunityPostRecord,
} from "../../core/domain/communitySupportModels";
import { formatCompactCount, formatRelativeTimestamp } from "../../core/domain/discoveryModels";
import {
  fetchCommunityPostDetail,
  togglePostReactionState,
} from "../../core/services/mobileCommunitySupportService";
import { getSavedCommunityPosts } from "../../core/services/communitySupportStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CommunityPostDetailScreenProps = {
  postId: string;
  initialPost?: CommunityPostRecord | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onOpenComments: (post: CommunityPostRecord) => void;
  onReportPost: (post: CommunityPostRecord) => void;
  onOpenCreatorProfile: (handle: string) => void;
  onSelectRelatedPost: (post: CommunityPostRecord) => void;
  onRequireSignIn: () => void;
};

export function CommunityPostDetailScreen({
  postId,
  initialPost = null,
  isAuthenticated,
  onBack,
  onOpenComments,
  onReportPost,
  onOpenCreatorProfile,
  onSelectRelatedPost,
  onRequireSignIn,
}: CommunityPostDetailScreenProps) {
  const snapshot = fetchCommunityPostDetail(postId);
  const [post, setPost] = useState<CommunityPostRecord | null>(
    snapshot.post ?? initialPost,
  );
  const [isLiked, setIsLiked] = useState(snapshot.isLiked);
  const [isSaved, setIsSaved] = useState(snapshot.isSaved);
  const [shareNote, setShareNote] = useState<string | null>(null);

  if (!post || snapshot.isHidden) {
    return (
      <section className="mobile-content" aria-label="Post Unavailable">
        <MobileStatusView
          kind="empty"
          title="Post Unavailable or Hidden"
          description="This community post was hidden after your moderation report or removed by moderation."
          primaryActionLabel="Back to Community"
          onPrimaryAction={onBack}
        />
      </section>
    );
  }

  const relatedPosts = getSavedCommunityPosts()
    .filter((item) => item.id !== post.id && item.moderationStatus === "published")
    .slice(0, 2);

  function handleReaction(kind: "like" | "bookmark") {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    const res = togglePostReactionState({ postId: post!.id, kind });
    if (!res.updatedPost) return;
    setPost(res.updatedPost);
    if (kind === "like") setIsLiked(res.active);
    else setIsSaved(res.active);
  }

  async function handleShare() {
    try {
      if (navigator.share) {
        await navigator.share({
          title: post!.title,
          text: `${post!.title} by ${post!.authorHandle} on Vignify Community`,
        });
      } else {
        await navigator.clipboard.writeText(post!.title);
      }
      setShareNote("Post details ready to share.");
    } catch {
      setShareNote("Copied post summary for sharing.");
    }
  }

  return (
    <section className="mobile-content" aria-label="Community Post Details">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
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

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void handleShare()}
              aria-label="Share post"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Share2 size={16} />
            </button>
            <button
              type="button"
              onClick={() => onReportPost(post)}
              aria-label="Report community post"
              className="grid h-10 w-10 place-items-center rounded-xl border border-rose-500/35 text-rose-300"
            >
              <Flag size={16} />
            </button>
          </div>
        </div>

        {shareNote && <MobileFeedbackBanner tone="info" message={shareNote} />}

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <button
              type="button"
              onClick={() => onOpenCreatorProfile(post.authorHandle)}
              className="flex min-w-0 items-center gap-2.5 text-left"
            >
              <img
                src={post.authorAvatarUrl}
                alt={post.authorName}
                className="h-11 w-11 shrink-0 rounded-full object-cover"
              />
              <div className="min-w-0">
                <div className="flex items-center gap-1 text-sm font-extrabold">
                  <span className="truncate">{post.authorName}</span>
                  {post.verifiedCreator && (
                    <BadgeCheck size={15} className="shrink-0 text-violet-400" />
                  )}
                </div>
                <div
                  className="truncate text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {post.authorHandle} · {formatRelativeTimestamp(post.createdAt)}
                </div>
              </div>
            </button>

            <span className="rounded-full bg-violet-500/20 px-2.5 py-1 text-[11px] font-bold text-violet-200">
              {post.category}
            </span>
          </div>

          <h1 className="text-lg font-extrabold leading-snug">{post.title}</h1>

          {post.imageUrl && (
            <div className="overflow-hidden rounded-2xl border border-white/10">
              <img
                src={post.imageUrl}
                alt={post.title}
                className="max-h-72 w-full object-cover"
              />
            </div>
          )}

          <p className="text-sm leading-relaxed opacity-90">{post.body}</p>

          <div
            className="grid grid-cols-2 gap-2 border-t pt-3 text-xs"
            style={{ borderColor: "var(--mobile-border)" }}
          >
            <div className="flex items-center gap-1.5 text-cyan-300">
              <Smartphone size={14} />
              <span className="truncate">{post.deviceTag}</span>
            </div>
            <div className="flex items-center justify-end gap-1.5 text-emerald-300">
              <ShieldCheck size={14} />
              <span>{post.linkedAssetType}</span>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <MobileButton
            variant={isLiked ? "primary" : "secondary"}
            onClick={() => handleReaction("like")}
          >
            <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
            <span>{formatCompactCount(post.likesCount)}</span>
          </MobileButton>

          <MobileButton variant="secondary" onClick={() => onOpenComments(post)}>
            <MessageCircle size={15} />
            <span>{snapshot.comments.length} Replies</span>
          </MobileButton>

          <MobileButton
            variant={isSaved ? "primary" : "secondary"}
            onClick={() => handleReaction("bookmark")}
          >
            <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
            <span>{isSaved ? "Saved" : "Save"}</span>
          </MobileButton>
        </div>

        <div
          className="mobile-card flex flex-col gap-2.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-extrabold">
              Discussion Preview ({snapshot.comments.length})
            </h2>
            <button
              type="button"
              onClick={() => onOpenComments(post)}
              className="text-xs font-bold text-violet-300"
            >
              View &amp; Reply →
            </button>
          </div>
          {snapshot.comments.slice(0, 2).map((c) => (
            <div
              key={c.id}
              className="rounded-2xl border p-2.5 text-xs"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <div className="font-bold">{c.authorHandle}</div>
              <p className="mt-0.5 opacity-85">{c.body}</p>
            </div>
          ))}
        </div>

        {relatedPosts.length > 0 && (
          <div className="flex flex-col gap-2">
            <h2 className="text-sm font-extrabold">More From Community</h2>
            {relatedPosts.map((rel) => (
              <button
                key={rel.id}
                type="button"
                onClick={() => onSelectRelatedPost(rel)}
                className="mobile-card flex items-center justify-between gap-2 p-3 text-left text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="min-w-0">
                  <div className="truncate font-bold">{rel.title}</div>
                  <div
                    className="mt-0.5 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {rel.authorHandle} · {rel.category}
                  </div>
                </div>
                <span className="shrink-0 text-[11px] text-violet-300">Open</span>
              </button>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
