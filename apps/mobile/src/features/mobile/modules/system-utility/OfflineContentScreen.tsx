import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CloudOff,
  Database,
  Download,
  HardDrive,
  RefreshCw,
  Trash2,
} from "lucide-react";
import type { UnifiedOwnedAsset } from "../../core/domain/collectionsModels";
import type { DiscoveryItem } from "../../core/domain/discoveryModels";
import { formatStorageBytes } from "../../core/domain/systemUtilityModels";
import {
  fetchOfflineContentInventory,
  precacheStarterFeedForOffline,
  purgeOfflineBrowseCache,
  type OfflineContentInventory,
} from "../../core/services/mobileSystemUtilityService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type OfflineContentScreenProps = {
  userId?: string | null;
  onBack: () => void;
  onSelectDiscoveryItem: (item: DiscoveryItem) => void;
  onSelectDownloadedAsset: (asset: UnifiedOwnedAsset) => void;
  onOpenDownloadsManager: () => void;
};

export function OfflineContentScreen({
  userId = null,
  onBack,
  onSelectDiscoveryItem,
  onSelectDownloadedAsset,
  onOpenDownloadsManager,
}: OfflineContentScreenProps) {
  const [inventory, setInventory] = useState<OfflineContentInventory | null>(
    null,
  );
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    tone: "info" | "success" | "warning";
    message: string;
  } | null>(null);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    const inv = await fetchOfflineContentInventory(userId);
    setInventory(inv);
    setLoading(false);
  }, [userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadInventory();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadInventory]);

  function handlePrecacheStarter() {
    const count = precacheStarterFeedForOffline();
    void loadInventory();
    setBanner({
      tone: "success",
      message: `Cached ${count} starter items locally for instant offline browsing.`,
    });
  }

  function handlePurgeCache() {
    purgeOfflineBrowseCache();
    void loadInventory();
    setBanner({
      tone: "warning",
      message: "Cleared cached Discovery browse feed. Downloaded exports stay untouched.",
    });
  }

  const totalCount =
    (inventory?.downloadedItems.length ?? 0) +
    (inventory?.cachedFeedItems.length ?? 0);

  return (
    <section className="mobile-content" aria-label="Offline Content">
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
                Offline Content
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Available offline: {totalCount} cached &amp; downloaded items
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadInventory()}
            aria-label="Refresh offline inventory"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {inventory?.offlineNow && (
          <MobileFeedbackBanner
            tone="offline"
            message="You are currently offline. Saved exports and cached starter items remain accessible below."
          />
        )}

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card flex flex-col gap-2.5 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between">
            <span className="inline-flex items-center gap-1.5 font-bold">
              <Database size={15} className="text-cyan-400" />
              Browse Cache Status
            </span>
            <span className="font-semibold text-violet-300">
              {inventory?.cacheFreshLabel ?? "Checking..."}
            </span>
          </div>

          {inventory?.storage.usageBytes !== null && inventory?.storage.usageBytes !== undefined && (
            <div
              className="flex items-center gap-1.5"
              style={{ color: "var(--mobile-muted)" }}
            >
              <HardDrive size={14} />
              <span>
                WebView Storage Used: {formatStorageBytes(inventory.storage.usageBytes)}
                {inventory.storage.availableBytes !== null
                  ? ` · Free: ${formatStorageBytes(inventory.storage.availableBytes)}`
                  : ""}
              </span>
            </div>
          )}

          <div className="grid grid-cols-2 gap-2 pt-1">
            <MobileButton variant="primary" onClick={handlePrecacheStarter}>
              <Download size={14} />
              <span>Cache Starter Feed</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={handlePurgeCache}>
              <Trash2 size={14} />
              <span>Purge Cache</span>
            </MobileButton>
          </div>
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Scanning Offline Content"
            description="Inspecting gallery exports and cached Discovery items..."
          />
        ) : totalCount === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Offline Items Stored Yet"
            description="Tap Cache Starter Feed above or download wallpapers and themes to view them offline anytime."
            primaryActionLabel="Cache Starter Feed Now"
            onPrimaryAction={handlePrecacheStarter}
            secondaryActionLabel="Open Downloads Manager"
            onSecondaryAction={onOpenDownloadsManager}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {inventory && inventory.downloadedItems.length > 0 && (
              <div className="flex flex-col gap-2">
                <h2 className="text-sm font-extrabold">
                  Downloaded on Device ({inventory.downloadedItems.length})
                </h2>
                {inventory.downloadedItems.map((asset) => (
                  <button
                    key={`dl-${asset.id}`}
                    type="button"
                    onClick={() => onSelectDownloadedAsset(asset)}
                    className="mobile-card flex items-center gap-3 p-3 text-left text-xs"
                    style={{
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }}
                  >
                    <img
                      src={asset.imageUrl}
                      alt={asset.title}
                      className="h-12 w-12 shrink-0 rounded-xl object-cover"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="truncate font-extrabold">{asset.title}</div>
                      <div style={{ color: "var(--mobile-muted)" }}>
                        {asset.assetType} · {asset.downloadLocation || "Saved"}
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            )}

            {inventory && inventory.cachedFeedItems.length > 0 && (
              <div className="flex flex-col gap-2">
                <h2 className="text-sm font-extrabold">
                  Cached Explore Items ({inventory.cachedFeedItems.length})
                </h2>
                <div className="grid grid-cols-2 gap-2.5">
                  {inventory.cachedFeedItems.slice(0, 8).map((item) => (
                    <button
                      key={`cache-${item.id}`}
                      type="button"
                      onClick={() => onSelectDiscoveryItem(item)}
                      className="mobile-card overflow-hidden p-2 text-left text-xs"
                      style={{
                        borderColor: "var(--mobile-border)",
                        background: "var(--mobile-surface)",
                      }}
                    >
                      <img
                        src={item.imageUrl}
                        alt={item.title}
                        className="h-24 w-full rounded-xl object-cover"
                      />
                      <div className="mt-1.5 truncate font-bold">{item.title}</div>
                      <div
                        className="flex items-center justify-between text-[10px]"
                        style={{ color: "var(--mobile-muted)" }}
                      >
                        <span>{item.category}</span>
                        <CloudOff size={10} />
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
