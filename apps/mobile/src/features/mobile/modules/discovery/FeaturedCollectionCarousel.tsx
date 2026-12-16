import { useState } from "react";
import { ChevronLeft, ChevronRight, Sparkles } from "lucide-react";
import {
  FEATURED_COLLECTION_BANNERS,
  type DiscoveryCategorySlug,
  type FeaturedCollectionBanner,
} from "../../core/domain/discoveryModels.ts";

type FeaturedCollectionCarouselProps = {
  onSelectCollection: (
    categorySlug: DiscoveryCategorySlug,
    query?: string,
  ) => void;
};

export function FeaturedCollectionCarousel({
  onSelectCollection,
}: FeaturedCollectionCarouselProps) {
  const [activeIndex, setActiveIndex] = useState(0);
  const total = FEATURED_COLLECTION_BANNERS.length;
  const current: FeaturedCollectionBanner =
    FEATURED_COLLECTION_BANNERS[activeIndex] ??
    FEATURED_COLLECTION_BANNERS[0];

  function step(delta: number) {
    setActiveIndex((prev) => (prev + delta + total) % total);
  }

  return (
    <section className="flex flex-col gap-2" aria-label="Featured collections">
      <div
        className="relative overflow-hidden rounded-3xl border border-white/15 p-4 text-white shadow-lg"
        style={{ background: current.gradient }}
      >
        <div className="relative z-10 flex items-center justify-between gap-3">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold tracking-wide uppercase backdrop-blur-md">
              <Sparkles size={11} aria-hidden="true" />
              {current.badge}
            </span>
            <h2 className="text-lg font-extrabold leading-tight tracking-tight">
              {current.title}
            </h2>
            <p className="line-clamp-2 text-xs leading-relaxed text-white/85">
              {current.subtitle}
            </p>
            <div className="flex items-center gap-2 pt-1">
              <button
                type="button"
                onClick={() =>
                  onSelectCollection(current.categorySlug, current.query)
                }
                className="min-h-[38px] rounded-xl bg-white px-3.5 text-xs font-extrabold text-[#140e2e] shadow-sm transition-transform active:scale-95"
              >
                {current.ctaLabel}
              </button>
              <span className="text-[11px] font-semibold text-white/80">
                {current.itemCountLabel}
              </span>
            </div>
          </div>

          <div className="h-28 w-24 shrink-0 overflow-hidden rounded-2xl border border-white/25 bg-black/30 shadow-md">
            <img
              src={current.previewImageUrl}
              alt={current.title}
              className="h-full w-full object-cover"
            />
          </div>
        </div>
      </div>

      <div className="flex items-center justify-between px-1">
        <button
          type="button"
          onClick={() => step(-1)}
          aria-label="Previous featured collection"
          className="grid h-9 w-9 place-items-center rounded-xl border transition-transform active:scale-90"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ChevronLeft size={16} />
        </button>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="Featured slides">
          {FEATURED_COLLECTION_BANNERS.map((banner, index) => {
            const active = index === activeIndex;
            return (
              <button
                key={banner.id}
                type="button"
                role="tab"
                aria-selected={active}
                aria-label={`View ${banner.title}`}
                onClick={() => setActiveIndex(index)}
                className="h-2 rounded-full transition-all"
                style={{
                  width: active ? "22px" : "8px",
                  background: active
                    ? "var(--mobile-accent)"
                    : "var(--mobile-border)",
                }}
              />
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => step(1)}
          aria-label="Next featured collection"
          className="grid h-9 w-9 place-items-center rounded-xl border transition-transform active:scale-90"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ChevronRight size={16} />
        </button>
      </div>
    </section>
  );
}
