"use client";

import Image from "next/image";
import Link from "next/link";
import { useCallback, useEffect, useRef, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const wallpapers = [
  {
    id: "neon-city",
    title: "Neon City",
    rating: "4.8",
    downloads: "12.5K",
    tag: "PRO",
    image: "/images/landing/wallpaper-neon-city.png",
  },
  {
    id: "mountain-serenity",
    title: "Mountain Serenity",
    rating: "4.9",
    downloads: "8.7K",
    tag: "NEW",
    image: "/images/landing/wallpaper-mountain-serenity.png",
  },
  {
    id: "galaxy-dreams",
    title: "Galaxy Dreams",
    rating: "4.7",
    downloads: "15.2K",
    tag: "PRO",
    image: "/images/landing/wallpaper-galaxy-dreams.png",
  },
  {
    id: "nature-flow",
    title: "Nature Flow",
    rating: "4.8",
    downloads: "9.1K",
    tag: "FREE",
    image: "/images/landing/wallpaper-nature-flow.png",
  },
  {
    id: "minimal-dark",
    title: "Minimal Dark",
    rating: "4.6",
    downloads: "5.2K",
    tag: "FREE",
    image: "/images/landing/wallpaper-minimal-dark.png",
  },
  {
    id: "anime-night",
    title: "Anime Night",
    rating: "4.9",
    downloads: "7.4K",
    tag: "PRO",
    image: "/images/landing/wallpaper-anime-night.png",
  },
];

function getCardStep(viewport: HTMLDivElement) {
  const first = viewport.querySelector<HTMLElement>(".landing-wallpaper");
  const second = first?.nextElementSibling;

  if (!first || !(second instanceof HTMLElement)) {
    return 0;
  }

  return second.getBoundingClientRect().left - first.getBoundingClientRect().left;
}

export function LandingWallpaperCarousel() {
  const viewportRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [hasFocus, setHasFocus] = useState(false);
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);

  useEffect(() => {
    const mediaQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
    const updatePreference = () => setPrefersReducedMotion(mediaQuery.matches);

    updatePreference();
    mediaQuery.addEventListener("change", updatePreference);

    return () => mediaQuery.removeEventListener("change", updatePreference);
  }, []);

  const moveBy = useCallback(
    (direction: -1 | 1) => {
      const viewport = viewportRef.current;
      if (!viewport) return;

      const step = getCardStep(viewport);
      if (!step) return;

      const loopPoint = step * wallpapers.length;
      let currentIndex = Math.round(viewport.scrollLeft / step);

      if (direction < 0 && currentIndex === 0) {
        viewport.scrollLeft = loopPoint;
        currentIndex = wallpapers.length;
      } else if (direction > 0 && currentIndex >= wallpapers.length) {
        viewport.scrollLeft = 0;
        currentIndex = 0;
      }

      viewport.scrollTo({
        left: (currentIndex + direction) * step,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    },
    [prefersReducedMotion],
  );

  useEffect(() => {
    if (isHovered || hasFocus || prefersReducedMotion) return;

    const interval = window.setInterval(() => {
      if (document.visibilityState === "visible") {
        moveBy(1);
      }
    }, 4200);

    return () => window.clearInterval(interval);
  }, [hasFocus, isHovered, moveBy, prefersReducedMotion]);

  const updateActiveIndex = () => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const step = getCardStep(viewport);
    if (step) {
      setActiveIndex(Math.round(viewport.scrollLeft / step) % wallpapers.length);
    }
  };

  const selectSlide = (index: number) => {
    const viewport = viewportRef.current;
    if (!viewport) return;

    const step = getCardStep(viewport);
    if (!step) return;

    if (Math.round(viewport.scrollLeft / step) >= wallpapers.length) {
      viewport.scrollLeft = 0;
    }

    viewport.scrollTo({
      left: index * step,
      behavior: prefersReducedMotion ? "auto" : "smooth",
    });
  };

  return (
    <div
      className="landing-carousel"
      role="region"
      aria-label="Trending wallpapers"
      aria-roledescription="carousel"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
      onFocusCapture={() => setHasFocus(true)}
      onBlurCapture={(event) => {
        if (
          !(event.relatedTarget instanceof Node) ||
          !event.currentTarget.contains(event.relatedTarget)
        ) {
          setHasFocus(false);
        }
      }}
    >
      <div
        className="landing-wallpapers"
        ref={viewportRef}
        onScroll={updateActiveIndex}
        role="group"
        aria-label="Wallpaper carousel slides"
      >
        {[...wallpapers, ...wallpapers].map((wallpaper, index) => {
          const isClone = index >= wallpapers.length;

          return (
            <article
              className="landing-wallpaper"
              key={`${wallpaper.id}-${index}`}
              aria-hidden={isClone || undefined}
              aria-roledescription="slide"
              aria-label={`${wallpaper.title}, ${index % wallpapers.length + 1} of ${wallpapers.length}`}
            >
              <Image
                src={wallpaper.image}
                alt=""
                fill
                sizes="(max-width: 600px) 75vw, (max-width: 980px) 33vw, 16vw"
                className="landing-wallpaper__photo"
              />
              <Link
                href={`/item/${wallpaper.id}`}
                className="landing-wallpaper__link"
                tabIndex={isClone ? -1 : undefined}
                aria-label={`View ${wallpaper.title}, rated ${wallpaper.rating}, with ${wallpaper.downloads} downloads`}
              >
                <span className="landing-visually-hidden">
                  {wallpaper.title}, {wallpaper.rating} stars, {wallpaper.downloads} downloads,{" "}
                  {wallpaper.tag}
                </span>
              </Link>
              <Link
                href="/login"
                className="landing-wallpaper__favorite"
                tabIndex={isClone ? -1 : undefined}
                aria-label={`Sign in to save ${wallpaper.title}`}
              >
                <span className="landing-visually-hidden">Save wallpaper</span>
              </Link>
            </article>
          );
        })}
      </div>

      <div className="landing-carousel-controls">
        <button
          type="button"
          onClick={() => moveBy(-1)}
          aria-label="Show previous wallpapers"
        >
          <ChevronLeft size={17} aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => moveBy(1)}
          aria-label="Show next wallpapers"
        >
          <ChevronRight size={17} aria-hidden="true" />
        </button>
      </div>

      <div className="landing-carousel-dots" aria-label="Choose a wallpaper slide">
        {wallpapers.map((wallpaper, index) => (
          <button
            type="button"
            className={index === activeIndex ? "is-active" : undefined}
            key={wallpaper.id}
            onClick={() => selectSlide(index)}
            aria-label={`Show slide ${index + 1}: ${wallpaper.title}`}
            aria-current={index === activeIndex ? "true" : undefined}
          />
        ))}
      </div>
    </div>
  );
}
