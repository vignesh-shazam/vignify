import { useState } from "react";
import {
  ArrowRight,
  Clock3,
  Flame,
  Image as WallpaperImg,
  LayoutGrid,
  Music2,
  Palette,
  Search,
  Shapes,
  SlidersHorizontal,
  Sparkles,
  TrendingUp,
} from "lucide-react";
import VignifyLogo from "@/features/mobile/components/VignifyLogo";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type { MobileWallpaper } from "../../components/MobileWallpaperCard";
import {
  normalizeCategorySlug,
  sortDiscoveryItems,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { ModuleFeedFooter } from "../../shared/ui/ModuleFeedFooter.tsx";
import { DiscoveryAssetCard } from "./DiscoveryAssetCard.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
import { usePaginatedDiscovery } from "./usePaginatedDiscovery.ts";

type HomeFeaturedScreenProps = {
  savedIds: readonly string[];
  uploadedItems?: readonly UploadedContent[];
  onOpenExplore: (categorySlug?: DiscoveryCategorySlug, query?: string) => void;
  onOpenUniversalSearch: () => void;
  onOpenCategories: () => void;
  onOpenTrending: () => void;
  onOpenLatest: () => void;
  onOpenAiStudio?: () => void;
  onSelectWallpaper: (wallpaper: MobileWallpaper) => void;
  onToggleSave: (id: string) => void;
  onUploadContent?: () => void;
};

const QUICK_ACCESS_CARDS: readonly {
  slug: DiscoveryCategorySlug;
  label: string;
  Icon: typeof WallpaperImg;
  gradient: string;
}[] = [
  {
    slug: "wallpapers",
    label: "Wallpapers",
    Icon: WallpaperImg,
    gradient: "linear-gradient(145deg, #2563eb 0%, #1d4ed8 55%, #1e3a8a 100%)",
  },
  {
    slug: "themes",
    label: "Themes",
    Icon: Palette,
    gradient: "linear-gradient(145deg, #a855f7 0%, #7e22ce 55%, #581c87 100%)",
  },
  {
    slug: "icon-packs",
    label: "Icons",
    Icon: LayoutGrid,
    gradient: "linear-gradient(145deg, #0ea5e9 0%, #0284c7 55%, #075985 100%)",
  },
  {
    slug: "widgets",
    label: "Widgets",
    Icon: Shapes,
    gradient: "linear-gradient(145deg, #10b981 0%, #059669 55%, #065f46 100%)",
  },
  {
    slug: "ringtones",
    label: "Ringtones",
    Icon: Music2,
    gradient: "linear-gradient(145deg, #f97316 0%, #d97706 55%, #9a3412 100%)",
  },
  {
    slug: "controls",
    label: "Controls",
    Icon: SlidersHorizontal,
    gradient: "linear-gradient(145deg, #6366f1 0%, #4f46e5 55%, #312e81 100%)",
  },
];

export function HomeFeaturedScreen({
  savedIds,
  uploadedItems = [],
  onOpenExplore,
  onOpenUniversalSearch,
  onOpenCategories,
  onOpenTrending,
  onOpenLatest,
  onOpenAiStudio,
  onSelectWallpaper,
  onToggleSave,
}: HomeFeaturedScreenProps) {
  const [heroIndex, setHeroIndex] = useState(0);
  const [touchStartX, setTouchStartX] = useState<number | null>(null);

  const trendingFeed = usePaginatedDiscovery({
    sort: "trending",
    category: "all",
    pageSize: 8,
  });

  const latestFeed = usePaginatedDiscovery({
    sort: "latest",
    category: "all",
    pageSize: 6,
  });

  const uploadedAsDiscovery: DiscoveryItem[] = uploadedItems.map((item) => ({
    id: item.id,
    title: item.title,
    category: item.category,
    categorySlug: normalizeCategorySlug(item.category),
    imageUrl: item.previewUrl || "/images/live-wallpapers/hero-cosmos.jpg",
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

  const hasConnectivityNotice =
    Boolean(trendingFeed.errorMessage) &&
    (trendingFeed.networkStatus === "offline" ||
      trendingFeed.networkStatus === "timeout" ||
      trendingFeed.networkStatus === "error");

  const heroSlides = [
    {
      id: "ai-create",
      badge: "AI Powered",
      title: "Create with AI",
      subtitle: "Turn your ideas into stunning customizations!",
      ctaLabel: "Try Now",
      visualUrl: "/images/vignify/onboard-slide-2.jpg",
      showButterfly: true,
      action: () => (onOpenAiStudio ? onOpenAiStudio() : onOpenExplore("all")),
    },
    {
      id: "walls-4k",
      badge: "Curated 4K",
      title: "Alpine & Cosmos",
      subtitle: "Handcrafted ultra-crisp 4K & live backdrops!",
      ctaLabel: "Browse Walls",
      visualUrl: "/images/live-wallpapers/hero-cosmos.jpg",
      showButterfly: false,
      action: () => onOpenExplore("wallpapers"),
    },
    {
      id: "themes-studio",
      badge: "Full Setups",
      title: "Cosmic UI Themes",
      subtitle: "Match themes, widgets, icons & quick shades!",
      ctaLabel: "Explore Themes",
      visualUrl: "/images/live-wallpapers/digital-tunnel.jpg",
      showButterfly: false,
      action: () => onOpenExplore("themes"),
    },
  ] as const;

  const activeSlide = heroSlides[heroIndex] ?? heroSlides[0];

  async function handleRefreshHome() {
    await Promise.all([trendingFeed.refresh(), latestFeed.refresh()]);
  }

  return (
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Discovery Home"
    >
      <DiscoveryPullToRefresh
        refreshing={trendingFeed.refreshing || latestFeed.refreshing}
        onRefresh={handleRefreshHome}
      >
        {/* Top Search & Filter Capsule */}
        <div className="vignify-home-search-row">
          <button
            type="button"
            onClick={onOpenUniversalSearch}
            className="vignify-home-search-btn"
            aria-label="Search wallpapers, themes and customizations"
          >
            <Search size={17} className="text-[#a5a9cf]" aria-hidden="true" />
            <span className="flex-1 truncate text-left">
              Search wallpapers, themes...
            </span>
          </button>
          <button
            type="button"
            onClick={() => onOpenExplore("all")}
            className="vignify-home-filter-btn"
            aria-label="Open category filters"
          >
            <SlidersHorizontal size={16} aria-hidden="true" />
          </button>
        </div>

        {/* Hero Feature Carousel Banner ("Create with AI") */}
        <div
          className="flex flex-col gap-2"
          onTouchStart={(e) => setTouchStartX(e.touches[0]?.clientX ?? null)}
          onTouchEnd={(e) => {
            if (touchStartX === null) return;
            const delta = (e.changedTouches[0]?.clientX ?? touchStartX) - touchStartX;
            if (delta < -45) {
              setHeroIndex((prev) => (prev + 1) % heroSlides.length);
            } else if (delta > 45) {
              setHeroIndex((prev) => (prev - 1 + heroSlides.length) % heroSlides.length);
            }
            setTouchStartX(null);
          }}
        >
          <div className="vignify-home-hero-card">
            <img
              src={activeSlide.visualUrl}
              alt=""
              aria-hidden="true"
              className="vignify-home-hero-art"
            />
            {activeSlide.showButterfly && (
              <div className="vignify-home-hero-butterfly" aria-hidden="true">
                <VignifyLogo variant="butterfly" size={34} />
              </div>
            )}

            <div className="vignify-home-hero-copy">
              <span className="vignify-home-hero-badge">
                <Sparkles size={11} aria-hidden="true" />
                {activeSlide.badge}
              </span>
              <h2>{activeSlide.title}</h2>
              <p>{activeSlide.subtitle}</p>
              <button
                type="button"
                onClick={activeSlide.action}
                className="vignify-home-hero-cta"
              >
                <span>{activeSlide.ctaLabel}</span>
                <ArrowRight size={13} strokeWidth={2.5} aria-hidden="true" />
              </button>
            </div>
          </div>

          <div
            className="flex items-center justify-center gap-2 pt-0.5"
            role="tablist"
            aria-label="Featured showcase slides"
          >
            {heroSlides.map((slide, idx) => {
              const active = idx === heroIndex;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`View ${slide.title}`}
                  onClick={() => setHeroIndex(idx)}
                  className={`h-1.5 rounded-full transition-all ${
                    active ? "w-5 bg-white" : "w-1.5 bg-white/30"
                  }`}
                />
              );
            })}
          </div>
        </div>

        {hasConnectivityNotice &&
          (trendingFeed.networkStatus === "offline" ||
            latestFeed.networkStatus === "offline") &&
          trendingFeed.errorMessage && (
            <MobileFeedbackBanner
              tone="offline"
              message={
                trendingFeed.fromCache
                  ? `${trendingFeed.errorMessage} Showing cached feed.`
                  : trendingFeed.errorMessage
              }
            />
          )}

        {/* Quick Access 3x2 Vibrant Gradient Grid */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-[15px] font-extrabold tracking-tight">
              <Flame size={16} className="text-orange-400" aria-hidden="true" />
              Quick Access
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="inline-flex min-h-[32px] items-center gap-0.5 text-xs font-semibold text-[#c4c8ea]"
            >
              See All <span aria-hidden="true">›</span>
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-2.5"
            aria-label="Quick Access Categories"
          >
            {QUICK_ACCESS_CARDS.map(({ slug, label, Icon, gradient }) => (
              <button
                key={slug}
                type="button"
                onClick={() => onOpenExplore(slug)}
                className="vignify-quick-card"
                style={{ background: gradient }}
              >
                <Icon size={24} strokeWidth={2} aria-hidden="true" />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>

        {/* Trending Horizontal Showcase */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-[15px] font-extrabold tracking-tight">
              <TrendingUp
                size={16}
                className="text-[#c084fc]"
                aria-hidden="true"
              />
              Trending
            </h2>
            <button
              type="button"
              onClick={onOpenTrending}
              className="inline-flex min-h-[32px] items-center gap-0.5 text-xs font-semibold text-[#c4c8ea]"
            >
              See All <span aria-hidden="true">›</span>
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

        {/* Latest Drops Grid */}
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-[15px] font-extrabold tracking-tight">
              <Clock3 size={15} className="text-cyan-400" aria-hidden="true" />
              Latest Drops
            </h2>
            <button
              type="button"
              onClick={onOpenLatest}
              className="inline-flex min-h-[32px] items-center gap-0.5 text-xs font-semibold text-[#c4c8ea]"
            >
              See All <span aria-hidden="true">›</span>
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

          <ModuleFeedFooter
            hasMore={latestFeed.hasMore}
            loadingMore={latestFeed.loadingMore}
            itemCount={latestItems.length}
            onLoadMore={() => void latestFeed.loadMore()}
          />
        </div>
      </DiscoveryPullToRefresh>
    </section>
  );
}
