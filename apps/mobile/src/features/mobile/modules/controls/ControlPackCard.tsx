import { ShieldAlert } from "lucide-react";
import type { ControlPackDetailRecord } from "../../core/domain/controlsModels";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";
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
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    triggerLikeBurst(!isSaved);
    onToggleSave(pack);
  }

  return (
    <article
      className="vm-cosmic-card relative flex flex-col gap-2.5 overflow-hidden rounded-2xl p-3"
    >
      <LikeBurstOverlay kind={burstKind} />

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
          <CardPriceBadge isFree={pack.isFree} priceInr={pack.priceInr} />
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

      <div className="flex items-end justify-between gap-2">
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
