import { useCallback, useEffect, useState } from "react";
import {
  BookmarkCheck,
  ChevronDown,
  CloudSun,
  Footprints,
  Grid2x2,
  Loader2,
  RefreshCw,
  SlidersHorizontal,
  Sparkles,
  Sun,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels";
import {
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
  onBack?: () => void;
  onOpenCategories: () => void;
  onOpenSearch?: () => void;
  onToggleSave: (widget: WidgetDetailRecord) => void;
  onSelectWidget: (widget: WidgetDetailRecord) => void;
};

const CATEGORY_PILLS = [
  "All",
  "Clock",
  "Weather",
  "Tools",
  "Calendar",
  "Music",
  "Battery",
  "Minimal",
  "Custom",
  "Fitness",
] as const;

export function WidgetsListingScreen({
  initialCategory = "All",
  savedIds,
  onOpenCategories,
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

  const [now, setNow] = useState<Date>(() => new Date());
  const [selectedPillLabel, setSelectedPillLabel] = useState<string>(
    initialCategory || "All",
  );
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

  useEffect(() => {
    const timer = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(timer);
  }, []);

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

  const timeString = `${String(now.getHours()).padStart(2, "0")}:${String(
    now.getMinutes(),
  ).padStart(2, "0")}`;
  const weekdayShort = now.toLocaleDateString("en-US", { weekday: "short" });
  const dayOfMonth = now.getDate();
  const fullDateLabel = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  const hourDeg = ((now.getHours() % 12) + now.getMinutes() / 60) * 30;
  const minuteDeg = now.getMinutes() * 6;

  function handleSelectCategoryPill(chip: string) {
    setSelectedPillLabel(chip);
    const mappedCategory = chip === "Tools" ? "System" : chip;
    setFilters((prev) => ({ ...prev, category: mappedCategory }));
  }

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Widgets catalog"
    >
      <div className="flex flex-col gap-3.5 pb-6">
        {/* Compact Header (No Back Arrow, Smaller Cosmic Colored Title) */}
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Widgets</h1>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Widget categories"
              className="vignify-wall-header-btn"
            >
              <Grid2x2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => void loadPage(filters, 0, "refresh")}
              aria-label="Refresh widgets"
              className="vignify-wall-header-btn"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        {/* Glowing Filter Pills ("All" | "Clock" | "Weather" | "Tools" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Widget categories"
        >
          {CATEGORY_PILLS.map((chip) => {
            const active =
              selectedPillLabel.toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleSelectCategoryPill(chip)}
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {chip}
              </button>
            );
          })}
        </div>

        {/* Asymmetric Bento Live Widget Showcase */}
        <div
          className="grid grid-cols-2 gap-2.5"
          aria-label="Featured live widget presets"
        >
          <div className="flex flex-col gap-2.5">
            <button
              type="button"
              onClick={() => handleSelectCategoryPill("Clock")}
              className="vignify-bento-card flex items-center justify-between p-3 text-left"
            >
              <div>
                <span className="text-[22px] leading-none font-extrabold text-white tabular-nums tracking-tight">
                  {timeString}
                </span>
                <p className="mt-1 text-[10.5px] font-medium text-[#b5b8dc]">
                  {fullDateLabel}
                </p>
              </div>
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-amber-400/15 text-amber-300 shadow-[0_0_16px_rgba(251,191,36,0.35)]">
                <Sun size={22} aria-hidden="true" />
              </span>
            </button>

            <button
              type="button"
              onClick={() => handleSelectCategoryPill("Fitness")}
              className="vignify-bento-card flex items-center gap-2.5 p-3 text-left"
            >
              <span className="relative grid h-11 w-11 shrink-0 place-items-center rounded-full border-[3.5px] border-emerald-400/85 bg-emerald-500/10 text-[10px] font-extrabold text-emerald-200 shadow-[0_0_12px_rgba(52,211,153,0.35)]">
                <Footprints size={15} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <span className="block text-[10.5px] font-semibold text-emerald-300">
                  Daily Steps
                </span>
                <strong className="block truncate text-sm font-extrabold text-white tabular-nums">
                  6,864
                </strong>
              </div>
            </button>
          </div>

          <button
            type="button"
            onClick={() => {
              if (items[0]) onSelectWidget(items[0]);
              else handleSelectCategoryPill("All");
            }}
            className="vignify-bento-card relative flex min-h-[154px] flex-col items-center justify-between overflow-hidden p-3 text-center"
            style={{
              background:
                "linear-gradient(155deg, rgba(44, 34, 88, 0.85), rgba(16, 16, 46, 0.92))",
            }}
          >
            <img
              src="/images/live-wallpapers/cherry-blossom.jpg"
              alt=""
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-55"
            />
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[#08071e]/95 via-[#0e0c2b]/25 to-transparent" />
            <span className="relative z-10 self-start rounded-full border border-white/20 bg-black/45 px-2 py-0.5 text-[9.5px] font-bold text-cyan-200 backdrop-blur-md">
              Live Card
            </span>
            <div className="relative z-10 flex w-full items-end justify-between gap-2 pt-4">
              <div className="text-left">
                <strong className="block text-xs font-extrabold text-white">
                  Aurora Pet
                </strong>
                <span className="text-[10px] text-purple-100/80">2x4 KWGT</span>
              </div>
              <span className="grid h-9 w-9 shrink-0 place-items-center rounded-full border-[2.5px] border-emerald-400 bg-black/60 text-[10px] font-extrabold text-emerald-300 shadow-[0_0_12px_rgba(52,211,153,0.45)]">
                80%
              </span>
            </div>
          </button>
        </div>

        {/* Popular Widgets Section & Classic Bento Row */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-extrabold tracking-tight text-white">
              Popular Widgets
            </h2>
            <button
              type="button"
              onClick={() => handleSelectCategoryPill("All")}
              className="text-xs font-bold text-[#c084fc]"
            >
              See All →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <div className="flex flex-col gap-2.5">
              <div className="vignify-bento-card grid grid-cols-2 gap-2 p-2.5">
                <button
                  type="button"
                  onClick={() => handleSelectCategoryPill("Tools")}
                  className="grid h-10 place-items-center rounded-xl bg-sky-500/20 text-sky-300"
                  aria-label="Filter connectivity widgets"
                >
                  <Wifi size={17} />
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCategoryPill("Music")}
                  className="grid h-10 place-items-center rounded-xl bg-purple-500/25 text-purple-200"
                  aria-label="Filter audio widgets"
                >
                  <Volume2 size={17} />
                </button>
              </div>

              <div className="grid grid-cols-2 gap-2">
                <button
                  type="button"
                  onClick={() => handleSelectCategoryPill("Calendar")}
                  className="flex flex-col items-center justify-center rounded-2xl bg-gradient-to-br from-slate-100 to-indigo-100 p-2 text-slate-900 shadow"
                >
                  <span className="text-[10px] font-bold uppercase text-indigo-700">
                    {weekdayShort}
                  </span>
                  <span className="text-xl leading-none font-black tabular-nums">
                    {dayOfMonth}
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => handleSelectCategoryPill("Weather")}
                  className="vignify-bento-card flex flex-col items-center justify-center p-2 text-white"
                >
                  <CloudSun size={16} className="text-cyan-300" />
                  <span className="mt-0.5 text-xs font-extrabold tabular-nums">
                    22°C
                  </span>
                </button>
              </div>
            </div>

            <button
              type="button"
              onClick={() => handleSelectCategoryPill("Clock")}
              aria-label="Filter analog clock widgets"
              className="flex flex-col items-center justify-center rounded-2xl border border-white/40 bg-gradient-to-br from-[#f8fafc] to-[#cbd5e1] p-3 text-slate-900 shadow-lg"
            >
              <div className="relative grid h-24 w-24 place-items-center rounded-full border-2 border-slate-300 bg-white shadow-inner">
                <span className="absolute top-1 text-[9px] font-extrabold text-slate-700">
                  12
                </span>
                <span className="absolute right-1.5 text-[9px] font-extrabold text-slate-700">
                  3
                </span>
                <span className="absolute bottom-1 text-[9px] font-extrabold text-slate-700">
                  6
                </span>
                <span className="absolute left-1.5 text-[9px] font-extrabold text-slate-700">
                  9
                </span>
                <span
                  className="absolute bottom-1/2 left-1/2 h-6 w-1 origin-bottom rounded-full bg-slate-900"
                  style={{
                    transform: `translate(-50%, 0) rotate(${hourDeg}deg)`,
                  }}
                />
                <span
                  className="absolute bottom-1/2 left-1/2 h-8 w-0.5 origin-bottom rounded-full bg-purple-600"
                  style={{
                    transform: `translate(-50%, 0) rotate(${minuteDeg}deg)`,
                  }}
                />
                <span className="h-2 w-2 rounded-full bg-slate-900" />
              </div>
            </button>
          </div>
        </div>

        {/* Filter Toolbar */}
        <div className="vignify-wall-toolbar">
          <div className="flex min-w-0 items-center gap-2">
            <label className="vignify-wall-select-wrap">
              <span className="sr-only">Filter widgets by price</span>
              <select
                aria-label="Filter widgets by price"
                value={filters.pricing}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    pricing: e.target.value as DiscoveryPricingFilter,
                  }))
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
              aria-label="Open widget filters"
              className={`vignify-wall-more-btn${activeFilterCount > 0 ? " is-active" : ""}`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
            </button>
          </div>

          <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-[#a6add4]">
            <Sparkles size={12} className="text-purple-400" />
            {visibleItems.length} widgets
          </span>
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
                setSelectedPillLabel("All");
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
