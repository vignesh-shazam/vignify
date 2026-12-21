import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
  Grid2x2,
  History,
  LayoutGrid,
  List,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import {
  type ThemeDetailRecord,
  type ThemeDeviceBrandFilter,
  type ThemeFilterOptions,
} from "../../core/domain/themeModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchThemesCatalogPage } from "../../core/services/mobileThemeCatalogService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { ThemeCatalogCard } from "./ThemeCatalogCard.tsx";

type ThemesListingScreenProps = {
  initialPlatform?: string;
  activeCustomThemeId?: string | null;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenCategories: () => void;
  onOpenSearch?: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (theme: ThemeDetailRecord) => void;
  onSelectTheme: (theme: ThemeDetailRecord) => void;
};

const QUICK_PLATFORMS = [
  "Featured",
  "Dark",
  "Light",
  "Colorful",
  "Minimal",
  "Glass",
  "MIUI / HyperOS",
  "Android / AOSP",
] as const;

export function ThemesListingScreen({
  initialPlatform = "All",
  activeCustomThemeId,
  savedIds,
  onOpenCategories,
  onOpenDownloadHistory,
  onToggleSave,
  onSelectTheme,
}: ThemesListingScreenProps) {
  const [filters, setFilters] = useState<ThemeFilterOptions>(() => ({
    platform: initialPlatform || "All",
    androidVersion: "all",
    brand: "all",
    pricing: "all",
    sort: "trending",
    query: "",
  }));

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");

  const [items, setItems] = useState<ThemeDetailRecord[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const seqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadThemes = useCallback(
    async (targetPage: number, nextFilters: ThemeFilterOptions) => {
      const seq = ++seqRef.current;
      const res = await fetchThemesCatalogPage({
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
      void loadThemes(0, filters);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadThemes]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore || loading || !hasMore) return;
    setLoadingMore(true);
    void loadThemes(page + 1, filters);
  }, [filters, hasMore, loadThemes, loading, loadingMore, page]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore) return;
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) handleLoadMore();
      },
      { rootMargin: "150px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [handleLoadMore, hasMore, loading, loadingMore]);

  function updateFilters(patch: Partial<ThemeFilterOptions>) {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function resetFilters() {
    updateFilters({
      platform: "All",
      androidVersion: "all",
      brand: "all",
      pricing: "all",
      sort: "trending",
      query: "",
    });
  }

  const activeFilterCount =
    (filters.platform !== "All" ? 1 : 0) +
    (filters.androidVersion !== "all" ? 1 : 0) +
    (filters.brand !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0);

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Themes Listing"
    >
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadThemes(0, filters);
        }}
      >
        {/* Compact Header (Smaller colored title, no back arrow or duplicate search) */}
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Themes</h1>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Theme categories"
              className="vignify-wall-header-btn"
            >
              <Grid2x2 size={15} />
            </button>
            <button
              type="button"
              onClick={onOpenDownloadHistory}
              aria-label="Theme download history"
              className="vignify-wall-header-btn"
            >
              <History size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                void loadThemes(0, filters);
              }}
              aria-label="Refresh themes"
              className="vignify-wall-header-btn"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        {/* Scrollable Category Pills ("Featured" | "Dark" | "Light" | "Colorful" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Theme platform filters"
        >
          {QUICK_PLATFORMS.map((chip) => {
            const targetPlatform = chip === "Featured" ? "All" : chip;
            const active =
              filters.platform.toLowerCase() === targetPlatform.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  updateFilters({
                    platform: targetPlatform,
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

        {/* Compact Filter Bar & 3-Col Lockscreen Grid / List Toggle */}
        <div className="vignify-wall-toolbar">
          <div className="flex min-w-0 items-center gap-2">
            <label className="vignify-wall-select-wrap">
              <span className="sr-only">Filter by price</span>
              <select
                aria-label="Filter themes by price"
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

            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              aria-label="More theme filters"
              className={`vignify-wall-more-btn${activeFilterCount > 0 ? " is-active" : ""}`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>Filters</span>
              {activeFilterCount > 0 && (
                <span className="text-[11px] font-extrabold">
                  ({activeFilterCount})
                </span>
              )}
            </button>

            {activeFilterCount > 0 && (
              <button
                type="button"
                onClick={resetFilters}
                className="text-[11px] font-bold text-[#c084fc]"
              >
                Reset
              </button>
            )}
          </div>

          <div
            className="flex shrink-0 items-center gap-1.5"
            role="group"
            aria-label="Layout mode"
          >
            <button
              type="button"
              onClick={() => setLayoutMode("grid")}
              aria-label="3-column lockscreen grid layout"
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

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={errorMessage}
          />
        )}

        {loading && items.length === 0 ? (
          <div className="grid grid-cols-3 gap-2" aria-busy="true">
            {Array.from({ length: 6 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton aspect-[0.62] w-full rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No themes match these filters"
            description="Reset Android version, brand, or UI style filters to see all theme packs."
            primaryActionLabel="Reset Theme Filters"
            onPrimaryAction={resetFilters}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div
              className={
                layoutMode === "row"
                  ? "flex flex-col gap-2.5"
                  : "grid grid-cols-3 gap-2"
              }
            >
              {items.map((theme) => (
                <ThemeCatalogCard
                  key={theme.id}
                  theme={theme}
                  variant={layoutMode}
                  isSaved={savedIds.includes(theme.id)}
                  isApplied={activeCustomThemeId === theme.id}
                  onToggleSave={onToggleSave}
                  onSelect={onSelectTheme}
                />
              ))}
            </div>

            {hasMore && (
              <div ref={sentinelRef} className="pt-1">
                <MobileButton
                  type="button"
                  variant="secondary"
                  fullWidth
                  disabled={loadingMore}
                  leadingIcon={
                    loadingMore ? (
                      <Loader2 size={15} className="vm-spin" />
                    ) : undefined
                  }
                  onClick={handleLoadMore}
                >
                  {loadingMore ? "Loading themes..." : "Load More Themes"}
                </MobileButton>
              </div>
            )}
          </div>
        )}
      </DiscoveryPullToRefresh>

      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Theme filters"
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
              <h2 className="text-base font-extrabold">Theme Filters</h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close theme filters"
                className="grid h-10 w-10 place-items-center rounded-xl border"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Android Version
                </span>
                <select
                  aria-label="Android Version filter"
                  value={filters.androidVersion}
                  onChange={(e) =>
                    updateFilters({ androidVersion: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">All Versions</option>
                  <option value="15">Android 15+</option>
                  <option value="14">Android 14+</option>
                  <option value="13">Android 13+</option>
                  <option value="12">Android 12+</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Device / Brand
                </span>
                <select
                  aria-label="Device Brand filter"
                  value={filters.brand}
                  onChange={(e) =>
                    updateFilters({
                      brand: e.target.value as ThemeDeviceBrandFilter,
                    })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">All Brands</option>
                  <option value="xiaomi">Xiaomi / HyperOS</option>
                  <option value="pixel">Pixel / AOSP</option>
                  <option value="samsung">Samsung One UI</option>
                  <option value="oneplus">OnePlus OxygenOS</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Pricing
                </span>
                <select
                  aria-label="Pricing filter"
                  value={filters.pricing}
                  onChange={(e) =>
                    updateFilters({
                      pricing: e.target.value as DiscoveryPricingFilter,
                    })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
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
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Sort
                </span>
                <select
                  aria-label="Sort themes"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({
                      sort: e.target.value as DiscoverySortMode,
                    })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="trending">Most Popular</option>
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
