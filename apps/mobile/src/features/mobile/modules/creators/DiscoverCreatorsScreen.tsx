import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Loader2,
  RefreshCw,
  Search,
  UserCheck,
  X,
} from "lucide-react";
import {
  CREATOR_SPECIALTY_OPTIONS,
  type CreatorFilterOptions,
  type CreatorProfileRecord,
  type CreatorSortMode,
} from "../../core/domain/creatorModels";
import { getFollowedCreatorIds } from "../../core/services/creatorStorage";
import {
  fetchCreatorsDirectoryPage,
  toggleFollowCreatorState,
} from "../../core/services/mobileCreatorService";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { CreatorDirectoryCard } from "./CreatorDirectoryCard";

type DiscoverCreatorsScreenProps = {
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onSelectCreator: (creator: CreatorProfileRecord) => void;
  onOpenFollowing: () => void;
};

const SORT_LABELS: { id: CreatorSortMode; label: string }[] = [
  { id: "followers", label: "Top Followers" },
  { id: "downloads", label: "Most Downloads" },
  { id: "rating", label: "Top Rated" },
  { id: "newest", label: "Newest" },
];

export function DiscoverCreatorsScreen({
  isAuthenticated,
  onBack,
  onRequireAuth,
  onSelectCreator,
  onOpenFollowing,
}: DiscoverCreatorsScreenProps) {
  const [filters, setFilters] = useState<CreatorFilterOptions>({
    specialty: "All",
    verifiedOnly: false,
    sort: "followers",
    query: "",
  });
  const [items, setItems] = useState<CreatorProfileRecord[]>([]);
  const [followedKeys, setFollowedKeys] = useState<string[]>(() =>
    getFollowedCreatorIds(),
  );
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [totalCount, setTotalCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadDirectory = useCallback(
    async (
      nextFilters: CreatorFilterOptions,
      pageNum: number,
      mode: "reset" | "append" | "refresh",
    ) => {
      if (mode === "reset") setLoading(true);
      if (mode === "append") setLoadingMore(true);
      if (mode === "refresh") setRefreshing(true);

      const res = await fetchCreatorsDirectoryPage({
        filters: nextFilters,
        page: pageNum,
        pageSize: 10,
      });

      setFollowedKeys(getFollowedCreatorIds());
      setNetworkStatus(res.networkStatus);
      setTotalCount(res.totalCount);
      setHasMore(res.hasMore);
      setPage(pageNum);

      if (res.errorMessage) {
        setBanner({
          tone: res.networkStatus === "offline" ? "warning" : "error",
          message: res.errorMessage,
        });
      } else if (mode !== "append") {
        setBanner(null);
      }

      setItems((prev) =>
        mode === "append" ? [...prev, ...res.items] : res.items,
      );
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDirectory(filters, 0, "reset");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadDirectory]);

  function handleToggleFollow(creator: CreatorProfileRecord) {
    const res = toggleFollowCreatorState({ creator, isAuthenticated });
    if (res.requiresAuth) {
      onRequireAuth(`Sign in to follow ${creator.displayName} and see updates.`);
      return;
    }
    setFollowedKeys(getFollowedCreatorIds());
    setBanner({
      tone: res.followed ? "success" : "info",
      message: res.followed
        ? `Following ${creator.displayName}.`
        : `Unfollowed ${creator.displayName}.`,
    });
  }

  function resetAllFilters() {
    setFilters({
      specialty: "All",
      verifiedOnly: false,
      sort: "followers",
      query: "",
    });
  }

  return (
    <section className="mobile-content" aria-label="Discover Creators">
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
                Discover Creators
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {totalCount} artists across themes, walls & widgets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onOpenFollowing}
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-semibold"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <UserCheck size={14} className="text-violet-400" />
              <span>Following ({followedKeys.length})</span>
            </button>
            <button
              type="button"
              onClick={() => void loadDirectory(filters, 0, "refresh")}
              aria-label="Refresh creators"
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
            placeholder="Search creators, @handles, or bio..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {filters.query.length > 0 && (
            <button
              type="button"
              onClick={() => setFilters((prev) => ({ ...prev, query: "" }))}
              aria-label="Clear creator search"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {CREATOR_SPECIALTY_OPTIONS.map((spec) => {
            const active = filters.specialty === spec;
            return (
              <button
                key={spec}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, specialty: spec }))
                }
                className={`mobile-pill shrink-0 ${active ? "mobile-pill-active" : ""}`}
              >
                {spec}
              </button>
            );
          })}
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({
                ...prev,
                verifiedOnly: !prev.verifiedOnly,
              }))
            }
            aria-pressed={filters.verifiedOnly}
            className={`mobile-pill shrink-0 ${filters.verifiedOnly ? "mobile-pill-active" : ""}`}
          >
            <BadgeCheck size={14} />
            <span>Verified Only</span>
          </button>

          {SORT_LABELS.map((option) => {
            const active = filters.sort === option.id;
            return (
              <button
                key={option.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, sort: option.id }))
                }
                className={`mobile-pill shrink-0 ${active ? "mobile-pill-active" : ""}`}
              >
                {option.label}
              </button>
            );
          })}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => loadDirectory(filters, 0, "refresh")}
        >
          {loading ? (
            <MobileStatusView
              kind="loading"
              title="Loading Creators"
              description="Fetching verified artists and featured packs..."
            />
          ) : items.length === 0 ? (
            <MobileStatusView
              kind={networkStatus === "offline" ? "offline" : "empty"}
              title="No matching creators"
              description="Try another handle, keyword, or specialty filter."
              primaryActionLabel="Reset Filters"
              onPrimaryAction={resetAllFilters}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((creator) => {
                const key = creator.slug || creator.id;
                return (
                  <CreatorDirectoryCard
                    key={creator.id}
                    creator={creator}
                    isFollowed={followedKeys.includes(key)}
                    onSelect={onSelectCreator}
                    onToggleFollow={handleToggleFollow}
                  />
                );
              })}

              {hasMore && (
                <MobileButton
                  variant="secondary"
                  fullWidth
                  busy={loadingMore}
                  onClick={() => void loadDirectory(filters, page + 1, "append")}
                >
                  {loadingMore ? (
                    <>
                      <Loader2 size={16} className="vm-spin" />
                      Loading More...
                    </>
                  ) : (
                    "Load More Creators"
                  )}
                </MobileButton>
              )}
            </div>
          )}
        </DiscoveryPullToRefresh>
      </div>
    </section>
  );
}
