import { useState } from "react";
import { BadgeCheck, Check, Download, Heart, Layers } from "lucide-react";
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
      className={`group relative overflow-hidden rounded-2xl border ${
        variant === "featured" ? "w-[178px] shrink-0" : "w-full"
      }`}
      style={{
        background: "var(--mobile-surface)",
        borderColor: isApplied ? "var(--mobile-accent)" : "var(--mobile-border)",
      }}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        <button
          type="button"
          onClick={() => onSelect(theme)}
          aria-label={`Open ${theme.title}`}
          className="block h-full w-full text-left"
          style={{ background: theme.accentGradient }}
        >
          {!imageError && (
            <img
              src={theme.imageUrl}
              alt={theme.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
              onError={() => setImageError(true)}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/90 via-black/25 to-black/40" />
        </button>

        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
          {isApplied ? (
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/85 px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md">
              <Check size={10} /> Active
            </span>
          ) : (
            <span className="inline-flex items-center gap-1 truncate rounded-full bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
              <Layers size={10} />
              {theme.style || "Theme"}
            </span>
          )}

          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-white backdrop-blur-md ${
              theme.isFree
                ? "bg-emerald-500/80"
                : "bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
            }`}
          >
            {priceLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onToggleSave(theme)}
          aria-label={isSaved ? `Unsave ${theme.title}` : `Save ${theme.title}`}
          aria-pressed={isSaved}
          className="absolute right-2 bottom-12 grid h-10 w-10 place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-transform active:scale-90"
        >
          <Heart
            size={16}
            className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
          />
        </button>

        <button
          type="button"
          onClick={() => onSelect(theme)}
          className="absolute inset-x-0 bottom-0 flex flex-col gap-1 p-2.5 text-left text-white"
        >
          <div className="flex items-center gap-1" aria-hidden="true">
            {theme.paletteColors.map((hex, idx) => (
              <span
                key={idx}
                className="h-2.5 w-2.5 rounded-full border border-white/40"
                style={{ background: hex }}
              />
            ))}
          </div>
          <strong className="truncate text-xs font-bold leading-tight">
            {theme.title}
          </strong>
          <div className="flex items-center justify-between text-[10.5px] text-white/80">
            <span className="truncate">{theme.creatorHandle}</span>
            <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
              <Download size={10} />
              {formatCompactCount(theme.downloadsCount)}
            </span>
          </div>
        </button>
      </div>
    </article>
  );
}
