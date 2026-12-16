import { ArrowDownToLine, Crown, Heart, ShieldAlert } from "lucide-react";
import type { ControlPackDetailRecord } from "../../core/domain/controlsModels";
import { formatControlPackCount } from "../../core/services/mobileControlsService";
import { ControlCenterPreviewCanvas } from "./ControlCenterPreviewCanvas";

type ControlPackCardProps = {
  pack: ControlPackDetailRecord;
  isSaved: boolean;
  onSelect: (pack: ControlPackDetailRecord) => void;
  onToggleSave: (pack: ControlPackDetailRecord) => void;
};

export function ControlPackCard({
  pack,
  isSaved,
  onSelect,
  onToggleSave,
}: ControlPackCardProps) {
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
          {pack.creatorHandle}
        </span>
        <div className="flex items-center gap-1.5">
          {pack.privilegeLevel !== "overlay_only" && (
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-500/20 px-2 py-0.5 text-[9.5px] font-bold text-amber-300">
              <ShieldAlert size={9} />
              {pack.deviceTarget}
            </span>
          )}
          <span
            className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
              pack.isFree
                ? "bg-emerald-500/20 text-emerald-300"
                : "bg-fuchsia-500/20 text-fuchsia-300"
            }`}
          >
            {!pack.isFree && <Crown size={10} />}
            {pack.isFree ? "Free" : `₹${Math.round(pack.priceInr)}`}
          </span>
        </div>
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(pack)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(pack);
          }
        }}
        aria-label={`Open ${pack.title} control pack`}
        className="w-full cursor-pointer text-left"
      >
        <ControlCenterPreviewCanvas pack={pack} compact />
      </div>

      <div className="flex items-center justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(pack)}
          className="min-w-0 flex-1 text-left"
        >
          <strong className="block truncate text-sm font-extrabold">
            {pack.title}
          </strong>
          <span
            className="block truncate text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            Android {pack.minAndroidVersion}+ · {pack.controlStyle} · {pack.defaultShape}
          </span>
        </button>

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(pack);
          }}
          aria-label={
            isSaved
              ? `Remove ${pack.title} from favorites`
              : `Save ${pack.title} to favorites`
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
          {formatControlPackCount(pack.likesCount)}
        </span>
        <span className="inline-flex items-center gap-1">
          <ArrowDownToLine size={11} />
          {formatControlPackCount(pack.downloadsCount)}
        </span>
      </div>
    </article>
  );
}
