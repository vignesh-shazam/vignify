import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BarChart3,
  Download,
  Eye,
  Heart,
  RefreshCw,
  TrendingUp,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type {
  AnalyticsPeriodFilter,
  CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import {
  fetchCreatorDashboardSubmissions,
  fetchCreatorPerformance,
} from "../../core/services/mobileCreatorDashboardService";
import { formatCreatorCount } from "../../core/services/mobileCreatorService";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type ContentPerformanceScreenProps = {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onSelectSubmission: (record: CreatorSubmissionRecord) => void;
  onOpenUploadWizard: () => void;
};

const PERIODS: { id: AnalyticsPeriodFilter; label: string }[] = [
  { id: "7d", label: "7 Days" },
  { id: "30d", label: "30 Days" },
  { id: "90d", label: "90 Days" },
  { id: "all", label: "All Time" },
];

export function ContentPerformanceScreen({
  userId = null,
  localUploads,
  onBack,
  onSelectSubmission,
  onOpenUploadWizard,
}: ContentPerformanceScreenProps) {
  const [submissions, setSubmissions] = useState<CreatorSubmissionRecord[]>([]);
  const [period, setPeriod] = useState<AnalyticsPeriodFilter>("30d");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const loadAnalytics = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchCreatorDashboardSubmissions({
        userId,
        localUploads,
      });
      setSubmissions(res.items);
      if (res.errorMessage) {
        setBanner({
          tone: res.networkStatus === "offline" ? "warning" : "error",
          message: res.errorMessage,
        });
      } else {
        setBanner(null);
      }
      setLoading(false);
      setRefreshing(false);
    },
    [localUploads, userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAnalytics(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAnalytics]);

  const metrics = useMemo(
    () => fetchCreatorPerformance(submissions, period),
    [period, submissions],
  );

  const maxCategoryDownloads = useMemo(
    () =>
      Math.max(
        1,
        ...metrics.categoryBreakdown.map((c) => c.downloads),
      ),
    [metrics.categoryBreakdown],
  );

  return (
    <section className="mobile-content" aria-label="Content Performance">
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
                Content Performance
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Reach, downloads & category conversion
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadAnalytics(true)}
            aria-label="Refresh analytics"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`mobile-pill shrink-0 ${
                period === p.id ? "mobile-pill-active" : ""
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Analytics"
            description="Aggregating item views, downloads, and likes..."
          />
        ) : metrics.totalItems === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No analytics in this date window"
            description="Try All Time or upload content to start tracking views and downloads."
            primaryActionLabel={period !== "all" ? "View All Time" : "Upload Content"}
            onPrimaryAction={
              period !== "all" ? () => setPeriod("all") : onOpenUploadWizard
            }
          />
        ) : (
          <>
            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <Eye size={14} className="text-cyan-400" />
                  Total Views
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {formatCreatorCount(metrics.totalViews)}
                </div>
              </div>

              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <Download size={14} className="text-emerald-400" />
                  Total Downloads
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {formatCreatorCount(metrics.totalDownloads)}
                </div>
              </div>

              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <Heart size={14} className="text-rose-400" />
                  Total Likes
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {formatCreatorCount(metrics.totalLikes)}
                </div>
              </div>

              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div
                  className="flex items-center gap-1.5 text-xs"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  <TrendingUp size={14} className="text-violet-400" />
                  Conversion
                </div>
                <div className="mt-1 text-xl font-extrabold">
                  {metrics.conversionRatePct}%
                </div>
              </div>
            </div>

            {metrics.categoryBreakdown.length > 0 && (
              <div
                className="mobile-card flex flex-col gap-3 p-4"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="flex items-center gap-2 text-sm font-bold">
                  <BarChart3 size={16} className="text-violet-400" />
                  <span>Category Breakdown</span>
                </div>
                {metrics.categoryBreakdown.map((row) => {
                  const pct = Math.round(
                    (row.downloads / maxCategoryDownloads) * 100,
                  );
                  return (
                    <div key={row.category} className="flex flex-col gap-1">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-semibold">
                          {row.category} ({row.itemsCount})
                        </span>
                        <span style={{ color: "var(--mobile-muted)" }}>
                          {row.downloads} dl · {row.views} views
                        </span>
                      </div>
                      <div
                        className="h-2 w-full overflow-hidden rounded-full"
                        style={{ background: "var(--mobile-surface-strong)" }}
                      >
                        <div
                          className="h-full rounded-full bg-violet-500"
                          style={{ width: `${Math.max(4, pct)}%` }}
                        />
                      </div>
                    </div>
                  );
                })}
              </div>
            )}

            <div className="flex flex-col gap-2.5">
              <h2 className="text-sm font-bold">Top Performing Items</h2>
              {metrics.topItems.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => onSelectSubmission(item)}
                  className="mobile-card flex items-center gap-3 p-3 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-12 w-12 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-bold">
                      {item.title}
                    </div>
                    <div
                      className="text-xs"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {item.downloadsCount} downloads · {item.viewsCount} views ·{" "}
                      {item.likesCount} likes
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </>
        )}
      </div>
    </section>
  );
}
