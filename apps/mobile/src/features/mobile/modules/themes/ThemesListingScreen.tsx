import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Flame,
  History,
  LayoutGrid,
  List,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import {
  CURATED_THEME_CATALOG,
  THEME_CATEGORY_COLLECTIONS,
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
  onBack: () => void;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (theme: ThemeDetailRecord) => void;
  onSelectTheme: (theme: ThemeDetailRecord) => void;
};

const QUICK_PLATFORMS = [
  "All",
  "MIUI / HyperOS",
  "Android / AOSP",
  "Minimal",
  "Glass",
  "Dark",
  "Anime",
] as const;

export function ThemesListingScreen({
  initialPlatform = "All",
  activeCustomThemeId,
  savedIds,
  onBack,
  onOpenCategories,
  onOpenSearch,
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

  const spotlightThemes = (
    items.length > 0 ? items : CURATED_THEME_CATALOG
  ).slice(0, 4);

  return (
    <section className="mobile-content" aria-label="Themes Listing">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadThemes(0, filters);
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
              <h1 className="text-xl font-extrabold tracking-tight">Themes</h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Custom Android UI packs & live palettes
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenDownloadHistory}
              aria-label="Theme download history"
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
              aria-label="Search themes"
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
                void loadThemes(0, filters);
              }}
              aria-label="Refresh themes"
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
          aria-label="Theme platform filters"
        >
          {QUICK_PLATFORMS.map((platform) => {
            const active =
              filters.platform.toLowerCase() === platform.toLowerCase();
            return (
              <button
                key={platform}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateFilters({ platform })}
                className={`vm-cosmic-pill min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-bold ${
                  active ? "is-active" : ""
                }`}
              >
                {platform}
              </button>
            );
          })}
        </div>

        <div className="vm-cosmic-hero p-4 text-white">
          <img
            src="/images/live-wallpapers/digital-tunnel.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 top-0 h-full w-40 object-cover opacity-55 [mask-image:linear-gradient(to_left,black_40%,transparent_100%)]"
          />
          <div className="relative z-10 max-w-[74%] space-y-2">
            <h2 className="text-lg font-extrabold leading-tight tracking-tight">
              Elegant UI Themes
            </h2>
            <p className="text-[11px] text-purple-100/80">
              Make your device stylish with layered clock &amp; glass icons
            </p>
            <button
              type="button"
              onClick={() => {
                if (spotlightThemes[0]) {
                  onSelectTheme(spotlightThemes[0]);
                } else {
                  updateFilters({ platform: "Glass" });
                }
              }}
              className="inline-flex min-h-[36px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#ec4899] px-4 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(168,85,247,0.45)] transition active:scale-95"
            >
              Apply Now →
            </button>
          </div>
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold">
              <Flame size={15} className="text-orange-400" aria-hidden="true" />
              Themes of the Day
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="min-h-[34px] text-xs font-bold text-[#c084fc]"
            >
              Categories ({THEME_CATEGORY_COLLECTIONS.length})
            </button>
          </div>

          <div className="flex gap-3 overflow-x-auto pb-1">
            {spotlightThemes.map((theme) => (
              <ThemeCatalogCard
                key={`hot-${theme.id}`}
                theme={theme}
                variant="featured"
                isSaved={savedIds.includes(theme.id)}
                isApplied={activeCustomThemeId === theme.id}
                onToggleSave={onToggleSave}
                onSelect={onSelectTheme}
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
                activeFilterCount > 0 ? "#c084fc" : "var(--mobile-border)",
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
              aria-label="Toggle themes layout"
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
                  : "grid grid-cols-2 gap-3"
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
