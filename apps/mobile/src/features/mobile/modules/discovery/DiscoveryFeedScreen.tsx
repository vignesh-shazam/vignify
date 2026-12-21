import { useRef, useState } from "react";
import { SlidersHorizontal, X } from "lucide-react";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  getCategoryDisplayName,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
} from "../../core/domain/discoveryModels.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { ModuleFilterPopover } from "../../shared/ui/ModuleFilterPopover.tsx";
import { DiscoveryFeedGrid } from "./DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
import { usePaginatedDiscovery } from "./usePaginatedDiscovery.ts";

type DiscoveryFeedScreenProps = {
  mode: "trending" | "latest";
  initialCategory?: DiscoveryCategorySlug;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenSearch?: () => void;
  onToggleSave: (id: string) => void;
  onSelect: (item: DiscoveryItem) => void;
};

export function DiscoveryFeedScreen({
  mode,
  initialCategory = "all",
  savedIds,
  onToggleSave,
  onSelect,
}: DiscoveryFeedScreenProps) {
  const [category, setCategory] =
    useState<DiscoveryCategorySlug>(initialCategory);
  const [pricingFilter, setPricingFilter] =
    useState<DiscoveryPricingFilter>("all");
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);

  const feed = usePaginatedDiscovery({
    sort: mode,
    category,
    pricing: pricingFilter,
    pageSize: 6,
  });

  const isTrending = mode === "trending";
  const hasActiveFilters =
    pricingFilter !== "all" || layoutMode !== "grid" || category !== "all";

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label={isTrending ? "Trending Feed" : "Latest Additions"}
    >
      <DiscoveryPullToRefresh
        refreshing={feed.refreshing}
        onRefresh={feed.refresh}
      >
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">
            {isTrending ? "Trending" : "Latest"}
          </h1>

          <button
            ref={filterBtnRef}
            type="button"
            onClick={() => setFilterSheetOpen((prev) => !prev)}
            aria-label={`Open ${mode} filters`}
            aria-expanded={filterSheetOpen}
            className={`vignify-wall-header-btn${hasActiveFilters ? " is-active" : ""}`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
          </button>
        </div>

        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Feed categories"
        >
          <button
            type="button"
            role="tab"
            aria-selected={category === "all"}
            onClick={() => setCategory("all")}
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
                onClick={() => setCategory(cat.slug)}
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {cat.shortLabel}
              </button>
            );
          })}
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
          emptyDescription={`No matching items for ${getCategoryDisplayName(category)}.`}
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

      <ModuleFilterPopover
        open={filterSheetOpen}
        anchorRef={filterBtnRef}
        ariaLabel={`${isTrending ? "Trending" : "Latest"} filters`}
        variant="cosmic"
        onClose={() => setFilterSheetOpen(false)}
      >
        <div className="flex flex-col gap-4">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                {isTrending ? "Trending Filters" : "Latest Filters"}
              </h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close filters"
                className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10 text-white"
              >
                <X size={16} />
              </button>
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
                  setCategory("all");
                  setPricingFilter("all");
                  setLayoutMode("grid");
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
                Apply Filters
              </MobileButton>
            </div>
        </div>
      </ModuleFilterPopover>
    </section>
  );
}
