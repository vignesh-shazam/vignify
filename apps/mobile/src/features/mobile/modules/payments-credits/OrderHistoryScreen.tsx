import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Coins,
  Download,
  RefreshCw,
  Search,
} from "lucide-react";
import {
  formatInrExact,
  type PaymentOrderLifecycleStatus,
  type PaymentOrderRecord,
} from "../../core/domain/paymentsCreditsModels";
import { recheckPendingOrderVerification } from "../../core/services/mobilePaymentsCreditsService";
import { getSavedPaymentOrders } from "../../core/services/paymentsCreditsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type OrderHistoryScreenProps = {
  onBack: () => void;
  onRetryOrder: (order: PaymentOrderRecord) => void;
  onOpenReceiptSuccess: (order: PaymentOrderRecord) => void;
  onOpenWallet: () => void;
  onOpenCreditLedger: () => void;
};

type OrderFilterTab = "all" | "paid" | "pending" | "failed" | "refunded";

export function OrderHistoryScreen({
  onBack,
  onRetryOrder,
  onOpenReceiptSuccess,
  onOpenWallet,
  onOpenCreditLedger,
}: OrderHistoryScreenProps) {
  const [orders, setOrders] = useState<PaymentOrderRecord[]>(() =>
    getSavedPaymentOrders(),
  );
  const [filterTab, setFilterTab] = useState<OrderFilterTab>("all");
  const [query, setQuery] = useState("");
  const [expandedOrderId, setExpandedOrderId] = useState<string | null>(null);
  const [checkingOrderId, setCheckingOrderId] = useState<string | null>(null);
  const [banner, setBanner] = useState<{
    tone: "success" | "info" | "warning" | "error";
    message: string;
  } | null>(null);

  const filteredOrders = useMemo(() => {
    const cleanQuery = query.trim().toLowerCase();
    return orders.filter((order) => {
      if (filterTab === "paid" && order.status !== "paid") return false;
      if (
        filterTab === "pending" &&
        order.status !== "pending" &&
        order.status !== "processing" &&
        order.status !== "created"
      ) {
        return false;
      }
      if (
        filterTab === "failed" &&
        order.status !== "failed" &&
        order.status !== "canceled"
      ) {
        return false;
      }
      if (filterTab === "refunded" && order.status !== "refunded") return false;

      if (!cleanQuery) return true;
      return (
        order.orderId.toLowerCase().includes(cleanQuery) ||
        order.target.title.toLowerCase().includes(cleanQuery) ||
        order.paymentMethodLabel.toLowerCase().includes(cleanQuery)
      );
    });
  }, [orders, filterTab, query]);

  function handleRefresh() {
    setOrders(getSavedPaymentOrders());
    setBanner({ tone: "info", message: "Order history synced from ledger." });
  }

  async function handleRecheckPending(order: PaymentOrderRecord) {
    setCheckingOrderId(order.orderId);
    const updated = await recheckPendingOrderVerification(order.orderId);
    setCheckingOrderId(null);
    setOrders(getSavedPaymentOrders());
    if (!updated) {
      setBanner({
        tone: "error",
        message: `Could not locate order ${order.orderId}.`,
      });
      return;
    }
    if (updated.status === "paid") {
      setBanner({
        tone: "success",
        message: `Order ${updated.orderId} verified and unlocked idempotently!`,
      });
      return;
    }
    setBanner({
      tone: "warning",
      message: `Order ${updated.orderId} status: ${updated.status}.`,
    });
  }

  function statusBadgeStyle(status: PaymentOrderLifecycleStatus) {
    if (status === "paid") return "bg-emerald-500/20 text-emerald-300";
    if (status === "pending" || status === "processing" || status === "created") {
      return "bg-cyan-500/20 text-cyan-200";
    }
    if (status === "refunded") return "bg-amber-500/20 text-amber-300";
    return "bg-rose-500/20 text-rose-300";
  }

  return (
    <section className="mobile-content" aria-label="Order History">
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
                Order History
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                GST invoices, verification state &amp; safe retries
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh order history"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="mobile-search-bar">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search order ID, item, or method..."
            aria-label="Search orders"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All (${orders.length})` },
              { id: "paid", label: "Paid" },
              { id: "pending", label: "Pending" },
              { id: "failed", label: "Failed" },
              { id: "refunded", label: "Refunded" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`mobile-pill ${
                filterTab === tab.id ? "mobile-pill-active" : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredOrders.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title={
              orders.length === 0
                ? "No Checkout Orders Yet"
                : "No Orders Match This Filter"
            }
            description={
              orders.length === 0
                ? "Top up AI priority credits or unlock a premium creation to generate verified INR order records."
                : "Clear your search or switch status filter to inspect other orders."
            }
            primaryActionLabel={
              orders.length === 0 ? "Open AI Credit Wallet" : "Reset Filters"
            }
            onPrimaryAction={() => {
              if (orders.length === 0) onOpenWallet();
              else {
                setFilterTab("all");
                setQuery("");
              }
            }}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filteredOrders.map((order) => {
              const expanded = expandedOrderId === order.orderId;
              const canRecheck =
                order.status === "pending" ||
                order.status === "processing" ||
                order.status === "created";
              const canRetry =
                order.status === "failed" || order.status === "canceled";

              return (
                <div
                  key={order.orderId}
                  className="mobile-card flex flex-col gap-2.5 p-3.5 text-xs"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="font-extrabold">{order.orderId}</span>
                        <span
                          className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${statusBadgeStyle(
                            order.status,
                          )}`}
                        >
                          {order.status}
                        </span>
                      </div>
                      <div className="mt-1 truncate text-sm font-bold">
                        {order.target.title}
                      </div>
                      <div
                        className="mt-0.5 text-[11px]"
                        style={{ color: "var(--mobile-muted)" }}
                      >
                        {order.paymentMethodLabel}
                      </div>
                    </div>

                    <div className="shrink-0 text-right">
                      <div className="text-sm font-extrabold text-emerald-300">
                        {formatInrExact(order.breakdown.totalPayableInr)}
                      </div>
                      <button
                        type="button"
                        onClick={() =>
                          setExpandedOrderId(expanded ? null : order.orderId)
                        }
                        className="mt-1 inline-flex items-center gap-1 text-[11px] text-violet-300"
                      >
                        <span>Receipt</span>
                        {expanded ? (
                          <ChevronUp size={13} />
                        ) : (
                          <ChevronDown size={13} />
                        )}
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div
                      className="flex flex-col gap-1 border-t pt-2 text-[11px]"
                      style={{
                        borderColor: "var(--mobile-border)",
                        color: "var(--mobile-muted)",
                      }}
                    >
                      <div className="flex justify-between">
                        <span>Subtotal / GST ({order.breakdown.gstRatePct}%) / Fee</span>
                        <span>
                          {formatInrExact(order.breakdown.baseSubtotalInr)} /{" "}
                          {formatInrExact(order.breakdown.gstAmountInr)} /{" "}
                          {formatInrExact(order.breakdown.platformFeeInr)}
                        </span>
                      </div>
                      <div className="flex justify-between">
                        <span>Idempotency Key</span>
                        <span className="font-mono">{order.idempotencyKey}</span>
                      </div>
                      <div className="flex justify-between">
                        <span>Verification</span>
                        <span>
                          {order.verificationMode === "server_webhook"
                            ? "Server Webhook"
                            : "Sandbox Simulation"}
                        </span>
                      </div>
                      <div className="pt-0.5">{order.statusMessage}</div>
                    </div>
                  )}

                  {order.status === "paid" && order.entitlementApplied && (
                    <MobileButton
                      variant="secondary"
                      onClick={() => onOpenReceiptSuccess(order)}
                    >
                      {order.target.kind === "ai_credits" ? (
                        <Coins size={14} />
                      ) : (
                        <Download size={14} />
                      )}
                      <span>View Receipt &amp; Unlocked Entitlement</span>
                    </MobileButton>
                  )}

                  {canRecheck && (
                    <MobileButton
                      variant="primary"
                      busy={checkingOrderId === order.orderId}
                      onClick={() => void handleRecheckPending(order)}
                    >
                      <RefreshCw size={14} />
                      <span>Re-check Verification Status</span>
                    </MobileButton>
                  )}

                  {canRetry && (
                    <MobileButton
                      variant="secondary"
                      onClick={() => onRetryOrder(order)}
                    >
                      <RefreshCw size={14} />
                      <span>Retry Order (Same Idempotency Key)</span>
                    </MobileButton>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="secondary" onClick={onOpenWallet}>
            <span>AI Credit Wallet</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenCreditLedger}>
            <span>Credit Ledger</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
