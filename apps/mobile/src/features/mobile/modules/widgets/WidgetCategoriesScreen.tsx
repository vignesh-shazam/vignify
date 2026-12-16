import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ChevronRight, RefreshCw } from "lucide-react";
import {
  WIDGET_CATEGORIES,
  type WidgetDetailRecord,
} from "../../core/domain/widgetModels";
import { fetchWidgetsCatalogPage } from "../../core/services/mobileWidgetService";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { WidgetCatalogCard } from "./WidgetCatalogCard";

type WidgetCategoriesScreenProps = {
  savedIds: readonly string[];
  onBack: () => void;
  onSelectCategoryForListing: (category: string) => void;
  onSelectWidget: (widget: WidgetDetailRecord) => void;
  onToggleSave: (widget: WidgetDetailRecord) => void;
};

export function WidgetCategoriesScreen({
  savedIds,
  onBack,
  onSelectCategoryForListing,
  onSelectWidget,
  onToggleSave,
}: WidgetCategoriesScreenProps) {
  const [activeCategoryId, setActiveCategoryId] = useState<string>("Clock");
  const [items, setItems] = useState<WidgetDetailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategoryPreview = useCallback(
    async (categoryId: string, isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetchWidgetsCatalogPage({
        filters: {
          category: categoryId,
          style: "all",
          size: "all",
          androidCompat: "all",
          pricing: "all",
          sort: "trending",
        },
        page: 0,
        pageSize: 6,
      });

      setItems(res.items);
      setErrorMessage(res.errorMessage ?? null);
      setLoading(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategoryPreview(activeCategoryId);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [activeCategoryId, loadCategoryPreview]);

  const activeCategoryMeta =
    WIDGET_CATEGORIES.find((cat) => cat.id === activeCategoryId) ??
    WIDGET_CATEGORIES[0];

  return (
    <section className="mobile-content" aria-label="Widget categories">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Widget Categories
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Browse home-screen components by type
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadCategoryPreview(activeCategoryId, true)}
            aria-label="Refresh category preview"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw
              size={17}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {WIDGET_CATEGORIES.map((category) => {
            const selected = category.id === activeCategoryId;
            return (
              <button
                key={category.id}
                type="button"
                onClick={() => setActiveCategoryId(category.id)}
                className={`flex min-h-[108px] flex-col items-start justify-between rounded-2xl border p-3 text-left text-white transition ${
                  selected ? "ring-2 ring-purple-300" : "border-white/15"
                }`}
                style={{ background: category.accentGradient }}
              >
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-bold">
                  {category.baselineCount}+ packs
                </span>
                <div>
                  <strong className="block text-xs font-extrabold">
                    {category.name}
                  </strong>
                  <span className="line-clamp-2 text-[10.5px] text-white/85">
                    {category.tagline}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        <div className="flex items-center justify-between pt-1">
          <h2 className="text-sm font-extrabold">{activeCategoryMeta.name}</h2>
          <button
            type="button"
            onClick={() => onSelectCategoryForListing(activeCategoryMeta.id)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-purple-400"
          >
            <span>Browse all {activeCategoryMeta.id}</span>
            <ChevronRight size={14} />
          </button>
        </div>

        {errorMessage && (
          <MobileFeedbackBanner tone="warning" message={errorMessage} />
        )}

        {loading ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton h-36 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((widget) => (
              <WidgetCatalogCard
                key={widget.id}
                widget={widget}
                isSaved={savedIds.includes(widget.id)}
                onSelect={onSelectWidget}
                onToggleSave={onToggleSave}
              />
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
