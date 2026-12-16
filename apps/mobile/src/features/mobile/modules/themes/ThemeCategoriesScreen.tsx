import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  THEME_CATEGORY_COLLECTIONS,
  type ThemeCategoryCollection,
  type ThemeDetailRecord,
} from "../../core/domain/themeModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchThemesCatalogPage } from "../../core/services/mobileThemeCatalogService.ts";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { ThemeCatalogCard } from "./ThemeCatalogCard.tsx";

type ThemeCategoriesScreenProps = {
  activeCustomThemeId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onSelectPlatformForListing: (platform: string) => void;
  onSelectTheme: (theme: ThemeDetailRecord) => void;
  onToggleSave: (theme: ThemeDetailRecord) => void;
};

export function ThemeCategoriesScreen({
  activeCustomThemeId,
  savedIds,
  onBack,
  onSelectPlatformForListing,
  onSelectTheme,
  onToggleSave,
}: ThemeCategoriesScreenProps) {
  const [selectedCategory, setSelectedCategory] =
    useState<ThemeCategoryCollection>(THEME_CATEGORY_COLLECTIONS[0]);
  const [items, setItems] = useState<ThemeDetailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadCategoryPreview = useCallback(async (platformId: string) => {
    const res = await fetchThemesCatalogPage({
      page: 0,
      pageSize: 6,
      filters: {
        platform: platformId,
        androidVersion: "all",
        brand: "all",
        pricing: "all",
        sort: "trending",
      },
    });
    setItems(res.items);
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setLoading(false);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadCategoryPreview(selectedCategory.id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCategoryPreview, selectedCategory.id]);

  function handleSelectCollection(col: ThemeCategoryCollection) {
    setLoading(true);
    setSelectedCategory(col);
  }

  return (
    <section className="mobile-content" aria-label="Theme Categories">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadCategoryPreview(selectedCategory.id);
        }}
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
                Theme Categories
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Browse by UI engine, OS & color palette
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void loadCategoryPreview(selectedCategory.id);
            }}
            aria-label="Refresh theme categories"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <RefreshCw
              size={15}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {THEME_CATEGORY_COLLECTIONS.map((col) => {
            const active = col.id === selectedCategory.id;
            return (
              <button
                key={col.id}
                type="button"
                onClick={() => handleSelectCollection(col)}
                className="flex min-h-[112px] flex-col items-start justify-between rounded-2xl border p-3 text-left text-white transition-transform active:scale-[0.98]"
                style={{
                  background: col.accentGradient,
                  borderColor: active ? "#c084fc" : "rgba(255,255,255,0.16)",
                  boxShadow: active
                    ? "0 0 0 2px rgba(192, 132, 252, 0.35)"
                    : undefined,
                }}
              >
                <div className="flex w-full items-center justify-between">
                  <div className="flex items-center gap-1" aria-hidden="true">
                    {col.palettePreview.map((hex, i) => (
                      <span
                        key={i}
                        className="h-3 w-3 rounded-full border border-white/40"
                        style={{ background: hex }}
                      />
                    ))}
                  </div>
                  <span className="rounded-full bg-black/35 px-2 py-0.5 text-[10px] font-bold">
                    {formatCompactCount(col.baselineCount)}+
                  </span>
                </div>

                <div>
                  <strong className="block text-xs font-extrabold">
                    {col.name}
                  </strong>
                  <span className="line-clamp-2 text-[10.5px] text-white/85">
                    {col.tagline}
                  </span>
                </div>
              </button>
            );
          })}
        </div>

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={errorMessage}
          />
        )}

        <div className="flex items-center justify-between pt-1">
          <h2 className="text-sm font-extrabold">{selectedCategory.name}</h2>
          <button
            type="button"
            onClick={() => onSelectPlatformForListing(selectedCategory.id)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#c084fc]"
          >
            Open Full List
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        {loading && items.length === 0 ? (
          <div className="grid grid-cols-2 gap-3" aria-busy="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton aspect-[3/4] w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title={`No ${selectedCategory.name} packs loaded`}
            description="Open the full Themes listing to reset filters or browse all compatible packs."
            primaryActionLabel="Browse All Themes"
            onPrimaryAction={() => onSelectPlatformForListing("All")}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3">
            {items.map((theme) => (
              <ThemeCatalogCard
                key={theme.id}
                theme={theme}
                variant="grid"
                isSaved={savedIds.includes(theme.id)}
                isApplied={activeCustomThemeId === theme.id}
                onToggleSave={onToggleSave}
                onSelect={onSelectTheme}
              />
            ))}
          </div>
        )}
      </DiscoveryPullToRefresh>
    </section>
  );
}
