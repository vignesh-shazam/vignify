import type { WidgetDetailRecord } from "../../core/domain/widgetModels";
import {
  CardLikeButton,
  CardPriceBadge,
  LikeBurstOverlay,
  useLikeBurst,
} from "../../shared/ui/LikeBurstOverlay.tsx";
import { WidgetLivePreviewCanvas } from "./WidgetLivePreviewCanvas";

type WidgetCatalogCardProps = {
  widget: WidgetDetailRecord;
  isSaved: boolean;
  onSelect: (widget: WidgetDetailRecord) => void;
  onToggleSave: (widget: WidgetDetailRecord) => void;
};

export function WidgetCatalogCard({
  widget,
  isSaved,
  onSelect,
  onToggleSave,
}: WidgetCatalogCardProps) {
  const { burstKind, triggerLikeBurst } = useLikeBurst();

  function handleToggleLike() {
    triggerLikeBurst(!isSaved);
    onToggleSave(widget);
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
          {widget.creatorHandle}
        </span>
        <CardPriceBadge isFree={widget.isFree} priceInr={widget.priceInr} />
      </div>

      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(widget)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(widget);
          }
        }}
        aria-label={`Open ${widget.title} widget details`}
        className="w-full cursor-pointer text-left"
      >
        <WidgetLivePreviewCanvas widget={widget} compact />
      </div>

      <div className="flex items-end justify-between gap-2">
        <button
          type="button"
          onClick={() => onSelect(widget)}
          className="min-w-0 flex-1 text-left"
        >
          <strong className="block truncate text-sm font-extrabold">
            {widget.title}
          </strong>
          <span
            className="block truncate text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            {widget.tags[0] ?? "Custom"} · {widget.widgetStyle} · {widget.defaultSize}
          </span>
        </button>

        <CardLikeButton
          isSaved={isSaved}
          likesCount={widget.likesCount}
          label={widget.title}
          onToggle={handleToggleLike}
        />
      </div>
    </article>
  );
}
