import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Bookmark,
  Heart,
  HelpCircle,
  MessageCircle,
  MessageSquarePlus,
  Pin,
  Plus,
  RefreshCw,
  Search,
  Sparkles,
} from "lucide-react";
import {
  COMMUNITY_POST_CATEGORIES,
  type CommunityPostCategory,
  type CommunityPostRecord,
  type CommunityPostSort,
} from "../../core/domain/communitySupportModels";
import { formatCompactCount, formatRelativeTimestamp } from "../../core/domain/discoveryModels";
import {
  fetchCommunityFeedPage,
  togglePostReactionState,
} from "../../core/services/mobileCommunitySupportService";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CommunityFeedScreenProps = {
  isAuthenticated: boolean;
  onBack: () => void;
  onSelectPost: (post: CommunityPostRecord) => void;
  onOpenComments: (post: CommunityPostRecord) => void;
  onCreatePost: () => void;
  onOpenCreatorProfile: (handle: string) => void;
  onOpenHelpCenter: () => void;
  onOpenFeedback: () => void;
  onRequireSignIn: () => void;
};

const PAGE_SIZE = 3;

export function CommunityFeedScreen({
  isAuthenticated,
  onBack,
  onSelectPost,
  onOpenComments,
  onCreatePost,
  onOpenCreatorProfile,
  onOpenHelpCenter,
  onOpenFeedback,
  onRequireSignIn,
}: CommunityFeedScreenProps) {
  const [category, setCategory] = useState<CommunityPostCategory>("All");
  const [sort, setSort] = useState<CommunityPostSort>("trending");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [posts, setPosts] = useState<CommunityPostRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [likedIds, setLikedIds] = useState<string[]>([]);
  const [savedIds, setSavedIds] = useState<string[]>([]);
  const [hiddenCount, setHiddenCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadFeed = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetchCommunityFeedPage({
        category,
        query,
        sort,
        page,
        pageSize: PAGE_SIZE,
      });

      setPosts(res.posts);
      setTotalCount(res.totalCount);
      setHasMore(res.hasMore);
      setLikedIds(res.likedIds);
      setSavedIds(res.savedIds);
      setHiddenCount(res.hiddenCount);
      setNetworkStatus(res.networkStatus);
      setErrorMessage(res.errorMessage);
      setLoading(false);
      setRefreshing(false);
    },
    [category, query, sort, page],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadFeed(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadFeed]);

  function handleToggleReaction(postId: string, kind: "like" | "bookmark") {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    const res = togglePostReactionState({ postId, kind });
    if (!res.updatedPost) return;
    setPosts((prev) =>
      prev.map((p) => (p.id === postId ? res.updatedPost! : p)),
    );
    if (kind === "like") {
      setLikedIds((prev) =>
        res.active ? Array.from(new Set([...prev, postId])) : prev.filter((id) => id !== postId),
      );
    } else {
      setSavedIds((prev) =>
        res.active ? Array.from(new Set([...prev, postId])) : prev.filter((id) => id !== postId),
      );
    }
  }

  return (
    <section className="mobile-content" aria-label="Community Feed">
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
                Community
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Setups, tutorials &amp; creator discussions ({totalCount})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => void loadFeed(true)}
              aria-label="Refresh community feed"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <RefreshCw size={16} className={refreshing ? "vm-spin" : undefined} />
            </button>
            <button
              type="button"
              onClick={onCreatePost}
              aria-label="Create community post"
              className="inline-flex min-h-[40px] items-center gap-1.5 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] px-3 text-xs font-bold text-white"
            >
              <Plus size={15} />
              <span>Post</span>
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <button
            type="button"
            onClick={onOpenHelpCenter}
            className="mobile-card flex items-center justify-center gap-1.5 p-2.5 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <HelpCircle size={15} className="text-cyan-400" />
            <span>Help Center &amp; FAQs</span>
          </button>
          <button
            type="button"
            onClick={onOpenFeedback}
            className="mobile-card flex items-center justify-center gap-1.5 p-2.5 text-xs font-bold"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <MessageSquarePlus size={15} className="text-violet-400" />
            <span>Feedback Board</span>
          </button>
        </div>

        <div className="mobile-search-bar">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search setups, devices, @creators..."
            aria-label="Search community posts"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {COMMUNITY_POST_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => {
                setCategory(cat);
                setPage(1);
              }}
              className={`mobile-pill ${
                category === cat ? "mobile-pill-active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <div className="flex gap-1.5">
            {(
              [
                { id: "trending", label: "Trending" },
                { id: "latest", label: "Latest" },
                { id: "top", label: "Most Liked" },
              ] as const
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setSort(opt.id)}
                className={`rounded-xl border px-2.5 py-1 text-[11px] font-bold ${
                  sort === opt.id
                    ? "border-violet-400/60 bg-violet-500/20 text-violet-200"
                    : "border-white/10 opacity-75"
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>

          {hiddenCount > 0 && (
            <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              {hiddenCount} hidden by moderation
            </span>
          )}
        </div>

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "error"}
            message={errorMessage}
          />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Community Feed"
            description="Fetching showcases, guides, and moderation-filtered discussions..."
          />
        ) : posts.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Matching Community Posts"
            description="Try a different topic or search query, or share your own Android customization setup."
            primaryActionLabel="Create Post"
            onPrimaryAction={onCreatePost}
            secondaryActionLabel="Reset Filters"
            onSecondaryAction={() => {
              setCategory("All");
              setQuery("");
              setPage(1);
            }}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {posts.map((post) => {
              const isLiked = likedIds.includes(post.id);
              const isSaved = savedIds.includes(post.id);

              return (
                <article
                  key={post.id}
                  className="mobile-card flex flex-col gap-3 p-3.5"
                  style={{
                    borderColor: post.isPinned
                      ? "rgba(139, 92, 246, 0.5)"
                      : "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <button
                      type="button"
                      onClick={() => onOpenCreatorProfile(post.authorHandle)}
                      className="flex min-w-0 items-center gap-2 text-left"
                    >
                      <img
                        src={post.authorAvatarUrl}
                        alt={post.authorName}
                        className="h-9 w-9 shrink-0 rounded-full object-cover"
                      />
                      <div className="min-w-0">
                        <div className="flex items-center gap-1 text-xs font-bold">
                          <span className="truncate">{post.authorName}</span>
                          {post.verifiedCreator && (
                            <BadgeCheck size={13} className="shrink-0 text-violet-400" />
                          )}
                        </div>
                        <div
                          className="truncate text-[11px]"
                          style={{ color: "var(--mobile-muted)" }}
                        >
                          {post.authorHandle} · {formatRelativeTimestamp(post.createdAt)}
                        </div>
                      </div>
                    </button>

                    <div className="flex shrink-0 items-center gap-1">
                      {post.isPinned && (
                        <span className="inline-flex items-center gap-1 rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                          <Pin size={10} />
                          Pinned
                        </span>
                      )}
                      <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold">
                        {post.category}
                      </span>
                    </div>
                  </div>

                  <button
                    type="button"
                    onClick={() => onSelectPost(post)}
                    className="flex flex-col gap-2 text-left"
                  >
                    <h2 className="text-sm font-extrabold leading-snug">
                      {post.title}
                    </h2>
                    <p
                      className="line-clamp-3 text-xs leading-relaxed"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {post.body}
                    </p>
                    {post.imageUrl && (
                      <div className="overflow-hidden rounded-2xl border border-white/10">
                        <img
                          src={post.imageUrl}
                          alt={post.title}
                          className="h-44 w-full object-cover"
                        />
                      </div>
                    )}
                    <div className="flex items-center gap-1.5 text-[11px] text-cyan-300">
                      <Sparkles size={12} />
                      <span>{post.deviceTag}</span>
                    </div>
                  </button>

                  <div
                    className="flex items-center justify-between border-t pt-2.5 text-xs"
                    style={{ borderColor: "var(--mobile-border)" }}
                  >
                    <div className="flex items-center gap-3">
                      <button
                        type="button"
                        onClick={() => handleToggleReaction(post.id, "like")}
                        className={`inline-flex min-h-[34px] items-center gap-1 font-bold ${
                          isLiked ? "text-rose-400" : "opacity-80"
                        }`}
                      >
                        <Heart size={15} fill={isLiked ? "currentColor" : "none"} />
                        <span>{formatCompactCount(post.likesCount)}</span>
                      </button>

                      <button
                        type="button"
                        onClick={() => onOpenComments(post)}
                        className="inline-flex min-h-[34px] items-center gap-1 font-bold opacity-85"
                      >
                        <MessageCircle size={15} />
                        <span>{post.commentsCount}</span>
                      </button>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleToggleReaction(post.id, "bookmark")}
                      aria-label={isSaved ? "Remove bookmark" : "Bookmark post"}
                      className={`inline-flex min-h-[34px] items-center gap-1 font-bold ${
                        isSaved ? "text-amber-300" : "opacity-80"
                      }`}
                    >
                      <Bookmark size={15} fill={isSaved ? "currentColor" : "none"} />
                      <span>{post.bookmarksCount}</span>
                    </button>
                  </div>
                </article>
              );
            })}

            {hasMore && (
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => setPage((p) => p + 1)}
              >
                <span>Load More Posts</span>
              </MobileButton>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
