import {
  ArrowRight,
  Clock3,
  Flame,
  LayoutGrid,
  RefreshCw,
  Search,
  Sparkles,
  Upload,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type { MobileWallpaper } from "../../components/MobileWallpaperCard";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  normalizeCategorySlug,
  sortDiscoveryItems,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";
import {
  AppWindow,
  Image as WallpaperImg,
  Layers,
  Music2,
  Shapes,
  SlidersHorizontal,
} from "lucide-react";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { DiscoveryAssetCard } from "./DiscoveryAssetCard.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
import { FeaturedCollectionCarousel } from "./FeaturedCollectionCarousel.tsx";
import { usePaginatedDiscovery } from "./usePaginatedDiscovery.ts";

type HomeFeaturedScreenProps = {
  savedIds: readonly string[];
  uploadedItems?: readonly UploadedContent[];
  onOpenExplore: (categorySlug?: DiscoveryCategorySlug, query?: string) => void;
  onOpenUniversalSearch: () => void;
  onOpenCategories: () => void;
  onOpenTrending: () => void;
  onOpenLatest: () => void;
  onSelectWallpaper: (wallpaper: MobileWallpaper) => void;
  onToggleSave: (id: string) => void;
  onUploadContent?: () => void;
};

export function HomeFeaturedScreen({
  savedIds,
  uploadedItems = [],
  onOpenExplore,
  onOpenUniversalSearch,
  onOpenCategories,
  onOpenTrending,
  onOpenLatest,
  onSelectWallpaper,
  onToggleSave,
  onUploadContent,
}: HomeFeaturedScreenProps) {
  const trendingFeed = usePaginatedDiscovery({
    sort: "trending",
    category: "all",
    pageSize: 8,
  });

  const latestFeed = usePaginatedDiscovery({
    sort: "latest",
    category: "all",
    pageSize: 8,
  });

  const uploadedAsDiscovery: DiscoveryItem[] = uploadedItems.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    categorySlug: normalizeCategorySlug(item.category),
    imageUrl: item.previewUrl || "/images/vignify/creator-upload.png",
    rating: "New",
    description: item.description,
    creatorHandle: "@you",
    downloadsCount: 0,
    viewsCount: 0,
    likesCount: 0,
    isFree: true,
    priceInr: 0,
    createdAt: item.createdAt,
    isLive: false,
    accentGradient: "linear-gradient(135deg, #8b5cf6, #c026d3)",
  }));

  const trendingItems = sortDiscoveryItems(
    trendingFeed.items,
    "trending",
  ).slice(0, 6);
  const latestItems = [...uploadedAsDiscovery, ...latestFeed.items].slice(0, 4);
  const spotlightItem = trendingItems[0];

  const hasConnectivityNotice =
    Boolean(trendingFeed.errorMessage) &&
    (trendingFeed.networkStatus === "offline" ||
      trendingFeed.networkStatus === "timeout" ||
      trendingFeed.networkStatus === "error");

  async function handleRefreshHome() {
    await Promise.all([trendingFeed.refresh(), latestFeed.refresh()]);
  }

  return (
    <section className="mobile-content" aria-label="Featured Home">
      <DiscoveryPullToRefresh
        refreshing={trendingFeed.refreshing || latestFeed.refreshing}
        onRefresh={handleRefreshHome}
      >
        <div className="vm-cosmic-hero p-4 text-white">
          <img
            src="/images/live-wallpapers/space-explorer.jpg"
            alt=""
            aria-hidden="true"
            className="pointer-events-none absolute right-0 bottom-0 h-full w-44 object-cover opacity-55 mix-blend-lighten [mask-image:linear-gradient(to_left,black_45%,transparent_100%)]"
          />
          <div className="relative z-10 max-w-[74%] space-y-2">
            <span className="inline-flex items-center gap-1 rounded-full border border-purple-300/30 bg-purple-500/20 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-purple-100 backdrop-blur-md">
              <Sparkles size={11} aria-hidden="true" />
              Vignify Cosmic Studio
            </span>
            <h1 className="text-[20px] font-extrabold leading-tight tracking-tight">
              Discover Amazing Wallpapers &amp; Themes
            </h1>
            <p className="text-xs text-purple-100/80">
              Make your device truly yours!
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() => onOpenExplore("all")}
                className="inline-flex min-h-[38px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] via-[#a855f7] to-[#ec4899] px-4 text-xs font-extrabold text-white shadow-[0_8px_20px_rgba(168,85,247,0.48)] transition-transform active:scale-95"
              >
                Explore Now
                <ArrowRight size={14} aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={() => void handleRefreshHome()}
                aria-label="Refresh featured home"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-transform active:scale-90"
              >
                <RefreshCw
                  size={15}
                  className={
                    trendingFeed.refreshing || latestFeed.refreshing
                      ? "vm-spin"
                      : undefined
                  }
                />
              </button>
              <button
                type="button"
                onClick={onOpenUniversalSearch}
                aria-label="Open universal search"
                className="grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/35 text-white backdrop-blur-md transition-transform active:scale-90"
              >
                <Search size={15} />
              </button>
            </div>
          </div>
        </div>

        {hasConnectivityNotice && trendingFeed.errorMessage && (
          <MobileFeedbackBanner
            tone={trendingFeed.networkStatus === "offline" ? "offline" : "warning"}
            message={
              trendingFeed.fromCache
                ? `${trendingFeed.errorMessage} Showing cached feed.`
                : trendingFeed.errorMessage
            }
          />
        )}

        <div className="grid grid-cols-3 gap-2.5" aria-label="Primary categories">
          {(
            [
              {
                slug: "themes",
                label: "Themes",
                Icon: Layers,
                glow: "from-[#7c3aed] to-[#a855f7]",
              },
              {
                slug: "wallpapers",
                label: "Wallpapers",
                Icon: WallpaperImg,
                glow: "from-[#2563eb] to-[#22d3ee]",
              },
              {
                slug: "icon-packs",
                label: "Icons",
                Icon: Shapes,
                glow: "from-[#a855f7] to-[#ec4899]",
              },
              {
                slug: "ringtones",
                label: "Ringtones",
                Icon: Music2,
                glow: "from-[#9333ea] to-[#f43f5e]",
              },
              {
                slug: "widgets",
                label: "Widgets",
                Icon: AppWindow,
                glow: "from-[#4f46e5] to-[#06b6d4]",
              },
              {
                slug: "controls",
                label: "Controls",
                Icon: SlidersHorizontal,
                glow: "from-[#6366f1] to-[#c026d3]",
              },
            ] as const
          ).map(({ slug, label, Icon, glow }) => (
            <button
              key={slug}
              type="button"
              onClick={() => onOpenExplore(slug)}
              className="vm-cosmic-card flex min-h-[82px] flex-col items-center justify-center gap-2 rounded-2xl p-2.5 text-center"
            >
              <span
                className={`grid h-10 w-10 place-items-center rounded-xl bg-gradient-to-br ${glow} text-white shadow-[0_6px_16px_rgba(139,92,246,0.38)]`}
              >
                <Icon size={18} aria-hidden="true" />
              </span>
              <span className="truncate text-[11.5px] font-bold">
                {label}
              </span>
            </button>
          ))}
        </div>

        <FeaturedCollectionCarousel
          onSelectCollection={(categorySlug, query) =>
            onOpenExplore(categorySlug, query)
          }
        />

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold">
              <LayoutGrid size={15} className="text-[#c084fc]" aria-hidden="true" />
              All Categories
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#c084fc]"
            >
              See All
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {MOBILE_DISCOVERY_CATEGORIES.map((cat) => (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onOpenExplore(cat.slug)}
                className="vm-cosmic-pill shrink-0 rounded-full px-3.5 py-1.5 text-[11px] font-bold"
              >
                {cat.shortLabel}
              </button>
            ))}
          </div>
        </div>

        {spotlightItem && (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between">
              <h2 className="inline-flex items-center gap-1.5 text-sm font-bold">
                <Sparkles size={15} className="text-[#22d3ee]" aria-hidden="true" />
                Pick of the Day
              </h2>
              {onUploadContent && (
                <button
                  type="button"
                  onClick={onUploadContent}
                  className="inline-flex min-h-[36px] items-center gap-1 rounded-xl border px-2.5 text-[11px] font-bold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                  }}
                >
                  <Upload size={12} aria-hidden="true" />
                  Submit
                </button>
              )}
            </div>

            <button
              type="button"
              onClick={() => onSelectWallpaper(spotlightItem)}
              className="relative flex h-40 w-full items-end overflow-hidden rounded-3xl border text-left transition-transform active:scale-[0.99]"
              style={{
                borderColor: "var(--mobile-border)",
                background: spotlightItem.accentGradient,
              }}
            >
              <img
                src={spotlightItem.imageUrl}
                alt={spotlightItem.title}
                className="absolute inset-0 h-full w-full object-cover"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/25 to-transparent" />
              <div className="relative z-10 flex w-full items-end justify-between gap-2 p-3.5 text-white">
                <div className="min-w-0">
                  <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-bold backdrop-blur-md">
                    {spotlightItem.category}
                  </span>
                  <h3 className="mt-1 truncate text-base font-extrabold">
                    {spotlightItem.title}
                  </h3>
                  <span className="text-[11px] text-white/80">
                    {spotlightItem.creatorHandle} ·{" "}
                    {spotlightItem.resolution || "4K Ultra"}
                  </span>
                </div>
                <span className="shrink-0 rounded-xl bg-white/15 px-2.5 py-1.5 text-xs font-bold backdrop-blur-md">
                  Preview
                </span>
              </div>
            </button>
          </div>
        )}

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold">
              <Flame size={15} className="text-orange-400" aria-hidden="true" />
              Vignify Picks
            </h2>
            <button
              type="button"
              onClick={onOpenTrending}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#c084fc]"
            >
              View All
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

          {trendingFeed.loading && trendingItems.length === 0 ? (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="vm-skeleton aspect-[3/4] w-[172px] shrink-0"
                />
              ))}
            </div>
          ) : (
            <div className="flex gap-3 overflow-x-auto pb-1">
              {trendingItems.map((item) => (
                <DiscoveryAssetCard
                  key={item.id}
                  item={item}
                  variant="featured"
                  isSaved={savedIds.includes(item.id)}
                  onToggleSave={onToggleSave}
                  onSelect={onSelectWallpaper}
                />
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-sm font-bold">
              <Clock3 size={15} className="text-cyan-400" aria-hidden="true" />
              Latest Drops
            </h2>
            <button
              type="button"
              onClick={onOpenLatest}
              className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#c084fc]"
            >
              View All
              <ArrowRight size={13} aria-hidden="true" />
            </button>
          </div>

          {latestFeed.loading && latestItems.length === 0 ? (
            <div className="grid grid-cols-2 gap-3">
              {Array.from({ length: 4 }).map((_, idx) => (
                <div key={idx} className="vm-skeleton aspect-[3/4] w-full" />
              ))}
            </div>
          ) : (
            <div className="grid grid-cols-2 gap-3">
              {latestItems.map((item) => (
                <DiscoveryAssetCard
                  key={item.id}
                  item={item}
                  variant="grid"
                  isSaved={savedIds.includes(item.id)}
                  onToggleSave={onToggleSave}
                  onSelect={onSelectWallpaper}
                />
              ))}
            </div>
          )}
        </div>
      </DiscoveryPullToRefresh>
    </section>
  );
}
