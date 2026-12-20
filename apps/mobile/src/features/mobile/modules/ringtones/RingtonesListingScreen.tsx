import { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Grid2x2,
  Headphones,
  History,
  Loader2,
  Play,
  RefreshCw,
  Search,
  SlidersHorizontal,
  X,
} from "lucide-react";
import type {
  DiscoveryPricingFilter,
  DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import type {
  RingtoneDetailRecord,
  RingtoneDurationBucket,
  RingtoneFilterOptions,
} from "../../core/domain/ringtoneModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchRingtonesCatalogPage } from "../../core/services/mobileRingtoneService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { RingtoneCatalogCard } from "./RingtoneCatalogCard.tsx";
import { useRingtonePlayer } from "./useRingtonePlayer.ts";

type RingtonesListingScreenProps = {
  initialCategory?: string;
  savedIds: readonly string[];
  onBack: () => void;
  onOpenCategories: () => void;
  onOpenSearch: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (ringtone: RingtoneDetailRecord) => void;
  onSelectRingtone: (ringtone: RingtoneDetailRecord) => void;
};

const RINGTONE_TABS = [
  "All",
  "BGM",
  "Music",
  "Cinematic",
  "Notification",
  "Nature",
  "Anime",
  "Funny",
] as const;

export function RingtonesListingScreen({
  initialCategory = "All",
  savedIds,
  onBack,
  onOpenCategories,
  onOpenSearch,
  onOpenDownloadHistory,
  onToggleSave,
  onSelectRingtone,
}: RingtonesListingScreenProps) {
  const [filters, setFilters] = useState<RingtoneFilterOptions>(() => ({
    category: initialCategory || "All",
    durationBucket: "all",
    mood: "all",
    pricing: "all",
    sort: "trending",
    query: "",
  }));

  const [filterSheetOpen, setFilterSheetOpen] = useState(false);
  const [items, setItems] = useState<RingtoneDetailRecord[]>([]);
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(false);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const player = useRingtonePlayer();
  const seqRef = useRef(0);
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  const loadRingtones = useCallback(
    async (targetPage: number, nextFilters: RingtoneFilterOptions) => {
      const seq = ++seqRef.current;
      const res = await fetchRingtonesCatalogPage({
        page: targetPage,
        pageSize: 10,
        filters: nextFilters,
      });
      if (seq !== seqRef.current) return;

      setItems((prev) =>
        targetPage === 0
          ? res.items
          : [
              ...prev,
              ...res.items.filter(
                (entry) => !prev.some((existing) => existing.id === entry.id),
              ),
            ],
      );
      setPage(targetPage);
      setHasMore(res.hasMore);
      setNetworkStatus(res.networkStatus);
      setErrorMessage(res.errorMessage);
      setLoading(false);
      setLoadingMore(false);
      setRefreshing(false);
    },
    [],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadRingtones(0, filters);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [filters, loadRingtones]);

  const handleLoadMore = useCallback(() => {
    if (loadingMore || loading || !hasMore) return;
    setLoadingMore(true);
    void loadRingtones(page + 1, filters);
  }, [filters, hasMore, loadRingtones, loading, loadingMore, page]);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore) return;
    if (typeof IntersectionObserver === "undefined") return;
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) handleLoadMore();
      },
      { rootMargin: "150px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [handleLoadMore, hasMore, loading, loadingMore]);

  function updateFilters(patch: Partial<RingtoneFilterOptions>) {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function resetFilters() {
    updateFilters({
      category: "All",
      durationBucket: "all",
      mood: "all",
      pricing: "all",
      sort: "trending",
      query: "",
    });
  }

  const activeFilterCount =
    (filters.category !== "All" ? 1 : 0) +
    (filters.durationBucket !== "all" ? 1 : 0) +
    (filters.mood !== "all" ? 1 : 0) +
    (filters.pricing !== "all" ? 1 : 0);

  return (
    <section className="mobile-content" aria-label="Ringtones Listing">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadRingtones(0, filters);
        }}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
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
                Ringtones
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Tap Play for instant waveform audio preview
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={onOpenDownloadHistory}
              aria-label="Ringtone download history"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <History size={16} />
            </button>
            <button
              type="button"
              onClick={onOpenSearch}
              aria-label="Search ringtones"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <Search size={16} />
            </button>
            <button
              type="button"
              onClick={() => {
                setRefreshing(true);
                void loadRingtones(0, filters);
              }}
              aria-label="Refresh ringtones"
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
        </div>

        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Ringtone category filters"
        >
          {RINGTONE_TABS.map((cat) => {
            const active =
              filters.category.toLowerCase() === cat.toLowerCase();
            return (
              <button
                key={cat}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => updateFilters({ category: cat })}
                className={`vm-cosmic-pill min-h-[36px] shrink-0 rounded-full px-3.5 text-xs font-bold ${
                  active ? "is-active" : ""
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        <div className="vm-cosmic-hero p-4 text-white">
          <div className="flex items-center justify-between gap-3">
            <div className="space-y-2">
              <h2 className="text-lg font-extrabold leading-tight tracking-tight">
                Feel the Music in Every Ring
              </h2>
              <div className="flex h-7 items-end gap-1" aria-hidden="true">
                {[0.45, 0.9, 0.65, 1, 0.55, 0.85, 0.4, 0.95, 0.6, 0.78].map(
                  (h, idx) => (
                    <span
                      key={idx}
                      className="w-1.5 rounded-full bg-gradient-to-t from-[#7c3aed] via-[#c084fc] to-[#22d3ee]"
                      style={{
                        height: `${Math.round(h * 26)}px`,
                        animation: `vm-wave-bar ${0.9 + (idx % 4) * 0.22}s ease-in-out infinite`,
                      }}
                    />
                  ),
                )}
              </div>
              {items[0] && (
                <button
                  type="button"
                  onClick={() => void player.togglePlay(items[0])}
                  className="inline-flex min-h-[34px] items-center gap-1.5 rounded-full bg-gradient-to-r from-[#7c3aed] to-[#ec4899] px-3.5 text-[11px] font-extrabold text-white shadow-[0_6px_16px_rgba(168,85,247,0.45)] transition active:scale-95"
                >
                  <Play size={12} fill="currentColor" aria-hidden="true" />
                  Preview {items[0].title}
                </button>
              )}
            </div>
            <div className="grid h-20 w-20 shrink-0 place-items-center rounded-3xl border border-purple-300/30 bg-gradient-to-br from-[#7c3aed]/50 to-[#ec4899]/40 shadow-[0_10px_24px_rgba(168,85,247,0.42)]">
              <Headphones size={34} className="text-purple-100" aria-hidden="true" />
            </div>
          </div>
        </div>

        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-1.5">
            <button
              type="button"
              onClick={() => setFilterSheetOpen(true)}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
              style={{
                background:
                  activeFilterCount > 0
                    ? "rgba(139, 92, 246, 0.22)"
                    : "var(--mobile-surface)",
                borderColor:
                  activeFilterCount > 0 ? "#c084fc" : "var(--mobile-border)",
              }}
            >
              <SlidersHorizontal size={14} />
              <span>
                Filters{activeFilterCount > 0 ? ` (${activeFilterCount})` : ""}
              </span>
            </button>

            <button
              type="button"
              onClick={onOpenCategories}
              className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <Grid2x2 size={14} />
              <span>Categories</span>
            </button>
          </div>

          {activeFilterCount > 0 && (
            <button
              type="button"
              onClick={resetFilters}
              className="min-h-[36px] px-2 text-xs font-bold text-[#c084fc]"
            >
              Reset
            </button>
          )}
        </div>

        {player.snapshot.status === "interrupted" && (
          <MobileFeedbackBanner
            tone="warning"
            message="Audio paused due to app switch or audio interruption."
          />
        )}

        {player.snapshot.status === "error" && player.snapshot.errorMessage && (
          <MobileFeedbackBanner
            tone="error"
            message={player.snapshot.errorMessage}
          />
        )}

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={errorMessage}
          />
        )}

        {loading && items.length === 0 ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton h-28 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No ringtones match these filters"
            description="Reset category, mood, or duration filters to hear more ringtones."
            primaryActionLabel="Reset Audio Filters"
            onPrimaryAction={resetFilters}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {items.map((ringtone) => {
              const active = player.isTrackActive(ringtone.id);
              const progressRatio =
                active && player.snapshot.durationSec > 0
                  ? player.snapshot.currentTimeSec / player.snapshot.durationSec
                  : 0;

              return (
                <RingtoneCatalogCard
                  key={ringtone.id}
                  ringtone={ringtone}
                  isSaved={savedIds.includes(ringtone.id)}
                  isActiveTrack={active}
                  isPlaying={player.isTrackPlaying(ringtone.id)}
                  isLoadingAudio={player.snapshot.status === "loading"}
                  progressRatio={progressRatio}
                  onTogglePlay={(track) => void player.togglePlay(track)}
                  onToggleSave={onToggleSave}
                  onSelect={onSelectRingtone}
                />
              );
            })}

            {hasMore && (
              <div ref={sentinelRef} className="pt-1">
                <MobileButton
                  type="button"
                  variant="secondary"
                  fullWidth
                  disabled={loadingMore}
                  leadingIcon={
                    loadingMore ? (
                      <Loader2 size={15} className="vm-spin" />
                    ) : undefined
                  }
                  onClick={handleLoadMore}
                >
                  {loadingMore ? "Loading ringtones..." : "Load More Audio"}
                </MobileButton>
              </div>
            )}
          </div>
        )}
      </DiscoveryPullToRefresh>

      {filterSheetOpen && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-black/70 p-3 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
          aria-label="Ringtone filters"
        >
          <div
            className="flex w-full max-w-[440px] flex-col gap-4 rounded-3xl border p-5 shadow-2xl"
            style={{
              background: "var(--mobile-bg)",
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-text)",
            }}
          >
            <div className="flex items-center justify-between">
              <h2 className="text-base font-extrabold">Audio Filters</h2>
              <button
                type="button"
                onClick={() => setFilterSheetOpen(false)}
                aria-label="Close ringtone filters"
                className="grid h-10 w-10 place-items-center rounded-xl border"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <X size={16} />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Duration
                </span>
                <select
                  aria-label="Duration filter"
                  value={filters.durationBucket}
                  onChange={(e) =>
                    updateFilters({
                      durationBucket: e.target.value as RingtoneDurationBucket,
                    })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">Any Length</option>
                  <option value="short">Alerts (≤ 15s)</option>
                  <option value="medium">Full Tones (&gt; 15s)</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Mood
                </span>
                <select
                  aria-label="Mood filter"
                  value={filters.mood}
                  onChange={(e) => updateFilters({ mood: e.target.value })}
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">Any Mood</option>
                  <option value="Energetic">Energetic</option>
                  <option value="Calm">Calm</option>
                  <option value="Epic">Epic</option>
                  <option value="Playful">Playful</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Pricing
                </span>
                <select
                  aria-label="Pricing filter"
                  value={filters.pricing}
                  onChange={(e) =>
                    updateFilters({
                      pricing: e.target.value as DiscoveryPricingFilter,
                    })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="all">Free & Premium</option>
                  <option value="free">Free Only</option>
                  <option value="premium">Premium (INR)</option>
                </select>
              </div>

              <div>
                <span className="mb-1 block text-xs font-bold uppercase opacity-75">
                  Sort
                </span>
                <select
                  aria-label="Sort ringtones"
                  value={filters.sort}
                  onChange={(e) =>
                    updateFilters({ sort: e.target.value as DiscoverySortMode })
                  }
                  className="min-h-[42px] w-full rounded-xl border px-3 text-xs font-semibold"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                    color: "var(--mobile-text)",
                  }}
                >
                  <option value="trending">Most Downloaded</option>
                  <option value="latest">Newest First</option>
                  <option value="featured">Featured</option>
                </select>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2 pt-1">
              <MobileButton
                type="button"
                variant="secondary"
                onClick={() => {
                  resetFilters();
                  setFilterSheetOpen(false);
                }}
              >
                Reset All
              </MobileButton>
              <MobileButton
                type="button"
                variant="primary"
                onClick={() => setFilterSheetOpen(false)}
              >
                Show Results ({items.length})
              </MobileButton>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}
