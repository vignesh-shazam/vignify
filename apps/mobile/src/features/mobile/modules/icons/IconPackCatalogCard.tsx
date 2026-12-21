import { BadgeCheck, Crown, Download, Heart } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  formatIconCountLabel,
  type IconPackDetailRecord,
} from "../../core/domain/iconPackModels.ts";
import { formatInrPrice } from "../../core/domain/wallpaperModels.ts";
import { IconSampleGlyphs } from "./IconSampleGlyphs.tsx";

type IconPackCatalogCardProps = {
  pack: IconPackDetailRecord;
  variant?: "grid" | "row" | "featured";
  isSaved: boolean;
  onToggleSave: (pack: IconPackDetailRecord) => void;
  onSelect: (pack: IconPackDetailRecord) => void;
};

export function IconPackCatalogCard({
  pack,
  variant = "grid",
  isSaved,
  onToggleSave,
  onSelect,
}: IconPackCatalogCardProps) {
  const priceLabel = formatInrPrice(pack.isFree, pack.priceInr);

  if (variant === "row") {
    return (
      <article
        className="vignify-bento-card flex items-center gap-3 p-2.5"
      >
        <button
          type="button"
          onClick={() => onSelect(pack)}
          aria-label={`Inspect ${pack.title}`}
          className="grid h-20 w-20 shrink-0 place-items-center rounded-2xl border border-white/10 p-1.5"
          style={{ background: pack.accentColors[0] }}
        >
          <div className="scale-[0.58]">
            <IconSampleGlyphs
              iconStyle={pack.iconStyle}
              shape={pack.shape}
              accentColors={pack.accentColors}
              count={9}
            />
          </div>
        </button>

        <button
          type="button"
          onClick={() => onSelect(pack)}
          className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left"
        >
          <div className="flex w-full items-center gap-1.5">
            <strong className="truncate text-sm font-bold text-white">
              {pack.title}
            </strong>
            <span
              className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                pack.isFree
                  ? "bg-emerald-500/20 text-emerald-300"
                  : "bg-purple-500/25 text-purple-200"
              }`}
            >
              {priceLabel}
            </span>
          </div>
          <span className="inline-flex items-center gap-1 text-[11px] text-[#a6add4]">
            <span>{pack.creatorHandle}</span>
            {pack.creatorVerified && (
              <BadgeCheck size={12} className="text-cyan-400" />
            )}
            <span>· {formatIconCountLabel(pack.iconCount)}</span>
          </span>
          <span className="inline-flex items-center gap-1 text-[10.5px] text-[#a6add4]">
            <Download size={11} />
            {formatCompactCount(pack.downloadsCount)} · {pack.iconStyle}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(pack)}
          aria-label={isSaved ? `Unsave ${pack.title}` : `Save ${pack.title}`}
          aria-pressed={isSaved}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-white/15 bg-white/5"
        >
          <Heart
            size={16}
            className={isSaved ? "fill-pink-500 text-pink-400" : "text-slate-200"}
          />
        </button>
      </article>
    );
  }

  return (
    <article
      className={`vignify-bento-card group relative flex flex-col overflow-hidden ${
        variant === "featured" ? "w-[172px] shrink-0" : "w-full"
      }`}
    >
      <div
        className="relative flex flex-col items-center justify-center px-3 pt-8 pb-3"
        style={{ background: pack.accentColors[0] }}
      >
        <div className="pointer-events-none absolute inset-x-2 top-2 flex items-center justify-between gap-1.5">
          <span className="truncate rounded-full bg-white/10 px-2 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-sm">
            {pack.iconStyle}
          </span>
          {!pack.isFree ? (
            <span
              className="grid h-5 w-5 place-items-center rounded-full bg-purple-600/90 text-amber-300 shadow"
              title={priceLabel}
            >
              <Crown size={10} />
            </span>
          ) : (
            <span className="rounded-full bg-emerald-500/80 px-1.5 py-0.5 text-[9px] font-extrabold text-white">
              Free
            </span>
          )}
        </div>

        <button
          type="button"
          onClick={() => onSelect(pack)}
          aria-label={`Preview ${pack.title}`}
          className="transition-transform duration-200 group-hover:scale-[1.05]"
        >
          <IconSampleGlyphs
            iconStyle={pack.iconStyle}
            shape={pack.shape}
            accentColors={pack.accentColors}
            count={9}
          />
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(pack)}
          aria-label={isSaved ? `Unsave ${pack.title}` : `Save ${pack.title}`}
          aria-pressed={isSaved}
          className="vignify-wall-tile-heart"
        >
          <Heart
            size={13}
            className={isSaved ? "fill-pink-500 text-pink-400" : "text-white"}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelect(pack)}
        className="flex flex-col gap-0.5 p-2.5 text-left"
      >
        <strong className="truncate text-xs font-extrabold text-white">
          {pack.title}
        </strong>
        <div className="flex items-center justify-between text-[10px] text-[#a6add4]">
          <span className="truncate">{formatIconCountLabel(pack.iconCount)}</span>
          <span className="inline-flex shrink-0 items-center gap-0.5 font-semibold">
            <Download size={10} />
            {formatCompactCount(pack.downloadsCount)}
          </span>
        </div>
      </button>
    </article>
  );
}
