import { useState } from "react";
import { BadgeCheck, Check, Download } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import type { ThemeDetailRecord } from "../../core/domain/themeModels.ts";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";

type ThemeCatalogCardProps = {
  theme: ThemeDetailRecord;
  variant?: "grid" | "row" | "featured";
  isSaved: boolean;
  isApplied?: boolean;
  onToggleSave: (theme: ThemeDetailRecord) => void;
  onSelect: (theme: ThemeDetailRecord) => void;
};

export function ThemeCatalogCard({
  theme,
  variant = "grid",
  isSaved,
  isApplied = false,
  onToggleSave,
  onSelect,
}: ThemeCatalogCardProps) {
  const [imageError, setImageError] = useState(false);
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    triggerLikeBurst(!isSaved);
    onToggleSave(theme);
  }

  if (variant === "row") {
    return (
      <article
        className="relative flex flex-col gap-2 overflow-hidden rounded-2xl border p-2.5"
        style={{
          background: "var(--mobile-surface)",
          borderColor: isApplied ? "var(--mobile-accent)" : "var(--mobile-border)",
        }}
      >
        <LikeBurstOverlay kind={burstKind} />

        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-bold"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span className="truncate">{theme.creatorHandle}</span>
            {theme.creatorVerified && (
              <BadgeCheck
                size={12}
                className="shrink-0 text-cyan-400"
                aria-hidden="true"
              />
            )}
          </span>
          <CardPriceBadge isFree={theme.isFree} priceInr={theme.priceInr} />
        </div>

        <button
          type="button"
          onClick={() => onSelect(theme)}
          className="flex items-center gap-3 text-left"
        >
          <span
            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10"
            style={{ background: theme.accentGradient }}
          >
            {!imageError && (
              <img
                src={theme.imageUrl}
                alt={theme.title}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={() => setImageError(true)}
              />
            )}
          </span>

          <div className="flex min-w-0 flex-1 items-center gap-2">
            <div className="flex items-center gap-1" aria-hidden="true">
              {theme.paletteColors.map((hex, idx) => (
                <span
                  key={idx}
                  className="h-2.5 w-2.5 rounded-full border border-white/25"
                  style={{ background: hex }}
                />
              ))}
            </div>
            <span
              className="inline-flex items-center gap-1 text-[10.5px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              <Download size={11} />
              {formatCompactCount(theme.downloadsCount)} · {theme.version}
            </span>
          </div>
        </button>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelect(theme)}
            className="min-w-0 flex-1 text-left"
          >
            <strong className="block truncate text-sm font-bold">
              {theme.title}
            </strong>
          </button>

          <CardLikeButton
            isSaved={isSaved}
            likesCount={theme.likesCount}
            label={theme.title}
            onToggle={handleToggleLike}
          />
        </div>
      </article>
    );
  }

  return (
    <article
      className={`vignify-theme-lock-card group ${
        variant === "featured" ? "w-[138px] shrink-0" : "w-full"
      }${isApplied ? " is-applied" : ""}`}
    >
      <LikeBurstOverlay kind={burstKind} />

      <button
        type="button"
        onClick={() => onSelect(theme)}
        aria-label={`Open ${theme.title}`}
        className="relative block h-full w-full text-left"
        style={{ background: theme.accentGradient }}
      >
        {!imageError && (
          <img
            src={theme.imageUrl}
            alt={theme.title}
            loading="lazy"
            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
            onError={() => setImageError(true)}
          />
        )}
        <div className="vignify-theme-lock-scrim" aria-hidden="true" />

        {/* Stacked Android Lockscreen Clock Preview ("02 / 36") */}
        <div className="vignify-theme-lock-clock" aria-hidden="true">
          <span>02</span>
          <span>36</span>
        </div>
      </button>

      <div className="pointer-events-none absolute inset-x-1.5 top-1.5 z-10 flex items-center justify-between gap-1">
        <span className="inline-flex max-w-[56%] items-center gap-0.5 truncate rounded-full border border-white/15 bg-black/55 px-1.5 py-0.5 text-[8.5px] font-semibold text-white backdrop-blur-md">
          {isApplied && (
            <Check size={8} strokeWidth={3} className="shrink-0 text-cyan-300" />
          )}
          <span className="truncate">{theme.creatorHandle}</span>
        </span>
        <CardPriceBadge
          compact
          isFree={theme.isFree}
          priceInr={theme.priceInr}
        />
      </div>

      <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-10 flex items-end justify-between gap-1">
        <button
          type="button"
          onClick={() => onSelect(theme)}
          className="pointer-events-auto min-w-0 flex-1 text-left"
        >
          <strong className="block truncate text-[9.5px] font-extrabold leading-tight text-white drop-shadow">
            {theme.title}
          </strong>
        </button>

        <div className="pointer-events-auto shrink-0">
          <CardLikeButton
            compact
            isSaved={isSaved}
            likesCount={theme.likesCount}
            label={theme.title}
            onToggle={handleToggleLike}
          />
        </div>
      </div>
    </article>
  );
}
