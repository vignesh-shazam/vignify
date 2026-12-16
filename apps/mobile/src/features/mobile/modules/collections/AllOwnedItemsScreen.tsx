import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, RefreshCw, Search } from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  OWNED_ASSET_CATEGORY_OPTIONS,
  canPerformOwnedAssetAction,
  filterOwnedAssets,
  type OwnedAssetCategory,
  type OwnershipSource,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";
import { fetchUnifiedOwnedLibrary } from "../../core/services/mobileCollectionsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { OwnedAssetRowCard } from "./OwnedAssetRowCard";

type AllOwnedItemsScreenProps = {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onSelectOwnedAsset: (asset: UnifiedOwnedAsset) => void;
};

const PAGE_SIZE = 10;

export function AllOwnedItemsScreen({
  userId = null,
  localUploads,
  onBack,
  onSelectOwnedAsset,
}: AllOwnedItemsScreenProps) {
  const [sourceFilter, setSourceFilter] = useState<"all" | OwnershipSource>(
    "all",
  );
  const [assetType, setAssetType] = useState<OwnedAssetCategory>("All");
  const [query, setQuery] = useState("");
  const [includeRevoked, setIncludeRevoked] = useState(true);
  const [visibleLimit, setVisibleLimit] = useState(PAGE_SIZE);
  const [allItems, setAllItems] = useState<UnifiedOwnedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const loadAllOwned = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setBanner(null);

      const res = await fetchUnifiedOwnedLibrary({ userId, localUploads });
      setAllItems(res.items);
      if (res.errorMessage) {
        setBanner({
          tone: res.networkStatus === "offline" ? "warning" : "error",
          message: res.errorMessage,
        });
      }
      setLoading(false);
      setRefreshing(false);
    },
    [localUploads, userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadAllOwned(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadAllOwned]);

  const filtered = useMemo(
    () =>
      filterOwnedAssets(allItems, {
        source: sourceFilter,
        assetType,
        query,
        includeRevoked,
      }),
    [allItems, assetType, includeRevoked, query, sourceFilter],
  );

  const paged = filtered.slice(0, visibleLimit);

  function handleSelect(asset: UnifiedOwnedAsset) {
    const check = canPerformOwnedAssetAction(asset);
    if (!check.allowed) {
      setBanner({ tone: "warning", message: check.reason });
      return;
    }
    onSelectOwnedAsset(asset);
  }

  return (
    <section className="mobile-content" aria-label="All owned items">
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
                All Owned Items
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Deduplicated library ({filtered.length} total)
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadAllOwned(true)}
            aria-label="Refresh owned items"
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

        <div
          className="flex items-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Search size={16} className="opacity-65" />
          <input
            type="search"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setVisibleLimit(PAGE_SIZE);
            }}
            placeholder="Filter by title or creator..."
            aria-label="Filter owned items"
            className="flex-1 bg-transparent text-xs outline-none"
          />
        </div>

        <div className="grid grid-cols-3 gap-1.5">
          {(["all", "uploaded", "purchased"] as const).map((src) => (
            <button
              key={src}
              type="button"
              onClick={() => setSourceFilter(src)}
              className={`min-h-[36px] rounded-xl border text-xs font-bold capitalize ${
                sourceFilter === src
                  ? "border-purple-400 bg-purple-600 text-white"
                  : ""
              }`}
              style={
                sourceFilter === src
                  ? undefined
                  : {
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }
              }
            >
              {src}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {OWNED_ASSET_CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setAssetType(cat)}
              className={`min-h-[34px] shrink-0 rounded-full border px-3 text-[11px] font-bold ${
                assetType === cat
                  ? "border-cyan-400 bg-cyan-500/20 text-cyan-200"
                  : ""
              }`}
              style={
                assetType === cat
                  ? undefined
                  : {
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }
              }
            >
              {cat}
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => setIncludeRevoked((prev) => !prev)}
          className="text-left text-[11px] font-bold text-purple-300"
        >
          {includeRevoked
            ? "Showing refunded/revoked entries (tap to hide)"
            : "Showing active entitlements only (tap to include all)"}
        </button>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => void loadAllOwned(true)}
        >
          {loading ? (
            <div className="flex flex-col gap-2.5" aria-busy="true">
              <div className="vm-skeleton h-20 w-full rounded-2xl" />
              <div className="vm-skeleton h-20 w-full rounded-2xl" />
            </div>
          ) : paged.length === 0 ? (
            <MobileStatusView
              kind="empty"
              title="Nothing found"
              description="Try clearing your search query or ownership filters."
              primaryActionLabel="Reset Filters"
              onPrimaryAction={() => {
                setSourceFilter("all");
                setAssetType("All");
                setQuery("");
              }}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {paged.map((asset) => (
                <OwnedAssetRowCard
                  key={asset.id}
                  asset={asset}
                  onSelect={handleSelect}
                />
              ))}
            </div>
          )}
        </DiscoveryPullToRefresh>

        {visibleLimit < filtered.length && !loading && (
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => setVisibleLimit((prev) => prev + PAGE_SIZE)}
          >
            Load more ({filtered.length - visibleLimit} remaining)
          </MobileButton>
        )}
      </div>
    </section>
  );
}
