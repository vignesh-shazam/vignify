import { useState } from "react";
import { BadgeCheck, Check, Crown, Download, Heart } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import type { ThemeDetailRecord } from "../../core/domain/themeModels.ts";
import { formatInrPrice } from "../../core/domain/wallpaperModels.ts";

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
  const priceLabel = formatInrPrice(theme.isFree, theme.priceInr);

  if (variant === "row") {
    return (
      <article
        className="flex items-center gap-3 rounded-2xl border p-2.5"
        style={{
          background: "var(--mobile-surface)",
          borderColor: isApplied ? "var(--mobile-accent)" : "var(--mobile-border)",
        }}
      >
        <button
          type="button"
          onClick={() => onSelect(theme)}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10"
          style={{ background: theme.accentGradient }}
          aria-label={`Inspect theme ${theme.title}`}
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
        </button>

        <button
          type="button"
          onClick={() => onSelect(theme)}
          className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left"
        >
          <div className="flex w-full items-center gap-1.5">
            <strong className="truncate text-sm font-bold">{theme.title}</strong>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                theme.isFree
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-purple-500/25 text-purple-200"
              }`}
            >
              {priceLabel}
            </span>
          </div>

          <span
            className="inline-flex items-center gap-1 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span>{theme.creatorHandle}</span>
            {theme.creatorVerified && (
              <BadgeCheck size={12} className="text-cyan-400" aria-hidden="true" />
            )}
            <span>· {theme.version}</span>
          </span>

          <div className="flex items-center gap-2">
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
              {formatCompactCount(theme.downloadsCount)}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(theme)}
          aria-label={isSaved ? `Unsave ${theme.title}` : `Save ${theme.title}`}
          aria-pressed={isSaved}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border"
          style={{
            borderColor: isSaved
              ? "rgba(236, 72, 153, 0.55)"
              : "var(--mobile-border)",
            background: isSaved
              ? "rgba(236, 72, 153, 0.14)"
              : "rgba(15, 23, 42, 0.25)",
          }}
        >
          <Heart
            size={17}
            className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
          />
        </button>
      </article>
    );
  }

  return (
    <article
      className={`vignify-theme-lock-card group ${
        variant === "featured" ? "w-[138px] shrink-0" : "w-full"
      }${isApplied ? " is-applied" : ""}`}
    >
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

      {isApplied ? (
        <span className="absolute top-1.5 left-1.5 z-10 inline-flex items-center gap-0.5 rounded-full bg-cyan-500/90 px-1.5 py-0.5 text-[9px] font-extrabold text-slate-950">
          <Check size={9} strokeWidth={3} /> Active
        </span>
      ) : !theme.isFree ? (
        <span
          className="absolute top-1.5 right-1.5 z-10 grid h-5 w-5 place-items-center rounded-full bg-purple-600/90 text-amber-300 shadow"
          title={`Premium ₹${Math.round(theme.priceInr)}`}
        >
          <Crown size={11} />
        </span>
      ) : null}

      <button
        type="button"
        onClick={() => onToggleSave(theme)}
        aria-label={isSaved ? `Unsave ${theme.title}` : `Save ${theme.title}`}
        aria-pressed={isSaved}
        className="vignify-wall-tile-heart"
      >
        <Heart
          size={13}
          className={isSaved ? "fill-pink-500 text-pink-400" : "text-white"}
        />
      </button>

      <div className="pointer-events-none absolute right-1.5 bottom-1.5 left-9 z-10 flex flex-col">
        <strong className="truncate text-[10px] font-extrabold leading-tight text-white drop-shadow">
          {theme.title}
        </strong>
        <div className="mt-0.5 flex items-center gap-1" aria-hidden="true">
          {theme.paletteColors.slice(0, 3).map((hex, idx) => (
            <span
              key={idx}
              className="h-1.5 w-1.5 rounded-full border border-white/40"
              style={{ background: hex }}
            />
          ))}
        </div>
      </div>
    </article>
  );
}
