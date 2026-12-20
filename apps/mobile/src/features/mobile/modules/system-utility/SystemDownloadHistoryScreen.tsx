import { useCallback, useEffect, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  FolderDown,
  Lock,
  RefreshCw,
  ShieldCheck,
  Smartphone,
} from "lucide-react";
import {
  OWNED_ASSET_CATEGORY_OPTIONS,
  type OwnedAssetCategory,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";
import { formatRelativeTimestamp } from "../../core/domain/discoveryModels";
import { fetchUnifiedDownloadedItems } from "../../core/services/mobileCollectionsService";
import { hasPaidLocalPurchase } from "../../core/services/collectionsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type SystemDownloadHistoryScreenProps = {
  userId?: string | null;
  onBack: () => void;
  onOpenDownloadsManager: () => void;
  onOpenPermissions: () => void;
  onSelectAsset: (asset: UnifiedOwnedAsset) => void;
  onBrowseStore: () => void;
};

export function SystemDownloadHistoryScreen({
  userId = null,
  onBack,
  onOpenDownloadsManager,
  onOpenPermissions,
  onSelectAsset,
  onBrowseStore,
}: SystemDownloadHistoryScreenProps) {
  const [category, setCategory] = useState<OwnedAssetCategory>("All");
  const [items, setItems] = useState<UnifiedOwnedAsset[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadHistory = useCallback(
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
      void loadHistory(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadHistory]);

  const filtered =
    category === "All"
      ? items
      : items.filter((item) => item.assetType === category);

  return (
    <section className="mobile-content" aria-label="System Download History">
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
                Download History
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Entitlement-verified exports across all Android categories ({filtered.length})
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadHistory(true)}
            aria-label="Refresh download history"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} className={refreshing ? "vm-spin" : undefined} />
          </button>
        </div>

        <MobileFeedbackBanner
          tone="info"
          message="Android 10+ writes images to Pictures/Vignify and ringtones to Music/Vignify via MediaStore without requesting broad gallery access."
        />

        <div className="flex flex-wrap gap-1.5">
          {OWNED_ASSET_CATEGORY_OPTIONS.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`mobile-pill ${category === cat ? "mobile-pill-active" : ""}`}
            >
              {cat}
            </button>
          ))}
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Download History"
            description="Checking local exports, permissions, and paid entitlements..."
          />
        ) : filtered.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Exports Recorded Yet"
            description="Wallpapers, themes, icons, ringtones, widgets, live loops, and controls you download appear here with Android apply guidance."
            primaryActionLabel="Open Downloads Manager"
            onPrimaryAction={onOpenDownloadsManager}
            secondaryActionLabel="Browse Storefront"
            onSecondaryAction={onBrowseStore}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map((item) => {
              const unlocked =
                item.priceInr <= 0 ||
                item.entitlementStatus === "paid" ||
                hasPaidLocalPurchase(item.id);
              return (
                <button
                  key={`${item.assetType}-${item.id}`}
                  type="button"
                  onClick={() => onSelectAsset(item)}
                  className="mobile-card flex items-center gap-3 p-3.5 text-left text-xs"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <img
                    src={item.imageUrl}
                    alt={item.title}
                    className="h-14 w-14 shrink-0 rounded-2xl object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[10px] font-bold uppercase text-cyan-300">
                        {item.assetType}
                      </span>
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-bold ${
                          unlocked
                            ? "bg-emerald-500/20 text-emerald-300"
                            : "bg-rose-500/20 text-rose-300"
                        }`}
                      >
                        {unlocked ? <CheckCircle2 size={10} /> : <Lock size={10} />}
                        {unlocked ? "Verified" : "Revoked"}
                      </span>
                    </div>
                    <div className="mt-0.5 truncate text-sm font-extrabold">
                      {item.title}
                    </div>
                    <div
                      className="mt-0.5 truncate text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {item.downloadLocation || "Pictures/Vignify"} ·{" "}
                      {formatRelativeTimestamp(item.createdAt)}
                    </div>
                  </div>
                </button>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="secondary" onClick={onOpenDownloadsManager}>
            <FolderDown size={15} />
            <span>Queue Manager</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenPermissions}>
            <ShieldCheck size={15} />
            <span>Permissions</span>
          </MobileButton>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Smartphone size={15} className="mt-0.5 shrink-0 text-violet-300" />
          <p style={{ color: "var(--mobile-muted)" }}>
            Tip: On HyperOS or One UI devices, if direct theme/audio assignment is
            restricted, re-open any history card above to run OEM chooser fallback.
          </p>
        </div>
      </div>
    </section>
  );
}
