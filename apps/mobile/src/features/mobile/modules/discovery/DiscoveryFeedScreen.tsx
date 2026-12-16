import { useState } from "react";
import {
  ArrowLeft,
  Clock3,
  Flame,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  getCategoryDisplayName,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
} from "../../core/domain/discoveryModels.ts";
import { DiscoveryFeedGrid } from "./DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
import { usePaginatedDiscovery } from "./usePaginatedDiscovery.ts";

type DiscoveryFeedScreenProps = {
  mode: "trending" | "latest";
  initialCategory?: DiscoveryCategorySlug;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenSearch: () => void;
  onToggleSave: (id: string) => void;
  onSelect: (item: DiscoveryItem) => void;
};

export function DiscoveryFeedScreen({
  mode,
  initialCategory = "all",
  savedIds,
  onBack,
  onOpenSearch,
  onToggleSave,
  onSelect,
}: DiscoveryFeedScreenProps) {
  const [category, setCategory] =
    useState<DiscoveryCategorySlug>(initialCategory);
  const [pricingFilter, setPricingFilter] =
    useState<DiscoveryPricingFilter>("all");
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");

  const feed = usePaginatedDiscovery({
    sort: mode,
    category,
    pricing: pricingFilter,
    pageSize: 12,
  });

  const isTrending = mode === "trending";

  return (
    <section
      className="mobile-content"
      aria-label={isTrending ? "Trending Feed" : "Latest Additions"}
    >
      <DiscoveryPullToRefresh
        refreshing={feed.refreshing}
        onRefresh={feed.refresh}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="inline-flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
                {isTrending ? (
                  <Flame size={18} className="text-orange-400" aria-hidden="true" />
                ) : (
                  <Clock3 size={18} className="text-cyan-400" aria-hidden="true" />
                )}
                <span>{isTrending ? "Trending" : "Latest"}</span>
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {isTrending
                  ? `Ranked by downloads & likes · ${getCategoryDisplayName(category)}`
                  : `Most recently published · ${getCategoryDisplayName(category)}`}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search items"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <Search size={15} />
            </button>
            <button
              type="button"
              onClick={() => void feed.refresh()}
              aria-label={`Refresh ${mode} feed`}
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <RefreshCw
                size={15}
                className={feed.refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Feed categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => setCategory("all")}
            className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-bold ${
              category === "all"
                ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
            style={
              category === "all"
                ? undefined
                : {
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                  }
            }
          >
            All
          </button>
          {MOBILE_DISCOVERY_CATEGORIES.map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setCategory(cat.slug)}
                className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-bold ${
                  active
                    ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                    : ""
                }`}
                style={
                  active
                    ? undefined
                    : {
                        background: "var(--mobile-surface)",
                        borderColor: "var(--mobile-border)",
                      }
                }
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between gap-2">
          <span
            className="rounded-full border px-3 py-1 text-[11px] font-bold"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-muted)",
            }}
          >
            {isTrending ? "Sorted by popularity" : "Sorted newest first"}
          </span>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Filter by pricing"
              value={pricingFilter}
              onChange={(event) =>
                setPricingFilter(event.target.value as DiscoveryPricingFilter)
              }
              className="min-h-[34px] rounded-xl border px-2 text-xs font-semibold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
                color: "var(--mobile-text)",
              }}
            >
              <option value="all">All Prices</option>
              <option value="free">Free</option>
              <option value="premium">Premium</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setLayoutMode((prev) => (prev === "grid" ? "row" : "grid"))
              }
              aria-label="Toggle layout"
              className="grid h-9 w-9 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              {layoutMode === "grid" ? (
                <List size={15} />
              ) : (
                <LayoutGrid size={15} />
              )}
            </button>
          </div>
        </div>

        <DiscoveryFeedGrid
          items={feed.items}
          layout={layoutMode}
          loading={feed.loading}
          loadingMore={feed.loadingMore}
          hasMore={feed.hasMore}
          networkStatus={feed.networkStatus}
          errorMessage={feed.errorMessage}
          fromCache={feed.fromCache}
          savedIds={savedIds}
          emptyTitle={
            isTrending
              ? "No trending items in this category"
              : "No recent additions in this category"
          }
          emptyDescription="Try switching to All categories or pulling down to refresh."
          emptyActionLabel="Show All Categories"
          onEmptyAction={() => {
            setCategory("all");
            setPricingFilter("all");
          }}
          onRetry={() => void feed.refresh()}
          onLoadMore={() => void feed.loadMore()}
          onToggleSave={onToggleSave}
          onSelect={onSelect}
        />
      </DiscoveryPullToRefresh>
    </section>
  );
}
