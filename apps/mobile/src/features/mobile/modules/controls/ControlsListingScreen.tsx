import { useCallback, useEffect, useState } from "react";
import {
  Bluetooth,
  ChevronDown,
  Flashlight,
  Grid2x2,
  Loader2,
  Lock,
  MoonStar,
  Play,
  RefreshCw,
  SlidersHorizontal,
  Sun,
  Volume2,
  Wifi,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels";
import {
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
  onBack?: () => void;
  onOpenCategories: () => void;
  onOpenSearch?: () => void;
  onToggleSave: (pack: ControlPackDetailRecord) => void;
  onSelectPack: (pack: ControlPackDetailRecord) => void;
};

const CATEGORY_TABS = [
  "All",
  "System",
  "Media",
  "Glassmorphism",
  "Neon",
  "Quick Toggles",
  "Brightness",
  "Volume",
  "Minimal",
] as const;

export function ControlsListingScreen({
  initialCategory = "All",
  savedIds,
  onOpenCategories,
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

  const [demoToggles, setDemoToggles] = useState({
    wifi: true,
    bt: true,
    dnd: false,
    torch: false,
    lock: true,
  });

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
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Control packs catalog"
    >
      <div className="flex flex-col gap-3.5 pb-6">
        {/* Compact Header (No Back Arrow, No Search Icon, Smaller Colored Title) */}
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Controls</h1>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenCategories}
              aria-label="Control categories"
              className="vignify-wall-header-btn"
            >
              <Grid2x2 size={15} />
            </button>
            <button
              type="button"
              onClick={() => void loadPage(filters, 0, "refresh")}
              aria-label="Refresh controls"
              className="vignify-wall-header-btn"
            >
              <RefreshCw
                size={15}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        {/* Category Pills ("All" | "System" | "Media" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Control categories"
        >
          {CATEGORY_TABS.map((cat) => {
            const active = filters.category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: cat }))
                }
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Popular Controls 2x2 Bento Interactive Grid (No Hero Banner) */}
        <div className="flex flex-col gap-2.5">
          <div className="flex items-center justify-between">
            <h2 className="text-[13px] font-extrabold tracking-tight text-white">
              Popular Controls
            </h2>
            <button
              type="button"
              onClick={onOpenCategories}
              className="text-xs font-bold text-[#c084fc]"
            >
              See All →
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            {/* Tile 1: 4 Glossy Connectivity Toggles */}
            <div className="vignify-bento-card grid grid-cols-2 gap-2 p-2.5">
              <button
                type="button"
                aria-label="Toggle Wi-Fi preview"
                onClick={() =>
                  setDemoToggles((p) => ({ ...p, wifi: !p.wifi }))
                }
                className={`grid h-11 place-items-center rounded-xl transition ${
                  demoToggles.wifi
                    ? "bg-gradient-to-br from-sky-500 to-blue-600 text-white shadow-[0_4px_14px_rgba(37,99,235,0.45)]"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                <Wifi size={17} />
              </button>
              <button
                type="button"
                aria-label="Toggle Bluetooth preview"
                onClick={() => setDemoToggles((p) => ({ ...p, bt: !p.bt }))}
                className={`grid h-11 place-items-center rounded-xl transition ${
                  demoToggles.bt
                    ? "bg-gradient-to-br from-indigo-500 to-violet-600 text-white shadow-[0_4px_14px_rgba(124,58,237,0.45)]"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                <Bluetooth size={17} />
              </button>
              <button
                type="button"
                aria-label="Toggle Do Not Disturb preview"
                onClick={() => setDemoToggles((p) => ({ ...p, dnd: !p.dnd }))}
                className={`grid h-11 place-items-center rounded-xl transition ${
                  demoToggles.dnd
                    ? "bg-gradient-to-br from-purple-500 to-fuchsia-600 text-white shadow-[0_4px_14px_rgba(192,38,211,0.45)]"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                <MoonStar size={17} />
              </button>
              <button
                type="button"
                aria-label="Toggle Torch preview"
                onClick={() =>
                  setDemoToggles((p) => ({ ...p, torch: !p.torch }))
                }
                className={`grid h-11 place-items-center rounded-xl transition ${
                  demoToggles.torch
                    ? "bg-gradient-to-br from-amber-400 to-orange-500 text-slate-950 shadow-[0_4px_14px_rgba(245,158,11,0.45)]"
                    : "bg-white/10 text-slate-300"
                }`}
              >
                <Flashlight size={17} />
              </button>
            </div>

            {/* Tile 2: Pill Switch Rows */}
            <div className="vignify-bento-card flex flex-col justify-between gap-2 p-2.5">
              <button
                type="button"
                onClick={() =>
                  setDemoToggles((p) => ({ ...p, lock: !p.lock }))
                }
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left"
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-100">
                  <Lock size={12} className="text-cyan-300" />
                  Rotate Lock
                </span>
                <span
                  className={`h-4 w-7 rounded-full p-0.5 transition ${
                    demoToggles.lock ? "bg-purple-500" : "bg-white/20"
                  }`}
                >
                  <span
                    className={`block h-3 w-3 rounded-full bg-white transition ${
                      demoToggles.lock ? "translate-x-3" : "translate-x-0"
                    }`}
                  />
                </span>
              </button>

              <button
                type="button"
                onClick={() =>
                  setFilters((prev) => ({ ...prev, category: "System" }))
                }
                className="flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-2.5 py-2 text-left"
              >
                <span className="inline-flex items-center gap-1.5 text-[11px] font-bold text-slate-100">
                  <MoonStar size={12} className="text-purple-300" />
                  OLED Shade
                </span>
                <span className="h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
              </button>
            </div>

            {/* Tile 3: Brightness & Volume Pill Sliders */}
            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, category: "Brightness" }))
              }
              className="vignify-bento-card flex items-stretch justify-between gap-2 p-2.5 text-left"
            >
              <div className="flex flex-1 flex-col items-center justify-end overflow-hidden rounded-xl bg-white/10 p-1">
                <div className="flex h-14 w-full items-end justify-center rounded-lg bg-gradient-to-t from-sky-500 to-cyan-300 pb-1.5 text-slate-950">
                  <Sun size={14} />
                </div>
              </div>
              <div className="flex flex-1 flex-col items-center justify-end overflow-hidden rounded-xl bg-white/10 p-1">
                <div className="flex h-11 w-full items-end justify-center rounded-lg bg-gradient-to-t from-purple-600 to-fuchsia-400 pb-1.5 text-white">
                  <Volume2 size={14} />
                </div>
              </div>
            </button>

            {/* Tile 4: Media Quick Card */}
            <button
              type="button"
              onClick={() =>
                setFilters((prev) => ({ ...prev, category: "Media" }))
              }
              className="vignify-bento-card relative flex flex-col justify-between overflow-hidden p-2.5 text-left"
            >
              <img
                src="/images/live-wallpapers/tile-fantasy.jpg"
                alt=""
                aria-hidden="true"
                className="pointer-events-none absolute inset-0 h-full w-full object-cover opacity-70"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/85 via-black/30 to-transparent" />
              <span className="relative z-10 inline-flex w-fit items-center gap-1 rounded-full bg-black/55 px-2 py-0.5 text-[9.5px] font-bold text-cyan-200 backdrop-blur">
                Media Shade
              </span>
              <div className="relative z-10 flex items-center justify-between pt-6 text-white">
                <span className="truncate text-[11px] font-extrabold">
                  Now Playing
                </span>
                <span className="grid h-7 w-7 place-items-center rounded-full bg-purple-600 text-white shadow">
                  <Play size={12} fill="currentColor" />
                </span>
              </div>
            </button>
          </div>
        </div>

        {/* Filter Bar */}
        <div className="vignify-wall-toolbar">
          <div className="flex min-w-0 items-center gap-2">
            <label className="vignify-wall-select-wrap">
              <span className="sr-only">Filter controls by price</span>
              <select
                aria-label="Filter controls by price"
                value={filters.pricing}
                onChange={(e) =>
                  setFilters((prev) => ({
                    ...prev,
                    pricing: e.target.value as DiscoveryPricingFilter,
                  }))
                }
                className="vignify-wall-select"
              >
                <option value="all">All</option>
                <option value="free">Free</option>
                <option value="premium">Premium</option>
              </select>
              <ChevronDown
                size={13}
                className="vignify-wall-select-chevron"
                aria-hidden="true"
              />
            </label>

            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              aria-label="Open control filters"
              className={`vignify-wall-more-btn${activeFilterCount > 0 ? " is-active" : ""}`}
            >
              <SlidersHorizontal size={14} aria-hidden="true" />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
            </button>
          </div>

          <span className="text-[11px] font-semibold text-[#a6add4]">
            {items.length} packs
          </span>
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
