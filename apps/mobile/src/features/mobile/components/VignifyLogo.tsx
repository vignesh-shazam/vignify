"use client";

import type { CSSProperties } from "react";

type VignifyLogoProps = {
  size?: number;
  className?: string;
  ariaLabel?: string;
  variant?: "flat" | "cosmic" | "butterfly";
};

export default function VignifyLogo({
  size = 36,
  className,
  ariaLabel = "Vignify",
  variant = "flat",
}: VignifyLogoProps) {
  if (variant === "butterfly") {
    const butterflyHeight = Math.round(size * 0.88);
    return (
      <svg
        className={className}
        style={{
          width: size,
          height: butterflyHeight,
          display: "block",
          flexShrink: 0,
          overflow: "visible",
        }}
        viewBox="0 0 120 104"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id="vb-wing-left" x1="16" y1="12" x2="60" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FFA3FF" />
            <stop offset="0.45" stopColor="#D946EF" />
            <stop offset="1" stopColor="#6D28D9" />
          </linearGradient>
          <linearGradient id="vb-wing-right" x1="104" y1="12" x2="60" y2="86" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#F5A6FF" />
            <stop offset="0.45" stopColor="#C026D3" />
            <stop offset="1" stopColor="#7C3AED" />
          </linearGradient>
          <linearGradient id="vb-petal-inner" x1="60" y1="42" x2="60" y2="92" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#A855F7" stopOpacity="0.92" />
            <stop offset="1" stopColor="#4338CA" />
          </linearGradient>
          <filter id="vb-soft-bloom" x="-30%" y="-30%" width="160%" height="160%">
            <feGaussianBlur stdDeviation="3.2" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        <g filter="url(#vb-soft-bloom)">
          {/* Upper left butterfly wing */}
          <path
            d="M 16 14 C 31 14 48 34 57 62 C 58.5 67 57 74 53 76 C 36 69 17 48 14 23 C 13.5 17.8 14.2 14 16 14 Z"
            fill="url(#vb-wing-left)"
          />
          {/* Upper right butterfly wing */}
          <path
            d="M 104 14 C 89 14 72 34 63 62 C 61.5 67 63 74 67 76 C 84 69 103 48 106 23 C 106.5 17.8 105.8 14 104 14 Z"
            fill="url(#vb-wing-right)"
          />
          {/* Inner lower twin petals framing the bottom vertex */}
          <path
            d="M 55 56 C 46 58 34 68 38 80 C 41 88 53 91 59 83 C 60.5 76 59 64 55 56 Z"
            fill="url(#vb-petal-inner)"
          />
          <path
            d="M 65 56 C 74 58 86 68 82 80 C 79 88 67 91 61 83 C 59.5 76 61 64 65 56 Z"
            fill="url(#vb-petal-inner)"
          />
          {/* Crisp top edge specular glint */}
          <path
            d="M 17 16.5 C 29 17.5 42 32 50 51"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
          <path
            d="M 103 16.5 C 91 17.5 78 32 70 51"
            stroke="#FFFFFF"
            strokeOpacity="0.45"
            strokeWidth="1.5"
            strokeLinecap="round"
          />
        </g>
      </svg>
    );
  }

  if (variant === "cosmic") {
    const cosmicHeight = Math.round(size * 0.76);
    return (
      <svg
        className={className}
        style={{
          width: size,
          height: cosmicHeight,
          display: "block",
          flexShrink: 0,
          overflow: "visible",
        }}
        viewBox="0 0 140 106"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
        role="img"
        aria-label={ariaLabel}
      >
        <defs>
          <linearGradient id="vc-pink-main" x1="25" y1="18" x2="70" y2="85" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FF3CE6" />
            <stop offset="0.52" stopColor="#C828FA" />
            <stop offset="1" stopColor="#7A2AF6" />
          </linearGradient>
          <linearGradient id="vc-pink-facet" x1="34" y1="22" x2="66" y2="78" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FF88F4" stopOpacity="0.62" />
            <stop offset="0.6" stopColor="#D946EF" stopOpacity="0.18" />
            <stop offset="1" stopColor="#6D28D9" stopOpacity="0.55" />
          </linearGradient>
          <linearGradient id="vc-cyan-main" x1="72" y1="86" x2="112" y2="18" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#2563EB" />
            <stop offset="0.46" stopColor="#0EA5E9" />
            <stop offset="1" stopColor="#5CFBFF" />
          </linearGradient>
          <linearGradient id="vc-cyan-facet" x1="76" y1="54" x2="110" y2="20" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#1D4ED8" stopOpacity="0.35" />
            <stop offset="0.55" stopColor="#38BDF8" stopOpacity="0.42" />
            <stop offset="1" stopColor="#C4FFFF" stopOpacity="0.72" />
          </linearGradient>
          <linearGradient id="vc-orbit-stroke" x1="16" y1="68" x2="124" y2="34" gradientUnits="userSpaceOnUse">
            <stop offset="0" stopColor="#FF28E5" />
            <stop offset="0.48" stopColor="#8B5CF6" />
            <stop offset="1" stopColor="#38F9FF" />
          </linearGradient>
          <radialGradient id="vc-star-bloom" cx="50%" cy="50%" r="50%">
            <stop offset="0" stopColor="#FFFFFF" stopOpacity="1" />
            <stop offset="0.35" stopColor="#7FFBFF" stopOpacity="0.85" />
            <stop offset="1" stopColor="#38BDF8" stopOpacity="0" />
          </radialGradient>
          <filter id="vc-glow-soft" x="-25%" y="-25%" width="150%" height="150%">
            <feGaussianBlur stdDeviation="2.6" result="blur" />
            <feMerge>
              <feMergeNode in="blur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {/* Back upper orbit arc behind V wings */}
        <g transform="rotate(-20 70 52)">
          <path
            d="M 16 52 A 56 20 0 0 1 124 52"
            stroke="url(#vc-orbit-stroke)"
            strokeWidth="1.9"
            strokeOpacity="0.52"
            fill="none"
          />
        </g>

        {/* Left wing — faceted 3D magenta-violet ribbon */}
        <path
          d="M 30 20 C 33.8 18.2 38.6 18.2 44.5 21.8 L 69.5 64.2 L 59.5 81.5 L 33.2 34.4 C 28.4 26.2 27.1 21.4 30 20 Z"
          fill="url(#vc-pink-main)"
        />
        <path
          d="M 31 20.6 C 35 19 39.2 19.6 44 22.8 L 63.5 55.2 L 45.8 49.4 L 32.5 26.4 C 30.2 22.6 30 21 31 20.6 Z"
          fill="url(#vc-pink-facet)"
        />

        {/* Right wing — faceted 3D cyan-sapphire ribbon folding over bottom apex */}
        <path
          d="M 109.5 20.2 C 112.8 22 113.5 26.6 109 34.5 L 82.8 80.5 C 79.4 86.2 72.5 87.6 66 85.4 C 61.6 83.9 59.2 80.6 60.5 76.2 L 94.8 22.4 C 98.4 18.6 105.2 18.2 109.5 20.2 Z"
          fill="url(#vc-cyan-main)"
        />
        <path
          d="M 108.5 21.2 C 111.5 23 111.6 26.8 108 33.2 L 90.2 64.4 L 79.2 49.6 L 95.8 23.4 C 99 19.8 104.8 19.4 108.5 21.2 Z"
          fill="url(#vc-cyan-facet)"
        />
        {/* Deep fold bevel triangle where left & right wings intersect */}
        <path
          d="M 59.6 78.6 L 70.6 60.4 L 82.4 80.8 C 77.6 86 69.2 87.2 63.4 84 C 60.8 82.4 59.4 80.4 59.6 78.6 Z"
          fill="#1D4ED8"
          fillOpacity="0.46"
        />

        {/* Front lower orbit arc wrapping cleanly in front of V neck */}
        <g transform="rotate(-20 70 52)" filter="url(#vc-glow-soft)">
          <path
            d="M 15.5 52.5 A 56.5 20.5 0 0 0 124.5 51.5"
            stroke="url(#vc-orbit-stroke)"
            strokeWidth="2.8"
            strokeLinecap="round"
            fill="none"
          />
        </g>

        {/* Orbiting 4-point star flare anchored on upper-right orbit */}
        <g className="vignify-splash-orbit-star">
          <circle cx="110" cy="24" r="10" fill="url(#vc-star-bloom)" />
          <path
            d="M 110 13.5 L 111.8 22.2 L 120.5 24 L 111.8 25.8 L 110 34.5 L 108.2 25.8 L 99.5 24 L 108.2 22.2 Z"
            fill="#FFFFFF"
          />
        </g>
      </svg>
    );
  }

  const style: CSSProperties = {
    width: size,
    height: size,
    display: "block",
    flexShrink: 0,
  };

  return (
    <svg
      className={className}
      style={style}
      viewBox="0 0 64 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label={ariaLabel}
    >
      <defs>
        <linearGradient
          id="vignify-pink-gradient"
          x1="5"
          y1="4"
          x2="30"
          y2="49"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#FF62D0" />
          <stop offset="1" stopColor="#C522F4" />
        </linearGradient>

        <linearGradient
          id="vignify-cyan-gradient"
          x1="39"
          y1="49"
          x2="60"
          y2="4"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0" stopColor="#21D5FF" />
          <stop offset="1" stopColor="#00B8F0" />
        </linearGradient>
      </defs>

      {/* Pink left arm */}
      <path
        d="M9 4.5C12.2 3.1 15.9 4.5 17.5 7.6L34.1 38.8C36 42.4 34.6 46.8 31 48.7C27.4 50.6 23 49.2 21.1 45.6L4.5 14.4C2.6 10.8 4 6.4 7.6 4.5C8.1 4.3 8.5 4.3 9 4.5Z"
        fill="url(#vignify-pink-gradient)"
      />

      {/* Cyan right arm; overlaps the pink arm to form one connected V */}
      <path
        d="M55 4.5C58.6 6.4 60 10.8 58.1 14.4L42.4 44.9C40.5 48.5 36.1 49.9 32.5 48C28.9 46.1 27.5 41.7 29.4 38.1L45.1 7.6C47 4 51.4 2.6 55 4.5Z"
        fill="url(#vignify-cyan-gradient)"
      />
    </svg>
  );
}