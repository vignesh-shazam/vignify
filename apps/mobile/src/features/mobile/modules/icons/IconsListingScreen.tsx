import { useCallback, useEffect, useRef, useState } from "react";
import {
  ChevronDown,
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
  type IconFilterOptions,
  type IconPackDetailRecord,
  type IconShapeType,
} from "../../core/domain/iconPackModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchIconPacksCatalogPage } from "../../core/services/mobileIconService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { IconPackCatalogCard } from "./IconPackCatalogCard.tsx";

type IconsListingScreenProps = {
  initialStyle?: string;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenIconsOfTheDay?: () => void;
  onOpenSearch?: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (pack: IconPackDetailRecord) => void;
  onSelectPack: (pack: IconPackDetailRecord) => void;
};

const ICON_STYLE_TABS = [
  "All",
  "Neon",
  "Minimal",
  "Glass",
  "3D",
  "Dark",
  "Gradient",
  "Anime",
] as const;

export function IconsListingScreen({
  initialStyle = "All",
  savedIds,
  onOpenDownloadHistory,
  onToggleSave,
  onSelectPack,
}: IconsListingScreenProps) {
  const [filters, setFilters] = useState<IconFilterOptions>(() => ({
    style: initialStyle || "All",
    shape: "all",
    launcher: "all",
    pricing: "all",
    sort: "trending",
    query: "",
  }));

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");
  const [items, setItems] = useState<IconPackDetailRecord[]>([]);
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

  const loadIcons = useCallback(
    async (targetPage: number, nextFilters: IconFilterOptions) => {
      const seq = ++seqRef.current;
      const res = await fetchIconPacksCatalogPage({
        page: targetPage,
        pageSize: 10,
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
      void loadIcons(0, filters);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadIcons]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore || loading || !hasMore) return;
    setLoadingMore(true);
    void loadIcons(page + 1, filters);
  }, [filters, hasMore, loadIcons, loading, loadingMore, page]);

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

  function updateFilters(patch: Partial<IconFilterOptions>) {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function resetFilters() {
    updateFilters({
      style: "All",
      shape: "all",
      launcher: "all",
      pricing: "all",
      sort: "trending",
      query: "",
    });
  }

  const activeFilterCount =
    (filters.style !== "All" ? 1 : 0) +
    (filters.shape !== "all" ? 1 : 0) +
    (filters.launcher !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0);

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Icons Listing"
    >
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadIcons(0, filters);
        }}
      >
        {/* Compact Header (No Back Arrow, No Duplicate Search, Smaller Colored Title) */}
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Icons</h1>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenDownloadHistory}
              aria-label="Icon pack download history"
              className="vignify-wall-header-btn"
            >
              <History size={15} />
            </button>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                void loadIcons(0, filters);
              }}
              aria-label="Refresh icon packs"
              className="vignify-wall-header-btn"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        {/* Style Pills ("All" | "Neon" | "Minimal" | "Glass" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Icon style filters"
        >
          {ICON_STYLE_TABS.map((styleName) => {
            const active =
              filters.style.toLowerCase() === styleName.toLowerCase();
            return (
              <button
                key={styleName}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateFilters({ style: styleName })}
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {styleName}
              </button>
            );
          })}
        </div>

        {/* Compact Filter Bar & Layout Toggle (No Hero Spotlight Banner) */}
        <div className="vignify-wall-toolbar">
          <div className="flex min-w-0 items-center gap-2">
            <label className="vignify-wall-select-wrap">
              <span className="sr-only">Filter icon packs by price</span>
              <select
                aria-label="Filter icon packs by price"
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
              aria-label="Open icon pack filters"
              className={`vignify-wall-more-btn${activeFilterCount > 0 ? " is-active" : ""}`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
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
              aria-label="Grid layout"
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
          <div className="grid grid-cols-2 gap-3" aria-busy="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton aspect-[3/4] w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No icon packs match these filters"
            description="Reset shape, launcher, or style filters to see available packs."
            primaryActionLabel="Reset Icon Filters"
            onPrimaryAction={resetFilters}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div
              className={
                layoutMode === "row"
                  ? "flex flex-col gap-2.5"
                  : "grid grid-cols-2 gap-3"
              }
            >
              {items.map((pack) => (
                <IconPackCatalogCard
                  key={pack.id}
                  pack={pack}
                  variant={layoutMode}
                  isSaved={savedIds.includes(pack.id)}
                  onToggleSave={onToggleSave}
                  onSelect={onSelectPack}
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
                  {loadingMore ? "Loading icon packs..." : "Load More Packs"}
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
          aria-label="Icon pack filters"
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
              <h2 className="text-base font-extrabold">Icon Pack Filters</h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close icon filters"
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
                  Icon Shape
                </span>
                <select
                  aria-label="Icon shape filter"
                  value={filters.shape}
                  onChange={(e) =>
                    updateFilters({
                      shape: e.target.value as "all" | IconShapeType,
                    })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">Any Shape</option>
                  <option value="squircle">Squircle</option>
                  <option value="circle">Circle</option>
                  <option value="rounded">Rounded</option>
                  <option value="teardrop">Teardrop</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Launcher
                </span>
                <select
                  aria-label="Launcher compatibility filter"
                  value={filters.launcher}
                  onChange={(e) =>
                    updateFilters({ launcher: e.target.value })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">All Launchers</option>
                  <option value="Nova">Nova Launcher</option>
                  <option value="Lawnchair">Lawnchair</option>
                  <option value="Smart">Smart Launcher</option>
                  <option value="Niagara">Niagara</option>
                  <option value="One UI">One UI Theme Park</option>
                  <option value="HyperOS">HyperOS / MIUI</option>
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
                  aria-label="Sort icon packs"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({ sort: e.target.value as DiscoverySortMode })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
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
