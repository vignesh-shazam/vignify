import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  BatteryCharging,
  Grid2x2,
  History,
  Loader2,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels";
import {
  LIVE_WALLPAPER_CATEGORIES,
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
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { LiveWallpaperCatalogCard } from "./LiveWallpaperCatalogCard";

type LiveWallpapersListingScreenProps = {
  initialCategory?: string;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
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
  onBack,
  onOpenCategories,
  onOpenSearch,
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
  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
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
        pageSize: 10,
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
    (filters.sort !== "trending" ? 1 : 0);

  return (
    <section className="mobile-content" aria-label="Live wallpapers catalog">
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
              <h1 className="text-xl font-extrabold tracking-tight">
                Live Wallpapers
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Animated 60fps & 120Hz Android loops
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenDownloadHistory}
              aria-label="Live wallpaper downloads"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <History size={17} />
            </button>
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Live wallpaper categories"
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
              aria-label="Search live wallpapers"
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
              aria-label="Refresh live wallpapers"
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

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold tracking-wide uppercase opacity-80">
              Live Wallpapers of the Day
            </h2>
            <button
              type="button"
              onClick={toggleAutoPlaySaver}
              className="inline-flex items-center gap-1 text-[11px] font-bold text-emerald-300"
            >
              <BatteryCharging size={13} />
              <span>{autoPlayPreviews ? "Auto-play: On" : "Battery Saver: Paused"}</span>
            </button>
          </div>

          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {LIVE_WALLPAPER_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: cat.id }))
                }
                className="relative h-20 min-w-[116px] shrink-0 overflow-hidden rounded-2xl border border-white/15 text-left text-white"
              >
                <img
                  src={cat.imageUrl}
                  alt={cat.name}
                  className="h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent p-2 flex flex-col justify-end">
                  <strong className="text-xs font-extrabold">{cat.id}</strong>
                  <span className="text-[9.5px] text-white/80">
                    {cat.baselineCount}+ loops
                  </span>
                </div>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_TABS.map((cat) => {
              const active =
                filters.category.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, category: cat }))
                  }
                  className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
                    active ? "border-purple-400 bg-purple-600 text-white" : ""
                  }`}
                  style={
                    active
                      ? undefined
                      : {
                          borderColor: "var(--mobile-border)",
                          background: "var(--mobile-surface)",
                        }
                  }
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label="Open live wallpaper filters"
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
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>
        </div>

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
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="vm-skeleton h-52 w-full rounded-2xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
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
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((wp) => (
                <LiveWallpaperCatalogCard
                  key={wp.id}
                  wallpaper={wp}
                  autoPlay={autoPlayPreviews}
                  isSaved={savedIds.includes(wp.id)}
                  onSelect={onSelectWallpaper}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>
          )}
        </DiscoveryPullToRefresh>

        {hasMore && !loading && (
          <MobileButton
            variant="secondary"
            fullWidth
            disabled={loadingMore}
            onClick={() => void loadPage(filters, page + 1, "append")}
          >
            {loadingMore ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={16} className="vm-spin" />
                Loading more loops...
              </span>
            ) : (
              "Load more live wallpapers"
            )}
          </MobileButton>
        )}
      </div>

      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Filter live wallpapers"
        >
          <div
            className="w-full max-w-md space-y-4 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">
                Filter Live Wallpapers
              </strong>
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
        </div>
      )}
    </section>
  );
}
