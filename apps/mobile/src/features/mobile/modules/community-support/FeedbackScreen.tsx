import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronUp,
  Plus,
  RefreshCw,
  Search,
  Send,
  Star,
} from "lucide-react";
import {
  FEEDBACK_CATEGORIES,
  type FeedbackCategory,
  type FeedbackItemRecord,
  type FeedbackSortMode,
} from "../../core/domain/communitySupportModels";
import {
  fetchFeedbackBoardPage,
  submitFeedbackSuggestion,
  toggleFeedbackVote,
} from "../../core/services/mobileCommunitySupportService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { MobileTextField } from "../../shared/ui/MobileTextField";

type FeedbackScreenProps = {
  userId?: string | null;
  authorHandle?: string;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
};

const SUBMITTABLE_CATEGORIES = FEEDBACK_CATEGORIES.filter(
  (c): c is Exclude<FeedbackCategory, "All"> => c !== "All",
);

const PAGE_SIZE = 4;

export function FeedbackScreen({
  userId = null,
  authorHandle,
  isAuthenticated,
  onBack,
  onRequireSignIn,
}: FeedbackScreenProps) {
  const [category, setCategory] = useState<FeedbackCategory>("All");
  const [sort, setSort] = useState<FeedbackSortMode>("votes");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [items, setItems] = useState<FeedbackItemRecord[]>([]);
  const [totalCount, setTotalCount] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [upvotedIds, setUpvotedIds] = useState<string[]>([]);
  const [composerOpen, setComposerOpen] = useState(false);

  const [newCategory, setNewCategory] =
    useState<Exclude<FeedbackCategory, "All">>("Feature Request");
  const [newTitle, setNewTitle] = useState("");
  const [newDetails, setNewDetails] = useState("");
  const [newRating, setNewRating] = useState(5);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "success" | "warning" | "info";
    message: string;
  } | null>(null);

  const loadBoard = useCallback(() => {
    const res = fetchFeedbackBoardPage({
      category,
      query,
      sort,
      page,
      pageSize: PAGE_SIZE,
    });
    setItems(res.items);
    setTotalCount(res.totalCount);
    setHasMore(res.hasMore);
    setUpvotedIds(res.upvotedIds);
    if (res.networkStatus === "offline") {
      setBanner({
        tone: "warning",
        message: "Offline mode: showing cached feedback suggestions.",
      });
    }
  }, [category, query, sort, page]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadBoard();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadBoard]);

  function handleToggleVote(feedbackId: string) {
    if (!isAuthenticated) {
      onRequireSignIn();
      return;
    }
    const res = toggleFeedbackVote(feedbackId);
    setUpvotedIds(res.upvotedIds);
    if (res.updatedItem) {
      setItems((prev) =>
        prev.map((item) => (item.id === feedbackId ? res.updatedItem! : item)),
      );
    }
  }

  async function handleSubmitSuggestion() {
    if (submitting) return;
    if (!isAuthenticated) {
      setBanner({
        tone: "warning",
        message: "Sign in to submit product ideas and feedback.",
      });
      onRequireSignIn();
      return;
    }

    setSubmitting(true);
    setBanner(null);
    const res = await submitFeedbackSuggestion({
      category: newCategory,
      title: newTitle,
      details: newDetails,
      rating: newRating,
      userId,
      authorHandle,
    });
    setSubmitting(false);

    if (!res.ok) {
      setBanner({ tone: "error", message: res.error });
      return;
    }

    setNewTitle("");
    setNewDetails("");
    setComposerOpen(false);
    setBanner({ tone: "success", message: res.message });
    loadBoard();
  }

  function statusBadgeColor(status: FeedbackItemRecord["status"]) {
    if (status === "Shipped") return "bg-emerald-500/20 text-emerald-300";
    if (status === "Planned") return "bg-violet-500/20 text-violet-200";
    if (status === "Under Review") return "bg-cyan-500/20 text-cyan-200";
    return "bg-white/10 text-white/80";
  }

  return (
    <section className="mobile-content" aria-label="Feedback Board">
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
                Feedback
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Vote on features, UI polish &amp; pack requests ({totalCount})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={loadBoard}
              aria-label="Refresh feedback board"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <RefreshCw size={16} />
            </button>
            <button
              type="button"
              onClick={() => setComposerOpen((prev) => !prev)}
              className="inline-flex min-h-[40px] items-center gap-1 rounded-xl bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] px-3 text-xs font-bold text-white"
            >
              <Plus size={15} />
              <span>Suggest</span>
            </button>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {composerOpen && (
          <div
            className="mobile-card flex flex-col gap-3 p-4"
            style={{
              borderColor: "rgba(139, 92, 246, 0.55)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="text-sm font-extrabold">Submit Feedback</div>
            <div className="flex flex-wrap gap-1.5">
              {SUBMITTABLE_CATEGORIES.map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => setNewCategory(cat)}
                  className={`mobile-pill ${
                    newCategory === cat ? "mobile-pill-active" : ""
                  }`}
                >
                  {cat}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span style={{ color: "var(--mobile-muted)" }}>Experience Rating:</span>
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  type="button"
                  onClick={() => setNewRating(star)}
                  aria-label={`Rate ${star} stars`}
                  className={star <= newRating ? "text-amber-400" : "opacity-35"}
                >
                  <Star size={17} fill={star <= newRating ? "currentColor" : "none"} />
                </button>
              ))}
            </div>

            <MobileTextField
              label="Title"
              value={newTitle}
              onChange={(e) => setNewTitle(e.target.value)}
              placeholder="e.g. Lock-screen widget battery indicator"
              maxLength={100}
            />

            <textarea
              rows={3}
              value={newDetails}
              onChange={(e) => setNewDetails(e.target.value)}
              placeholder="Explain why this helps your setup (12–600 chars)..."
              maxLength={600}
              className="w-full rounded-2xl border bg-transparent p-3 text-sm outline-none"
              style={{
                borderColor: "var(--mobile-border)",
                color: "var(--mobile-text)",
              }}
            />

            <MobileButton
              variant="primary"
              fullWidth
              busy={submitting}
              onClick={() => void handleSubmitSuggestion()}
            >
              <Send size={14} />
              <span>Submit Feedback</span>
            </MobileButton>
          </div>
        )}

        <div className="mobile-search-bar">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setPage(1);
            }}
            placeholder="Search feature ideas & requests..."
            aria-label="Search feedback"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {FEEDBACK_CATEGORIES.map((cat) => (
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

        <div className="flex gap-1.5">
          {(
            [
              { id: "votes", label: "Top Voted" },
              { id: "newest", label: "Newest" },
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

        {items.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Matching Feedback"
            description="No suggestions matched your filters. Submit the first idea!"
            primaryActionLabel="Open Suggestion Box"
            onPrimaryAction={() => setComposerOpen(true)}
            secondaryActionLabel="Reset Filters"
            onSecondaryAction={() => {
              setCategory("All");
              setQuery("");
              setPage(1);
            }}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {items.map((item) => {
              const voted = upvotedIds.includes(item.id);
              return (
                <div
                  key={item.id}
                  className="mobile-card flex items-start gap-3 p-3.5 text-xs"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => handleToggleVote(item.id)}
                    aria-label={`Upvote ${item.title}`}
                    className={`flex min-h-[54px] min-w-[48px] shrink-0 flex-col items-center justify-center rounded-2xl border font-extrabold ${
                      voted
                        ? "border-violet-400/70 bg-violet-500/25 text-violet-200"
                        : "border-white/15 opacity-80"
                    }`}
                  >
                    <ChevronUp size={15} />
                    <span>{item.votesCount}</span>
                  </button>

                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase text-cyan-300">
                        {item.category}
                      </span>
                      <span
                        className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeColor(
                          item.status,
                        )}`}
                      >
                        {item.status}
                      </span>
                    </div>
                    <div className="mt-1 text-sm font-extrabold">
                      {item.title}
                    </div>
                    <p
                      className="mt-1 leading-relaxed"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {item.details}
                    </p>
                    <div
                      className="mt-2 flex items-center gap-2 text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      <span>{item.authorHandle}</span>
                      <span>·</span>
                      <span className="inline-flex items-center gap-0.5 text-amber-300">
                        <Star size={11} fill="currentColor" />
                        {item.rating}/5
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}

            {hasMore && (
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={() => setPage((p) => p + 1)}
              >
                <span>Load More Feedback</span>
              </MobileButton>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
