import {
  CheckCircle2,
  Coins,
  Download,
  Receipt,
  ShieldAlert,
  Sparkles,
} from "lucide-react";
import {
  formatInrExact,
  type PaymentOrderRecord,
} from "../../core/domain/paymentsCreditsModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type PaymentSuccessScreenProps = {
  order: PaymentOrderRecord | null;
  onOpenUnlockedAsset: (order: PaymentOrderRecord) => void;
  onOpenWallet: () => void;
  onOpenAiStudio: () => void;
  onOpenOrderHistory: () => void;
  onBackToCheckout: () => void;
};

export function PaymentSuccessScreen({
  order,
  onOpenUnlockedAsset,
  onOpenWallet,
  onOpenAiStudio,
  onOpenOrderHistory,
  onBackToCheckout,
}: PaymentSuccessScreenProps) {
  if (!order) {
    return (
      <section className="mobile-content" aria-label="Payment Success">
        <MobileStatusView
          kind="empty"
          title="No Verified Receipt Found"
          description="Select an order from Order History to view its verified receipt."
          primaryActionLabel="Open Order History"
          onPrimaryAction={onOpenOrderHistory}
        />
      </section>
    );
  }

  // Never trust client route navigation if order wasn't actually verified & applied.
  if (order.status !== "paid" || !order.entitlementApplied) {
    return (
      <section className="mobile-content" aria-label="Verification Required">
        <div className="flex flex-col gap-4 pb-6">
          <MobileFeedbackBanner
            tone="error"
            message="Unverified redirect blocked: this order does not have a confirmed settlement yet."
          />
          <MobileStatusView
            kind="error"
            title="Entitlement Locked Pending Verification"
            description={`Order ${order.orderId} is currently "${order.status}". Items unlock only after provider verification completes.`}
            primaryActionLabel="Return to Checkout Verification"
            onPrimaryAction={onBackToCheckout}
            secondaryActionLabel="Order History"
            onSecondaryAction={onOpenOrderHistory}
          />
        </div>
      </section>
    );
  }

  return (
    <section className="mobile-content" aria-label="Payment Success">
      <div className="flex flex-col gap-4 pb-6">
        <div
          className="mobile-card flex flex-col items-center gap-2.5 p-6 text-center"
          style={{
            borderColor: "rgba(16, 185, 129, 0.55)",
            background: "rgba(16, 185, 129, 0.1)",
          }}
        >
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-emerald-500/20 text-emerald-300">
            <CheckCircle2 size={30} />
          </div>
          <h1 className="text-xl font-extrabold tracking-tight">
            Payment Verified
          </h1>
          <p className="text-xs leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            {order.statusMessage}
          </p>
          <span className="rounded-full bg-emerald-500/20 px-3 py-1 text-[11px] font-bold text-emerald-200">
            {order.verificationMode === "server_webhook"
              ? "Server Webhook Verified"
              : "Sandbox Verification Complete"}
          </span>
        </div>

        <div
          className="mobile-card flex flex-col gap-2.5 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-2 text-sm font-extrabold">
            <Receipt size={16} className="text-violet-400" />
            Verified Receipt
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Order ID</span>
            <span className="font-bold">{order.orderId}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Provider Ref</span>
            <span className="font-mono text-[11px]">{order.providerRefId}</span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Item</span>
            <span className="max-w-[200px] truncate font-bold">
              {order.target.title}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Payment Method</span>
            <span className="max-w-[200px] truncate">
              {order.paymentMethodLabel}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>
              Subtotal + GST ({order.breakdown.gstRatePct}%) + Fee
            </span>
            <span>
              {formatInrExact(order.breakdown.baseSubtotalInr)} +{" "}
              {formatInrExact(order.breakdown.gstAmountInr)} +{" "}
              {formatInrExact(order.breakdown.platformFeeInr)}
            </span>
          </div>
          <div
            className="mt-1 flex justify-between border-t pt-2 text-sm font-extrabold"
            style={{ borderColor: "var(--mobile-border)" }}
          >
            <span>Total Settled</span>
            <span className="text-emerald-300">
              {formatInrExact(order.breakdown.totalPayableInr)}
            </span>
          </div>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          {order.target.kind === "ai_credits" ? (
            <Coins size={18} className="mt-0.5 shrink-0 text-amber-300" />
          ) : (
            <ShieldAlert size={18} className="mt-0.5 shrink-0 text-emerald-300" />
          )}
          <div>
            <strong>Entitlement Granted:</strong>{" "}
            {order.target.kind === "ai_credits"
              ? `+${order.target.creditsToGrant} AI priority credits added idempotently to your wallet.`
              : `${order.target.title} (${order.target.assetType}) is now unlocked in My Purchases and ready to download or apply.`}
          </div>
        </div>

        {order.target.kind === "asset" ? (
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenUnlockedAsset(order)}
          >
            <Download size={16} />
            <span>Open &amp; Download Unlocked {order.target.assetType}</span>
          </MobileButton>
        ) : (
          <div className="grid grid-cols-2 gap-2">
            <MobileButton variant="primary" onClick={onOpenAiStudio}>
              <Sparkles size={15} />
              <span>AI Studio</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={onOpenWallet}>
              <Coins size={15} />
              <span>Credit Wallet</span>
            </MobileButton>
          </div>
        )}

        <MobileButton variant="secondary" fullWidth onClick={onOpenOrderHistory}>
          <span>View Order History</span>
        </MobileButton>
      </div>
    </section>
  );
}
