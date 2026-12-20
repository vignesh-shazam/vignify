import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  BarChart3,
  Clock,
  CreditCard,
  Download,
  Eye,
  Layers,
  Plus,
  RefreshCw,
  Sparkles,
  Wallet,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type {
  CreatorOnboardingProfile,
  CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import {
  fetchCreatorDashboardSubmissions,
  fetchCreatorFinancialLedger,
  fetchCreatorOnboardingState,
} from "../../core/services/mobileCreatorDashboardService";
import { formatCreatorCount } from "../../core/services/mobileCreatorService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorDashboardScreenProps = {
  userId?: string | null;
  isAuthenticated: boolean;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenOnboarding: () => void;
  onOpenUploadWizard: () => void;
  onOpenContentManager: () => void;
  onOpenPerformance: () => void;
  onOpenEarnings: () => void;
  onOpenPayoutAccount: () => void;
  onOpenWithdrawal: () => void;
  onOpenTransactions: () => void;
  onSelectSubmission: (record: CreatorSubmissionRecord) => void;
};

function statusBadgeStyle(status: CreatorSubmissionRecord["status"]): {
  label: string;
  bg: string;
  text: string;
} {
  switch (status) {
    case "published":
      return {
        label: "Published",
        bg: "rgba(16, 185, 129, 0.16)",
        text: "#6ee7b7",
      };
    case "rejected":
      return {
        label: "Rejected",
        bg: "rgba(244, 63, 94, 0.16)",
        text: "#fda4af",
      };
    case "draft":
      return {
        label: "Draft",
        bg: "rgba(148, 163, 184, 0.18)",
        text: "#cbd5e1",
      };
    default:
      return {
        label: "In Review",
        bg: "rgba(245, 158, 11, 0.16)",
        text: "#fcd34d",
      };
  }
}

export function CreatorDashboardScreen({
  userId = null,
  isAuthenticated,
  localUploads,
  onBack,
  onRequireAuth,
  onOpenOnboarding,
  onOpenUploadWizard,
  onOpenContentManager,
  onOpenPerformance,
  onOpenEarnings,
  onOpenPayoutAccount,
  onOpenWithdrawal,
  onOpenTransactions,
  onSelectSubmission,
}: CreatorDashboardScreenProps) {
  const [onboarding, setOnboarding] =
    useState<CreatorOnboardingProfile | null>(null);
  const [submissions, setSubmissions] = useState<CreatorSubmissionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "info";
    message: string;
  } | null>(null);

  const loadDashboard = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const [obRes, subRes] = await Promise.all([
        fetchCreatorOnboardingState(userId),
        fetchCreatorDashboardSubmissions({ userId, localUploads }),
      ]);

      setOnboarding(obRes.profile);
      setSubmissions(subRes.items);
      if (subRes.errorMessage) {
        setBanner({
          tone: subRes.networkStatus === "offline" ? "warning" : "error",
          message: subRes.errorMessage,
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
      void loadDashboard(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDashboard]);

  const financial = useMemo(
    () =>
      fetchCreatorFinancialLedger({
        submissions,
        period: "30d",
      }),
    [submissions],
  );

  const totalViews = submissions.reduce((sum, i) => sum + i.viewsCount, 0);
  const totalDownloads = submissions.reduce(
    (sum, i) => sum + i.downloadsCount,
    0,
  );
  const totalLikes = submissions.reduce((sum, i) => sum + i.likesCount, 0);
  const publishedCount = submissions.filter(
    (i) => i.status === "published",
  ).length;
  const pendingCount = submissions.filter(
    (i) => i.status === "pending",
  ).length;

  return (
    <section className="mobile-content" aria-label="Creator Dashboard">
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
                Creator Dashboard
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Uploads, moderation, analytics & payouts
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadDashboard(true)}
            aria-label="Refresh Creator Dashboard"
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

        {!isAuthenticated && (
          <div
            className="mobile-card flex items-center justify-between gap-3 p-3.5"
            style={{
              borderColor: "rgba(139, 92, 246, 0.45)",
              background: "rgba(139, 92, 246, 0.12)",
            }}
          >
            <span className="text-xs leading-relaxed">
              Sign in to sync your Supabase uploads, analytics, and payout
              status.
            </span>
            <MobileButton
              variant="primary"
              onClick={() =>
                onRequireAuth("Sign in to access your Creator Dashboard.")
              }
            >
              Sign In
            </MobileButton>
          </div>
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Creator Dashboard"
            description="Fetching submissions, metrics, and ledger summary..."
          />
        ) : (
          <>
            <button
              type="button"
              onClick={onOpenOnboarding}
              className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="flex items-center gap-2.5">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-violet-500/20 text-violet-300">
                  {onboarding?.status === "approved" ? (
                    <BadgeCheck size={19} />
                  ) : onboarding?.status === "pending_review" ? (
                    <Clock size={19} />
                  ) : (
                    <Sparkles size={19} />
                  )}
                </div>
                <div>
                  <div className="text-sm font-bold">
                    {onboarding?.displayName || "Activate Creator Profile"}
                  </div>
                  <div
                    className="text-xs"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    Status:{" "}
                    {onboarding?.status === "approved"
                      ? "Verified Creator"
                      : onboarding?.status === "pending_review"
                        ? "Enrollment Active · Pending Badge"
                        : "Tap to complete onboarding"}
                  </div>
                </div>
              </div>
              <span className="text-xs font-semibold text-violet-400">
                Manage
              </span>
            </button>

            <div className="grid grid-cols-3 gap-2">
              <div className="vm-cosmic-card rounded-2xl p-3 text-center">
                <div className="mx-auto mb-1 grid h-7 w-7 place-items-center rounded-lg bg-cyan-500/20 text-cyan-300">
                  <Eye size={14} aria-hidden="true" />
                </div>
                <div className="text-base font-extrabold tabular-nums">
                  {formatCreatorCount(totalViews)}
                </div>
                <div className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                  Total Views
                </div>
              </div>

              <div className="vm-cosmic-card rounded-2xl p-3 text-center">
                <div className="mx-auto mb-1 grid h-7 w-7 place-items-center rounded-lg bg-purple-500/25 text-purple-300">
                  <Download size={14} aria-hidden="true" />
                </div>
                <div className="text-base font-extrabold tabular-nums">
                  {formatCreatorCount(totalDownloads)}
                </div>
                <div className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                  Downloads
                </div>
              </div>

              <div className="vm-cosmic-card rounded-2xl p-3 text-center">
                <div className="mx-auto mb-1 grid h-7 w-7 place-items-center rounded-lg bg-emerald-500/20 text-emerald-300">
                  <Wallet size={14} aria-hidden="true" />
                </div>
                <div className="text-base font-extrabold tabular-nums">
                  ₹{financial.summary.availableBalanceInr}
                </div>
                <div className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                  Earnings
                </div>
              </div>
            </div>

            {(() => {
              const chartSeries =
                submissions.length > 0
                  ? submissions.slice(0, 6).map((s) => s.viewsCount + s.downloadsCount)
                  : [0, 0, 0, 0];
              const maxVal = Math.max(1, ...chartSeries);
              const pts = chartSeries.map((val, i) => {
                const x =
                  chartSeries.length === 1
                    ? 140
                    : Math.round((i / (chartSeries.length - 1)) * 280);
                const y = Math.round(68 - (val / maxVal) * 52);
                return `${x},${y}`;
              });
              const linePts = pts.join(" ");
              const areaPts = `0,76 ${linePts} 280,76`;
              return (
                <div className="vm-cosmic-card rounded-2xl p-3.5">
                  <div className="mb-2 flex items-center justify-between text-xs">
                    <span className="font-bold">Catalog Reach Overview</span>
                    <span className="text-[11px] font-semibold text-[#c084fc]">
                      {publishedCount} live · {pendingCount} review · {formatCreatorCount(totalLikes)} likes
                    </span>
                  </div>
                  <svg
                    viewBox="0 0 280 78"
                    className="h-20 w-full overflow-visible"
                    aria-label="Creator submission engagement sparkline"
                  >
                    <defs>
                      <linearGradient id="vmCreatorAreaGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="#a855f7" stopOpacity="0.45" />
                        <stop offset="100%" stopColor="#7c3aed" stopOpacity="0" />
                      </linearGradient>
                    </defs>
                    <polygon points={areaPts} fill="url(#vmCreatorAreaGrad)" />
                    <polyline
                      points={linePts}
                      fill="none"
                      stroke="#d946ef"
                      strokeWidth="2.5"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                    />
                  </svg>
                </div>
              );
            })()}

            <MobileButton
              variant="primary"
              fullWidth
              onClick={onOpenUploadWizard}
            >
              <Plus size={16} />
              <span>Upload New Item</span>
            </MobileButton>

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={onOpenContentManager}
              >
                <Layers size={15} />
                <span>My Content</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={onOpenPerformance}
              >
                <BarChart3 size={15} />
                <span>Analytics</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={onOpenEarnings}
              >
                <Wallet size={15} />
                <span>Earnings</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={onOpenPayoutAccount}
              >
                <CreditCard size={15} />
                <span>Payout Account</span>
              </MobileButton>
            </div>

            <div className="flex items-center justify-between pt-1">
              <h2 className="text-sm font-bold">
                Your Content ({submissions.length})
              </h2>
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={onOpenWithdrawal}
                  className="text-xs font-semibold text-cyan-300"
                >
                  Withdraw
                </button>
                <button
                  type="button"
                  onClick={onOpenTransactions}
                  className="text-xs font-semibold text-violet-400"
                >
                  See All →
                </button>
              </div>
            </div>

            {submissions.length === 0 ? (
              <MobileStatusView
                kind="empty"
                title="No creator uploads yet"
                description="Launch the Upload Content wizard to publish your first wallpaper, theme, icon pack, or ringtone."
                primaryActionLabel="Upload Content"
                onPrimaryAction={onOpenUploadWizard}
              />
            ) : (
              <div className="flex flex-col gap-2.5">
                {submissions.slice(0, 6).map((item) => {
                  const badge = statusBadgeStyle(item.status);
                  return (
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
                        className="h-14 w-14 shrink-0 rounded-xl object-cover"
                      />
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center justify-between gap-2">
                          <span className="truncate text-sm font-bold">
                            {item.title}
                          </span>
                          <span
                            className="shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold"
                            style={{ background: badge.bg, color: badge.text }}
                          >
                            {badge.label}
                          </span>
                        </div>
                        <div
                          className="mt-0.5 text-xs"
                          style={{ color: "var(--mobile-muted)" }}
                        >
                          {item.category} ·{" "}
                          {item.isFree ? "Free" : `₹${item.priceInr}`}
                        </div>
                        <div
                          className="mt-1 flex items-center gap-3 text-[11px]"
                          style={{ color: "var(--mobile-muted)" }}
                        >
                          <span>{item.viewsCount} views</span>
                          <span>{item.downloadsCount} downloads</span>
                          <span>{item.likesCount} likes</span>
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
