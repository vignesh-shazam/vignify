import { ArrowDownToLine, Crown, Heart } from "lucide-react";
import type { LiveWallpaperDetailRecord } from "../../core/domain/liveWallpaperModels";
import { formatLiveWallpaperCount } from "../../core/services/mobileLiveWallpaperService";
import { LiveWallpaperPlayerCanvas } from "./LiveWallpaperPlayerCanvas";

type LiveWallpaperCatalogCardProps = {
  wallpaper: LiveWallpaperDetailRecord;
  autoPlay?: boolean;
  isSaved: boolean;
  onSelect: (wallpaper: LiveWallpaperDetailRecord) => void;
  onToggleSave: (wallpaper: LiveWallpaperDetailRecord) => void;
};

export function LiveWallpaperCatalogCard({
  wallpaper,
  autoPlay = true,
  isSaved,
  onSelect,
  onToggleSave,
}: LiveWallpaperCatalogCardProps) {
  return (
    <article
      className="flex flex-col gap-2.5 overflow-hidden rounded-2xl border p-3"
      style={{
        borderColor: "var(--mobile-border)",
        background: "var(--mobile-surface)",
      }}
    >
      <div className="flex items-center justify-between gap-2">
        <span
          className="truncate text-[11px] font-bold"
          style={{ color: "var(--mobile-muted)" }}
        >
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
          <strong className="block truncate text-sm font-extrabold">
            {wallpaper.title}
          </strong>
          <span
            className="block truncate text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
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
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border"
          style={{ borderColor: "var(--mobile-border)" }}
        >
          <Heart
            size={16}
            className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
          />
        </button>
      </div>

      <div
        className="flex items-center justify-between border-t pt-2 text-[10.5px] font-semibold"
        style={{
          borderColor: "var(--mobile-border)",
          color: "var(--mobile-muted)",
        }}
      >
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
