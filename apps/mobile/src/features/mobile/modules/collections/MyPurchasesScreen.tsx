import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Crown, Lock, Receipt, RefreshCw } from "lucide-react";
import {
  canPerformOwnedAssetAction,
  formatInrCurrency,
  type PurchaseEntitlementStatus,
  type PurchaseTransactionRecord,
  type UnifiedOwnedAsset,
} from "../../core/domain/collectionsModels";
import { fetchUnifiedOwnedLibrary } from "../../core/services/mobileCollectionsService";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type MyPurchasesScreenProps = {
  userId?: string | null;
  onBack: () => void;
  onBrowseStore: () => void;
  onSelectPurchasedAsset: (asset: UnifiedOwnedAsset) => void;
  onOpenOrderHistory?: () => void;
  onOpenCreditWallet?: () => void;
};

export function MyPurchasesScreen({
  userId = null,
  onBack,
  onBrowseStore,
  onSelectPurchasedAsset,
  onOpenOrderHistory,
  onOpenCreditWallet,
}: MyPurchasesScreenProps) {
  const [statusFilter, setStatusFilter] = useState<
    "all" | "paid" | "inactive"
  >("all");
  const [transactions, setTransactions] = useState<PurchaseTransactionRecord[]>(
    [],
  );
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [notice, setNotice] = useState<string | null>(null);

  const loadTransactions = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchUnifiedOwnedLibrary({ userId });
      setTransactions(res.transactions);
      setLoading(false);
      setRefreshing(false);
    },
    [userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadTransactions(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadTransactions]);

  const visibleTx = transactions.filter((tx) => {
    if (statusFilter === "paid") return tx.status === "paid";
    if (statusFilter === "inactive") return tx.status !== "paid";
    return true;
  });

  function statusBadge(status: PurchaseEntitlementStatus) {
    if (status === "paid") return "bg-emerald-500/20 text-emerald-300";
    if (status === "refunded") return "bg-amber-500/20 text-amber-300";
    if (status === "revoked") return "bg-rose-500/20 text-rose-300";
    return "bg-cyan-500/20 text-cyan-200";
  }

  function handleOpenReceiptAsset(tx: PurchaseTransactionRecord) {
    const check = canPerformOwnedAssetAction({
      source: "purchased",
      entitlementStatus: tx.status,
    });
    if (!check.allowed) {
      setNotice(`${tx.orderId}: ${check.reason}`);
      return;
    }

    onSelectPurchasedAsset({
      id: tx.assetId,
      assetType: tx.assetType,
      categorySlug: tx.categorySlug,
      title: tx.title,
      subtitle: `Order ${tx.orderId}`,
      imageUrl: tx.imageUrl,
      source: "purchased",
      entitlementStatus: tx.status,
      isActionable: true,
      priceInr: tx.amountInr,
      orderId: tx.orderId,
      createdAt: tx.purchasedAt,
      isDownloaded: false,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  return (
    <section className="mobile-content" aria-label="My purchases">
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
                My Purchases
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Server-verified orders & entitlements
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadTransactions(true)}
            aria-label="Refresh purchases"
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

        <MobileFeedbackBanner
          tone="info"
          message="Verified purchases, GST receipts, pending webhooks, and refunds appear across Order History and My Purchases automatically."
        />

        {(onOpenOrderHistory || onOpenCreditWallet) && (
          <div className="grid grid-cols-2 gap-2">
            {onOpenOrderHistory && (
              <button
                type="button"
                onClick={onOpenOrderHistory}
                className="min-h-[38px] rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 text-xs font-bold text-violet-200"
              >
                Order History &amp; Receipts
              </button>
            )}
            {onOpenCreditWallet && (
              <button
                type="button"
                onClick={onOpenCreditWallet}
                className="min-h-[38px] rounded-xl border border-amber-400/40 bg-amber-500/15 px-3 text-xs font-bold text-amber-200"
              >
                AI Credit Wallet
              </button>
            )}
          </div>
        )}

        <div className="grid grid-cols-3 gap-1.5">
          {(
            [
              { id: "all", label: "All Orders" },
              { id: "paid", label: "Active Paid" },
              { id: "inactive", label: "Refunded / Revoked" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setStatusFilter(tab.id)}
              className={`min-h-[36px] rounded-xl border px-2 text-[11px] font-bold ${
                statusFilter === tab.id
                  ? "border-purple-400 bg-purple-600 text-white"
                  : ""
              }`}
              style={
                statusFilter === tab.id
                  ? undefined
                  : {
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }
              }
            >
              {tab.label}
            </button>
          ))}
        </div>

        {notice && <MobileFeedbackBanner tone="warning" message={notice} />}

        {loading ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            <div className="vm-skeleton h-24 w-full rounded-2xl" />
          </div>
        ) : visibleTx.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No paid orders recorded"
            description="Your verified INR orders and transaction receipts will show here once you unlock premium packs."
            primaryActionLabel="Explore Free & Premium Packs"
            onPrimaryAction={onBrowseStore}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleTx.map((tx) => {
              const active = tx.status === "paid";
              return (
                <button
                  key={tx.orderId}
                  type="button"
                  onClick={() => handleOpenReceiptAsset(tx)}
                  className="flex flex-col gap-2 rounded-2xl border p-3.5 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1 text-[11px] font-bold opacity-75">
                      <Receipt size={12} />
                      {tx.orderId}
                    </span>
                    <span
                      className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-extrabold uppercase ${statusBadge(tx.status)}`}
                    >
                      {active ? <Crown size={10} /> : <Lock size={10} />}
                      {tx.status}
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-2">
                    <strong className="truncate text-sm font-extrabold">
                      {tx.title}
                    </strong>
                    <strong className="shrink-0 text-sm font-extrabold text-purple-300">
                      {formatInrCurrency(tx.amountInr)}
                    </strong>
                  </div>
                  <div
                    className="flex items-center justify-between text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    <span>
                      {tx.assetType} · {tx.paymentMethodLabel}
                    </span>
                    <span>
                      {new Date(tx.purchasedAt).toLocaleDateString()}
                    </span>
                  </div>
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
