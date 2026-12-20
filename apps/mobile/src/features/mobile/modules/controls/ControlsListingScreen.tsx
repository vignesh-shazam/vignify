import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  Bluetooth,
  Flashlight,
  Grid2x2,
  Loader2,
  MoonStar,
  RefreshCw,
  Search,
  SlidersHorizontal,
  Wifi,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels";
import {
  CONTROL_CATEGORIES,
  type ControlDeviceTargetId,
  type ControlFilterOptions,
  type ControlPackDetailRecord,
  type ControlShapeId,
  type ControlStyleId,
} from "../../core/domain/controlsModels";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService";
import { fetchControlsCatalogPage } from "../../core/services/mobileControlsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { ControlPackCard } from "./ControlPackCard";

type ControlsListingScreenProps = {
  initialCategory?: string;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
  onToggleSave: (pack: ControlPackDetailRecord) => void;
  onSelectPack: (pack: ControlPackDetailRecord) => void;
};

const CATEGORY_TABS = [
  "All",
  "System",
  "Glassmorphism",
  "Neon",
  "Quick Toggles",
  "Brightness",
  "Volume",
  "Media",
  "Minimal",
] as const;

export function ControlsListingScreen({
  initialCategory = "All",
  savedIds,
  onBack,
  onOpenCategories,
  onOpenSearch,
  onToggleSave,
  onSelectPack,
}: ControlsListingScreenProps) {
  const [filters, setFilters] = useState<ControlFilterOptions>(() => ({
    category: initialCategory || "All",
    style: "all",
    shape: "all",
    deviceTarget: "all",
    pricing: "all",
    sort: "trending",
    query: "",
  }));

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [items, setItems] = useState<ControlPackDetailRecord[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadPage = useCallback(
    async (
      nextFilters: ControlFilterOptions,
      pageNum: number,
      mode: "reset" | "append" | "refresh",
    ) => {
      if (mode === "reset") setLoading(true);
      if (mode === "append") setLoadingMore(true);
      if (mode === "refresh") setRefreshing(true);

      const res = await fetchControlsCatalogPage({
        filters: nextFilters,
        page: pageNum,
        pageSize: 12,
      });

      setItems((prev) =>
        mode === "append" ? [...prev, ...res.items] : res.items,
      );
      setHasMore(res.hasMore);
      setPage(pageNum);
      setNetworkStatus(res.networkStatus);
      setErrorMessage(res.errorMessage ?? null);
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadPage(filters, 0, "reset");
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadPage]);

  const activeFilterCount =
    (filters.style !== "all" ? 1 : 0) +
    (filters.shape !== "all" ? 1 : 0) +
    (filters.deviceTarget !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0) +
    (filters.sort !== "trending" ? 1 : 0);

  return (
    <section className="mobile-content" aria-label="Control packs catalog">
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
              <h1 className="text-xl font-extrabold tracking-tight">Controls</h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Quick-settings shades & toggle packs
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Control categories"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Grid2x2 size={17} />
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search controls"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <Search size={17} />
            </button>
            <button
              type="button"
              onClick={() => void loadPage(filters, 0, "refresh")}
              aria-label="Refresh controls"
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
        </div>

        <div className="vm-cosmic-hero p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <h2 className="text-lg font-extrabold leading-tight tracking-tight">
                Control Center
              </h2>
              <p className="text-[11px] text-purple-100/80">
                Stylish &amp; functional quick toggle shades
              </p>
              <button
                type="button"
                onClick={() => {
                  if (items[0]) onSelectPack(items[0]);
                }}
                className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#d946ef] px-4 text-xs font-extrabold text-white shadow-[0_6px_18px_rgba(168,85,247,0.45)] transition active:scale-95"
              >
                Apply Now →
              </button>
            </div>
            <div
              className="grid shrink-0 grid-cols-2 gap-1.5 rounded-2xl border border-white/20 bg-white/10 p-2 backdrop-blur-xl"
              aria-hidden="true"
            >
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-cyan-500/85 text-white">
                <Wifi size={15} />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-indigo-500/85 text-white">
                <Bluetooth size={15} />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-purple-600/85 text-white">
                <MoonStar size={15} />
              </span>
              <span className="grid h-8 w-8 place-items-center rounded-xl bg-white/20 text-white">
                <Flashlight size={15} />
              </span>
            </div>
          </div>
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <h2 className="text-xs font-extrabold tracking-wide uppercase opacity-80">
              Popular Controls
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="text-xs font-bold text-purple-400"
            >
              All categories
            </button>
          </div>
          <div className="flex gap-2.5 overflow-x-auto pb-1">
            {CONTROL_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: cat.id }))
                }
                className="flex min-w-[112px] shrink-0 flex-col items-start justify-between rounded-2xl border border-white/15 p-2.5 text-left text-white"
                style={{ background: cat.accentGradient }}
              >
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-[9.5px] font-bold">
                  {cat.baselineCount}+
                </span>
                <strong className="mt-3 text-xs font-extrabold">{cat.id}</strong>
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <div className="flex flex-1 gap-1.5 overflow-x-auto pb-1">
            {CATEGORY_TABS.map((cat) => {
              const active =
                filters.category.toLowerCase() === cat.toLowerCase();
              return (
                <button
                  key={cat}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({ ...prev, category: cat }))
                  }
                  className={`vm-cosmic-pill min-h-[36px] shrink-0 rounded-full px-3 text-xs font-bold ${
                    active ? "is-active" : ""
                  }`}
                >
                  {cat}
                </button>
              );
            })}
          </div>
          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label="Open control filters"
            className="inline-flex min-h-[38px] shrink-0 items-center gap-1.5 rounded-full border px-3 text-xs font-bold"
            style={{
              borderColor:
                activeFilterCount > 0 ? "#c084fc" : "var(--mobile-border)",
              background:
                activeFilterCount > 0
                  ? "rgba(168,85,247,0.22)"
                  : "var(--mobile-surface)",
            }}
          >
            <SlidersHorizontal size={14} />
            <span>
              Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
            </span>
          </button>
        </div>

        {errorMessage && (
          <div className="space-y-2">
            <MobileFeedbackBanner
              tone={networkStatus === "offline" ? "offline" : "error"}
              message={errorMessage}
            />
            <MobileButton
              variant="secondary"
              fullWidth
              onClick={() => void loadPage(filters, 0, "reset")}
            >
              Retry
            </MobileButton>
          </div>
        )}

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => void loadPage(filters, 0, "refresh")}
        >
          {loading ? (
            <div className="flex flex-col gap-3" aria-busy="true">
              {Array.from({ length: 3 }).map((_, idx) => (
                <div key={idx} className="vm-skeleton h-44 w-full rounded-2xl" />
              ))}
            </div>
          ) : items.length === 0 ? (
            <MobileStatusView
              kind="empty"
              title="No matching control packs"
              description="Try clearing style, shape, or OEM target filters."
              primaryActionLabel="Reset Filters"
              onPrimaryAction={() =>
                setFilters({
                  category: "All",
                  style: "all",
                  shape: "all",
                  deviceTarget: "all",
                  pricing: "all",
                  sort: "trending",
                  query: "",
                })
              }
            />
          ) : (
            <div className="flex flex-col gap-3">
              {items.map((pack) => (
                <ControlPackCard
                  key={pack.id}
                  pack={pack}
                  isSaved={savedIds.includes(pack.id)}
                  onSelect={onSelectPack}
                  onToggleSave={onToggleSave}
                />
              ))}
            </div>
          )}
        </DiscoveryPullToRefresh>

        {hasMore && !loading && (
          <MobileButton
            variant="secondary"
            fullWidth
            disabled={loadingMore}
            onClick={() => void loadPage(filters, page + 1, "append")}
          >
            {loadingMore ? (
              <span className="inline-flex items-center gap-2">
                <Loader2 size={16} className="vm-spin" />
                Loading more packs...
              </span>
            ) : (
              "Load more control packs"
            )}
          </MobileButton>
        )}
      </div>

      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3"
          role="dialog"
          aria-modal="true"
          aria-label="Filter control packs"
        >
          <div
            className="w-full max-w-md space-y-4 rounded-3xl border p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-bg)",
            }}
          >
            <div className="flex items-center justify-between">
              <strong className="text-base font-extrabold">
                Filter Control Packs
              </strong>
              <button
                type="button"
                aria-label="Close filters"
                onClick={() => setFilterSheetOpen(false)}
                className="grid h-9 w-9 place-items-center rounded-xl border"
                style={{ borderColor: "var(--mobile-border)" }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Tile Shape & Style
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(["all", "Rounded", "Pill", "Square", "Circle"] as const).map(
                  (shapeOpt) => (
                    <button
                      key={shapeOpt}
                      type="button"
                      onClick={() =>
                        setFilters((prev) => ({
                          ...prev,
                          shape: shapeOpt as "all" | ControlShapeId,
                        }))
                      }
                      className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                        filters.shape === shapeOpt
                          ? "border-purple-400 bg-purple-600 text-white"
                          : ""
                      }`}
                      style={
                        filters.shape === shapeOpt
                          ? undefined
                          : { borderColor: "var(--mobile-border)" }
                      }
                    >
                      {shapeOpt === "all" ? "Any Shape" : shapeOpt}
                    </button>
                  ),
                )}
              </div>

              <div className="flex flex-wrap gap-1.5 pt-1">
                {(
                  ["all", "Glass", "Neon", "Modern", "Minimal", "Colorful", "Dark"] as const
                ).map((st) => (
                  <button
                    key={st}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        style: st as ControlStyleId,
                      }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      filters.style === st
                        ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                        : ""
                    }`}
                    style={
                      filters.style === st
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {st === "all" ? "Any Style" : st}
                  </button>
                ))}
              </div>
            </div>

            <div className="space-y-1.5">
              <span className="text-xs font-bold uppercase opacity-75">
                Target Android OEM
              </span>
              <div className="flex flex-wrap gap-1.5">
                {(
                  ["all", "Xiaomi", "Samsung", "OnePlus", "Stock Android"] as const
                ).map((dev) => (
                  <button
                    key={dev}
                    type="button"
                    onClick={() =>
                      setFilters((prev) => ({
                        ...prev,
                        deviceTarget: dev as ControlDeviceTargetId,
                      }))
                    }
                    className={`rounded-full border px-3 py-1.5 text-xs font-bold ${
                      filters.deviceTarget === dev
                        ? "border-purple-400 bg-purple-600 text-white"
                        : ""
                    }`}
                    style={
                      filters.deviceTarget === dev
                        ? undefined
                        : { borderColor: "var(--mobile-border)" }
                    }
                  >
                    {dev === "all" ? "All Devices" : dev}
                  </button>
                ))}
              </div>
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "all", label: "All Tiers" },
                  { id: "free", label: "Free Only" },
                  { id: "premium", label: "Premium" },
                ] as const
              ).map((tier) => (
                <button
                  key={tier.id}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      pricing: tier.id as DiscoveryPricingFilter,
                    }))
                  }
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    filters.pricing === tier.id
                      ? "border-purple-400 bg-purple-600 text-white"
                      : ""
                  }`}
                  style={
                    filters.pricing === tier.id
                      ? undefined
                      : { borderColor: "var(--mobile-border)" }
                  }
                >
                  {tier.label}
                </button>
              ))}
            </div>

            <div className="grid grid-cols-3 gap-1.5">
              {(
                [
                  { id: "trending", label: "Trending" },
                  { id: "latest", label: "Latest" },
                  { id: "popular", label: "Top Likes" },
                ] as const
              ).map((sortMode) => (
                <button
                  key={sortMode.id}
                  type="button"
                  onClick={() =>
                    setFilters((prev) => ({
                      ...prev,
                      sort: sortMode.id as DiscoverySortMode,
                    }))
                  }
                  className={`rounded-xl border py-2 text-xs font-bold ${
                    filters.sort === sortMode.id
                      ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                      : ""
                  }`}
                  style={
                    filters.sort === sortMode.id
                      ? undefined
                      : { borderColor: "var(--mobile-border)" }
                  }
                >
                  {sortMode.label}
                </button>
              ))}
            </div>

            <MobileButton
              variant="primary"
              fullWidth
              onClick={() => setFilterSheetOpen(false)}
            >
              Apply Filters
            </MobileButton>
          </div>
        </div>
      )}
    </section>
  );
}
