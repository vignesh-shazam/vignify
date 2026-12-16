import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";
import {
  WALLPAPER_STYLE_COLLECTIONS,
  type WallpaperStyleCollection,
} from "../../core/domain/wallpaperModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchWallpapersCatalogPage } from "../../core/services/mobileWallpaperService.ts";
import { DiscoveryAssetCard } from "../discovery/DiscoveryAssetCard.tsx";
import { DiscoveryFeedGrid } from "../discovery/DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";

type WallpaperCategoriesScreenProps = {
  savedIds: readonly string[];
  onBack: () => void;
  onSelectStyleForListing: (styleName: string) => void;
  onSelectWallpaper: (item: DiscoveryItem) => void;
  onToggleSave: (id: string) => void;
};

export function WallpaperCategoriesScreen({
  savedIds,
  onBack,
  onSelectStyleForListing,
  onSelectWallpaper,
  onToggleSave,
}: WallpaperCategoriesScreenProps) {
  const [selectedStyle, setSelectedStyle] = useState<WallpaperStyleCollection>(
    WALLPAPER_STYLE_COLLECTIONS[0],
  );
  const [items, setItems] = useState<DiscoveryItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [fromCache, setFromCache] = useState(false);

  const loadStylePreview = useCallback(async (styleId: string) => {
    const res = await fetchWallpapersCatalogPage({
      page: 0,
      pageSize: 8,
      filters: {
        style: styleId,
        resolution: "all",
        orientation: "all",
        pricing: "all",
        sort: "trending",
      },
    });
    setItems(res.items);
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setFromCache(res.fromCache);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadStylePreview(selectedStyle.id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadStylePreview, selectedStyle.id]);

  function handleSelectCollection(col: WallpaperStyleCollection) {
    setLoading(true);
    setSelectedStyle(col);
  }

  return (
    <section className="mobile-content" aria-label="Wallpaper Categories">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadStylePreview(selectedStyle.id);
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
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
                Wallpaper Styles
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Browse curated collections by mood & finish
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void loadStylePreview(selectedStyle.id);
            }}
            aria-label="Refresh wallpaper categories"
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

        <div className="grid grid-cols-2 gap-3">
          {WALLPAPER_STYLE_COLLECTIONS.map((col) => {
            const active = col.id === selectedStyle.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => handleSelectCollection(col)}
                className="relative flex h-28 flex-col items-start justify-end overflow-hidden rounded-2xl border p-3 text-left text-white transition-transform active:scale-[0.98]"
                style={{
                  background: col.accentGradient,
                  borderColor: active ? "#c084fc" : "rgba(255,255,255,0.16)",
                  boxShadow: active
                    ? "0 0 0 2px rgba(192, 132, 252, 0.35)"
                    : undefined,
                }}
              >
                <img
                  src={col.previewImageUrl}
                  alt={col.name}
                  className="absolute inset-0 h-full w-full object-cover opacity-55"
                />
                <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
                <div className="relative z-10 flex w-full flex-col gap-0.5">
                  <div className="flex items-center justify-between">
                    <strong className="text-xs font-extrabold">{col.id}</strong>
                    <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold backdrop-blur-sm">
                      {formatCompactCount(col.baselineCount)}+
                    </span>
                  </div>
                  <span className="line-clamp-1 text-[10.5px] text-white/80">
                    {col.tagline}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <h2 className="text-sm font-extrabold">{selectedStyle.name}</h2>
          <button
            type="button"
            onClick={() => onSelectStyleForListing(selectedStyle.id)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#c084fc]"
          >
            Open Full List
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        {items.length > 0 && (
          <div className="hidden">
            {/* Ensure AssetCard variant import stays active cleanly when switching */}
            <DiscoveryAssetCard
              item={items[0]}
              isSaved={savedIds.includes(items[0].id)}
              onToggleSave={onToggleSave}
              onSelect={onSelectWallpaper}
            />
          </div>
        )}

        <DiscoveryFeedGrid
          items={items}
          layout="grid"
          loading={loading}
          loadingMore={false}
          hasMore={false}
          networkStatus={networkStatus}
          errorMessage={errorMessage}
          fromCache={fromCache}
          savedIds={savedIds}
          emptyTitle={`No ${selectedStyle.id} wallpapers loaded`}
          emptyDescription="Pull down or tap Open Full List to browse all available wallpapers."
          emptyActionLabel="Browse All Wallpapers"
          onEmptyAction={() => onSelectStyleForListing("All")}
          onRetry={() => {
            setRefreshing(true);
            void loadStylePreview(selectedStyle.id);
          }}
          onLoadMore={() => undefined}
          onToggleSave={onToggleSave}
          onSelect={onSelectWallpaper}
        />
      </DiscoveryPullToRefresh>
    </section>
  );
}
