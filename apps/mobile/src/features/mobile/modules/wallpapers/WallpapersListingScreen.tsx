import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  History,
  LayoutGrid,
  List,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  DiscoveryItem,
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import type {
  WallpaperFilterOptions,
  WallpaperOrientationFilter,
  WallpaperResolutionFilter,
} from "../../core/domain/wallpaperModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchWallpapersCatalogPage } from "../../core/services/mobileWallpaperService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { DiscoveryFeedGrid } from "../discovery/DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";

type WallpapersListingScreenProps = {
  initialStyle?: string;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (id: string) => void;
  onSelectWallpaper: (item: DiscoveryItem) => void;
};

const QUICK_STYLE_CHIPS = [
  "Featured",
  "Nature",
  "Anime",
  "Space",
  "AMOLED",
  "Minimal",
  "Dark",
  "Abstract",
] as const;

export function WallpapersListingScreen({
  initialStyle = "All",
  savedIds,
  onBack,
  onOpenCategories,
  onOpenSearch,
  onOpenDownloadHistory,
  onToggleSave,
  onSelectWallpaper,
}: WallpapersListingScreenProps) {
  const normalizedInitial =
    !initialStyle || initialStyle === "All" || initialStyle === "Featured"
      ? "All"
      : initialStyle;

  const [filters, setFilters] = useState<WallpaperFilterOptions>(() => ({
    style: normalizedInitial,
    resolution: "all",
    orientation: "all",
    pricing: "all",
    sort: normalizedInitial === "All" ? "featured" : "trending",
    query: "",
  }));

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");

  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [fromCache, setFromCache] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const seqRef = useRef(0);

  const loadCatalog = useCallback(
    async (targetPage: number, nextFilters: WallpaperFilterOptions) => {
      const seq = ++seqRef.current;
      const res = await fetchWallpapersCatalogPage({
        page: targetPage,
        pageSize: 12,
        filters: nextFilters,
      });
      if (seq !== seqRef.current) return;

      setItems((prev) =>
        targetPage === 0
          ? res.items
          : [
              ...prev,
              ...res.items.filter(
                (entry) => !prev.some((existing) => existing.id === entry.id),
              ),
            ],
      );
      setPage(targetPage);
      setHasMore(res.hasMore);
      setFromCache(res.fromCache);
      setNetworkStatus(res.networkStatus);
      setErrorMessage(res.errorMessage);
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCatalog(0, filters);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadCatalog]);

  function updateFilters(patch: Partial<WallpaperFilterOptions>) {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function resetFilters() {
    updateFilters({
      style: "All",
      resolution: "all",
      orientation: "all",
      pricing: "all",
      sort: "featured",
      query: "",
    });
  }

  const activeFilterCount =
    (filters.resolution !== "all" ? 1 : 0) +
    (filters.orientation !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.style !== "All" ? 1 : 0);

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Wallpapers Listing"
    >
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadCatalog(0, filters);
        }}
      >
        {/* Minimal Centered Header (Back | Wallpapers | Search) */}
        <div className="vignify-wall-header">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="vignify-wall-header-btn"
          >
            <ArrowLeft size={20} />
          </button>

          <h1 className="text-[18px] font-extrabold tracking-tight text-white">
            Wallpapers
          </h1>

          <button
            type="button"
            onClick={onOpenSearch}
            aria-label="Search wallpapers"
            className="vignify-wall-header-btn"
          >
            <Search size={19} />
          </button>
        </div>

        {/* Category Pills ("Featured" | "Nature" | "Anime" | "Space" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Wallpaper style filters"
        >
          {QUICK_STYLE_CHIPS.map((chip) => {
            const targetStyle = chip === "Featured" ? "All" : chip;
            const active =
              filters.style.toLowerCase() === targetStyle.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  updateFilters({
                    style: targetStyle,
                    sort: chip === "Featured" ? "featured" : filters.sort,
                  })
                }
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Compact Dropdown Filter Bar ("All v" | "4K v" | Grid / List Toggle) */}
        <div className="vignify-wall-toolbar">
          <div className="flex min-w-0 items-center gap-2">
            <label className="vignify-wall-select-wrap">
              <span className="sr-only">Filter by price</span>
              <select
                aria-label="Filter by price"
                value={filters.pricing}
                onChange={(e) =>
                  updateFilters({
                    pricing: e.target.value as DiscoveryPricingFilter,
                  })
                }
                className="vignify-wall-select"
              >
                <option value="all">All</option>
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </select>
              <ChevronDown
                size={13}
                className="vignify-wall-select-chevron"
                aria-hidden="true"
              />
            </label>

            <label className="vignify-wall-select-wrap">
              <span className="sr-only">Filter by resolution</span>
              <select
                aria-label="Filter by resolution"
                value={filters.resolution}
                onChange={(e) =>
                  updateFilters({
                    resolution: e.target.value as WallpaperResolutionFilter,
                  })
                }
                className="vignify-wall-select"
              >
                <option value="all">All Res</option>
                <option value="4k">4K</option>
                <option value="qhd">2K QHD</option>
                <option value="fhd">Full HD</option>
              </select>
              <ChevronDown
                size={13}
                className="vignify-wall-select-chevron"
                aria-hidden="true"
              />
            </label>

            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              aria-label="More wallpaper filters"
              className={`vignify-wall-more-btn${activeFilterCount > 0 ? " is-active" : ""}`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              {activeFilterCount > 0 && (
                <span className="text-[11px] font-extrabold">
                  {activeFilterCount}
                </span>
              )}
            </button>
          </div>

          <div
            className="flex shrink-0 items-center gap-1.5"
            role="group"
            aria-label="Layout mode"
          >
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              aria-label="3-column grid layout"
              aria-pressed={layoutMode === "grid"}
              className={`vignify-wall-layout-btn${layoutMode === "grid" ? " is-active" : ""}`}
            >
              <LayoutGrid size={16} />
            </button>
            <button
              type="button"
              onClick={() => setLayoutMode("row")}
              aria-label="List layout"
              aria-pressed={layoutMode === "row"}
              className={`vignify-wall-layout-btn${layoutMode === "row" ? " is-active" : ""}`}
            >
              <List size={16} />
            </button>
          </div>
        </div>

        <DiscoveryFeedGrid
          items={items}
          layout={layoutMode}
          columns={3}
          loading={loading}
          loadingMore={loadingMore}
          hasMore={hasMore}
          networkStatus={networkStatus}
          errorMessage={errorMessage}
          fromCache={fromCache}
          savedIds={savedIds}
          emptyTitle="No wallpapers match these filters"
          emptyDescription="Adjust resolution, orientation, or pricing filters to see more wallpapers."
          emptyActionLabel="Reset Wallpaper Filters"
          onEmptyAction={resetFilters}
          onRetry={() => {
            setRefreshing(true);
            void loadCatalog(0, filters);
          }}
          onLoadMore={() => {
            if (!loadingMore && hasMore) {
              setLoadingMore(true);
              void loadCatalog(page + 1, filters);
            }
          }}
          onToggleSave={onToggleSave}
          onSelect={onSelectWallpaper}
        />
      </DiscoveryPullToRefresh>

      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Wallpaper filters"
        >
          <div className="vm-cosmic-card flex w-full max-w-[440px] flex-col gap-4 rounded-3xl p-5 shadow-2xl">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold text-white">
                Wallpaper Filters
              </h2>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenDownloadHistory();
                  }}
                  aria-label="Download history"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10 text-white"
                >
                  <History size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenCategories();
                  }}
                  className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1.5 text-[11px] font-bold text-purple-200"
                >
                  Styles
                </button>
                <button
                  type="button"
                  onClick={() => setFilterSheetOpen(false)}
                  aria-label="Close filter sheet"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10 text-white"
                >
                  <X size={16} />
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase text-[#a6add4]">
                Resolution
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "All Resolutions" },
                    { id: "4k", label: "4K Ultra" },
                    { id: "qhd", label: "QHD 2K" },
                    { id: "fhd", label: "Full HD+" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      updateFilters({
                        resolution: id as WallpaperResolutionFilter,
                      })
                    }
                    className={`vm-cosmic-pill min-h-[36px] rounded-xl px-3 text-xs font-bold ${
                      filters.resolution === id ? "is-active" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase text-[#a6add4]">
                Orientation
              </span>
              <div className="flex flex-wrap gap-2">
                {(
                  [
                    { id: "all", label: "Any" },
                    { id: "portrait", label: "Portrait" },
                    { id: "landscape", label: "Landscape" },
                    { id: "square", label: "Square" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() =>
                      updateFilters({
                        orientation: id as WallpaperOrientationFilter,
                      })
                    }
                    className={`vm-cosmic-pill min-h-[36px] rounded-xl px-3 text-xs font-bold ${
                      filters.orientation === id ? "is-active" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase text-[#a6add4]">
                License &amp; Sort
              </span>
              <div className="grid grid-cols-2 gap-2">
                <select
                  aria-label="Filter by pricing"
                  value={filters.pricing}
                  onChange={(e) =>
                    updateFilters({
                      pricing: e.target.value as DiscoveryPricingFilter,
                    })
                  }
                  className="min-h-[42px] rounded-xl border border-purple-400/25 bg-[#120e2e] px-3 text-xs font-semibold text-white"
                >
                  <option value="all">Free &amp; Premium</option>
                  <option value="free">Free Only</option>
                  <option value="premium">Premium (INR)</option>
                </select>

                <select
                  aria-label="Sort wallpapers"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({
                      sort: e.target.value as DiscoverySortMode,
                    })
                  }
                  className="min-h-[42px] rounded-xl border border-purple-400/25 bg-[#120e2e] px-3 text-xs font-semibold text-white"
                >
                  <option value="trending">Most Downloaded</option>
                  <option value="latest">Newest First</option>
                  <option value="featured">Featured</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <MobileButton
                type="button"
                variant="secondary"
                onClick={() => {
                  resetFilters();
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
                Show Results ({items.length})
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
