import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  History,
  LayoutGrid,
  List,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sparkles,
  X,
} from "lucide-react";
import type {
  DiscoveryItem,
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import {
  WALLPAPER_STYLE_COLLECTIONS,
  type WallpaperFilterOptions,
  type WallpaperOrientationFilter,
  type WallpaperResolutionFilter,
} from "../../core/domain/wallpaperModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import {
  ALL_CURATED_WALLPAPERS,
  fetchWallpapersCatalogPage,
} from "../../core/services/mobileWallpaperService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { DiscoveryAssetCard } from "../discovery/DiscoveryAssetCard.tsx";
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
  "All",
  "Nature",
  "AMOLED",
  "Minimal",
  "Dark",
  "Space",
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
  const [filters, setFilters] = useState<WallpaperFilterOptions>(() => ({
    style: initialStyle || "All",
    resolution: "all",
    orientation: "all",
    pricing: "all",
    sort: "trending",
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
      sort: "trending",
      query: "",
    });
  }

  const activeFilterCount =
    (filters.resolution !== "all" ? 1 : 0) +
    (filters.orientation !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.style !== "All" ? 1 : 0);

  const wallpaperOfDayItems = (
    items.length > 0 ? items : ALL_CURATED_WALLPAPERS
  ).slice(0, 5);

  return (
    <section className="mobile-content" aria-label="Wallpapers Listing">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadCatalog(0, filters);
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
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
              <h1 className="text-xl font-extrabold tracking-tight">
                Wallpapers
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                4K, AMOLED & creator drops
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenDownloadHistory}
              aria-label="Download history"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <History size={16} />
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search wallpapers"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <Search size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                void loadCatalog(0, filters);
              }}
              aria-label="Refresh wallpapers"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Wallpaper style filters"
        >
          {QUICK_STYLE_CHIPS.map((styleName) => {
            const active =
              filters.style.toLowerCase() === styleName.toLowerCase();
            return (
              <button
                key={styleName}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateFilters({ style: styleName })}
                className={`vm-cosmic-pill min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-bold ${
                  active ? "is-active" : ""
                }`}
              >
                {styleName}
              </button>
            );
          })}
        </div>

        <div className="vm-cosmic-hero p-4 text-white">
          <img
            src="/images/live-wallpapers/hero-cosmos.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
          />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-r from-[#08071c]/90 via-[#1b1044]/65 to-transparent" />
          <div className="relative z-10 max-w-[72%] space-y-2">
            <h2 className="text-lg font-extrabold leading-tight tracking-tight">
              Nature&apos;s Beauty in Your Hand
            </h2>
            <p className="text-[11px] text-purple-100/80">
              Ultra-crisp 4K &amp; AMOLED backdrops tuned for OLED depth
            </p>
            <button
              type="button"
              onClick={() => updateFilters({ style: "Nature" })}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#d946ef] px-4 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(168,85,247,0.45)] transition active:scale-95"
            >
              Explore Nature →
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold">
              <Sparkles size={15} className="text-[#c084fc]" aria-hidden="true" />
              Wallpaper of the Day
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="min-h-[34px] text-xs font-bold text-[#c084fc]"
            >
              Styles ({WALLPAPER_STYLE_COLLECTIONS.length})
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {wallpaperOfDayItems.map((item) => (
              <DiscoveryAssetCard
                key={`wod-${item.id}`}
                item={item}
                variant="featured"
                isSaved={savedIds.includes(item.id)}
                onToggleSave={onToggleSave}
                onSelect={onSelectWallpaper}
              />
            ))}
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
            style={{
              background:
                activeFilterCount > 0
                  ? "rgba(139, 92, 246, 0.22)"
                  : "var(--mobile-surface)",
              borderColor:
                activeFilterCount > 0
                  ? "#c084fc"
                  : "var(--mobile-border)",
            }}
          >
            <SlidersHorizontal size={14} aria-hidden="true" />
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>

          <div className="flex items-center gap-1.5">
            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="min-h-[36px] px-2 text-xs font-bold text-[#c084fc]"
              >
                Reset
              </button>
            )}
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
          items={items}
          layout={layoutMode}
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
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Wallpaper filters"
        >
          <div
            className="flex w-full max-w-[440px] flex-col gap-4 rounded-3xl border p-5 shadow-2xl"
            style={{
              background: "var(--mobile-bg)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Wallpaper Filters</h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close filter sheet"
                className="grid h-10 w-10 place-items-center rounded-xl border"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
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
                    className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold ${
                      filters.resolution === id
                        ? "border-[#c084fc] bg-purple-500/20 text-[#e9d5ff]"
                        : ""
                    }`}
                    style={
                      filters.resolution === id
                        ? undefined
                        : {
                            background: "var(--mobile-surface)",
                            borderColor: "var(--mobile-border)",
                          }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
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
                    className={`min-h-[36px] rounded-xl border px-3 text-xs font-bold ${
                      filters.orientation === id
                        ? "border-[#c084fc] bg-purple-500/20 text-[#e9d5ff]"
                        : ""
                    }`}
                    style={
                      filters.orientation === id
                        ? undefined
                        : {
                            background: "var(--mobile-surface)",
                            borderColor: "var(--mobile-border)",
                          }
                    }
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                License & Sort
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
                  className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">Free & Premium</option>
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
                  className="min-h-[42px] rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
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
