import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, RefreshCw } from "lucide-react";
import {
  LIVE_WALLPAPER_CATEGORIES,
  type LiveWallpaperDetailRecord,
} from "../../core/domain/liveWallpaperModels";
import { fetchLiveWallpapersCatalogPage } from "../../core/services/mobileLiveWallpaperService";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { LiveWallpaperCatalogCard } from "./LiveWallpaperCatalogCard";

type LiveWallpaperCategoriesScreenProps = {
  savedIds: readonly string[];
  onBack: () => void;
  onSelectCategoryForListing: (category: string) => void;
  onSelectWallpaper: (wallpaper: LiveWallpaperDetailRecord) => void;
  onToggleSave: (wallpaper: LiveWallpaperDetailRecord) => void;
};

export function LiveWallpaperCategoriesScreen({
  savedIds,
  onBack,
  onSelectCategoryForListing,
  onSelectWallpaper,
  onToggleSave,
}: LiveWallpaperCategoriesScreenProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string>("Nature");
  const [items, setItems] = useState<LiveWallpaperDetailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategoryPreview = useCallback(
    async (categoryId: string, isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetchLiveWallpapersCatalogPage({
        filters: {
          category: categoryId,
          resolution: "all",
          qualityMode: "all",
          deviceCompat: "all",
          pricing: "all",
          sort: "trending",
        },
        page: 0,
        pageSize: 6,
      });

      setItems(res.items);
      setErrorMessage(res.errorMessage ?? null);
      setLoading(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategoryPreview(activeCategoryId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeCategoryId, loadCategoryPreview]);

  const activeCategoryMeta =
    LIVE_WALLPAPER_CATEGORIES.find((cat) => cat.id === activeCategoryId) ??
    LIVE_WALLPAPER_CATEGORIES[0];

  return (
    <section className="mobile-content" aria-label="Live wallpaper categories">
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
                Live Categories
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Animated collections by visual universe
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadCategoryPreview(activeCategoryId, true)}
            aria-label="Refresh category"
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

        <div className="grid grid-cols-2 gap-3">
          {LIVE_WALLPAPER_CATEGORIES.map((category) => {
            const selected = category.id === activeCategoryId;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategoryId(category.id)}
                className={`relative flex min-h-[112px] flex-col items-start justify-end overflow-hidden rounded-2xl border p-3 text-left text-white ${
                  selected ? "ring-2 ring-purple-300" : "border-white/15"
                }`}
              >
                <img
                  src={category.imageUrl}
                  alt={category.name}
                  className="absolute inset-0 h-full w-full object-cover"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/35 to-transparent" />
                <span className="relative z-10 rounded-full bg-black/45 px-2 py-0.5 text-[10px] font-bold">
                  {category.baselineCount}+ loops
                </span>
                <strong className="relative z-10 mt-1 block text-xs font-extrabold">
                  {category.name}
                </strong>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <h2 className="text-sm font-extrabold">{activeCategoryMeta.name}</h2>
          <button
            type="button"
            onClick={() => onSelectCategoryForListing(activeCategoryMeta.id)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-purple-400"
          >
            <span>Browse all {activeCategoryMeta.id}</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {errorMessage && (
          <MobileFeedbackBanner tone="warning" message={errorMessage} />
        )}

        {loading ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {Array.from({ length: 2 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton h-48 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((wp) => (
              <LiveWallpaperCatalogCard
                key={wp.id}
                wallpaper={wp}
                isSaved={savedIds.includes(wp.id)}
                onSelect={onSelectWallpaper}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
