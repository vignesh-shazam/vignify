import { useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { ModuleFilterPopover } from "../../shared/ui/ModuleFilterPopover.tsx";
import { DiscoveryFeedGrid } from "./DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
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
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);

  const feed = usePaginatedDiscovery({
    sort: sortMode,
    category,
    pricing: pricingFilter,
    query: queryFilter,
    pageSize: 6,
  });

  const activeFilterCount =
    (category !== "all" ? 1 : 0) +
    (pricingFilter !== "all" ? 1 : 0) +
    (sortMode !== "featured" ? 1 : 0) +
    (layoutMode !== "grid" ? 1 : 0) +
    (queryFilter ? 1 : 0);

  function handleResetFilters() {
    onCategoryChange("all");
    setPricingFilter("all");
    setSortMode("featured");
    setLayoutMode("grid");
    onClearQueryFilter();
  }

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Explore catalog"
    >
      <DiscoveryPullToRefresh
        refreshing={feed.refreshing}
        onRefresh={feed.refresh}
      >
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Explore</h1>

          <button
            ref={filterBtnRef}
            type="button"
            onClick={() => setFilterSheetOpen((prev) => !prev)}
            aria-label="Open explore filters"
            aria-expanded={filterSheetOpen}
            className={`vignify-wall-header-btn${activeFilterCount > 0 ? " is-active" : ""}`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
          </button>
        </div>

        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Category filters"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => onCategoryChange("all")}
            className={`vignify-wall-pill${category === "all" ? " is-active" : ""}`}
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
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>

        <div className="flex flex-col gap-2">
          <div className="grid grid-cols-3 gap-2">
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
                  className={`vm-cosmic-card relative flex h-20 flex-col justify-end overflow-hidden rounded-2xl p-2 text-left ${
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

      <ModuleFilterPopover
        open={filterSheetOpen}
        anchorRef={filterBtnRef}
        ariaLabel="Explore filters"
        variant="cosmic"
        onClose={() => setFilterSheetOpen(false)}
      >
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Explore Filters
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenUniversalSearch();
                  }}
                  className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1.5 text-[11px] font-bold text-purple-200"
                >
                  Search
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenCategories();
                  }}
                  className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1.5 text-[11px] font-bold text-purple-200"
                >
                  Categories
                </button>
                <button
                  type="button"
                  onClick={() => setFilterSheetOpen(false)}
                  aria-label="Close explore filters"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10 text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase text-[#a6add4]">
                Sort Order
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "featured", label: "Featured" },
                    { id: "trending", label: "Trending" },
                    { id: "latest", label: "Latest" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setSortMode(id)}
                    className={`vm-cosmic-pill min-h-[38px] rounded-xl px-2 text-xs font-bold ${
                      sortMode === id ? "is-active" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase text-[#a6add4]">
                Pricing
              </span>
              <div className="grid grid-cols-3 gap-2">
                {(
                  [
                    { id: "all", label: "All Prices" },
                    { id: "free", label: "Free Only" },
                    { id: "premium", label: "Premium" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setPricingFilter(id)}
                    className={`vm-cosmic-pill min-h-[38px] rounded-xl px-2 text-xs font-bold ${
                      pricingFilter === id ? "is-active" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase text-[#a6add4]">
                Layout View
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "grid", label: "Grid View" },
                    { id: "row", label: "List View" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLayoutMode(id)}
                    className={`vm-cosmic-pill min-h-[38px] rounded-xl px-3 text-xs font-bold ${
                      layoutMode === id ? "is-active" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <MobileButton
                type="button"
                variant="secondary"
                onClick={() => {
                  handleResetFilters();
                  setFilterSheetOpen(false);
                }}
              >
                Reset All
              </MobileButton>
              <MobileButton
                type="button"
                variant="primary"
                onClick={() => setFilterSheetOpen(false)}
              >
                Show Results ({feed.items.length})
              </MobileButton>
            </div>
        </div>
      </ModuleFilterPopover>
    </section>
  );
}
