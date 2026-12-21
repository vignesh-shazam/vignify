import { BadgeCheck, Download } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  formatIconCountLabel,
  type IconPackDetailRecord,
} from "../../core/domain/iconPackModels.ts";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";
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
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    triggerLikeBurst(!isSaved);
    onToggleSave(pack);
  }

  if (variant === "row") {
    return (
      <article className="vignify-bento-card relative flex flex-col gap-2 overflow-hidden p-2.5">
        <LikeBurstOverlay kind={burstKind} />

        <div className="flex items-center justify-between gap-2">
          <span className="inline-flex min-w-0 items-center gap-1 truncate text-[11px] font-bold text-[#a6add4]">
            <span className="truncate">{pack.creatorHandle}</span>
            {pack.creatorVerified && (
              <BadgeCheck size={12} className="shrink-0 text-cyan-400" />
            )}
          </span>
          <CardPriceBadge isFree={pack.isFree} priceInr={pack.priceInr} />
        </div>

        <button
          type="button"
          onClick={() => onSelect(pack)}
          aria-label={`Inspect ${pack.title}`}
          className="flex items-center gap-3 text-left"
        >
          <div
            className="grid h-16 w-16 shrink-0 place-items-center rounded-2xl border border-white/10 p-1"
            style={{ background: pack.accentColors[0] }}
          >
            <div className="scale-[0.5]">
              <IconSampleGlyphs
                iconStyle={pack.iconStyle}
                shape={pack.shape}
                accentColors={pack.accentColors}
                count={9}
              />
            </div>
          </div>

          <span className="inline-flex items-center gap-1.5 text-[11px] text-[#a6add4]">
            <Download size={11} />
            <span>{formatCompactCount(pack.downloadsCount)}</span>
            <span>· {formatIconCountLabel(pack.iconCount)}</span>
          </span>
        </button>

        <div className="flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={() => onSelect(pack)}
            className="min-w-0 flex-1 text-left"
          >
            <strong className="block truncate text-sm font-bold text-white">
              {pack.title}
            </strong>
          </button>

          <CardLikeButton
            isSaved={isSaved}
            likesCount={pack.likesCount}
            label={pack.title}
            onToggle={handleToggleLike}
          />
        </div>
      </article>
    );
  }

  return (
    <article
      className={`vignify-bento-card group relative flex flex-col overflow-hidden ${
        variant === "featured" ? "w-[172px] shrink-0" : "w-full"
      }`}
    >
      <LikeBurstOverlay kind={burstKind} />

      <div
        className="relative flex flex-col items-center justify-center px-3 pt-8 pb-3"
        style={{ background: pack.accentColors[0] }}
      >
        <div className="pointer-events-none absolute inset-x-2 top-2 z-10 flex items-center justify-between gap-1.5">
          <span className="max-w-[58%] truncate rounded-full border border-white/15 bg-black/55 px-2 py-0.5 text-[9.5px] font-bold text-white backdrop-blur-sm">
            {pack.creatorHandle}
          </span>
          <CardPriceBadge isFree={pack.isFree} priceInr={pack.priceInr} />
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
      </div>

      <div className="flex items-end justify-between gap-1.5 p-2.5">
        <button
          type="button"
          onClick={() => onSelect(pack)}
          className="min-w-0 flex-1 text-left"
        >
          <strong className="block truncate text-xs font-extrabold text-white">
            {pack.title}
          </strong>
          <span className="block truncate text-[10px] text-[#a6add4]">
            {formatIconCountLabel(pack.iconCount)}
          </span>
        </button>

        <CardLikeButton
          compact
          isSaved={isSaved}
          likesCount={pack.likesCount}
          label={pack.title}
          onToggle={handleToggleLike}
        />
      </div>
    </article>
  );
}
