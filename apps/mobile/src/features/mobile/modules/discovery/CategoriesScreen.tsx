import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Clock3,
  Flame,
  FolderHeart,
  Grid2x2,
  Image as ImageIcon,
  Layers,
  LayoutTemplate,
  Music,
  PlayCircle,
  RefreshCw,
  SlidersHorizontal,
} from "lucide-react";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  formatCompactCount,
  type ConcreteCategorySlug,
  type DiscoveryCategorySlug,
  type MobileCategorySummary,
} from "../../core/domain/discoveryModels.ts";
import {
  fetchCategorySummaries,
  type DiscoveryNetworkStatus,
} from "../../core/services/mobileDiscoveryService.ts";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";

type CategoriesScreenProps = {
  onBack: () => void;
  onSelectCategory: (slug: DiscoveryCategorySlug) => void;
  onOpenTrending: () => void;
  onOpenLatest: () => void;
};

function CategoryIcon({
  iconKey,
}: {
  iconKey: MobileCategorySummary["iconKey"];
}) {
  switch (iconKey) {
    case "layers":
      return <Layers size={20} />;
    case "grid":
      return <Grid2x2 size={20} />;
    case "music":
      return <Music size={20} />;
    case "widgets":
      return <LayoutTemplate size={20} />;
    case "play":
      return <PlayCircle size={20} />;
    case "sliders":
      return <SlidersHorizontal size={20} />;
    case "collections":
      return <FolderHeart size={20} />;
    case "image":
    default:
      return <ImageIcon size={20} />;
  }
}

export function CategoriesScreen({
  onBack,
  onSelectCategory,
  onOpenTrending,
  onOpenLatest,
}: CategoriesScreenProps) {
  const [categories, setCategories] = useState<MobileCategorySummary[]>(() => [
    ...MOBILE_DISCOVERY_CATEGORIES,
  ]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategories = useCallback(async (isRefresh: boolean) => {
    const result = await fetchCategorySummaries();
    setCategories(result.categories);
    setNetworkStatus(result.networkStatus);
    setErrorMessage(result.errorMessage);
    setLoading(false);
    if (isRefresh) {
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategories(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCategories]);

  async function handleRefresh() {
    setRefreshing(true);
    await loadCategories(true);
  }

  return (
    <section className="mobile-content" aria-label="Browse Categories">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={handleRefresh}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <ArrowLeft size={18} />
            </button>
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Categories
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Choose a customization pack to explore
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void handleRefresh()}
            aria-label="Refresh categories"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={errorMessage}
          />
        )}

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenTrending}
            className="flex min-h-[54px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left"
            style={{
              background: "var(--mobile-surface-raised)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <span className="inline-flex items-center gap-2 text-xs font-extrabold">
              <Flame size={16} className="text-orange-400" aria-hidden="true" />
              Trending
            </span>
            <ChevronRight size={15} style={{ color: "var(--mobile-muted)" }} />
          </button>

          <button
            type="button"
            onClick={onOpenLatest}
            className="flex min-h-[54px] items-center justify-between rounded-2xl border px-3.5 py-2.5 text-left"
            style={{
              background: "var(--mobile-surface-raised)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <span className="inline-flex items-center gap-2 text-xs font-extrabold">
              <Clock3 size={16} className="text-cyan-400" aria-hidden="true" />
              Latest Drops
            </span>
            <ChevronRight size={15} style={{ color: "var(--mobile-muted)" }} />
          </button>
        </div>

        {loading && categories.length === 0 ? (
          <div className="grid grid-cols-2 gap-3" aria-busy="true">
            {Array.from({ length: 8 }).map((_, index) => (
              <div key={index} className="vm-skeleton h-32 w-full" />
            ))}
          </div>
        ) : categories.length === 0 ? (
          <MobileStatusView
            kind="error"
            title="Categories unavailable"
            description="Could not load customization categories."
            primaryActionLabel="Retry"
            onPrimaryAction={() => void handleRefresh()}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {categories.map((cat) => {
              const displayTotal = cat.baselineCount + cat.liveCount;
              return (
                <button
                  key={cat.slug}
                  type="button"
                  onClick={() => onSelectCategory(cat.slug as ConcreteCategorySlug)}
                  className="flex flex-col items-start justify-between gap-2.5 rounded-2xl border p-3.5 text-left transition-transform active:scale-[0.98]"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                  }}
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <span
                      className="grid h-10 w-10 place-items-center rounded-xl text-white shadow-sm"
                      style={{ background: cat.accentGradient }}
                    >
                      <CategoryIcon iconKey={cat.iconKey} />
                    </span>
                    <span className="rounded-full bg-purple-500/15 px-2 py-0.5 text-[10px] font-bold text-[#c084fc]">
                      {formatCompactCount(displayTotal)}+
                    </span>
                  </div>

                  <div className="flex w-full flex-col gap-0.5">
                    <strong className="text-sm font-extrabold">
                      {cat.name}
                    </strong>
                    <span
                      className="line-clamp-2 text-[11px] leading-snug"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {cat.description}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </DiscoveryPullToRefresh>
    </section>
  );
}
