import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Download,
  Eye,
  Heart,
  Plus,
  RefreshCw,
  Search,
  X,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  CREATOR_UPLOAD_CATEGORIES,
  filterCreatorSubmissions,
  type CreatorContentFilterOptions,
  type CreatorContentStatus,
  type CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import { fetchCreatorDashboardSubmissions } from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorContentManagerScreenProps = {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onOpenUploadWizard: () => void;
  onSelectSubmission: (record: CreatorSubmissionRecord) => void;
};

const STATUS_TABS: { id: "all" | CreatorContentStatus; label: string }[] = [
  { id: "all", label: "All" },
  { id: "published", label: "Published" },
  { id: "pending", label: "In Review" },
  { id: "draft", label: "Drafts" },
  { id: "rejected", label: "Rejected" },
];

export function CreatorContentManagerScreen({
  userId = null,
  localUploads,
  onBack,
  onOpenUploadWizard,
  onSelectSubmission,
}: CreatorContentManagerScreenProps) {
  const [items, setItems] = useState<CreatorSubmissionRecord[]>([]);
  const [filters, setFilters] = useState<CreatorContentFilterOptions>({
    status: "all",
    category: "All",
    query: "",
    sort: "newest",
  });
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning";
    message: string;
  } | null>(null);

  const loadContent = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchCreatorDashboardSubmissions({
        userId,
        localUploads,
      });
      setItems(res.items);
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
      void loadContent(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadContent]);

  const filtered = useMemo(
    () => filterCreatorSubmissions(items, filters),
    [filters, items],
  );

  return (
    <section className="mobile-content" aria-label="My Published Content">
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
                My Published Content
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Manage drafts, reviews & live packs ({items.length})
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenUploadWizard}
              aria-label="Create upload"
              className="grid h-10 w-10 place-items-center rounded-xl bg-violet-600 text-white"
            >
              <Plus size={18} />
            </button>
            <button
              type="button"
              onClick={() => void loadContent(true)}
              aria-label="Refresh content list"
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
        </div>

        <div
          className="flex items-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Search
            size={16}
            className="shrink-0"
            style={{ color: "var(--mobile-muted)" }}
          />
          <input
            type="search"
            value={filters.query}
            onChange={(e) =>
              setFilters((prev) => ({ ...prev, query: e.target.value }))
            }
            placeholder="Search submissions..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {filters.query.length > 0 && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
              aria-label="Clear search"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_TABS.map((tab) => {
            const count =
              tab.id === "all"
                ? items.length
                : items.filter((i) => i.status === tab.id).length;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, status: tab.id }))
                }
                className={`mobile-pill shrink-0 ${
                  filters.status === tab.id ? "mobile-pill-active" : ""
                }`}
              >
                {tab.label} ({count})
              </button>
            );
          })}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {(["All", ...CREATOR_UPLOAD_CATEGORIES] as const).map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, category: cat }))
              }
              className={`mobile-pill shrink-0 ${
                filters.category === cat ? "mobile-pill-active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {(
            [
              { id: "newest", label: "Newest" },
              { id: "downloads", label: "Most Downloads" },
              { id: "views", label: "Most Views" },
              { id: "likes", label: "Most Likes" },
            ] as const
          ).map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, sort: s.id }))}
              className={`mobile-pill shrink-0 ${
                filters.sort === s.id ? "mobile-pill-active" : ""
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Your Content"
            description="Fetching moderation statuses and engagement stats..."
          />
        ) : filtered.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No matching submissions"
            description="Adjust status/category filters or upload your next creation."
            primaryActionLabel="Upload Content"
            onPrimaryAction={onOpenUploadWizard}
            secondaryActionLabel={
              filters.status !== "all" || filters.category !== "All" || filters.query
                ? "Reset Filters"
                : undefined
            }
            onSecondaryAction={() =>
              setFilters({
                status: "all",
                category: "All",
                query: "",
                sort: "newest",
              })
            }
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map((item) => (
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
                    <span className="rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold uppercase">
                      {item.status}
                    </span>
                  </div>
                  <div
                    className="mt-0.5 text-xs"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {item.category} · {item.isFree ? "Free" : `₹${item.priceInr}`}
                  </div>
                  <div
                    className="mt-1 flex items-center gap-3 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    <span className="inline-flex items-center gap-1">
                      <Eye size={11} />
                      {item.viewsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Download size={11} />
                      {item.downloadsCount}
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Heart size={11} />
                      {item.likesCount}
                    </span>
                  </div>
                </div>
              </button>
            ))}

            <MobileButton
              variant="secondary"
              fullWidth
              onClick={onOpenUploadWizard}
            >
              <Plus size={15} />
              <span>Submit New Pack</span>
            </MobileButton>
          </div>
        )}
      </div>
    </section>
  );
}
