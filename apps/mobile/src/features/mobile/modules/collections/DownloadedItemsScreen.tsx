import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, RefreshCw } from "lucide-react";
import {
  OWNED_ASSET_CATEGORY_OPTIONS,
  type OwnedAssetCategory,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";
import { fetchUnifiedDownloadedItems } from "../../core/services/mobileCollectionsService";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { DiscoveryPullToRefresh } from "../discovery/DiscoveryPullToRefresh";
import { OwnedAssetRowCard } from "./OwnedAssetRowCard";

type DownloadedItemsScreenProps = {
  userId?: string | null;
  onBack: () => void;
  onBrowseExplore: () => void;
  onSelectDownloadedAsset: (asset: UnifiedOwnedAsset) => void;
  onOpenDownloadsManager?: () => void;
  onOpenOfflineContent?: () => void;
};

export function DownloadedItemsScreen({
  userId = null,
  onBack,
  onBrowseExplore,
  onSelectDownloadedAsset,
  onOpenDownloadsManager,
  onOpenOfflineContent,
}: DownloadedItemsScreenProps) {
  const [assetType, setAssetType] = useState<OwnedAssetCategory>("All");
  const [items, setItems] = useState<UnifiedOwnedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadDownloads = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchUnifiedDownloadedItems(userId);
      setItems(res.items);
      setLoading(false);
      setRefreshing(false);
    },
    [userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadDownloads(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadDownloads]);

  const filtered =
    assetType === "All"
      ? items
      : items.filter((item) => item.assetType === assetType);

  return (
    <section className="mobile-content" aria-label="Downloaded items">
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
                Downloaded Items
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Offline exports & gallery saves ({filtered.length})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadDownloads(true)}
            aria-label="Refresh downloads"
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

        {(onOpenDownloadsManager || onOpenOfflineContent) && (
          <div className="grid grid-cols-2 gap-2">
            {onOpenDownloadsManager && (
              <button
                type="button"
                onClick={onOpenDownloadsManager}
                className="min-h-[38px] rounded-xl border border-cyan-400/40 bg-cyan-500/15 px-3 text-xs font-bold text-cyan-200"
              >
                Downloads Manager
              </button>
            )}
            {onOpenOfflineContent && (
              <button
                type="button"
                onClick={onOpenOfflineContent}
                className="min-h-[38px] rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 text-xs font-bold text-violet-200"
              >
                Offline Content
              </button>
            )}
          </div>
        )}

        <DiscoveryPullToRefresh
          refreshing={refreshing}
          onRefresh={() => void loadDownloads(true)}
        >
          {loading ? (
            <div className="flex flex-col gap-2.5" aria-busy="true">
              <div className="vm-skeleton h-20 w-full rounded-2xl" />
              <div className="vm-skeleton h-20 w-full rounded-2xl" />
            </div>
          ) : filtered.length === 0 ? (
            <MobileStatusView
              kind="empty"
              title="No downloads yet"
              description="Downloaded wallpapers, themes, icons, ringtones, widgets, live loops, and controls appear here."
              primaryActionLabel="Explore Catalog"
              onPrimaryAction={onBrowseExplore}
            />
          ) : (
            <div className="flex flex-col gap-2.5">
              {filtered.map((asset) => (
                <OwnedAssetRowCard
                  key={`${asset.assetType}-${asset.id}`}
                  asset={asset}
                  onSelect={onSelectDownloadedAsset}
                />
              ))}
            </div>
          )}
        </DiscoveryPullToRefresh>
      </div>
    </section>
  );
}
