import { useCallback, useEffect, useRef, useState } from "react";
import {
  BatteryCharging,
  History,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels";
import {
  type LiveWallpaperDetailRecord,
  type LiveWallpaperDeviceId,
  type LiveWallpaperFilterOptions,
  type LiveWallpaperQualityId,
  type LiveWallpaperResolutionId,
} from "../../core/domain/liveWallpaperModels";
import {
  getLiveWallpaperPrefs,
  saveLiveWallpaperPrefs,
} from "../../core/services/liveWallpaperStorage";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService";
import { fetchLiveWallpapersCatalogPage } from "../../core/services/mobileLiveWallpaperService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { ModuleFeedFooter } from "../../shared/ui/ModuleFeedFooter";
import { ModuleFilterPopover } from "../../shared/ui/ModuleFilterPopover";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { LiveWallpaperCatalogCard } from "./LiveWallpaperCatalogCard";

type LiveWallpapersListingScreenProps = {
  initialCategory?: string;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenCategories: () => void;
  onOpenSearch?: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (wallpaper: LiveWallpaperDetailRecord) => void;
  onSelectWallpaper: (wallpaper: LiveWallpaperDetailRecord) => void;
};

const CATEGORY_TABS = [
  "All",
  "Nature",
  "Sci-Fi",
  "Fantasy",
  "Abstract",
  "Anime",
  "Space",
  "3D",
] as const;

export function LiveWallpapersListingScreen({
  initialCategory = "All",
  savedIds,
  onOpenCategories,
  onOpenDownloadHistory,
  onToggleSave,
  onSelectWallpaper,
}: LiveWallpapersListingScreenProps) {
  const [filters, setFilters] = useState<LiveWallpaperFilterOptions>(() => ({
    category: initialCategory || "All",
    resolution: "all",
    qualityMode: "all",
    deviceCompat: "all",
    pricing: "all",
    sort: "trending",
    query: "",
  }));

  const [autoPlayPreviews, setAutoPlayPreviews] = useState<boolean>(
    () => getLiveWallpaperPrefs().autoPlayPreviews,
  );
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const filterBtnRef = useRef<HTMLButtonElement | null>(null);
  const [items, setItems] = useState<LiveWallpaperDetailRecord[]>([]);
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
      nextFilters: LiveWallpaperFilterOptions,
      pageNum: number,
      mode: "reset" | "append" | "refresh",
    ) => {
      if (mode === "reset") setLoading(true);
      if (mode === "append") setLoadingMore(true);
      if (mode === "refresh") setRefreshing(true);

      const res = await fetchLiveWallpapersCatalogPage({
        filters: nextFilters,
        page: pageNum,
        pageSize: 6,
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

  const toggleAutoPlaySaver = () => {
    const nextVal = !autoPlayPreviews;
    setAutoPlayPreviews(nextVal);
    saveLiveWallpaperPrefs({
      autoPlayPreviews: nextVal,
      mutedByDefault: true,
    });
  };

  const activeFilterCount =
    (filters.resolution !== "all" ? 1 : 0) +
    (filters.qualityMode !== "all" ? 1 : 0) +
    (filters.deviceCompat !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.sort !== "trending" ? 1 : 0) +
    (layoutMode !== "grid" ? 1 : 0);

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Live wallpapers catalog"
    >
      <div className="flex flex-col gap-3.5 pb-6">
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Live Wallpapers</h1>

          <button
            ref={filterBtnRef}
            type="button"
            onClick={() => setFilterSheetOpen((prev) => !prev)}
            aria-label="Open live wallpaper filters"
            aria-expanded={filterSheetOpen}
            className={`vignify-wall-header-btn${activeFilterCount > 0 ? " is-active" : ""}`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
          </button>
        </div>

        {/* Category Pills ("All" | "Nature" | "Sci-Fi" | "Fantasy" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Live wallpaper categories"
        >
          {CATEGORY_TABS.map((cat) => {
            const active =
              filters.category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: cat }))
                }
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {errorMessage && networkStatus === "offline" && (
          <MobileFeedbackBanner tone="offline" message={errorMessage} />
        )}

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => void loadPage(filters, 0, "refresh")}
        >
          {loading ? (
            <div className="grid grid-cols-3 gap-2" aria-busy="true">
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="vm-skeleton aspect-[0.66] w-full rounded-2xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <div className="flex flex-col gap-2">
              <MobileStatusView
                kind="empty"
                title="No matching live wallpapers"
                description="Try clearing resolution, quality mode, or device filters."
                primaryActionLabel="Reset Filters"
                onPrimaryAction={() =>
                  setFilters({
                    category: "All",
                    resolution: "all",
                    qualityMode: "all",
                    deviceCompat: "all",
                    pricing: "all",
                    sort: "trending",
                    query: "",
                  })
                }
              />
              <ModuleFeedFooter
                hasMore={false}
                loadingMore={false}
                itemCount={0}
                onLoadMore={() => {}}
              />
            </div>
          ) : (
            <div className="flex flex-col gap-3">
              <div
                className={
                  layoutMode === "row"
                    ? "flex flex-col gap-3"
                    : "grid grid-cols-3 gap-2"
                }
              >
                {items.map((wp) => (
                  <LiveWallpaperCatalogCard
                    key={wp.id}
                    wallpaper={wp}
                    variant={layoutMode}
                    autoPlay={autoPlayPreviews}
                    isSaved={savedIds.includes(wp.id)}
                    onSelect={onSelectWallpaper}
                    onToggleSave={onToggleSave}
                  />
                ))}
              </div>

              <ModuleFeedFooter
                hasMore={hasMore}
                loadingMore={loadingMore}
                itemCount={items.length}
                onLoadMore={() => void loadPage(filters, page + 1, "append")}
              />
            </div>
          )}
        </DiscoveryPullToRefresh>
      </div>

      <ModuleFilterPopover
        open={filterSheetOpen}
        anchorRef={filterBtnRef}
        ariaLabel="Filter live wallpapers"
        variant="surface"
        onClose={() => setFilterSheetOpen(false)}
      >
        <div className="space-y-4">
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">
                Filter Live Wallpapers
              </strong>
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={toggleAutoPlaySaver}
                  aria-label={
                    autoPlayPreviews ? "Pause loop previews" : "Enable auto-play previews"
                  }
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10"
                >
                  <BatteryCharging
                    size={15}
                    className={autoPlayPreviews ? "text-emerald-300" : "text-slate-400"}
                  />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenDownloadHistory();
                  }}
                  aria-label="Live wallpaper downloads"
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
                  Categories
                </button>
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
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Layout View
              </span>
              <div className="grid grid-cols-2 gap-2">
                {(
                  [
                    { id: "grid", label: "3-Col Grid" },
                    { id: "row", label: "Expanded View" },
                  ] as const
                ).map(({ id, label }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setLayoutMode(id)}
                    className={`vm-cosmic-pill min-h-[36px] rounded-xl px-3 text-xs font-bold ${
                      layoutMode === id ? "is-active" : ""
                    }`}
                  >
                    {label}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Resolution & FPS
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  ["all", "4K 60fps", "4K 30fps", "FHD+ 120Hz", "WQHD+ AMOLED"] as const
                ).map((resOpt) => (
                  <button
                    key={resOpt}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        resolution: resOpt as LiveWallpaperResolutionId,
                      }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      filters.resolution === resOpt
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      filters.resolution === resOpt
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {resOpt === "all" ? "Any Resolution" : resOpt}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Quality & Device Target
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  ["all", "OLED Loop", "HDR10+", "Gyro Parallax", "Ultra Fluid"] as const
                ).map((qOpt) => (
                  <button
                    key={qOpt}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        qualityMode: qOpt as LiveWallpaperQualityId,
                      }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      filters.qualityMode === qOpt
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : ""
                    }`}
                    style={
                      filters.qualityMode === qOpt
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {qOpt === "all" ? "Any Quality" : qOpt}
                  </button>
                ))}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(
                  [
                    "all",
                    "Universal Android",
                    "Samsung One UI",
                    "Xiaomi HyperOS",
                    "Pixel Material You",
                  ] as const
                ).map((devOpt) => (
                  <button
                    key={devOpt}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        deviceCompat: devOpt as LiveWallpaperDeviceId,
                      }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-[11px] font-bold ${
                      filters.deviceCompat === devOpt
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      filters.deviceCompat === devOpt
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {devOpt === "all" ? "All Devices" : devOpt}
                  </button>
                ))}
              </div>
            </div>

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

            <div className="grid grid-cols-3 gap-1.5">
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

            <MobileButton
              variant="primary"
              fullWidth
              onClick={() => setFilterSheetOpen(false)}
            >
              Apply Filters
            </MobileButton>
        </div>
      </ModuleFilterPopover>
    </section>
  );
}
