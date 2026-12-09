"use client";

import { useEffect, useMemo, useState } from "react";
import Image from "next/image";
import { Download, Flame, Heart } from "lucide-react";

export type TrendingCardItem = {
  id: string;
  title: string;
  creator: string;
  downloads: string;
  likes?: string;
  image: string;
};

const FALLBACK_WALLPAPERS: TrendingCardItem[] = [
  {
    id: "aurora-peaks-4k",
    title: "Aurora Peaks 4K",
    creator: "@naturearts",
    downloads: "58.2K",
    image: "/images/landing/sunset-peaks.jpg",
  },
  {
    id: "neon-city",
    title: "Neon City",
    creator: "@pixelverse",
    downloads: "42.1K",
    image: "/images/landing/neon-city.jpg",
  },
  {
    id: "cosmic-waves",
    title: "Cosmic Waves",
    creator: "@designhub",
    downloads: "39.7K",
    image: "/images/landing/cosmic-waves.jpg",
  },
  {
    id: "dark-galaxy",
    title: "Dark Galaxy",
    creator: "@wallverse",
    downloads: "71.4K",
    image: "/images/landing/dark-galaxy.jpg",
  },
  {
    id: "forest-mist",
    title: "Forest Mist",
    creator: "@wildlooks",
    downloads: "29.4K",
    image: "/images/landing/forest-mist.jpg",
  },
  {
    id: "anime-night-sky",
    title: "Anime Night Sky",
    creator: "@animevault",
    downloads: "45.3K",
    image: "/images/landing/anime-night.jpg",
  },
  {
    id: "aurora-glow-4k",
    title: "Aurora Glow 4K",
    creator: "@skycraft",
    downloads: "51.6K",
    image: "/images/landing/aurora-peaks.jpg",
  },
  {
    id: "sunset-horizon",
    title: "Sunset Horizon",
    creator: "@animeworld",
    downloads: "48.0K",
    image: "/images/landing/anime-world.jpg",
  },
];

function formatCompactCount(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1).replace(/\.0$/, "")}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1).replace(/\.0$/, "")}K`;
  }
  return count.toLocaleString("en-US");
}

type ApiWallpaperRow = {
  id: string;
  title: string;
  style?: string | null;
  downloads_count?: number;
  likes_count?: number;
};

export function LandingTrendingCarousel({
  liveItems = [],
}: {
  liveItems?: TrendingCardItem[];
}) {
  const [polledItems, setPolledItems] = useState<TrendingCardItem[] | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function refreshTrendingWallpapers() {
      try {
        const res = await fetch("/api/wallpapers?sort=trending&limit=16", {
          cache: "no-store",
        });
        if (!res.ok) return;
        const json = (await res.json()) as { wallpapers?: ApiWallpaperRow[] };
        if (cancelled || !Array.isArray(json.wallpapers)) return;

        if (json.wallpapers.length > 0) {
          const existingById = new Map(
            liveItems.map((item) => [item.id, item] as const),
          );
          const mapped: TrendingCardItem[] = json.wallpapers.map((wp) => {
            const existing = existingById.get(`live-${wp.id}`);
            return {
              id: `live-${wp.id}`,
              title: wp.title,
              creator:
                existing?.creator ??
                (wp.style ? `${wp.style} • 4K` : "@vignify"),
              downloads: formatCompactCount(Math.max(0, wp.downloads_count ?? 0)),
              likes: formatCompactCount(Math.max(0, wp.likes_count ?? 0)),
              image: `/api/wallpapers/${wp.id}/image`,
            };
          });
          setPolledItems(mapped);
        } else {
          setPolledItems([]);
        }
      } catch {
        // Keep current trending items on network hiccup
      }
    }

    void refreshTrendingWallpapers();
    const interval = window.setInterval(refreshTrendingWallpapers, 30_000);
    const onFocus = () => void refreshTrendingWallpapers();
    window.addEventListener("focus", onFocus);

    return () => {
      cancelled = true;
      window.clearInterval(interval);
      window.removeEventListener("focus", onFocus);
    };
  }, [liveItems]);

  // Use real trending wallpapers when published; otherwise wallpaper-only showcase.
  const marqueeItems = useMemo(() => {
    const current = polledItems ?? liveItems;
    const source = current.length > 0 ? current : FALLBACK_WALLPAPERS;
    const base: TrendingCardItem[] = [];
    while (base.length < 8) {
      base.push(...source);
    }
    return [...base, ...base];
  }, [polledItems, liveItems]);

  return (
    <section className="v-landing-section" id="trending" aria-label="Trending Now">
      <div className="v-landing-container">
        <div className="v-landing-section-head">
          <div className="v-landing-section-head__left">
            <span
              className="v-landing-section-icon v-landing-section-icon--flame"
              aria-hidden="true"
            >
              <Flame size={22} fill="currentColor" />
            </span>
            <div>
              <h2>Trending Now</h2>
              <p>Hottest wallpapers loved by the community.</p>
            </div>
          </div>
        </div>

        <div className="v-trending-marquee-viewport" aria-label="Trending wallpapers">
          <div className="v-trending-marquee-track">
            {marqueeItems.map((item, index) => (
              <article
                key={`${item.id}-${index}`}
                className="v-trending-card v-trending-card--display group"
              >
                <div className="v-trending-card__media">
                  <Image
                    src={item.image}
                    alt={item.title}
                    fill
                    unoptimized={item.image.startsWith("/api/")}
                    sizes="(max-width: 640px) 46vw, 190px"
                    className="v-trending-card__img"
                  />
                  <span className="v-card-flash" aria-hidden="true" />
                </div>

                <div className="v-trending-card__body">
                  <span className="v-trending-card__title">{item.title}</span>

                  <div className="v-trending-card__meta">
                    <span className="v-trending-card__creator">{item.creator}</span>
                    <div className="v-trending-card__stats">
                      <span className="v-trending-card__dl">
                        <Download size={10} aria-hidden="true" />
                        {item.downloads}
                      </span>
                      <span className="v-trending-card__heart-icon" aria-hidden="true">
                        <Heart size={11} />
                      </span>
                    </div>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
