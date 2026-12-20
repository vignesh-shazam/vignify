import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BookmarkCheck,
  Footprints,
  Grid2x2,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Sun,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels";
import {
  WIDGET_CATEGORIES,
  type WidgetDetailRecord,
  type WidgetFilterOptions,
  type WidgetSizeId,
  type WidgetStyleId,
} from "../../core/domain/widgetModels";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService";
import { fetchWidgetsCatalogPage } from "../../core/services/mobileWidgetService";
import { getSavedWidgetConfigs } from "../../core/services/widgetStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { WidgetCatalogCard } from "./WidgetCatalogCard";

type WidgetsListingScreenProps = {
  initialCategory?: string;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
  onToggleSave: (widget: WidgetDetailRecord) => void;
  onSelectWidget: (widget: WidgetDetailRecord) => void;
};

const CATEGORY_PILLS = [
  "All",
  "Clock",
  "Weather",
  "Calendar",
  "Music",
  "System",
  "Battery",
  "Minimal",
  "Custom",
  "Fitness",
] as const;

export function WidgetsListingScreen({
  initialCategory = "All",
  savedIds,
  onBack,
  onOpenCategories,
  onOpenSearch,
  onToggleSave,
  onSelectWidget,
}: WidgetsListingScreenProps) {
  const [filters, setFilters] = useState<WidgetFilterOptions>(() => ({
    category: initialCategory || "All",
    style: "all",
    size: "all",
    androidCompat: "all",
    pricing: "all",
    sort: "trending",
    query: "",
  }));

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [savedConfigsOnly, setSavedConfigsOnly] = useState(false);
  const [items, setItems] = useState<WidgetDetailRecord[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPage = useCallback(
    async (
      nextFilters: WidgetFilterOptions,
      pageNum: number,
      mode: "reset" | "append" | "refresh",
    ) => {
      if (mode === "reset") setLoading(true);
      if (mode === "append") setLoadingMore(true);
      if (mode === "refresh") setRefreshing(true);

      const res = await fetchWidgetsCatalogPage({
        filters: nextFilters,
        page: pageNum,
        pageSize: 12,
      });

      setItems((prev) =>
        mode === "append" ? [...prev, ...res.items] : res.items,
      );
      setHasMore(res.hasMore);
      setPage(pageNum);
      setNetworkStatus(res.networkStatus);
      setErrorMessage(res.errorMessage ?? null);
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPage(filters, 0, "reset");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadPage]);

  const savedConfigMap = getSavedWidgetConfigs();
  const visibleItems = savedConfigsOnly
    ? items.filter((item) => item.id in savedConfigMap)
    : items;

  const activeFilterCount =
    (filters.style !== "all" ? 1 : 0) +
    (filters.size !== "all" ? 1 : 0) +
    (filters.androidCompat !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.sort !== "trending" ? 1 : 0) +
    (savedConfigsOnly ? 1 : 0);

  return (
    <section className="mobile-content" aria-label="Widgets catalog">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">Widgets</h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Home-screen & KWGT presets
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Widget categories"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Grid2x2 size={17} />
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search widgets"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Search size={17} />
            </button>
            <button
              type="button"
              onClick={() => void loadPage(filters, 0, "refresh")}
              aria-label="Refresh widgets"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <RefreshCw
                size={17}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2.5" aria-label="Featured live widget presets">
          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({ ...prev, category: "Clock" }))
            }
            className="vm-cosmic-card flex items-center justify-between rounded-2xl p-3 text-left"
          >
            <div>
              <span className="text-xl font-extrabold tabular-nums tracking-tight">
                10:24
              </span>
              <p className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                Tue, Dec 10
              </p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-amber-400/15 text-amber-300">
              <Sun size={18} aria-hidden="true" />
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              setFilters((prev) => ({ ...prev, category: "Fitness" }))
            }
            className="vm-cosmic-card flex items-center justify-between rounded-2xl p-3 text-left"
          >
            <div>
              <span className="inline-flex items-center gap-1 text-sm font-extrabold text-emerald-300">
                <Footprints size={14} aria-hidden="true" />
                6,864
              </span>
              <p className="text-[10.5px]" style={{ color: "var(--mobile-muted)" }}>
                Steps Preset
              </p>
            </div>
            <span className="grid h-9 w-9 place-items-center rounded-full border-2 border-emerald-400/70 bg-emerald-500/15 text-[10px] font-extrabold text-emerald-200">
              68%
            </span>
          </button>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold tracking-wide uppercase opacity-80">
              Widgets of the Day
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="text-xs font-bold text-purple-400"
            >
              All categories
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {WIDGET_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: cat.id }))
                }
                className="flex min-w-[104px] shrink-0 flex-col items-start justify-between rounded-2xl border border-white/15 p-2.5 text-left text-white"
                style={{ background: cat.accentGradient }}
              >
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-[9.5px] font-bold">
                  {cat.baselineCount}+
                </span>
                <strong className="mt-3 text-xs font-extrabold">{cat.id}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_PILLS.map((cat) => {
              const active =
                filters.category.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, category: cat }))
                  }
                  className={`vm-cosmic-pill min-h-[36px] shrink-0 rounded-full px-3 text-xs font-bold ${
                    active ? "is-active" : ""
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label="Open widget filters"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-bold"
            style={{
              borderColor:
                activeFilterCount > 0 ? "#c084fc" : "var(--mobile-border)",
              background:
                activeFilterCount > 0
                  ? "rgba(168,85,247,0.22)"
                  : "var(--mobile-surface)",
            }}
          >
            <SlidersHorizontal size={14} />
            <span>Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}</span>
          </button>
        </div>

        {Object.keys(savedConfigMap).length > 0 && (
          <button
            type="button"
            onClick={() => setSavedConfigsOnly((prev) => !prev)}
            className={`inline-flex min-h-[36px] items-center justify-center gap-2 rounded-2xl border px-3 text-xs font-bold ${
              savedConfigsOnly
                ? "border-emerald-400 bg-emerald-500/20 text-emerald-200"
                : ""
            }`}
            style={
              savedConfigsOnly
                ? undefined
                : {
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }
            }
          >
            <BookmarkCheck size={14} />
            <span>
              {savedConfigsOnly
                ? "Showing My Customized Widgets"
                : `Saved Configurations (${Object.keys(savedConfigMap).length})`}
            </span>
          </button>
        )}

        {errorMessage && (
          <div className="space-y-2">
            <MobileFeedbackBanner
              tone={networkStatus === "offline" ? "offline" : "error"}
              message={errorMessage}
            />
            <MobileButton
              variant="secondary"
              fullWidth
              onClick={() => void loadPage(filters, 0, "reset")}
            >
              Retry
            </MobileButton>
          </div>
        )}

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => void loadPage(filters, 0, "refresh")}
        >
          {loading ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="vm-skeleton h-40 w-full rounded-2xl" />
              ))}
            </div>
          ) : visibleItems.length === 0 ? (
            <MobileStatusView
              kind="empty"
              title="No matching widgets"
              description="Try clearing your style, size, or customization filters."
              primaryActionLabel="Reset Filters"
              onPrimaryAction={() => {
                setSavedConfigsOnly(false);
                setFilters({
                  category: "All",
                  style: "all",
                  size: "all",
                  androidCompat: "all",
                  pricing: "all",
                  sort: "trending",
                  query: "",
                });
              }}
            />
          ) : (
            <div className="flex flex-col gap-3">
              {visibleItems.map((widget) => (
                <WidgetCatalogCard
                  key={widget.id}
                  widget={widget}
                  isSaved={savedIds.includes(widget.id)}
                  onSelect={onSelectWidget}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>
          )}
        </DiscoveryPullToRefresh>

        {hasMore && !loading && !savedConfigsOnly && (
          <MobileButton
            variant="secondary"
            fullWidth
            disabled={loadingMore}
            onClick={() => void loadPage(filters, page + 1, "append")}
          >
            {loadingMore ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={16} className="vm-spin" />
                Loading more widgets...
              </span>
            ) : (
              "Load more widgets"
            )}
          </MobileButton>
        )}
      </div>

      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Widget filter options"
        >
          <div
            className="w-full max-w-md space-y-4 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">Filter Widgets</strong>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFilterSheetOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-xl border"
                style={{ borderColor: "var(--mobile-border)" }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Grid Size
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "2x2", "4x1", "4x2", "4x3", "4x4"] as const).map(
                  (sizeOpt) => (
                    <button
                      key={sizeOpt}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          size: sizeOpt as "all" | WidgetSizeId,
                        }))
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                        filters.size === sizeOpt
                          ? "border-purple-400 bg-purple-600 text-white"
                          : ""
                      }`}
                      style={
                        filters.size === sizeOpt
                          ? undefined
                          : { borderColor: "var(--mobile-border)" }
                      }
                    >
                      {sizeOpt === "all" ? "Any Size" : sizeOpt}
                    </button>
                  ),
                )}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Visual Style
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  ["all", "Glass", "Minimal", "Dynamic", "Neon", "Clean", "Anime", "Nature"] as const
                ).map((styleOpt) => (
                  <button
                    key={styleOpt}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        style: styleOpt as WidgetStyleId,
                      }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      filters.style === styleOpt
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      filters.style === styleOpt
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {styleOpt === "all" ? "Any Style" : styleOpt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Pricing & Sort
              </span>
              <div className="grid grid-cols-3 gap-1.5">
                {(
                  [
                    { id: "all", label: "All Tiers" },
                    { id: "free", label: "Free Only" },
                    { id: "premium", label: "Premium" },
                  ] as const
                ).map((tier) => (
                  <button
                    key={tier.id}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        pricing: tier.id as DiscoveryPricingFilter,
                      }))
                    }
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      filters.pricing === tier.id
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      filters.pricing === tier.id
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {tier.label}
                  </button>
                ))}
              </div>
              <div className="grid grid-cols-3 gap-1.5 pt-1">
                {(
                  [
                    { id: "trending", label: "Trending" },
                    { id: "latest", label: "Latest" },
                    { id: "popular", label: "Top Likes" },
                  ] as const
                ).map((sortMode) => (
                  <button
                    key={sortMode.id}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        sort: sortMode.id as DiscoverySortMode,
                      }))
                    }
                    className={`rounded-xl border py-2 text-xs font-bold ${
                      filters.sort === sortMode.id
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : ""
                    }`}
                    style={
                      filters.sort === sortMode.id
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {sortMode.label}
                  </button>
                ))}
              </div>
            </div>

            <MobileButton
              variant="primary"
              fullWidth
              onClick={() => setFilterSheetOpen(false)}
            >
              Apply Filters
            </MobileButton>
          </div>
        </div>
      )}
    </section>
  );
}
