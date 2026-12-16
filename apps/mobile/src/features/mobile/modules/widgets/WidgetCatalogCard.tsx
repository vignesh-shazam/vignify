import { Crown, ArrowDownToLine, Heart } from "lucide-react";
import type { WidgetDetailRecord } from "../../core/domain/widgetModels";
import { formatWidgetLikes } from "../../core/services/mobileWidgetService";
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
  return (
    <article
      className="flex flex-col gap-2.5 overflow-hidden rounded-2xl border p-3 transition"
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
          {widget.creatorHandle}
        </span>
        <span
          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold ${
            widget.isFree
              ? "bg-emerald-500/20 text-emerald-300"
              : "bg-fuchsia-500/20 text-fuchsia-300"
          }`}
        >
          {!widget.isFree && <Crown size={10} />}
          {widget.isFree ? "Free" : `₹${Math.round(widget.priceInr)}`}
        </span>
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

      <div className="flex items-center justify-between gap-2">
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

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            onToggleSave(widget);
          }}
          aria-label={
            isSaved
              ? `Remove ${widget.title} from favorites`
              : `Save ${widget.title} to favorites`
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
          {formatWidgetLikes(widget.likesCount)}
        </span>
        <span className="inline-flex items-center gap-1">
          <ArrowDownToLine size={11} />
          {formatWidgetLikes(widget.downloadsCount)}
        </span>
      </div>
    </article>
  );
}
