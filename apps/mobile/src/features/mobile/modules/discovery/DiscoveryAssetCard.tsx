import { useState } from "react";
import { BadgeCheck, Download, Heart } from "lucide-react";
import {
  formatCompactCount,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  formatCardLikeCount,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";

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
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    if (displayOnly) return;
    triggerLikeBurst(!isSaved);
    onToggleSave(item.id);
  }

  const cardSizeClass =
    variant === "featured"
      ? "w-[172px] shrink-0"
      : variant === "row"
        ? "w-full"
        : "w-full";

  if (variant === "row") {
    return (
      <article className="vm-cosmic-card relative flex flex-col gap-2 overflow-hidden rounded-2xl p-2.5">
        <LikeBurstOverlay kind={burstKind} />

        <div className="flex items-center justify-between gap-2">
          <span
            className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-bold"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span className="truncate">{item.creatorHandle}</span>
            {item.creatorVerified && (
              <BadgeCheck
                size={12}
                className="shrink-0 text-cyan-400"
                aria-hidden="true"
              />
            )}
          </span>
          <CardPriceBadge isFree={item.isFree} priceInr={item.priceInr} />
        </div>

        <button
          type="button"
          onClick={() => onSelect(item)}
          className="flex items-center gap-3 text-left"
        >
          <span
            className="relative h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-white/10"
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
          </span>
          <span
            className="inline-flex items-center gap-2 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span className="inline-flex items-center gap-1">
              <Download size={11} aria-hidden="true" />
              {formatCompactCount(item.downloadsCount)}
            </span>
            <span>· {item.category}</span>
          </span>
        </button>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="min-w-0 flex-1 text-left"
          >
            <strong className="block truncate text-sm font-bold">
              {item.title}
            </strong>
          </button>

          <CardLikeButton
            isSaved={isSaved}
            likesCount={item.likesCount}
            label={item.title}
            onToggle={handleToggleLike}
          />
        </div>
      </article>
    );
  }

  if (variant === "tile") {
    return (
      <article className="vignify-wall-tile group">
        <LikeBurstOverlay kind={burstKind} />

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
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/35" />
        </button>

        <div className="pointer-events-none absolute inset-x-1.5 top-1.5 z-10 flex items-center justify-between gap-1">
          <span className="max-w-[56%] truncate rounded-full border border-white/15 bg-black/55 px-1.5 py-0.5 text-[8.5px] font-semibold text-white backdrop-blur-md">
            {item.creatorHandle}
          </span>
          <CardPriceBadge
            compact
            isFree={item.isFree}
            priceInr={item.priceInr}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-10 flex items-end justify-between gap-1">
          <button
            type="button"
            onClick={() => onSelect(item)}
            className="pointer-events-auto min-w-0 flex-1 text-left"
          >
            <strong className="block truncate text-[10px] font-bold leading-tight text-white drop-shadow">
              {item.title}
            </strong>
          </button>

          <div className="pointer-events-auto shrink-0">
            <CardLikeButton
              compact
              isSaved={isSaved}
              likesCount={item.likesCount}
              label={item.title}
              onToggle={handleToggleLike}
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article
      className={`vm-cosmic-card group relative overflow-hidden rounded-2xl ${cardSizeClass}${displayOnly ? " pointer-events-none select-none" : ""}`}
    >
      <div className="relative aspect-[3/4] w-full overflow-hidden">
        {!displayOnly && <LikeBurstOverlay kind={burstKind} />}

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

        <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-center justify-between gap-1.5">
          <span className="max-w-[58%] truncate rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[9.5px] font-semibold text-white backdrop-blur-md">
            {item.creatorHandle}
          </span>
          <CardPriceBadge isFree={item.isFree} priceInr={item.priceInr} />
        </div>

        <div className="pointer-events-none absolute inset-x-2 bottom-2 z-10 flex items-end justify-between gap-1.5">
          {displayOnly ? (
            <strong className="min-w-0 flex-1 truncate text-xs font-bold leading-tight text-white drop-shadow">
              {item.title}
            </strong>
          ) : (
            <button
              type="button"
              onClick={() => onSelect(item)}
              className="pointer-events-auto min-w-0 flex-1 text-left"
            >
              <strong className="block truncate text-xs font-bold leading-tight text-white drop-shadow">
                {item.title}
              </strong>
            </button>
          )}

          {displayOnly ? (
            <span className="inline-flex shrink-0 items-center gap-1 rounded-full border border-white/20 bg-black/55 px-1.5 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-md tabular-nums">
              <Heart size={10} aria-hidden="true" />
              <span>{formatCardLikeCount(item.likesCount, false)}</span>
            </span>
          ) : (
            <div className="pointer-events-auto shrink-0">
              <CardLikeButton
                compact
                isSaved={isSaved}
                likesCount={item.likesCount}
                label={item.title}
                onToggle={handleToggleLike}
              />
            </div>
          )}
        </div>
      </div>
    </article>
  );
}
