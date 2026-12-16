import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  AI_CREDIT_PACKS,
  applyOrderVerificationTransition,
  computeOrderPriceBreakdown,
  formatInrExact,
  mapOrderToPurchaseTransaction,
  maskUpiVpa,
  summarizeCreditLedger,
  validateMaskedCardMetadata,
  validateUpiVpa,
  type PaymentOrderRecord,
} from "./paymentsCreditsModels.ts";

function makeBaseOrder(): PaymentOrderRecord {
  const breakdown = computeOrderPriceBreakdown(149);
  return {
    orderId: "ORD-TEST-1001",
    idempotencyKey: "idem_test_1001",
    target: {
      kind: "ai_credits",
      packId: "credits_creator",
      title: "Creator Credit Pack",
      imageUrl: "/images/vignify/bg-hero.jpg",
      creditsToGrant: 90,
      basePriceInr: 149,
    },
    breakdown,
    paymentMethodId: "pm-play-billing-inr",
    paymentMethodType: "play_billing",
    paymentMethodLabel: "Google Play Billing",
    verificationMode: "sandbox_simulation",
    providerRefId: "prov_test_1001",
    status: "processing",
    entitlementApplied: false,
    statusMessage: "Processing",
    createdAt: "2026-12-16T00:00:00.000Z",
    updatedAt: "2026-12-16T00:00:00.000Z",
  };
}

describe("paymentsCreditsModels domain rules", () => {
  it("computes deterministic INR subtotal, 18% GST, gateway fee, and total", () => {
    const breakdown = computeOrderPriceBreakdown(149);
    assert.equal(breakdown.currency, "INR");
    assert.equal(breakdown.baseSubtotalInr, 149);
    assert.equal(breakdown.gstRatePct, 18);
    assert.equal(breakdown.gstAmountInr, 26.82);
    assert.equal(breakdown.platformFeeInr, 2.98);
    assert.equal(breakdown.totalPayableInr, 178.8);
    assert.ok(formatInrExact(breakdown.totalPayableInr).includes("178.8"));
  });

  it("enforces minimum platform fee >= 2 INR for positive orders and zero for free orders", () => {
    const small = computeOrderPriceBreakdown(29);
    assert.equal(small.platformFeeInr, 2);
    const free = computeOrderPriceBreakdown(0);
    assert.equal(free.totalPayableInr, 0);
  });

  it("validates and masks UPI VPA handles while rejecting malformed inputs", () => {
    const valid = validateUpiVpa("  Vignesh.Dev@okicici ");
    assert.equal(valid.ok, true);
    if (valid.ok) {
      assert.equal(valid.normalized, "vignesh.dev@okicici");
      assert.equal(maskUpiVpa(valid.normalized), "vi••••@okicici");
    }
    assert.equal(validateUpiVpa("").ok, false);
    assert.equal(validateUpiVpa("invalid-handle").ok, false);
    assert.equal(validateUpiVpa("two..dots@okaxis").ok, false);
  });

  it("rejects full card numbers and expired dates when saving masked card metadata", () => {
    const fullPanAttempt = validateMaskedCardMetadata({
      rawDigitsOrLast4: "4111111111114242",
      brand: "Visa",
      expiryMmYy: "09/29",
    });
    assert.equal(fullPanAttempt.ok, false);

    const expiredAttempt = validateMaskedCardMetadata({
      rawDigitsOrLast4: "4242",
      brand: "Visa",
      expiryMmYy: "01/20",
    });
    assert.equal(expiredAttempt.ok, false);

    const validCard = validateMaskedCardMetadata({
      rawDigitsOrLast4: "4242",
      brand: "Visa",
      expiryMmYy: "09/29",
    });
    assert.equal(validCard.ok, true);
    if (validCard.ok) {
      assert.equal(validCard.maskedDetail, "Visa •••• 4242 · Exp 09/29");
    }
  });

  it("grants entitlements idempotently only once when transitioning to paid", () => {
    const base = makeBaseOrder();
    const firstVerify = applyOrderVerificationTransition(base, "paid", {
      providerRefId: "pg_live_999",
    });
    assert.equal(firstVerify.shouldGrantEntitlement, true);
    assert.equal(firstVerify.updatedOrder.status, "paid");
    assert.equal(firstVerify.updatedOrder.entitlementApplied, true);

    const duplicateRedirect = applyOrderVerificationTransition(
      firstVerify.updatedOrder,
      "paid",
    );
    assert.equal(duplicateRedirect.shouldGrantEntitlement, false);
    assert.equal(duplicateRedirect.updatedOrder.entitlementApplied, true);
  });

  it("never grants entitlement on failed, pending, or canceled outcomes", () => {
    const base = makeBaseOrder();
    for (const badStatus of ["pending", "failed", "canceled"] as const) {
      const res = applyOrderVerificationTransition(base, badStatus);
      assert.equal(res.shouldGrantEntitlement, false);
      assert.equal(res.updatedOrder.entitlementApplied, false);
      assert.equal(res.updatedOrder.orderId, base.orderId);
      assert.equal(res.updatedOrder.idempotencyKey, base.idempotencyKey);
    }
  });

  it("maps asset checkout orders into My Purchases records and summarizes credit ledgers", () => {
    const assetOrder: PaymentOrderRecord = {
      ...makeBaseOrder(),
      target: {
        kind: "asset",
        assetId: "wp-aurora-4k",
        assetType: "Wallpaper",
        categorySlug: "wallpapers",
        title: "Aurora Ridge 4K",
        imageUrl: "/images/vignify/wall-1.jpg",
        basePriceInr: 79,
      },
      status: "paid",
      entitlementApplied: true,
    };
    const purchase = mapOrderToPurchaseTransaction(assetOrder);
    assert.ok(purchase);
    assert.equal(purchase?.status, "paid");
    assert.equal(purchase?.assetId, "wp-aurora-4k");

    const ledgerSummary = summarizeCreditLedger([
      {
        id: "l1",
        entryType: "credit_purchase",
        title: AI_CREDIT_PACKS[1].title,
        creditsDelta: 90,
        amountInr: 178.8,
        status: "completed",
        createdAt: "2026-12-16T01:00:00.000Z",
        note: "Paid pack",
      },
      {
        id: "l2",
        entryType: "credit_debit",
        title: "Priority Theme Render",
        creditsDelta: -4,
        status: "completed",
        createdAt: "2026-12-16T01:05:00.000Z",
        note: "Used credits",
      },
      {
        id: "l3",
        entryType: "credit_refund",
        title: "Failed Job Auto-Refund",
        creditsDelta: 4,
        status: "completed",
        createdAt: "2026-12-16T01:06:00.000Z",
        note: "Refunded",
      },
      {
        id: "l4",
        entryType: "order_failed",
        title: "Canceled Top-Up",
        creditsDelta: 90,
        amountInr: 178.8,
        status: "failed",
        createdAt: "2026-12-16T01:07:00.000Z",
        note: "Must not count",
      },
    ]);

    assert.equal(ledgerSummary.totalPurchasedCredits, 90);
    assert.equal(ledgerSummary.totalSpentCredits, 4);
    assert.equal(ledgerSummary.totalRefundedCredits, 4);
    assert.equal(ledgerSummary.totalInrPaid, 178.8);
  });
});
