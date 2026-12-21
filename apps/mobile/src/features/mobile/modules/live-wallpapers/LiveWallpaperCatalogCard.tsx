import type { LiveWallpaperDetailRecord } from "../../core/domain/liveWallpaperModels";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";
import { LiveWallpaperPlayerCanvas } from "./LiveWallpaperPlayerCanvas";

type LiveWallpaperCatalogCardProps = {
  wallpaper: LiveWallpaperDetailRecord;
  variant?: "grid" | "row";
  autoPlay?: boolean;
  isSaved: boolean;
  onSelect: (wallpaper: LiveWallpaperDetailRecord) => void;
  onToggleSave: (wallpaper: LiveWallpaperDetailRecord) => void;
};

export function LiveWallpaperCatalogCard({
  wallpaper,
  variant = "grid",
  autoPlay = true,
  isSaved,
  onSelect,
  onToggleSave,
}: LiveWallpaperCatalogCardProps) {
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    triggerLikeBurst(!isSaved);
    onToggleSave(wallpaper);
  }

  if (variant === "grid") {
    return (
      <article className="vignify-wall-tile group">
        <LikeBurstOverlay kind={burstKind} />

        <div
          role="button"
          tabIndex={0}
          onClick={() => onSelect(wallpaper)}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              onSelect(wallpaper);
            }
          }}
          aria-label={`Open ${wallpaper.title} live wallpaper`}
          className="block h-full w-full cursor-pointer text-left"
        >
          <LiveWallpaperPlayerCanvas
            wallpaper={wallpaper}
            autoPlay={autoPlay}
            heightClass="h-full border-0 rounded-none"
            showControls={false}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-1.5 top-1.5 z-10 flex items-center justify-between gap-1">
          <span className="max-w-[56%] truncate rounded-full border border-white/15 bg-black/55 px-1.5 py-0.5 text-[8.5px] font-semibold text-white backdrop-blur-md">
            {wallpaper.creatorHandle}
          </span>
          <CardPriceBadge
            compact
            isFree={wallpaper.isFree}
            priceInr={wallpaper.priceInr}
          />
        </div>

        <div className="pointer-events-none absolute inset-x-1.5 bottom-1.5 z-10 flex items-end justify-between gap-1">
          <button
            type="button"
            onClick={() => onSelect(wallpaper)}
            className="pointer-events-auto min-w-0 flex-1 text-left"
          >
            <strong className="block truncate text-[10px] font-bold leading-tight text-white drop-shadow">
              {wallpaper.title}
            </strong>
          </button>

          <div className="pointer-events-auto shrink-0">
            <CardLikeButton
              compact
              isSaved={isSaved}
              likesCount={wallpaper.likesCount}
              label={wallpaper.title}
              onToggle={handleToggleLike}
            />
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="vignify-bento-card relative flex flex-col gap-2.5 overflow-hidden p-3">
      <LikeBurstOverlay kind={burstKind} />

      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold text-[#a6add4]">
          {wallpaper.creatorHandle}
        </span>
        <CardPriceBadge isFree={wallpaper.isFree} priceInr={wallpaper.priceInr} />
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(wallpaper)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(wallpaper);
          }
        }}
        aria-label={`Open ${wallpaper.title} live wallpaper`}
        className="w-full cursor-pointer text-left"
      >
        <LiveWallpaperPlayerCanvas
          wallpaper={wallpaper}
          autoPlay={autoPlay}
          heightClass="h-44"
        />
      </div>

      <div className="flex items-end justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(wallpaper)}
          className="min-w-0 flex-1 text-left"
        >
          <strong className="block truncate text-sm font-extrabold text-white">
            {wallpaper.title}
          </strong>
          <span className="block truncate text-[11px] text-[#a6add4]">
            {wallpaper.resolutionLabel} · {wallpaper.qualityMode}
          </span>
        </button>

        <CardLikeButton
          isSaved={isSaved}
          likesCount={wallpaper.likesCount}
          label={wallpaper.title}
          onToggle={handleToggleLike}
        />
      </div>
    </article>
  );
}
