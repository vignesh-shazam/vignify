import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, MessageSquarePlus, RefreshCw, Star } from "lucide-react";
import {
  computeCreatorReviewSummary,
  type CreatorProfileRecord,
  type CreatorReviewItem,
} from "../../core/domain/creatorModels";
import {
  fetchCreatorReviewsList,
  submitCreatorReviewEntry,
} from "../../core/services/mobileCreatorService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorReviewsScreenProps = {
  creator: CreatorProfileRecord;
  isAuthenticated: boolean;
  viewerHandle?: string | null;
  viewerName?: string | null;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
};

type StarFilter = "all" | 5 | 4 | 3 | 2 | 1;

const STAR_TIERS: readonly (5 | 4 | 3 | 2 | 1)[] = [5, 4, 3, 2, 1];

export function CreatorReviewsScreen({
  creator,
  isAuthenticated,
  viewerHandle = null,
  viewerName = null,
  onBack,
  onRequireAuth,
}: CreatorReviewsScreenProps) {
  const [reviews, setReviews] = useState<CreatorReviewItem[]>([]);
  const [starFilter, setStarFilter] = useState<StarFilter>("all");
  const [rating, setRating] = useState<1 | 2 | 3 | 4 | 5>(5);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadReviews = useCallback(() => {
    setLoading(true);
    try {
      const list = fetchCreatorReviewsList(creator.id);
      setReviews(list);
    } catch {
      setBanner({
        tone: "error",
        message: "Unable to load creator reviews right now.",
      });
    } finally {
      setLoading(false);
    }
  }, [creator.id]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadReviews();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadReviews]);

  const summary = useMemo(
    () => computeCreatorReviewSummary(reviews),
    [reviews],
  );

  const visibleReviews = useMemo(() => {
    if (starFilter === "all") return reviews;
    return reviews.filter((r) => r.rating === starFilter);
  }, [reviews, starFilter]);

  function handleSubmitReview() {
    if (submitting) return;
    if (!isAuthenticated) {
      onRequireAuth(
        `Sign in to post a review for ${creator.displayName}. Your written feedback is preserved.`,
      );
      return;
    }

    setSubmitting(true);
    const res = submitCreatorReviewEntry({
      creatorId: creator.id,
      reviewerHandle: viewerHandle || "@vignify_user",
      reviewerName: viewerName || "Vignify Member",
      rating,
      comment,
    });

    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSubmitting(false);
      return;
    }

    setComment("");
    setRating(5);
    setStarFilter("all");
    setReviews(fetchCreatorReviewsList(creator.id));
    setBanner({ tone: "success", message: res.message });
    setSubmitting(false);
  }

  return (
    <section className="mobile-content" aria-label="Creator Reviews">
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
              <h1 className="truncate text-xl font-extrabold tracking-tight">
                {creator.displayName} Reviews
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Community ratings & feedback
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={loadReviews}
            aria-label="Refresh reviews"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div
          className="mobile-card flex items-center gap-4 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex flex-col items-center justify-center px-2 text-center">
            <span className="text-3xl font-extrabold">
              {(summary.totalCount > 0
                ? summary.averageRating
                : creator.averageRating
              ).toFixed(1)}
            </span>
            <div className="mt-1 flex items-center gap-0.5 text-amber-400">
              {STAR_TIERS.slice()
                .reverse()
                .map((n) => (
                  <Star
                    key={n}
                    size={12}
                    className={
                      n <=
                      Math.round(
                        summary.totalCount > 0
                          ? summary.averageRating
                          : creator.averageRating,
                      )
                        ? "fill-amber-400 text-amber-400"
                        : "text-slate-600"
                    }
                  />
                ))}
            </div>
            <span
              className="mt-1 text-[11px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              {summary.totalCount} reviews
            </span>
          </div>

          <div className="flex flex-1 flex-col gap-1.5">
            {STAR_TIERS.map((tier) => {
              const count = summary.breakdown[tier];
              const pct =
                summary.totalCount > 0
                  ? Math.round((count / summary.totalCount) * 100)
                  : 0;
              return (
                <button
                  key={tier}
                  type="button"
                  onClick={() =>
                    setStarFilter((prev) => (prev === tier ? "all" : tier))
                  }
                  className="flex items-center gap-2 text-left text-[11px]"
                >
                  <span className="w-6 shrink-0 font-semibold">{tier}★</span>
                  <div
                    className="h-2 flex-1 overflow-hidden rounded-full"
                    style={{ background: "var(--mobile-surface-strong)" }}
                  >
                    <div
                      className="h-full rounded-full bg-amber-400"
                      style={{ width: `${pct}%` }}
                    />
                  </div>
                  <span
                    className="w-6 shrink-0 text-right"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setStarFilter("all")}
            className={`mobile-pill shrink-0 ${starFilter === "all" ? "mobile-pill-active" : ""}`}
          >
            All ({summary.totalCount})
          </button>
          {STAR_TIERS.map((tier) => (
            <button
              key={tier}
              type="button"
              onClick={() => setStarFilter(tier)}
              className={`mobile-pill shrink-0 ${starFilter === tier ? "mobile-pill-active" : ""}`}
            >
              {tier}★ ({summary.breakdown[tier]})
            </button>
          ))}
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold">Write a Review</h2>
            <span className="text-xs text-amber-400">{rating}/5 Stars</span>
          </div>

          <div className="flex items-center gap-2">
            {[1, 2, 3, 4, 5].map((value) => (
              <button
                key={value}
                type="button"
                aria-label={`Rate ${value} star${value > 1 ? "s" : ""}`}
                onClick={() => setRating(value as 1 | 2 | 3 | 4 | 5)}
                className="p-1 transition-transform active:scale-110"
              >
                <Star
                  size={22}
                  className={
                    value <= rating
                      ? "fill-amber-400 text-amber-400"
                      : "text-slate-600"
                  }
                />
              </button>
            ))}
          </div>

          <textarea
            rows={3}
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            maxLength={400}
            placeholder={`Share your feedback on ${creator.displayName}'s packs (5–400 chars)...`}
            className="rounded-xl border px-3 py-2 text-sm outline-none"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface-strong)",
            }}
          />

          <div className="flex items-center justify-between gap-2">
            <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              {comment.trim().length}/400 characters
            </span>
            <MobileButton
              variant="primary"
              busy={submitting}
              disabled={submitting}
              onClick={handleSubmitReview}
            >
              <MessageSquarePlus size={15} />
              <span>Publish Review</span>
            </MobileButton>
          </div>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Reviews"
            description="Fetching community feedback..."
          />
        ) : visibleReviews.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No reviews for this filter"
            description="Be the first to share honest feedback for this creator above."
            primaryActionLabel={starFilter !== "all" ? "Show All Reviews" : undefined}
            onPrimaryAction={
              starFilter !== "all" ? () => setStarFilter("all") : undefined
            }
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleReviews.map((item) => (
              <article
                key={item.id}
                className="mobile-card flex flex-col gap-2 p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="flex items-center justify-between gap-2">
                  <div className="min-w-0">
                    <span className="text-xs font-bold">{item.reviewerName}</span>
                    <span
                      className="ml-1.5 text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {item.reviewerHandle}
                    </span>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/15 px-2 py-0.5 text-[11px] font-bold text-amber-300">
                    <Star size={11} className="fill-amber-400 text-amber-400" />
                    {item.rating}.0
                  </span>
                </div>
                <p className="text-xs leading-relaxed">{item.comment}</p>
                {item.assetTitle && (
                  <span
                    className="text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    Pack: {item.assetTitle}
                  </span>
                )}
              </article>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
