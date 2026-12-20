import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowDownToLine,
  ArrowLeft,
  ChevronRight,
  FolderHeart,
  Heart,
  Layers,
  Receipt,
  RefreshCw,
  Search,
  Upload,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  OWNED_ASSET_CATEGORY_OPTIONS,
  canPerformOwnedAssetAction,
  filterOwnedAssets,
  type OwnedAssetCategory,
  type OwnershipSource,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";
import {
  fetchLikedItemsCatalog,
  fetchSavedCollectionFolders,
  fetchUnifiedDownloadedItems,
  fetchUnifiedOwnedLibrary,
} from "../../core/services/mobileCollectionsService";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { OwnedAssetRowCard } from "./OwnedAssetRowCard";

type MyCollectionsHubScreenProps = {
  userId?: string | null;
  savedIds: readonly string[];
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onOpenAllOwned: () => void;
  onOpenMyUploads: () => void;
  onOpenMyPurchases: () => void;
  onOpenDownloadedItems: () => void;
  onOpenLikedItems: () => void;
  onOpenSavedCollections: () => void;
  onSelectOwnedAsset: (asset: UnifiedOwnedAsset) => void;
};

export function MyCollectionsHubScreen({
  userId = null,
  savedIds,
  localUploads,
  onBack,
  onOpenAllOwned,
  onOpenMyUploads,
  onOpenMyPurchases,
  onOpenDownloadedItems,
  onOpenLikedItems,
  onOpenSavedCollections,
  onSelectOwnedAsset,
}: MyCollectionsHubScreenProps) {
  const [sourceFilter, setSourceFilter] = useState<"all" | OwnershipSource>(
    "all",
  );
  const [assetType, setAssetType] = useState<OwnedAssetCategory>("All");
  const [query, setQuery] = useState("");
  const [ownedItems, setOwnedItems] = useState<UnifiedOwnedAsset[]>([]);
  const [downloadCount, setDownloadCount] = useState(0);
  const [likedCount, setLikedCount] = useState(savedIds.length);
  const [folderCount, setFolderCount] = useState(0);
  const [purchaseCount, setPurchaseCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<{
    tone: "warning" | "error";
    message: string;
  } | null>(null);

  const loadHub = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      setNotice(null);

      const [ownedRes, dlRes, likedRes, foldersRes] = await Promise.all([
        fetchUnifiedOwnedLibrary({ userId, localUploads }),
        fetchUnifiedDownloadedItems(userId),
        fetchLikedItemsCatalog({ userId, savedIds }),
        fetchSavedCollectionFolders(userId),
      ]);

      setOwnedItems(ownedRes.items);
      setPurchaseCount(ownedRes.transactions.length);
      setDownloadCount(dlRes.items.length);
      setLikedCount(likedRes.items.length);
      setFolderCount(foldersRes.folders.length);
      if (ownedRes.errorMessage) {
        setNotice({
          tone: ownedRes.networkStatus === "offline" ? "warning" : "error",
          message: ownedRes.errorMessage,
        });
      }
      setLoading(false);
      setRefreshing(false);
    },
    [localUploads, savedIds, userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadHub(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHub]);

  const filteredItems = useMemo(
    () =>
      filterOwnedAssets(ownedItems, {
        source: sourceFilter,
        assetType,
        query,
        includeRevoked: true,
      }),
    [assetType, ownedItems, query, sourceFilter],
  );

  const uploadedCount = ownedItems.filter((i) => i.source === "uploaded").length;

  function handleSelectItem(asset: UnifiedOwnedAsset) {
    const check = canPerformOwnedAssetAction(asset);
    if (!check.allowed) {
      setNotice({ tone: "warning", message: check.reason });
      return;
    }
    onSelectOwnedAsset(asset);
  }

  return (
    <section className="mobile-content" aria-label="My Collections Hub">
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
                My Collections
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Uploads, purchases, downloads & saved folders
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadHub(true)}
            aria-label="Refresh My Collections"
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

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={onOpenAllOwned}
            className="flex items-center justify-between rounded-2xl border p-3 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div>
              <Layers size={16} className="text-purple-400" />
              <strong className="mt-1.5 block text-sm font-extrabold">
                All Owned ({ownedItems.length})
              </strong>
              <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Unified library
              </span>
            </div>
            <ChevronRight size={15} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenMyUploads}
            className="flex items-center justify-between rounded-2xl border p-3 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div>
              <Upload size={16} className="text-emerald-400" />
              <strong className="mt-1.5 block text-sm font-extrabold">
                My Uploads ({uploadedCount})
              </strong>
              <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Creator studio
              </span>
            </div>
            <ChevronRight size={15} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenMyPurchases}
            className="flex items-center justify-between rounded-2xl border p-3 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div>
              <Receipt size={16} className="text-fuchsia-400" />
              <strong className="mt-1.5 block text-sm font-extrabold">
                Purchases ({purchaseCount})
              </strong>
              <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Orders & receipts
              </span>
            </div>
            <ChevronRight size={15} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenDownloadedItems}
            className="flex items-center justify-between rounded-2xl border p-3 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div>
              <ArrowDownToLine size={16} className="text-cyan-400" />
              <strong className="mt-1.5 block text-sm font-extrabold">
                Downloads ({downloadCount})
              </strong>
              <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Offline exports
              </span>
            </div>
            <ChevronRight size={15} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenLikedItems}
            className="flex items-center justify-between rounded-2xl border p-3 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div>
              <Heart size={16} className="text-pink-400" />
              <strong className="mt-1.5 block text-sm font-extrabold">
                Liked ({likedCount})
              </strong>
              <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Favorites synced
              </span>
            </div>
            <ChevronRight size={15} className="opacity-60" />
          </button>

          <button
            type="button"
            onClick={onOpenSavedCollections}
            className="flex items-center justify-between rounded-2xl border p-3 text-left"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div>
              <FolderHeart size={16} className="text-amber-300" />
              <strong className="mt-1.5 block text-sm font-extrabold">
                Folders ({folderCount})
              </strong>
              <span className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Custom sets
              </span>
            </div>
            <ChevronRight size={15} className="opacity-60" />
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
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search your owned items..."
            aria-label="Search owned items"
            className="flex-1 bg-transparent text-xs outline-none"
          />
        </div>

        <div className="vm-cosmic-card grid grid-cols-3 gap-2 rounded-2xl p-3 text-center">
          <div>
            <div className="text-lg font-extrabold text-white">{uploadedCount}</div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Uploads
            </div>
          </div>
          <div>
            <div className="text-lg font-extrabold text-white">{purchaseCount}</div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Purchases
            </div>
          </div>
          <div>
            <div className="text-lg font-extrabold text-[#c084fc]">{ownedItems.length}</div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Total
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-1.5" role="tablist" aria-label="Collection scope">
          {(
            [
              { id: "uploaded", label: `My Uploads (${uploadedCount})` },
              { id: "purchased", label: `Purchases (${purchaseCount})` },
              { id: "all", label: `All Items (${ownedItems.length})` },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={sourceFilter === tab.id}
              onClick={() => setSourceFilter(tab.id)}
              className={`vm-cosmic-pill min-h-[38px] rounded-full px-2 text-[11px] font-bold ${
                sourceFilter === tab.id ? "is-active" : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="flex gap-1.5 overflow-x-auto pb-1">
          {OWNED_ASSET_CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setAssetType(cat)}
              className={`vm-cosmic-pill min-h-[34px] shrink-0 rounded-full px-3.5 text-[11px] font-bold ${
                assetType === cat ? "is-active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {notice && (
          <MobileFeedbackBanner tone={notice.tone} message={notice.message} />
        )}

        {loading ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
            <div className="vm-skeleton h-20 w-full rounded-2xl" />
          </div>
        ) : filteredItems.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No owned items match"
            description="Upload customizations or browse Explore to build your personal collection."
            primaryActionLabel="Open My Uploads"
            onPrimaryAction={onOpenMyUploads}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filteredItems.slice(0, 8).map((asset) => (
              <OwnedAssetRowCard
                key={asset.id}
                asset={asset}
                onSelect={handleSelectItem}
              />
            ))}
            {filteredItems.length > 8 && (
              <button
                type="button"
                onClick={onOpenAllOwned}
                className="min-h-[42px] rounded-2xl border text-xs font-bold text-purple-300"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                View all {filteredItems.length} owned items
              </button>
            )}
          </div>
        )}
      </div>
    </section>
  );
}
