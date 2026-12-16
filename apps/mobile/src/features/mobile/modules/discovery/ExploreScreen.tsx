import { useState } from "react";
import { LayoutGrid, List, RefreshCw, Search, SlidersHorizontal } from "lucide-react";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  getCategoryDisplayName,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import { DiscoveryFeedGrid } from "./DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
import { FeaturedCollectionCarousel } from "./FeaturedCollectionCarousel.tsx";
import { usePaginatedDiscovery } from "./usePaginatedDiscovery.ts";

type ExploreScreenProps = {
  category: DiscoveryCategorySlug;
  queryFilter: string;
  savedIds: readonly string[];
  onCategoryChange: (category: DiscoveryCategorySlug) => void;
  onClearQueryFilter: () => void;
  onOpenUniversalSearch: () => void;
  onOpenCategories: () => void;
  onToggleSave: (id: string) => void;
  onSelect: (item: DiscoveryItem) => void;
};

export function ExploreScreen({
  category,
  queryFilter,
  savedIds,
  onCategoryChange,
  onClearQueryFilter,
  onOpenUniversalSearch,
  onOpenCategories,
  onToggleSave,
  onSelect,
}: ExploreScreenProps) {
  const [sortMode, setSortMode] = useState<DiscoverySortMode>("featured");
  const [pricingFilter, setPricingFilter] = useState<DiscoveryPricingFilter>("all");
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");

  const feed = usePaginatedDiscovery({
    sort: sortMode,
    category,
    pricing: pricingFilter,
    query: queryFilter,
    pageSize: 10,
  });

  function handleResetFilters() {
    onCategoryChange("all");
    setPricingFilter("all");
    setSortMode("featured");
    onClearQueryFilter();
  }

  return (
    <section className="mobile-content" aria-label="Explore catalog">
      <DiscoveryPullToRefresh
        refreshing={feed.refreshing}
        onRefresh={feed.refresh}
      >
        <div className="flex items-start justify-between gap-2">
          <div>
            <h1 className="text-xl font-extrabold tracking-tight">Explore</h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              {category === "all"
                ? "Discover community setups, walls, themes & icons"
                : `Browsing ${getCategoryDisplayName(category)}`}
            </p>
          </div>
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Open all categories"
              className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-2.5 text-xs font-bold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <SlidersHorizontal size={14} />
              <span>Browse</span>
            </button>
            <button
              type="button"
              onClick={() => void feed.refresh()}
              aria-label="Refresh explore feed"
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

        <button
          type="button"
          onClick={onOpenUniversalSearch}
          className="flex min-h-[46px] w-full items-center gap-2.5 rounded-2xl border px-3.5 text-left text-xs"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
            color: "var(--mobile-muted)",
          }}
        >
          <Search size={16} aria-hidden="true" />
          <span className="flex-1 truncate">
            {queryFilter
              ? `Searching: "${queryFilter}"`
              : "Search wallpapers, themes, icons, ringtones..."}
          </span>
        </button>

        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Category filters"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => onCategoryChange("all")}
            className={`min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors ${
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
                onClick={() => onCategoryChange(cat.slug)}
                className={`min-h-[38px] shrink-0 rounded-full border px-3.5 text-xs font-bold transition-colors ${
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

        <FeaturedCollectionCarousel
          onSelectCollection={(nextCat) => {
            onClearQueryFilter();
            onCategoryChange(nextCat);
          }}
        />

        <div className="flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-1.5" role="group" aria-label="Sort order">
            {(
              [
                { id: "featured", label: "Featured" },
                { id: "trending", label: "Trending" },
                { id: "latest", label: "Latest" },
              ] as const
            ).map(({ id, label }) => {
              const active = sortMode === id;
              return (
                <button
                  key={id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => setSortMode(id)}
                  className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold ${
                    active ? "border-[#c084fc] bg-purple-500/20 text-[#e9d5ff]" : ""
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
                  {label}
                </button>
              );
            })}
          </div>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Pricing filter"
              value={pricingFilter}
              onChange={(event) =>
                setPricingFilter(event.target.value as DiscoveryPricingFilter)
              }
              className="min-h-[36px] rounded-xl border px-2.5 text-xs font-semibold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
                color: "var(--mobile-text)",
              }}
            >
              <option value="all">All Prices</option>
              <option value="free">Free Only</option>
              <option value="premium">Premium</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setLayoutMode((prev) => (prev === "grid" ? "row" : "grid"))
              }
              aria-label={`Switch to ${layoutMode === "grid" ? "list" : "grid"} layout`}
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
          emptyTitle="No matching items in this filter"
          emptyDescription="Try switching categories or clearing your active filters."
          emptyActionLabel="Reset Filters"
          onEmptyAction={handleResetFilters}
          onRetry={() => void feed.refresh()}
          onLoadMore={() => void feed.loadMore()}
          onToggleSave={onToggleSave}
          onSelect={onSelect}
        />
      </DiscoveryPullToRefresh>
    </section>
  );
}
