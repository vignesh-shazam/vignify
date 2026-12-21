import {
  CheckCircle2,
  Crown,
  Heart,
  Lock,
  Upload,
} from "lucide-react";
import {
  canPerformOwnedAssetAction,
  formatInrCurrency,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";

type OwnedAssetRowCardProps = {
  asset: UnifiedOwnedAsset;
  onSelect: (asset: UnifiedOwnedAsset) => void;
  onUnlike?: (asset: UnifiedOwnedAsset) => void;
};

export function OwnedAssetRowCard({
  asset,
  onSelect,
  onUnlike,
}: OwnedAssetRowCardProps) {
  const actionCheck = canPerformOwnedAssetAction(asset);

  const badgeClass = !actionCheck.allowed
    ? "bg-rose-500/20 text-rose-300"
    : asset.source === "uploaded"
      ? "bg-emerald-500/20 text-emerald-300"
      : "bg-fuchsia-500/20 text-fuchsia-300";

  const badgeLabel = !actionCheck.allowed
    ? asset.entitlementStatus.toUpperCase()
    : asset.source === "uploaded"
      ? "Uploaded"
      : "Purchased";

  return (
    <article
      className="flex items-center gap-3 rounded-2xl border p-3 transition"
      style={{
        borderColor: "var(--mobile-border)",
        background: "var(--mobile-surface)",
        opacity: actionCheck.allowed ? 1 : 0.78,
      }}
    >
      <button
        type="button"
        onClick={() => onSelect(asset)}
        className="flex min-w-0 flex-1 items-center gap-3 text-left"
      >
        <img
          src={asset.imageUrl || "/images/live-wallpapers/hero-cosmos.jpg"}
          alt={asset.title}
          className="h-16 w-16 shrink-0 rounded-xl object-cover"
        />

        <div className="min-w-0 flex-1 space-y-0.5">
          <div className="flex items-center gap-1.5">
            <span className="rounded-md bg-white/10 px-1.5 py-0.5 text-[9.5px] font-bold uppercase">
              {asset.assetType}
            </span>
            <span
              className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[9.5px] font-extrabold ${badgeClass}`}
            >
              {!actionCheck.allowed ? (
                <Lock size={9} />
              ) : asset.source === "uploaded" ? (
                <Upload size={9} />
              ) : (
                <Crown size={9} />
              )}
              {badgeLabel}
            </span>
          </div>

          <strong className="block truncate text-sm font-extrabold">
            {asset.title}
          </strong>

          <div
            className="flex items-center gap-2 text-[11px]"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span className="truncate">{asset.subtitle}</span>
            {asset.priceInr > 0 && (
              <span className="shrink-0 font-bold text-purple-300">
                {formatInrCurrency(asset.priceInr)}
              </span>
            )}
          </div>

          {!actionCheck.allowed ? (
            <p className="text-[10.5px] font-semibold text-rose-300">
              {actionCheck.reason}
            </p>
          ) : (
            asset.isDownloaded && (
              <p className="inline-flex items-center gap-1 text-[10.5px] font-semibold text-emerald-300">
                <CheckCircle2 size={11} />
                <span>Saved locally</span>
              </p>
            )
          )}
        </div>
      </button>

      {onUnlike && (
        <button
          type="button"
          onClick={() => onUnlike(asset)}
          aria-label={`Remove ${asset.title} from favorites`}
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border"
          style={{ borderColor: "var(--mobile-border)" }}
        >
          <Heart size={16} className="fill-pink-500 text-pink-400" />
        </button>
      )}
    </article>
  );
}
