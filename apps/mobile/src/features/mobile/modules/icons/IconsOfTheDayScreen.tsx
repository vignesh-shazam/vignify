import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Crown, Flame, RefreshCw, Star } from "lucide-react";
import {
  CURATED_ICON_PACKS,
  formatIconCountLabel,
  type IconPackDetailRecord,
} from "../../core/domain/iconPackModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { fetchIconPacksCatalogPage } from "../../core/services/mobileIconService.ts";
import { formatInrPrice } from "../../core/domain/wallpaperModels.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh.tsx";
import { IconPackCatalogCard } from "./IconPackCatalogCard.tsx";
import { IconSampleGlyphs } from "./IconSampleGlyphs.tsx";

type IconsOfTheDayScreenProps = {
  savedIds: readonly string[];
  onBack: () => void;
  onSelectPack: (pack: IconPackDetailRecord) => void;
  onSelectStyle: (style: string) => void;
  onToggleSave: (pack: IconPackDetailRecord) => void;
};

const DAILY_STYLE_PILLS = [
  "Minimal",
  "3D",
  "Neon",
  "Glass",
  "Dark",
  "Anime",
] as const;

export function IconsOfTheDayScreen({
  savedIds,
  onBack,
  onSelectPack,
  onSelectStyle,
  onToggleSave,
}: IconsOfTheDayScreenProps) {
  const [packs, setPacks] = useState<IconPackDetailRecord[]>(() => [
    ...CURATED_ICON_PACKS,
  ]);
  const [refreshing, setRefreshing] = useState(false);
  const [networkStatus, setNetworkStatus] =
    useState<DiscoveryNetworkStatus>("ok");
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDaily = useCallback(async () => {
    const res = await fetchIconPacksCatalogPage({
      page: 0,
      pageSize: 12,
      filters: {
        style: "All",
        shape: "all",
        launcher: "all",
        pricing: "all",
        sort: "trending",
      },
    });
    if (res.items.length > 0) {
      setPacks(res.items);
    }
    setNetworkStatus(res.networkStatus);
    setErrorMessage(res.errorMessage);
    setRefreshing(false);
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDaily();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDaily]);

  const heroPack = packs[0] ?? CURATED_ICON_PACKS[0];
  const topList = packs.slice(1);

  return (
    <section className="mobile-content" aria-label="Icons of the Day">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={() => {
          setRefreshing(true);
          return loadDaily();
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
              <h1 className="inline-flex items-center gap-1.5 text-xl font-extrabold tracking-tight">
                <Star size={18} className="text-[#c084fc]" aria-hidden="true" />
                <span>Icons of the Day</span>
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Highest-downloaded icon drops curated daily
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => {
              setRefreshing(true);
              void loadDaily();
            }}
            aria-label="Refresh icons of the day"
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

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={errorMessage}
          />
        )}

        <div className="flex gap-2 overflow-x-auto pb-1">
          {DAILY_STYLE_PILLS.map((styleName) => (
            <button
              key={styleName}
              type="button"
              onClick={() => onSelectStyle(styleName)}
              className="min-h-[38px] shrink-0 rounded-2xl border px-3.5 text-xs font-extrabold transition-transform active:scale-95"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              {styleName}
            </button>
          ))}
        </div>

        <article
          className="flex flex-col gap-3 rounded-3xl border p-4 text-white shadow-xl"
          style={{
            background: heroPack.accentColors[0],
            borderColor: "var(--mobile-accent)",
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-bold uppercase">
              <Flame size={11} className="text-orange-400" />
              #1 Spotlight Drop
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-purple-500/80 px-2.5 py-0.5 text-[10px] font-bold">
              {!heroPack.isFree && <Crown size={10} />}
              {formatInrPrice(heroPack.isFree, heroPack.priceInr)}
            </span>
          </div>

          <div className="flex items-center gap-4">
            <div className="rounded-2xl border border-white/15 bg-black/35 p-2.5">
              <IconSampleGlyphs
                iconStyle={heroPack.iconStyle}
                shape={heroPack.shape}
                accentColors={heroPack.accentColors}
                count={9}
              />
            </div>
            <div className="min-w-0 flex-1 space-y-1">
              <strong className="block truncate text-lg font-extrabold">
                {heroPack.title}
              </strong>
              <span className="block text-xs text-white/80">
                {heroPack.creatorHandle} ·{" "}
                {formatIconCountLabel(heroPack.iconCount)}
              </span>
              <span className="block text-[11px] text-white/70">
                {heroPack.supportedLaunchers.slice(0, 2).join(", ")}
              </span>
            </div>
          </div>

          <MobileButton
            type="button"
            variant="primary"
            fullWidth
            onClick={() => onSelectPack(heroPack)}
          >
            Inspect Icon Pack Details
          </MobileButton>
        </article>

        <div className="flex flex-col gap-2">
          <h2 className="text-sm font-extrabold">Top Ranked Today</h2>
          <div className="flex flex-col gap-2.5">
            {topList.map((pack) => (
              <IconPackCatalogCard
                key={pack.id}
                pack={pack}
                variant="row"
                isSaved={savedIds.includes(pack.id)}
                onToggleSave={onToggleSave}
                onSelect={onSelectPack}
              />
            ))}
          </div>
        </div>
      </DiscoveryPullToRefresh>
    </section>
  );
}
