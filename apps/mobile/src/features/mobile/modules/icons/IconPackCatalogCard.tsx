import { BadgeCheck, Download, Heart } from "lucide-react";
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
        className="flex items-center gap-3 rounded-2xl border p-2.5"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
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
            <strong className="truncate text-sm font-bold">{pack.title}</strong>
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
          <span
            className="inline-flex items-center gap-1 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span>{pack.creatorHandle}</span>
            {pack.creatorVerified && (
              <BadgeCheck size={12} className="text-cyan-400" />
            )}
            <span>· {formatIconCountLabel(pack.iconCount)}</span>
          </span>
          <span
            className="inline-flex items-center gap-1 text-[10.5px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <Download size={11} />
            {formatCompactCount(pack.downloadsCount)} · {pack.iconStyle}
          </span>
        </button>

        <button
          type="button"
          onClick={() => onToggleSave(pack)}
          aria-label={isSaved ? `Unsave ${pack.title}` : `Save ${pack.title}`}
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
      className={`group relative flex flex-col overflow-hidden rounded-2xl border ${
        variant === "featured" ? "w-[178px] shrink-0" : "w-full"
      }`}
      style={{
        background: "var(--mobile-surface)",
        borderColor: "var(--mobile-border)",
      }}
    >
      <div
        className="relative flex flex-col items-center justify-center px-3 pt-9 pb-4"
        style={{ background: pack.accentColors[0] }}
      >
        <div className="pointer-events-none absolute inset-x-2.5 top-2.5 flex items-center justify-between gap-1.5">
          <span className="truncate rounded-full bg-white/10 px-2 py-0.5 text-[10px] font-bold text-white">
            {pack.iconStyle}
          </span>
          <span
            className={`shrink-0 rounded-full px-2 py-0.5 text-[10px] font-bold text-white ${
              pack.isFree
                ? "bg-emerald-500/85"
                : "bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
            }`}
          >
            {priceLabel}
          </span>
        </div>

        <button
          type="button"
          onClick={() => onSelect(pack)}
          aria-label={`Preview ${pack.title}`}
          className="transition-transform duration-200 group-hover:scale-[1.04]"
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
          className="absolute right-2 bottom-2 grid h-9 w-9 place-items-center rounded-full border border-white/20 bg-black/55 text-white backdrop-blur-md transition-transform active:scale-90"
        >
          <Heart
            size={15}
            className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
          />
        </button>
      </div>

      <button
        type="button"
        onClick={() => onSelect(pack)}
        className="flex flex-col gap-0.5 p-2.5 text-left"
      >
        <strong className="truncate text-xs font-extrabold">{pack.title}</strong>
        <span
          className="truncate text-[10.5px]"
          style={{ color: "var(--mobile-muted)" }}
        >
          {formatIconCountLabel(pack.iconCount)}
        </span>
        <div
          className="mt-0.5 flex items-center justify-between text-[10.5px]"
          style={{ color: "var(--mobile-muted)" }}
        >
          <span className="truncate">{pack.creatorHandle}</span>
          <span className="inline-flex shrink-0 items-center gap-1 font-semibold">
            <Download size={10} />
            {formatCompactCount(pack.downloadsCount)}
          </span>
        </div>
      </button>
    </article>
  );
}
