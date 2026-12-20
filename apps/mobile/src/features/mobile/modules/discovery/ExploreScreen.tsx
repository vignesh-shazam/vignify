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
          className="vm-cosmic-card flex min-h-[46px] w-full items-center gap-2.5 rounded-2xl px-3.5 text-left text-xs"
          style={{
            color: "var(--mobile-muted)",
          }}
        >
          <Search size={16} className="text-[#c084fc]" aria-hidden="true" />
          <span className="flex-1 truncate">
            {queryFilter
              ? `Searching: "${queryFilter}"`
              : "Search anything..."}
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
            className={`vm-cosmic-pill min-h-[38px] shrink-0 rounded-full px-4 text-xs font-bold ${
              category === "all" ? "is-active" : ""
            }`}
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
                className={`vm-cosmic-pill min-h-[38px] shrink-0 rounded-full px-4 text-xs font-bold ${
                  active ? "is-active" : ""
                }`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-bold tracking-tight">
              Popular Categories
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="text-xs font-bold text-[#c084fc]"
            >
              See All
            </button>
          </div>
          <div className="grid grid-cols-3 gap-2.5">
            {(
              [
                {
                  slug: "themes",
                  label: "Themes",
                  img: "/images/live-wallpapers/tile-fantasy.jpg",
                },
                {
                  slug: "wallpapers",
                  label: "Wallpapers",
                  img: "/images/live-wallpapers/hero-cosmos.jpg",
                },
                {
                  slug: "icon-packs",
                  label: "Icons",
                  img: "/images/live-wallpapers/digital-tunnel.jpg",
                },
                {
                  slug: "ringtones",
                  label: "Ringtones",
                  img: "/images/live-wallpapers/cherry-blossom.jpg",
                },
                {
                  slug: "widgets",
                  label: "Widgets",
                  img: "/images/live-wallpapers/space-explorer.jpg",
                },
                {
                  slug: "controls",
                  label: "Controls",
                  img: "/images/live-wallpapers/tile-scifi.jpg",
                },
              ] as const
            ).map((tile) => {
              const selected = category === tile.slug;
              return (
                <button
                  key={tile.slug}
                  type="button"
                  onClick={() => onCategoryChange(tile.slug)}
                  className={`vm-cosmic-card relative flex h-24 flex-col justify-end overflow-hidden rounded-2xl p-2 text-left ${
                    selected ? "ring-2 ring-[#c084fc]" : ""
                  }`}
                >
                  <img
                    src={tile.img}
                    alt={tile.label}
                    className="absolute inset-0 h-full w-full object-cover opacity-75"
                  />
                  <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#050510]/95 via-[#050510]/35 to-transparent" />
                  <span className="relative z-10 text-xs font-extrabold text-white">
                    {tile.label}
                  </span>
                </button>
              );
            })}
          </div>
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
                  className={`vm-cosmic-pill min-h-[36px] rounded-xl px-3 text-xs font-bold ${
                    active ? "is-active" : ""
                  }`}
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
