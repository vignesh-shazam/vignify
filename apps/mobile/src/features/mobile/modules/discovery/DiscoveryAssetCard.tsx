import { useState } from "react";
import { BadgeCheck, Crown, Download, Heart } from "lucide-react";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";

type DiscoveryAssetCardProps = {
  item: DiscoveryItem;
  variant?: "grid" | "featured" | "row" | "tile";
  displayOnly?: boolean;
  isSaved: boolean;
  onToggleSave: (id: string) => void;
  onSelect: (item: DiscoveryItem) => void;
};

export function DiscoveryAssetCard({
  item,
  variant = "grid",
  displayOnly = false,
  isSaved,
  onToggleSave,
  onSelect,
}: DiscoveryAssetCardProps) {
  const [imageError, setImageError] = useState(false);

  const badgeLabel = item.isFree
    ? "Free"
    : item.priceInr > 0
      ? `Rs ${item.priceInr}`
      : "Premium";

  const cardSizeClass =
    variant === "featured"
      ? "w-[172px] shrink-0"
      : variant === "row"
        ? "w-full"
        : "w-full";

  if (variant === "row") {
    return (
      <article
        className="vm-cosmic-card flex items-center gap-3 rounded-2xl p-2.5"
      >
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="relative h-20 w-20 shrink-0 overflow-hidden rounded-xl border border-white/10 text-left"
          style={{ background: item.accentGradient }}
          aria-label={`Open ${item.title}`}
        >
          {!imageError && (
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover"
              onError={() => setImageError(true)}
            />
          )}
        </button>

        <button
          type="button"
          onClick={() => onSelect(item)}
          className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left"
        >
          <div className="flex w-full items-center gap-1.5">
            <span className="truncate text-sm font-bold">{item.title}</span>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                item.isFree
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-purple-500/25 text-purple-200"
              }`}
            >
              {badgeLabel}
            </span>
          </div>
          <span
            className="inline-flex items-center gap-1 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span>{item.creatorHandle}</span>
            {item.creatorVerified && (
              <BadgeCheck
                size={12}
                className="text-cyan-400"
                aria-hidden="true"
              />
            )}
            <span>· {item.category}</span>
          </span>
          <div
            className="flex items-center gap-3 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span className="inline-flex items-center gap-1">
              <Download size={12} aria-hidden="true" />
              {formatCompactCount(item.downloadsCount)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Heart size={12} aria-hidden="true" />
              {formatCompactCount(item.likesCount)}
            </span>
          </div>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(item.id)}
          aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
          aria-pressed={isSaved}
          className="grid h-11 w-11 shrink-0 place-items-center rounded-xl border transition-transform active:scale-90"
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

  if (variant === "tile") {
    return (
      <article className="vignify-wall-tile group">
        <button
          type="button"
          onClick={() => onSelect(item)}
          className="block h-full w-full text-left"
          style={{ background: item.accentGradient }}
          aria-label={`Preview ${item.title}`}
        >
          {!imageError && (
            <img
              src={item.imageUrl}
              alt={item.title}
              loading="lazy"
              className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.04]"
              onError={() => setImageError(true)}
            />
          )}
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-transparent to-black/25" />
        </button>

        {!item.isFree && (
          <span
            className="pointer-events-none absolute top-1.5 right-1.5 grid h-5 w-5 place-items-center rounded-full bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] text-white shadow"
            aria-label="Premium wallpaper"
          >
            <Crown size={10} aria-hidden="true" />
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(item.id);
          }}
          aria-label={
            isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`
          }
          aria-pressed={isSaved}
          className="vignify-wall-tile-heart"
        >
          <Heart
            size={14}
            className={isSaved ? "fill-pink-500 text-pink-400" : "text-white"}
          />
        </button>
      </article>
    );
  }

  return (
    <article
      className={`vm-cosmic-card group relative overflow-hidden rounded-2xl ${cardSizeClass}${displayOnly ? " pointer-events-none select-none" : ""}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        {displayOnly ? (
          <div
            className="block h-full w-full text-left"
            style={{ background: item.accentGradient }}
          >
            {!imageError && (
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover"
                onError={() => setImageError(true)}
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="block h-full w-full text-left"
            style={{ background: item.accentGradient }}
            aria-label={`Preview ${item.title}`}
          >
            {!imageError && (
              <img
                src={item.imageUrl}
                alt={item.title}
                loading="lazy"
                className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                onError={() => setImageError(true)}
              />
            )}
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/35" />
          </button>
        )}

        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
          <span className="truncate rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[10px] font-semibold text-white backdrop-blur-md">
            {item.category}
          </span>
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold backdrop-blur-md ${
              item.isFree
                ? "bg-emerald-500/80 text-white"
                : "vm-premium-pill"
            }`}
          >
            {!item.isFree && <Crown size={9} aria-hidden="true" />}
            {badgeLabel}
          </span>
        </div>

        {!displayOnly && (
          <button
            type="button"
            onClick={() => onToggleSave(item.id)}
            aria-label={isSaved ? `Remove ${item.title} from saved` : `Save ${item.title}`}
            aria-pressed={isSaved}
            className="absolute right-2 bottom-11 grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/55 text-white shadow-md backdrop-blur-md transition-transform active:scale-90"
          >
            <Heart
              size={16}
              className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
            />
          </button>
        )}

        {displayOnly ? (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-2.5 text-left text-white">
            <strong className="truncate text-xs font-bold leading-tight">
              {item.title}
            </strong>
            <div className="flex items-center justify-between text-[10.5px] text-white/80">
              <span className="inline-flex min-w-0 items-center gap-1 truncate">
                <span className="truncate">{item.creatorHandle}</span>
                {item.creatorVerified && (
                  <BadgeCheck
                    size={11}
                    className="shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
                <Download size={10} aria-hidden="true" />
                {formatCompactCount(item.downloadsCount)}
              </span>
            </div>
          </div>
        ) : (
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="absolute inset-x-0 bottom-0 flex flex-col gap-0.5 p-2.5 text-left text-white"
          >
            <strong className="truncate text-xs font-bold leading-tight">
              {item.title}
            </strong>
            <div className="flex items-center justify-between text-[10.5px] text-white/80">
              <span className="inline-flex min-w-0 items-center gap-1 truncate">
                <span className="truncate">{item.creatorHandle}</span>
                {item.creatorVerified && (
                  <BadgeCheck
                    size={11}
                    className="shrink-0 text-cyan-300"
                    aria-hidden="true"
                  />
                )}
              </span>
              <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
                <Download size={10} aria-hidden="true" />
                {formatCompactCount(item.downloadsCount)}
              </span>
            </div>
          </button>
        )}
      </div>
    </article>
  );
}
