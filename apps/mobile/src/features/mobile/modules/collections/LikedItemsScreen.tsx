import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import {
  OWNED_ASSET_CATEGORY_OPTIONS,
  type OwnedAssetCategory,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";
import { fetchLikedItemsCatalog } from "../../core/services/mobileCollectionsService";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { OwnedAssetRowCard } from "./OwnedAssetRowCard";

type LikedItemsScreenProps = {
  userId?: string | null;
  savedIds: readonly string[];
  onBack: () => void;
  onBrowseExplore: () => void;
  onSelectLikedAsset: (asset: UnifiedOwnedAsset) => void;
  onUnlikeAsset: (asset: UnifiedOwnedAsset) => void;
};

export function LikedItemsScreen({
  userId = null,
  savedIds,
  onBack,
  onBrowseExplore,
  onSelectLikedAsset,
  onUnlikeAsset,
}: LikedItemsScreenProps) {
  const [assetType, setAssetType] = useState<OwnedAssetCategory>("All");
  const [items, setItems] = useState<UnifiedOwnedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLiked = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchLikedItemsCatalog({ userId, savedIds });
      setItems(res.items);
      setLoading(false);
      setRefreshing(false);
    },
    [savedIds, userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLiked(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadLiked]);

  const filtered =
    assetType === "All"
      ? items
      : items.filter((item) => item.assetType === assetType);

  return (
    <section className="mobile-content" aria-label="Liked items">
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
                Liked Items
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Synced favorites ({filtered.length})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadLiked(true)}
            aria-label="Refresh liked items"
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

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => void loadLiked(true)}
        >
          {loading ? (
            <div className="flex flex-col gap-2.5" aria-busy="true">
              <div className="vm-skeleton h-20 w-full rounded-2xl" />
              <div className="vm-skeleton h-20 w-full rounded-2xl" />
            </div>
          ) : filtered.length === 0 ? (
            <MobileStatusView
              kind="empty"
              title="No liked items yet"
              description="Tap the heart icon on any wallpaper, theme, icon pack, ringtone, widget, live loop, or control pack."
              primaryActionLabel="Discover Creations"
              onPrimaryAction={onBrowseExplore}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {filtered.map((asset) => (
                <OwnedAssetRowCard
                  key={asset.id}
                  asset={asset}
                  onSelect={onSelectLikedAsset}
                  onUnlike={onUnlikeAsset}
                />
              ))}
            </div>
          )}
        </DiscoveryPullToRefresh>
      </div>
    </section>
  );
}
