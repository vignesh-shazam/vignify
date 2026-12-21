import { ArrowDownToLine, Crown, Heart, Play } from "lucide-react";
import type { LiveWallpaperDetailRecord } from "../../core/domain/liveWallpaperModels";
import { formatLiveWallpaperCount } from "../../core/services/mobileLiveWallpaperService";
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
  if (variant === "grid") {
    return (
      <article className="vignify-wall-tile group">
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

        <span className="pointer-events-none absolute bottom-1.5 right-1.5 z-10 inline-flex items-center gap-0.5 rounded-full bg-black/60 px-1.5 py-0.5 text-[9px] font-extrabold text-cyan-200 backdrop-blur-md">
          <Play size={8} fill="currentColor" aria-hidden="true" />
          {wallpaper.fpsTarget}fps
        </span>

        {!wallpaper.isFree && (
          <span
            className="pointer-events-none absolute top-1.5 right-1.5 z-10 grid h-5 w-5 place-items-center rounded-full bg-purple-600/90 text-amber-300 shadow"
            title={`Premium ₹${Math.round(wallpaper.priceInr)}`}
          >
            <Crown size={11} />
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(wallpaper);
          }}
          aria-label={
            isSaved
              ? `Remove ${wallpaper.title} from favorites`
              : `Save ${wallpaper.title} to favorites`
          }
          aria-pressed={isSaved}
          className="vignify-wall-tile-heart"
        >
          <Heart
            size={13}
            className={isSaved ? "fill-pink-500 text-pink-400" : "text-white"}
          />
        </button>
      </article>
    );
  }

  return (
    <article className="vignify-bento-card flex flex-col gap-2.5 p-3">
      <div className="flex items-center justify-between gap-2">
        <span className="truncate text-[11px] font-bold text-[#a6add4]">
          {wallpaper.creatorHandle}
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
            wallpaper.isFree
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-fuchsia-500/20 text-fuchsia-300"
          }`}
        >
          {!wallpaper.isFree && <Crown size={10} />}
          {wallpaper.isFree ? "Free" : `₹${Math.round(wallpaper.priceInr)}`}
        </span>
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

      <div className="flex items-center justify-between gap-2">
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

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(wallpaper);
          }}
          aria-label={
            isSaved
              ? `Remove ${wallpaper.title} from favorites`
              : `Save ${wallpaper.title} to favorites`
          }
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5"
        >
          <Heart
            size={16}
            className={isSaved ? "fill-pink-500 text-pink-400" : "text-slate-200"}
          />
        </button>
      </div>

      <div className="flex items-center justify-between border-t border-white/10 pt-2 text-[10.5px] font-semibold text-[#a6add4]">
        <span className="inline-flex items-center gap-1">
          <Heart size={11} className="text-pink-400" />
          {formatLiveWallpaperCount(wallpaper.likesCount)}
        </span>
        <span className="inline-flex items-center gap-1">
          <ArrowDownToLine size={11} />
          {formatLiveWallpaperCount(wallpaper.downloadsCount)}
        </span>
      </div>
    </article>
  );
}
