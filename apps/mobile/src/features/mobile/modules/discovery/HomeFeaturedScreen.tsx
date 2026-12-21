import { useEffect, useRef, useState } from "react";
import {
  ArrowRight,
  Clock3,
  Flame,
  Image as WallpaperImg,
  LayoutGrid,
  Music2,
  Palette,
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
  onOpenUniversalSearch?: () => void;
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
  bgImage: string;
}[] = [
  {
    slug: "wallpapers",
    label: "Wallpapers",
    Icon: WallpaperImg,
    gradient: "linear-gradient(145deg, rgba(37, 99, 235, 0.85) 0%, rgba(30, 58, 138, 0.92) 100%)",
    bgImage: "/images/vignify/qa-wallpapers-bg.jpg",
  },
  {
    slug: "themes",
    label: "Themes",
    Icon: Palette,
    gradient: "linear-gradient(145deg, rgba(168, 85, 247, 0.84) 0%, rgba(88, 28, 135, 0.92) 100%)",
    bgImage: "/images/vignify/qa-themes-bg.jpg",
  },
  {
    slug: "icon-packs",
    label: "Icons",
    Icon: LayoutGrid,
    gradient: "linear-gradient(145deg, rgba(14, 165, 233, 0.84) 0%, rgba(7, 89, 133, 0.92) 100%)",
    bgImage: "/images/vignify/qa-icons-bg.jpg",
  },
  {
    slug: "widgets",
    label: "Widgets",
    Icon: Shapes,
    gradient: "linear-gradient(145deg, rgba(16, 185, 129, 0.84) 0%, rgba(6, 95, 70, 0.92) 100%)",
    bgImage: "/images/vignify/qa-widgets-bg.jpg",
  },
  {
    slug: "ringtones",
    label: "Ringtones",
    Icon: Music2,
    gradient: "linear-gradient(145deg, rgba(249, 115, 22, 0.84) 0%, rgba(154, 52, 18, 0.92) 100%)",
    bgImage: "/images/vignify/qa-ringtones-bg.jpg",
  },
  {
    slug: "controls",
    label: "Controls",
    Icon: SlidersHorizontal,
    gradient: "linear-gradient(145deg, rgba(99, 102, 241, 0.84) 0%, rgba(49, 46, 129, 0.92) 100%)",
    bgImage: "/images/vignify/qa-controls-bg.jpg",
  },
];

export function HomeFeaturedScreen({
  savedIds,
  uploadedItems = [],
  onOpenExplore,
  onOpenCategories,
  onOpenTrending,
  onOpenLatest,
  onOpenAiStudio,
  onSelectWallpaper,
  onToggleSave,
}: HomeFeaturedScreenProps) {
  const [trackIndex, setTrackIndex] = useState(0);
  const [trackAnimated, setTrackAnimated] = useState(true);
  const touchStartXRef = useRef<number | null>(null);
  const isTouchingBannerRef = useRef(false);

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

  const extendedSlides = [...heroSlides, heroSlides[0]] as const;
  const activeHeroDot = trackIndex % heroSlides.length;

  useEffect(() => {
    const timer = window.setInterval(() => {
      if (isTouchingBannerRef.current) return;
      setTrackAnimated(true);
      setTrackIndex((prev) =>
        prev >= heroSlides.length ? 1 : prev + 1,
      );
    }, 3600);
    return () => window.clearInterval(timer);
  }, [heroSlides.length]);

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
        {/* Auto Smooth-Scrolling Hero Carousel Banner */}
        <div
          className="flex flex-col gap-1.5"
          onTouchStart={(e) => {
            isTouchingBannerRef.current = true;
            touchStartXRef.current = e.touches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            isTouchingBannerRef.current = false;
            const startX = touchStartXRef.current;
            touchStartXRef.current = null;
            if (startX === null) return;
            const delta = (e.changedTouches[0]?.clientX ?? startX) - startX;
            if (delta < -45) {
              setTrackAnimated(true);
              setTrackIndex((prev) =>
                prev >= heroSlides.length ? 1 : prev + 1,
              );
            } else if (delta > 45) {
              setTrackAnimated(true);
              setTrackIndex((prev) =>
                prev <= 0 ? heroSlides.length - 1 : prev - 1,
              );
            }
          }}
          onTouchCancel={() => {
            isTouchingBannerRef.current = false;
            touchStartXRef.current = null;
          }}
        >
          <div className="vignify-home-hero-viewport">
            <div
              className="vignify-home-hero-track"
              style={{
                transform: `translate3d(-${trackIndex * 100}%, 0, 0)`,
                transition: trackAnimated
                  ? "transform 650ms cubic-bezier(0.22, 1, 0.36, 1)"
                  : "none",
              }}
              onTransitionEnd={() => {
                if (trackIndex >= heroSlides.length) {
                  setTrackAnimated(false);
                  setTrackIndex(0);
                }
              }}
            >
              {extendedSlides.map((slide, slidePos) => (
                <div
                  key={`${slide.id}-${slidePos}`}
                  className="vignify-home-hero-card"
                  aria-hidden={slidePos === heroSlides.length}
                >
                  <img
                    src={slide.visualUrl}
                    alt=""
                    aria-hidden="true"
                    className="vignify-home-hero-art"
                  />
                  {slide.showButterfly && (
                    <div
                      className="vignify-home-hero-butterfly"
                      aria-hidden="true"
                    >
                      <VignifyLogo variant="butterfly" size={32} />
                    </div>
                  )}

                  <div className="vignify-home-hero-copy">
                    <span className="vignify-home-hero-badge">
                      <Sparkles size={11} aria-hidden="true" />
                      {slide.badge}
                    </span>
                    <h2>{slide.title}</h2>
                    <p>{slide.subtitle}</p>
                    <button
                      type="button"
                      tabIndex={slidePos === heroSlides.length ? -1 : 0}
                      onClick={slide.action}
                      className="vignify-home-hero-cta"
                    >
                      <span>{slide.ctaLabel}</span>
                      <ArrowRight size={13} strokeWidth={2.5} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>

          <div
            className="flex items-center justify-center gap-2"
            role="tablist"
            aria-label="Featured showcase slides"
          >
            {heroSlides.map((slide, idx) => {
              const active = idx === activeHeroDot;
              return (
                <button
                  key={slide.id}
                  type="button"
                  role="tab"
                  aria-selected={active}
                  aria-label={`View ${slide.title}`}
                  onClick={() => {
                    setTrackAnimated(true);
                    setTrackIndex(idx);
                  }}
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

        {/* Quick Access 3x2 Related Artwork Tiles */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-[14.5px] font-extrabold tracking-tight">
              <Flame size={15} className="text-orange-400" aria-hidden="true" />
              Quick Access
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="inline-flex min-h-[26px] items-center gap-0.5 text-xs font-semibold text-[#c4c8ea]"
            >
              See All <span aria-hidden="true">›</span>
            </button>
          </div>

          <div
            className="grid grid-cols-3 gap-2"
            aria-label="Quick Access Categories"
          >
            {QUICK_ACCESS_CARDS.map(({ slug, label, Icon, gradient, bgImage }) => (
              <button
                key={slug}
                type="button"
                onClick={() => onOpenExplore(slug)}
                className="vignify-quick-card"
                style={{ background: gradient }}
              >
                <img
                  src={bgImage}
                  alt=""
                  aria-hidden="true"
                  className="vignify-quick-card-bg"
                />
                <span
                  className="vignify-quick-card-scrim"
                  style={{ background: gradient }}
                  aria-hidden="true"
                />
                <span className="vignify-quick-card-inner">
                  <Icon size={22} strokeWidth={2.2} aria-hidden="true" />
                  <span>{label}</span>
                </span>
              </button>
            ))}
          </div>
        </div>

        {/* Display-Only Auto-Scrolling Trending Marquee (No Scrollbar) */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-[14.5px] font-extrabold tracking-tight">
              <TrendingUp
                size={15}
                className="text-[#c084fc]"
                aria-hidden="true"
              />
              Trending
            </h2>
            <button
              type="button"
              onClick={onOpenTrending}
              className="inline-flex min-h-[26px] items-center gap-0.5 text-xs font-semibold text-[#c4c8ea]"
            >
              See All <span aria-hidden="true">›</span>
            </button>
          </div>

          {trendingFeed.loading && trendingItems.length === 0 ? (
            <div className="flex gap-2.5 overflow-hidden">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div
                  key={idx}
                  className="vm-skeleton aspect-[3/4] w-[172px] shrink-0"
                />
              ))}
            </div>
          ) : (
            <div
              className="vignify-trending-marquee"
              aria-label="Trending showcase"
            >
              <div className="vignify-trending-marquee-track">
                {trendingItems.map((item) => (
                  <DiscoveryAssetCard
                    key={`t1-${item.id}`}
                    item={item}
                    variant="featured"
                    displayOnly
                    isSaved={false}
                    onToggleSave={onToggleSave}
                    onSelect={onSelectWallpaper}
                  />
                ))}
                {trendingItems.map((item) => (
                  <div key={`t2-${item.id}`} aria-hidden="true">
                    <DiscoveryAssetCard
                      item={item}
                      variant="featured"
                      displayOnly
                      isSaved={false}
                      onToggleSave={onToggleSave}
                      onSelect={onSelectWallpaper}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}
        </div>

        {/* Latest Drops Grid */}
        <div className="flex flex-col gap-1.5">
          <div className="flex items-center justify-between">
            <h2 className="inline-flex items-center gap-1.5 text-[14.5px] font-extrabold tracking-tight">
              <Clock3 size={15} className="text-cyan-400" aria-hidden="true" />
              Latest Drops
            </h2>
            <button
              type="button"
              onClick={onOpenLatest}
              className="inline-flex min-h-[26px] items-center gap-0.5 text-xs font-semibold text-[#c4c8ea]"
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
