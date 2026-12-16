import {
  AlertTriangle,
  ArrowLeft,
  CreditCard,
  Headphones,
  History,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  formatInrExact,
  type PaymentOrderRecord,
} from "../../core/domain/paymentsCreditsModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type PaymentFailedScreenProps = {
  order: PaymentOrderRecord | null;
  onBack: () => void;
  onRetryOrder: (order: PaymentOrderRecord) => void;
  onSwitchPaymentMethod: () => void;
  onOpenOrderHistory: () => void;
  onContactSupport?: (orderId: string) => void;
};

export function PaymentFailedScreen({
  order,
  onBack,
  onRetryOrder,
  onSwitchPaymentMethod,
  onOpenOrderHistory,
  onContactSupport,
}: PaymentFailedScreenProps) {
  const isCanceled = order?.status === "canceled";

  return (
    <section className="mobile-content" aria-label="Payment Failed">
      <div className="flex flex-col gap-4 pb-6">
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
              {isCanceled ? "Checkout Canceled" : "Payment Failed"}
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Order preserved safely without duplicate charges
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex flex-col items-center gap-2.5 p-6 text-center"
          style={{
            borderColor: "rgba(244, 63, 94, 0.55)",
            background: "rgba(244, 63, 94, 0.1)",
          }}
        >
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-rose-500/20 text-rose-300">
            <AlertTriangle size={28} />
          </div>
          <h2 className="text-base font-extrabold">
            {isCanceled
              ? "Payment Was Canceled Before Capture"
              : "Payment Could Not Be Verified"}
          </h2>
          <p className="text-xs leading-relaxed opacity-85">
            {order?.failureReason ??
              "No verified settlement was returned from the payment provider."}
          </p>
        </div>

        <MobileFeedbackBanner
          tone="info"
          message="Guarantee: No item entitlement or AI credit balance was granted for this unverified attempt. Retrying reuses your existing idempotency key so you will not be double-charged."
        />

        {order && (
          <div
            className="mobile-card flex flex-col gap-2 p-4 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex justify-between">
              <span style={{ color: "var(--mobile-muted)" }}>Order ID</span>
              <span className="font-bold">{order.orderId}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--mobile-muted)" }}>Idempotency Key</span>
              <span className="font-mono text-[11px]">{order.idempotencyKey}</span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--mobile-muted)" }}>Item</span>
              <span className="max-w-[200px] truncate font-bold">
                {order.target.title}
              </span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--mobile-muted)" }}>Method</span>
              <span className="max-w-[200px] truncate">
                {order.paymentMethodLabel}
              </span>
            </div>
            <div className="flex justify-between">
              <span style={{ color: "var(--mobile-muted)" }}>Order Total</span>
              <span className="font-extrabold">
                {formatInrExact(order.breakdown.totalPayableInr)}
              </span>
            </div>
          </div>
        )}

        <div className="flex flex-col gap-2">
          {order && (
            <MobileButton
              variant="primary"
              fullWidth
              onClick={() => onRetryOrder(order)}
            >
              <RefreshCw size={15} />
              <span>Retry Payment ({order.orderId})</span>
            </MobileButton>
          )}
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={onSwitchPaymentMethod}
          >
            <CreditCard size={15} />
            <span>Switch Payment Method</span>
          </MobileButton>
          <div className="grid grid-cols-2 gap-2">
            <MobileButton variant="secondary" onClick={onOpenOrderHistory}>
              <History size={15} />
              <span>Order History</span>
            </MobileButton>
            {onContactSupport ? (
              <MobileButton
                variant="secondary"
                onClick={() => onContactSupport(order?.orderId ?? "")}
              >
                <Headphones size={15} />
                <span>Support</span>
              </MobileButton>
            ) : (
              <MobileButton variant="ghost" onClick={onBack}>
                <span>Cancel &amp; Return</span>
              </MobileButton>
            )}
          </div>
          {onContactSupport && (
            <MobileButton variant="ghost" fullWidth onClick={onBack}>
              <span>Cancel &amp; Return</span>
            </MobileButton>
          )}
        </div>

        <div
          className="flex items-center justify-center gap-1.5 text-[11px]"
          style={{ color: "var(--mobile-muted)" }}
        >
          <ShieldCheck size={13} className="text-emerald-400" />
          <span>Need help? Share Order ID {order?.orderId ?? "—"} with support.</span>
        </div>
      </div>
    </section>
  );
}
