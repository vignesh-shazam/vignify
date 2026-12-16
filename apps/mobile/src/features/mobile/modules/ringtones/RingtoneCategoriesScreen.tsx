import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, ArrowRight, RefreshCw } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";
import {
  RINGTONE_CATEGORIES,
  type RingtoneCategoryMeta,
  type RingtoneDetailRecord,
} from "../../core/domain/ringtoneModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchRingtonesCatalogPage } from "../../core/services/mobileRingtoneService.ts";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { RingtoneCatalogCard } from "./RingtoneCatalogCard.tsx";
import { useRingtonePlayer } from "./useRingtonePlayer.ts";

type RingtoneCategoriesScreenProps = {
  savedIds: readonly string[];
  onBack: () => void;
  onSelectCategoryForListing: (category: string) => void;
  onSelectRingtone: (ringtone: RingtoneDetailRecord) => void;
  onToggleSave: (ringtone: RingtoneDetailRecord) => void;
};

export function RingtoneCategoriesScreen({
  savedIds,
  onBack,
  onSelectCategoryForListing,
  onSelectRingtone,
  onToggleSave,
}: RingtoneCategoriesScreenProps) {
  const [selectedCat, setSelectedCat] = useState<RingtoneCategoryMeta>(
    RINGTONE_CATEGORIES[0],
  );
  const [items, setItems] = useState<RingtoneDetailRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const player = useRingtonePlayer();

  const loadCategoryPreview = useCallback(async (categoryId: string) => {
    const res = await fetchRingtonesCatalogPage({
      page: 0,
      pageSize: 6,
      filters: {
        category: categoryId,
        durationBucket: "all",
        mood: "all",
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
      void loadCategoryPreview(selectedCat.id);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadCategoryPreview, selectedCat.id]);

  return (
    <section className="mobile-content" aria-label="Ringtone Categories">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadCategoryPreview(selectedCat.id);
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
                Audio Categories
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Browse calls, chimes & cinematic sounds
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void loadCategoryPreview(selectedCat.id);
            }}
            aria-label="Refresh audio categories"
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
          {RINGTONE_CATEGORIES.map((cat) => {
            const active = cat.id === selectedCat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => {
                  setLoading(true);
                  setSelectedCat(cat);
                }}
                className="flex min-h-[104px] flex-col items-start justify-between rounded-2xl border p-3 text-left text-white transition-transform active:scale-[0.98]"
                style={{
                  background: cat.accentGradient,
                  borderColor: active ? "#c084fc" : "rgba(255,255,255,0.16)",
                  boxShadow: active
                    ? "0 0 0 2px rgba(192, 132, 252, 0.35)"
                    : undefined,
                }}
              >
                <span className="rounded-full bg-black/30 px-2 py-0.5 text-[10px] font-bold">
                  {formatCompactCount(cat.baselineCount)}+ tones
                </span>
                <div>
                  <strong className="block text-xs font-extrabold">
                    {cat.name}
                  </strong>
                  <span className="line-clamp-2 text-[10.5px] text-white/85">
                    {cat.tagline}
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
          <h2 className="text-sm font-extrabold">{selectedCat.name}</h2>
          <button
            type="button"
            onClick={() => onSelectCategoryForListing(selectedCat.id)}
            className="inline-flex min-h-[36px] items-center gap-1 text-xs font-bold text-[#c084fc]"
          >
            Open Full List
            <ArrowRight size={13} aria-hidden="true" />
          </button>
        </div>

        {loading && items.length === 0 ? (
          <div className="flex flex-col gap-3" aria-busy="true">
            {Array.from({ length: 3 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton h-28 w-full" />
            ))}
          </div>
        ) : items.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title={`No ${selectedCat.id} ringtones loaded`}
            description="Browse all audio categories in the main Ringtones feed."
            primaryActionLabel="Browse All Ringtones"
            onPrimaryAction={() => onSelectCategoryForListing("All")}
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
          </div>
        )}
      </DiscoveryPullToRefresh>
    </section>
  );
}
