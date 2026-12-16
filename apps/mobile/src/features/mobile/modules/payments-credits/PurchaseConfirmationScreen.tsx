import { useState } from "react";
import {
  ArrowLeft,
  Coins,
  CreditCard,
  Info,
  Lock,
  RefreshCw,
  ShieldCheck,
} from "lucide-react";
import {
  computeOrderPriceBreakdown,
  formatInrExact,
  type CheckoutTargetDescriptor,
  type PaymentOrderRecord,
  type SavedPaymentMethodRecord,
} from "../../core/domain/paymentsCreditsModels";
import {
  confirmAndVerifyPaymentOrder,
  createDraftCheckoutOrder,
  getDefaultPaymentMethod,
  hasConfiguredLivePaymentEndpoint,
  recheckPendingOrderVerification,
  type SandboxOutcomeSimulation,
} from "../../core/services/mobilePaymentsCreditsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type PurchaseConfirmationScreenProps = {
  target: CheckoutTargetDescriptor | null;
  existingOrder?: PaymentOrderRecord | null;
  selectedMethod?: SavedPaymentMethodRecord | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireSignIn: () => void;
  onChangePaymentMethod: () => void;
  onOpenWallet: () => void;
  onOpenOrderHistory: () => void;
  onOrderResolved: (order: PaymentOrderRecord) => void;
};

export function PurchaseConfirmationScreen({
  target,
  existingOrder = null,
  selectedMethod = null,
  isAuthenticated,
  onBack,
  onRequireSignIn,
  onChangePaymentMethod,
  onOpenWallet,
  onOpenOrderHistory,
  onOrderResolved,
}: PurchaseConfirmationScreenProps) {
  const activeMethod = selectedMethod ?? getDefaultPaymentMethod();
  const isLiveServer = hasConfiguredLivePaymentEndpoint();

  const [draftOrder, setDraftOrder] = useState<PaymentOrderRecord | null>(() => {
    if (!target) return existingOrder ?? null;
    return createDraftCheckoutOrder({
      target,
      paymentMethod: activeMethod,
      existingOrder,
    });
  });

  const [sandboxOutcome, setSandboxOutcome] =
    useState<SandboxOutcomeSimulation>("paid");
  const [explicitChecked, setExplicitChecked] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [pendingOrder, setPendingOrder] = useState<PaymentOrderRecord | null>(
    null,
  );
  const [banner, setBanner] = useState<{
    tone: "error" | "info" | "warning" | "success";
    message: string;
  } | null>(null);

  if (!target && !draftOrder) {
    return (
      <section className="mobile-content" aria-label="Purchase Confirmation">
        <div className="flex flex-col gap-4 pb-6">
          <MobileStatusView
            kind="empty"
            title="No Checkout Item Selected"
            description="Choose a premium asset unlock or an AI credit pack from the Credit Wallet to start checkout."
            primaryActionLabel="Open AI Credit Wallet"
            onPrimaryAction={onOpenWallet}
            secondaryActionLabel="Back"
            onSecondaryAction={onBack}
          />
        </div>
      </section>
    );
  }

  const effectiveTarget = target ?? draftOrder!.target;
  const breakdown =
    draftOrder?.breakdown ?? computeOrderPriceBreakdown(effectiveTarget.basePriceInr);

  async function handleConfirmAndPay() {
    if (submitting) return;
    if (!isAuthenticated) {
      setBanner({
        tone: "warning",
        message: "Sign in to link verified purchases and AI credits to your account.",
      });
      onRequireSignIn();
      return;
    }
    if (!explicitChecked) {
      setBanner({
        tone: "error",
        message: "Confirm the INR order summary checkbox before paying.",
      });
      return;
    }

    const activeDraft =
      draftOrder ??
      createDraftCheckoutOrder({
        target: effectiveTarget,
        paymentMethod: activeMethod,
        existingOrder,
      });

    setDraftOrder(activeDraft);
    setSubmitting(true);
    setBanner(null);

    const resolved = await confirmAndVerifyPaymentOrder({
      order: activeDraft,
      simulatedOutcome: sandboxOutcome,
    });

    setSubmitting(false);
    setDraftOrder(resolved);

    if (resolved.status === "pending") {
      setPendingOrder(resolved);
      setBanner({
        tone: "warning",
        message: `Order ${resolved.orderId} is awaiting payment-provider webhook verification. No entitlement unlocked yet.`,
      });
      return;
    }

    onOrderResolved(resolved);
  }

  async function handleRecheckPending() {
    if (!pendingOrder || submitting) return;
    setSubmitting(true);
    const updated = await recheckPendingOrderVerification(pendingOrder.orderId);
    setSubmitting(false);
    if (!updated) return;
    setDraftOrder(updated);
    if (updated.status !== "pending") {
      setPendingOrder(null);
      onOrderResolved(updated);
    }
  }

  return (
    <section className="mobile-content" aria-label="Purchase Confirmation">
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
              Purchase Confirmation
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Authoritative INR breakdown & idempotent verification
            </p>
          </div>
        </div>

        <MobileFeedbackBanner
          tone={isLiveServer ? "info" : "warning"}
          message={
            isLiveServer
              ? "Live server verification enabled. Entitlements grant only after provider webhook verification."
              : "Sandbox Test Checkout: No live INR charge is captured until a backend payment-provider webhook URL is configured."
          }
        />

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {pendingOrder ? (
          <div
            className="mobile-card flex flex-col gap-3 p-4"
            style={{
              borderColor: "rgba(34, 211, 238, 0.5)",
              background: "rgba(34, 211, 238, 0.08)",
            }}
          >
            <div className="flex items-center gap-2 text-sm font-extrabold text-cyan-200">
              <RefreshCw size={16} className={submitting ? "animate-spin" : ""} />
              Pending Webhook Confirmation ({pendingOrder.orderId})
            </div>
            <p className="text-xs leading-relaxed opacity-85">
              UPI / issuer settlement has not finalized yet. Items remain locked
              until verification passes. Retrying uses idempotency key{" "}
              <code>{pendingOrder.idempotencyKey}</code> so you are never double-charged.
            </p>
            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="primary"
                busy={submitting}
                onClick={() => void handleRecheckPending()}
              >
                <span>Re-check Status</span>
              </MobileButton>
              <MobileButton variant="secondary" onClick={onOpenOrderHistory}>
                <span>Order History</span>
              </MobileButton>
            </div>
          </div>
        ) : null}

        <div
          className="mobile-card flex items-center gap-3 p-3.5"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          {effectiveTarget.kind === "ai_credits" ? (
            <div className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-amber-500/20 text-amber-300">
              <Coins size={24} />
            </div>
          ) : (
            <img
              src={effectiveTarget.imageUrl}
              alt={effectiveTarget.title}
              className="h-14 w-14 shrink-0 rounded-2xl object-cover"
            />
          )}
          <div className="min-w-0 flex-1">
            <div className="text-[11px] font-bold uppercase tracking-wider text-violet-300">
              {effectiveTarget.kind === "ai_credits"
                ? `AI Credit Top-Up · +${effectiveTarget.creditsToGrant} units`
                : `Premium ${effectiveTarget.assetType}`}
            </div>
            <div className="truncate text-sm font-extrabold">
              {effectiveTarget.title}
            </div>
            {effectiveTarget.kind === "asset" && effectiveTarget.creatorHandle && (
              <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                Creator {effectiveTarget.creatorHandle}
              </div>
            )}
          </div>
        </div>

        <div
          className="mobile-card flex flex-col gap-2.5 p-4 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="font-extrabold text-sm">INR Breakdown</div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>Item Subtotal</span>
            <span className="font-semibold">
              {formatInrExact(breakdown.baseSubtotalInr)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>
              GST ({breakdown.gstRatePct}%)
            </span>
            <span className="font-semibold">
              {formatInrExact(breakdown.gstAmountInr)}
            </span>
          </div>
          <div className="flex justify-between">
            <span style={{ color: "var(--mobile-muted)" }}>
              Platform &amp; Gateway Fee
            </span>
            <span className="font-semibold">
              {formatInrExact(breakdown.platformFeeInr)}
            </span>
          </div>
          <div
            className="mt-1 flex justify-between border-t pt-2.5 text-sm font-extrabold"
            style={{ borderColor: "var(--mobile-border)" }}
          >
            <span>Total Payable</span>
            <span className="text-emerald-300">
              {formatInrExact(breakdown.totalPayableInr)}
            </span>
          </div>
        </div>

        <div
          className="mobile-card flex items-center justify-between gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CreditCard size={17} className="shrink-0 text-violet-400" />
            <div className="min-w-0">
              <div className="font-bold">{activeMethod.label}</div>
              <div className="truncate text-[11px]" style={{ color: "var(--mobile-muted)" }}>
                {activeMethod.maskedDetail}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onChangePaymentMethod}
            className="min-h-[36px] shrink-0 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 text-[11px] font-bold text-violet-200"
          >
            Change
          </button>
        </div>

        {!isLiveServer && (
          <div
            className="mobile-card flex flex-col gap-2 p-3.5 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center gap-1.5 font-bold text-amber-300">
              <Info size={14} />
              Sandbox Verification Path
            </div>
            <div className="grid grid-cols-2 gap-1.5">
              {(
                [
                  { id: "paid", label: "Verify Paid" },
                  { id: "pending", label: "Test Pending" },
                  { id: "failed", label: "Test Failed" },
                  { id: "canceled", label: "Test Canceled" },
                ] as const
              ).map((opt) => (
                <button
                  key={opt.id}
                  type="button"
                  onClick={() => setSandboxOutcome(opt.id)}
                  className={`mobile-pill justify-center ${
                    sandboxOutcome === opt.id ? "mobile-pill-active" : ""
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          </div>
        )}

        <label
          className="mobile-card flex cursor-pointer items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <input
            type="checkbox"
            checked={explicitChecked}
            onChange={(e) => setExplicitChecked(e.target.checked)}
            className="mt-0.5 h-4 w-4 accent-violet-500"
          />
          <span className="leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            I confirm the total payable{" "}
            <strong className="text-white">
              {formatInrExact(breakdown.totalPayableInr)}
            </strong>{" "}
            and understand items unlock only after verified settlement (Idempotency{" "}
            <code>{draftOrder?.idempotencyKey ?? "pending"}</code>).
          </span>
        </label>

        {submitting ? (
          <MobileStatusView
            kind="loading"
            title="Verifying Payment..."
            description="Locking idempotency key and awaiting verification response. Do not close the app."
          />
        ) : (
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => void handleConfirmAndPay()}
          >
            <Lock size={15} />
            <span>
              {isAuthenticated
                ? `Confirm & Pay ${formatInrExact(breakdown.totalPayableInr)}`
                : "Sign In to Confirm & Pay"}
            </span>
          </MobileButton>
        )}

        <div
          className="flex items-center justify-center gap-1.5 text-[11px]"
          style={{ color: "var(--mobile-muted)" }}
        >
          <ShieldCheck size={13} className="text-emerald-400" />
          <span>Protected by idempotency keys &amp; verified entitlement checks</span>
        </div>
      </div>
    </section>
  );
}
