import type {
  OwnedAssetCategory,
  PurchaseEntitlementStatus,
  PurchaseTransactionRecord,
} from "./collectionsModels.ts";

export type PaymentMethodType = "upi" | "card" | "netbanking" | "play_billing";

export type SavedPaymentMethodRecord = {
  id: string;
  type: PaymentMethodType;
  label: string;
  maskedDetail: string;
  providerBadge: string;
  isDefault: boolean;
  verified: boolean;
  addedAt: string;
};

export type AiCreditPackId =
  | "credits_starter"
  | "credits_creator"
  | "credits_studio";

export type AiCreditPackDefinition = {
  id: AiCreditPackId;
  title: string;
  badge?: string;
  baseCredits: number;
  bonusCredits: number;
  totalCredits: number;
  basePriceInr: number;
  description: string;
  perCreditEstimateLabel: string;
};

export type AssetCheckoutTarget = {
  kind: "asset";
  assetId: string;
  assetType: Exclude<OwnedAssetCategory, "All">;
  categorySlug: string;
  title: string;
  imageUrl: string;
  creatorHandle?: string;
  basePriceInr: number;
};

export type CreditPackCheckoutTarget = {
  kind: "ai_credits";
  packId: AiCreditPackId;
  title: string;
  imageUrl: string;
  creditsToGrant: number;
  basePriceInr: number;
};

export type CheckoutTargetDescriptor =
  | AssetCheckoutTarget
  | CreditPackCheckoutTarget;

export type OrderPriceBreakdown = {
  currency: "INR";
  baseSubtotalInr: number;
  gstRatePct: number;
  gstAmountInr: number;
  platformFeeInr: number;
  totalPayableInr: number;
};

export type PaymentOrderLifecycleStatus =
  | "created"
  | "processing"
  | "paid"
  | "pending"
  | "failed"
  | "canceled"
  | "refunded";

export type PaymentVerificationMode = "server_webhook" | "sandbox_simulation";

export type PaymentOrderRecord = {
  orderId: string;
  idempotencyKey: string;
  target: CheckoutTargetDescriptor;
  breakdown: OrderPriceBreakdown;
  paymentMethodId: string;
  paymentMethodType: PaymentMethodType;
  paymentMethodLabel: string;
  verificationMode: PaymentVerificationMode;
  providerRefId: string;
  status: PaymentOrderLifecycleStatus;
  entitlementApplied: boolean;
  failureReason?: string;
  statusMessage: string;
  createdAt: string;
  updatedAt: string;
  verifiedAt?: string;
};

export type CreditWalletLedgerEntryType =
  | "credit_purchase"
  | "credit_debit"
  | "credit_refund"
  | "asset_unlock"
  | "order_pending"
  | "order_failed";

export type CreditWalletLedgerEntry = {
  id: string;
  orderId?: string;
  jobId?: string;
  entryType: CreditWalletLedgerEntryType;
  title: string;
  creditsDelta: number;
  amountInr?: number;
  status: "completed" | "pending" | "failed";
  createdAt: string;
  note: string;
};

export const GST_RATE_PERCENT = 18;

export const AI_CREDIT_PACKS: readonly AiCreditPackDefinition[] = [
  {
    id: "credits_starter",
    title: "Starter Credit Pack",
    baseCredits: 25,
    bonusCredits: 0,
    totalCredits: 25,
    basePriceInr: 49,
    description: "25 priority AI units for wallpapers, icons, and quick edits.",
    perCreditEstimateLabel: "~₹1.96 / unit",
  },
  {
    id: "credits_creator",
    title: "Creator Credit Pack",
    badge: "Most Popular",
    baseCredits: 80,
    bonusCredits: 10,
    totalCredits: 90,
    basePriceInr: 149,
    description: "80 + 10 bonus priority AI units across all 7 generation types.",
    perCreditEstimateLabel: "~₹1.66 / unit",
  },
  {
    id: "credits_studio",
    title: "Pro Studio Pack",
    badge: "Best Value",
    baseCredits: 220,
    bonusCredits: 40,
    totalCredits: 260,
    basePriceInr: 349,
    description: "220 + 40 bonus priority units for themes, animations, and audio.",
    perCreditEstimateLabel: "~₹1.34 / unit",
  },
];

export const DEFAULT_SAVED_PAYMENT_METHODS: readonly SavedPaymentMethodRecord[] = [
  {
    id: "pm-play-billing-inr",
    type: "play_billing",
    label: "Google Play Billing",
    maskedDetail: "Play Store In-App Purchase · INR",
    providerBadge: "Play Billing",
    isDefault: true,
    verified: true,
    addedAt: "2026-01-01T00:00:00.000Z",
  },
];

export const SUPPORTED_NETBANKING_BANKS = [
  "HDFC Bank",
  "ICICI Bank",
  "State Bank of India",
  "Axis Bank",
  "Kotak Mahindra Bank",
] as const;

export function roundCurrencyInr(value: number): number {
  if (!Number.isFinite(value) || value < 0) return 0;
  return Math.round(value * 100) / 100;
}

export function formatInrExact(value: number): string {
  const safe = roundCurrencyInr(value);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(safe) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(safe);
}

export function computeOrderPriceBreakdown(
  baseSubtotalInr: number,
): OrderPriceBreakdown {
  const safeBase = Math.max(0, roundCurrencyInr(baseSubtotalInr));
  const gstAmountInr = roundCurrencyInr((safeBase * GST_RATE_PERCENT) / 100);
  const platformFeeInr =
    safeBase > 0 ? Math.max(2, roundCurrencyInr(safeBase * 0.02)) : 0;
  const totalPayableInr = roundCurrencyInr(
    safeBase + gstAmountInr + platformFeeInr,
  );
  return {
    currency: "INR",
    baseSubtotalInr: safeBase,
    gstRatePct: GST_RATE_PERCENT,
    gstAmountInr,
    platformFeeInr,
    totalPayableInr,
  };
}

export function validateUpiVpa(
  rawVpa: string,
): { ok: true; normalized: string } | { ok: false; error: string } {
  const clean = rawVpa.trim().toLowerCase();
  if (!clean) {
    return { ok: false, error: "Enter your UPI ID (example: name@okicici)." };
  }
  const match = /^[a-z0-9._-]{2,64}@[a-z0-9.-]{2,32}$/.test(clean);
  if (!match || clean.includes("..")) {
    return {
      ok: false,
      error: "Enter a valid UPI ID format like handle@bank.",
    };
  }
  return { ok: true, normalized: clean };
}

export function maskUpiVpa(vpa: string): string {
  const parts = vpa.split("@");
  if (parts.length !== 2) return vpa;
  const [user, handle] = parts;
  if (user.length <= 2) return `${user[0] ?? "*"}*@${handle}`;
  return `${user.slice(0, 2)}${"•".repeat(Math.min(4, user.length - 2))}@${handle}`;
}

export function validateMaskedCardMetadata(params: {
  rawDigitsOrLast4: string;
  brand: string;
  expiryMmYy: string;
}):
  | {
      ok: true;
      last4: string;
      brand: string;
      expiryMmYy: string;
      maskedDetail: string;
    }
  | { ok: false; error: string } {
  const digitsOnly = params.rawDigitsOrLast4.replace(/\D/g, "");
  if (digitsOnly.length > 4) {
    return {
      ok: false,
      error:
        "Security rule: enter only the last 4 digits — never store full card numbers or CVV on device.",
    };
  }
  if (!/^\d{4}$/.test(digitsOnly)) {
    return {
      ok: false,
      error: "Enter the exact last 4 digits printed on your card.",
    };
  }

  const brand = params.brand.trim() || "Card";
  const expMatch = /^(\d{2})\/(\d{2})$/.exec(params.expiryMmYy.trim());
  if (!expMatch) {
    return {
      ok: false,
      error: "Enter expiry as MM/YY (example: 08/29).",
    };
  }
  const month = Number(expMatch[1]);
  const year = 2000 + Number(expMatch[2]);
  if (month < 1 || month > 12) {
    return { ok: false, error: "Expiry month must be between 01 and 12." };
  }
  const now = new Date();
  const currentYear = now.getUTCFullYear();
  const currentMonth = now.getUTCMonth() + 1;
  if (year < currentYear || (year === currentYear && month < currentMonth)) {
    return { ok: false, error: "This card expiry date is in the past." };
  }

  return {
    ok: true,
    last4: digitsOnly,
    brand,
    expiryMmYy: `${expMatch[1]}/${expMatch[2]}`,
    maskedDetail: `${brand} •••• ${digitsOnly} · Exp ${expMatch[1]}/${expMatch[2]}`,
  };
}

export function applyOrderVerificationTransition(
  order: PaymentOrderRecord,
  nextStatus: PaymentOrderLifecycleStatus,
  details?: {
    providerRefId?: string;
    failureReason?: string;
    statusMessage?: string;
    verifiedAt?: string;
    verificationMode?: PaymentVerificationMode;
  },
): {
  updatedOrder: PaymentOrderRecord;
  shouldGrantEntitlement: boolean;
} {
  const nowIso = details?.verifiedAt ?? new Date().toISOString();

  // Never downgrade or re-grant an already-verified paid order via stale redirects.
  if (order.status === "paid" && order.entitlementApplied && nextStatus === "paid") {
    return {
      updatedOrder: order,
      shouldGrantEntitlement: false,
    };
  }

  const shouldGrantEntitlement =
    nextStatus === "paid" && !order.entitlementApplied;

  const updatedOrder: PaymentOrderRecord = {
    ...order,
    status: nextStatus,
    entitlementApplied: order.entitlementApplied || shouldGrantEntitlement,
    providerRefId: details?.providerRefId ?? order.providerRefId,
    verificationMode: details?.verificationMode ?? order.verificationMode,
    failureReason:
      nextStatus === "failed" || nextStatus === "canceled"
        ? (details?.failureReason ??
          order.failureReason ??
          "Payment was not authorized by the provider.")
        : undefined,
    statusMessage:
      details?.statusMessage ??
      buildDefaultStatusMessage(nextStatus, shouldGrantEntitlement),
    updatedAt: nowIso,
    verifiedAt: nextStatus === "paid" ? (order.verifiedAt ?? nowIso) : order.verifiedAt,
  };

  return {
    updatedOrder,
    shouldGrantEntitlement,
  };
}

function buildDefaultStatusMessage(
  status: PaymentOrderLifecycleStatus,
  justGranted: boolean,
): string {
  switch (status) {
    case "paid":
      return justGranted
        ? "Payment verified and entitlement unlocked idempotently."
        : "Payment already verified.";
    case "processing":
      return "Awaiting server payment-provider verification.";
    case "pending":
      return "Payment confirmation pending from UPI/bank webhook.";
    case "failed":
      return "Payment failed. No charge captured and no item unlocked.";
    case "canceled":
      return "Checkout canceled before payment confirmation.";
    case "refunded":
      return "Order refunded; asset access revoked.";
    default:
      return "Order created and awaiting confirmation.";
  }
}

export function mapOrderToPurchaseTransaction(
  order: PaymentOrderRecord,
): PurchaseTransactionRecord | null {
  if (order.target.kind !== "asset") return null;
  let entitlementStatus: PurchaseEntitlementStatus = "pending";
  if (order.status === "paid") entitlementStatus = "paid";
  else if (order.status === "refunded") entitlementStatus = "refunded";
  else if (order.status === "failed" || order.status === "canceled") {
    entitlementStatus = "revoked";
  }
  return {
    orderId: order.orderId,
    assetId: order.target.assetId,
    assetType: order.target.assetType,
    categorySlug: order.target.categorySlug,
    title: order.target.title,
    imageUrl: order.target.imageUrl,
    amountInr: order.breakdown.totalPayableInr,
    status: entitlementStatus,
    paymentMethodLabel: order.paymentMethodLabel,
    purchasedAt: order.verifiedAt ?? order.createdAt,
    updatedAt: order.updatedAt,
  };
}

export function summarizeCreditLedger(
  entries: readonly CreditWalletLedgerEntry[],
): {
  totalPurchasedCredits: number;
  totalSpentCredits: number;
  totalRefundedCredits: number;
  totalInrPaid: number;
} {
  let totalPurchasedCredits = 0;
  let totalSpentCredits = 0;
  let totalRefundedCredits = 0;
  let totalInrPaid = 0;

  for (const entry of entries) {
    if (entry.status !== "completed") continue;
    if (entry.entryType === "credit_purchase" && entry.creditsDelta > 0) {
      totalPurchasedCredits += entry.creditsDelta;
    } else if (entry.entryType === "credit_debit" && entry.creditsDelta < 0) {
      totalSpentCredits += Math.abs(entry.creditsDelta);
    } else if (entry.entryType === "credit_refund" && entry.creditsDelta > 0) {
      totalRefundedCredits += entry.creditsDelta;
    }
    if (
      (entry.entryType === "credit_purchase" || entry.entryType === "asset_unlock") &&
      typeof entry.amountInr === "number"
    ) {
      totalInrPaid = roundCurrencyInr(totalInrPaid + entry.amountInr);
    }
  }

  return {
    totalPurchasedCredits,
    totalSpentCredits,
    totalRefundedCredits,
    totalInrPaid,
  };
}
