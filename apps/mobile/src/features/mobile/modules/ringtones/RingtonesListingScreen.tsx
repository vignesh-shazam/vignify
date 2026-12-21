import { useCallback, useEffect, useRef, useState } from "react";
import { History, SlidersHorizontal, X } from "lucide-react";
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
import { ModuleFeedFooter } from "../../shared/ui/ModuleFeedFooter.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { RingtoneCatalogCard } from "./RingtoneCatalogCard.tsx";
import { useRingtonePlayer } from "./useRingtonePlayer.ts";

type RingtonesListingScreenProps = {
  initialCategory?: string;
  savedIds: readonly string[];
  onBack?: () => void;
  onOpenCategories: () => void;
  onOpenSearch?: () => void;
  onOpenDownloadHistory: () => void;
  onToggleSave: (ringtone: RingtoneDetailRecord) => void;
  onSelectRingtone: (ringtone: RingtoneDetailRecord) => void;
};

const RINGTONE_TABS = [
  "Popular",
  "Trending",
  "Nature",
  "BGM",
  "Music",
  "Cinematic",
  "Notification",
  "Anime",
  "Funny",
] as const;

export function RingtonesListingScreen({
  initialCategory = "All",
  savedIds,
  onOpenCategories,
  onOpenDownloadHistory,
  onToggleSave,
  onSelectRingtone,
}: RingtonesListingScreenProps) {
  const [selectedChip, setSelectedChip] = useState<string>(() =>
    !initialCategory || initialCategory === "All"
      ? "Popular"
      : initialCategory,
  );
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

  const loadRingtones = useCallback(
    async (targetPage: number, nextFilters: RingtoneFilterOptions) => {
      const seq = ++seqRef.current;
      const res = await fetchRingtonesCatalogPage({
        page: targetPage,
        pageSize: 5,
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

  function updateFilters(patch: Partial<RingtoneFilterOptions>) {
    setLoading(true);
    setFilters((prev) => ({ ...prev, ...patch }));
  }

  function handleChipSelect(chip: string) {
    setSelectedChip(chip);
    if (chip === "Popular") {
      updateFilters({ category: "All", sort: "featured" });
    } else if (chip === "Trending") {
      updateFilters({ category: "All", sort: "trending" });
    } else {
      updateFilters({ category: chip });
    }
  }

  function resetFilters() {
    setSelectedChip("Popular");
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
    <section
      className="mobile-content vm-screen-enter"
      aria-label="Ringtones Listing"
    >
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadRingtones(0, filters);
        }}
      >
        <div className="vignify-wall-header">
          <h1 className="vignify-screen-title">Ringtones</h1>

          <button
            type="button"
            onClick={() => setFilterSheetOpen(true)}
            aria-label="Open audio filters"
            className={`vignify-wall-header-btn${activeFilterCount > 0 ? " is-active" : ""}`}
          >
            <SlidersHorizontal size={15} aria-hidden="true" />
          </button>
        </div>

        {/* Category Pills ("Popular" | "Trending" | "Nature" ...) */}
        <div
          className="vignify-wall-pills"
          role="tablist"
          aria-label="Ringtone category filters"
        >
          {RINGTONE_TABS.map((chip) => {
            const active = selectedChip.toLowerCase() === chip.toLowerCase();
            return (
              <button
                key={chip}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => handleChipSelect(chip)}
                className={`vignify-wall-pill${active ? " is-active" : ""}`}
              >
                {chip}
              </button>
            );
          })}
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

        {errorMessage && networkStatus === "offline" && (
          <MobileFeedbackBanner tone="offline" message={errorMessage} />
        )}

        {loading && items.length === 0 ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton h-16 w-full rounded-2xl" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <div className="flex flex-col gap-2">
            <MobileStatusView
              kind="empty"
              title="No ringtones match these filters"
              description="Reset category, mood, or duration filters to hear more ringtones."
              primaryActionLabel="Reset Audio Filters"
              onPrimaryAction={resetFilters}
            />
            <ModuleFeedFooter
              hasMore={false}
              loadingMore={false}
              itemCount={0}
              onLoadMore={handleLoadMore}
            />
          </div>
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

            <ModuleFeedFooter
              hasMore={hasMore}
              loadingMore={loadingMore}
              itemCount={items.length}
              onLoadMore={handleLoadMore}
            />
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
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenDownloadHistory();
                  }}
                  aria-label="Ringtone download history"
                  className="grid h-9 w-9 place-items-center rounded-xl border border-white/15 bg-white/10 text-white"
                >
                  <History size={15} />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    setFilterSheetOpen(false);
                    onOpenCategories();
                  }}
                  className="rounded-xl border border-purple-400/35 bg-purple-500/20 px-2.5 py-1.5 text-[11px] font-bold text-purple-200"
                >
                  Categories
                </button>
                <button
                  type="button"
                  onClick={() => setFilterSheetOpen(false)}
                  aria-label="Close ringtone filters"
                  className="grid h-9 w-9 place-items-center rounded-xl border"
                  style={{
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                  }}
                >
                  <X size={16} />
                </button>
              </div>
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
