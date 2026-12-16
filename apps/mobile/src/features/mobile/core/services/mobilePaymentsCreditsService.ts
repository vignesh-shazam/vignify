import {
  applyOrderVerificationTransition,
  computeOrderPriceBreakdown,
  mapOrderToPurchaseTransaction,
  maskUpiVpa,
  summarizeCreditLedger,
  validateMaskedCardMetadata,
  validateUpiVpa,
  type CheckoutTargetDescriptor,
  type CreditWalletLedgerEntry,
  type PaymentOrderLifecycleStatus,
  type PaymentOrderRecord,
  type PaymentVerificationMode,
  type SavedPaymentMethodRecord,
} from "../domain/paymentsCreditsModels";
import { getSavedAiQuota, saveAiQuota } from "./aiStudioStorage";
import { upsertLocalPurchaseTransaction } from "./collectionsStorage";
import { createMobileSupabaseClient } from "../../../../lib/supabase";
import {
  getSavedPaymentMethods,
  getSavedPaymentOrders,
  getSavedWalletLedger,
  prependWalletLedgerEntry,
  savePaymentMethods,
  upsertSavedPaymentOrder,
} from "./paymentsCreditsStorage";

export type SandboxOutcomeSimulation = "paid" | "pending" | "failed" | "canceled";

const CONFIGURED_PAYMENT_API = (() => {
  const raw =
    typeof import.meta !== "undefined"
      ? (import.meta.env?.VITE_PAYMENT_API_BASE_URL as string | undefined)
      : undefined;
  if (!raw || typeof raw !== "string") return null;
  const trimmed = raw.trim().replace(/\/$/, "");
  return trimmed.startsWith("https://") ? trimmed : null;
})();

export function hasConfiguredLivePaymentEndpoint(): boolean {
  return CONFIGURED_PAYMENT_API !== null;
}

export function getActivePaymentVerificationMode(): PaymentVerificationMode {
  return hasConfiguredLivePaymentEndpoint()
    ? "server_webhook"
    : "sandbox_simulation";
}

function makeOrderId(): string {
  const ts = Date.now().toString(36).toUpperCase();
  const rnd = Math.floor(1000 + Math.random() * 9000);
  return `ORD-${ts}-${rnd}`;
}

function makeIdempotencyKey(): string {
  const ts = Date.now().toString(36);
  const rnd = Math.random().toString(36).slice(2, 10);
  return `idem_${ts}_${rnd}`;
}

export function listSavedPaymentMethods(): SavedPaymentMethodRecord[] {
  return getSavedPaymentMethods();
}

export function getDefaultPaymentMethod(): SavedPaymentMethodRecord {
  const list = getSavedPaymentMethods();
  return list.find((m) => m.isDefault) ?? list[0];
}

export function selectDefaultPaymentMethod(
  methodId: string,
): SavedPaymentMethodRecord[] {
  const current = getSavedPaymentMethods();
  const exists = current.some((m) => m.id === methodId);
  if (!exists) return current;
  const next = current.map((m) => ({ ...m, isDefault: m.id === methodId }));
  savePaymentMethods(next);
  return next;
}

export function removeSavedPaymentMethod(
  methodId: string,
): { ok: true; methods: SavedPaymentMethodRecord[] } | { ok: false; error: string } {
  const current = getSavedPaymentMethods();
  if (current.length <= 1) {
    return {
      ok: false,
      error: "Keep at least one active payment method for checkout.",
    };
  }
  const filtered = current.filter((m) => m.id !== methodId);
  const hasDefault = filtered.some((m) => m.isDefault);
  const normalized = hasDefault
    ? filtered
    : filtered.map((m, idx) => ({ ...m, isDefault: idx === 0 }));
  savePaymentMethods(normalized);
  return { ok: true, methods: normalized };
}

export function addUpiPaymentMethod(
  rawVpa: string,
): { ok: true; methods: SavedPaymentMethodRecord[]; created: SavedPaymentMethodRecord } | { ok: false; error: string } {
  const validation = validateUpiVpa(rawVpa);
  if (!validation.ok) return validation;

  const masked = maskUpiVpa(validation.normalized);
  const current = getSavedPaymentMethods();
  const duplicate = current.find(
    (m) => m.type === "upi" && m.maskedDetail === masked,
  );
  if (duplicate) {
    const promoted = selectDefaultPaymentMethod(duplicate.id);
    return { ok: true, methods: promoted, created: { ...duplicate, isDefault: true } };
  }

  const created: SavedPaymentMethodRecord = {
    id: `pm-upi-${Date.now().toString(36)}`,
    type: "upi",
    label: `UPI (${validation.normalized.split("@")[1] ?? "VPA"})`,
    maskedDetail: masked,
    providerBadge: "UPI",
    isDefault: true,
    verified: true,
    addedAt: new Date().toISOString(),
  };

  const next = [
    created,
    ...current.map((m) => ({ ...m, isDefault: false })),
  ];
  savePaymentMethods(next);
  return { ok: true, methods: next, created };
}

export function addMaskedCardPaymentMethod(params: {
  rawDigitsOrLast4: string;
  brand: string;
  expiryMmYy: string;
}): { ok: true; methods: SavedPaymentMethodRecord[]; created: SavedPaymentMethodRecord } | { ok: false; error: string } {
  const validation = validateMaskedCardMetadata(params);
  if (!validation.ok) return validation;

  const created: SavedPaymentMethodRecord = {
    id: `pm-card-${Date.now().toString(36)}`,
    type: "card",
    label: `${validation.brand} •••• ${validation.last4}`,
    maskedDetail: validation.maskedDetail,
    providerBadge: validation.brand,
    isDefault: true,
    verified: true,
    addedAt: new Date().toISOString(),
  };

  const next = [
    created,
    ...getSavedPaymentMethods().map((m) => ({ ...m, isDefault: false })),
  ];
  savePaymentMethods(next);
  return { ok: true, methods: next, created };
}

export function addNetBankingMethod(
  bankName: string,
): { ok: true; methods: SavedPaymentMethodRecord[]; created: SavedPaymentMethodRecord } | { ok: false; error: string } {
  const clean = bankName.trim();
  if (!clean) {
    return { ok: false, error: "Choose a supported bank first." };
  }

  const current = getSavedPaymentMethods();
  const existing = current.find(
    (m) => m.type === "netbanking" && m.label === clean,
  );
  if (existing) {
    const next = selectDefaultPaymentMethod(existing.id);
    return { ok: true, methods: next, created: { ...existing, isDefault: true } };
  }

  const created: SavedPaymentMethodRecord = {
    id: `pm-nb-${Date.now().toString(36)}`,
    type: "netbanking",
    label: clean,
    maskedDetail: `${clean} · Retail NetBanking`,
    providerBadge: "NetBanking",
    isDefault: true,
    verified: true,
    addedAt: new Date().toISOString(),
  };

  const next = [
    created,
    ...current.map((m) => ({ ...m, isDefault: false })),
  ];
  savePaymentMethods(next);
  return { ok: true, methods: next, created };
}

export function createDraftCheckoutOrder(params: {
  target: CheckoutTargetDescriptor;
  paymentMethod?: SavedPaymentMethodRecord;
  existingOrder?: PaymentOrderRecord | null;
}): PaymentOrderRecord {
  const method = params.paymentMethod ?? getDefaultPaymentMethod();
  const breakdown = computeOrderPriceBreakdown(params.target.basePriceInr);
  const now = new Date().toISOString();

  // Preserve idempotency key + order ID when retrying an unpaid/failed/pending order.
  if (
    params.existingOrder &&
    params.existingOrder.status !== "paid" &&
    params.existingOrder.status !== "refunded"
  ) {
    const updatedDraft: PaymentOrderRecord = {
      ...params.existingOrder,
      target: params.target,
      breakdown,
      paymentMethodId: method.id,
      paymentMethodType: method.type,
      paymentMethodLabel: `${method.label} (${method.maskedDetail})`,
      updatedAt: now,
    };
    upsertSavedPaymentOrder(updatedDraft);
    return updatedDraft;
  }

  const draft: PaymentOrderRecord = {
    orderId: makeOrderId(),
    idempotencyKey: makeIdempotencyKey(),
    target: params.target,
    breakdown,
    paymentMethodId: method.id,
    paymentMethodType: method.type,
    paymentMethodLabel: `${method.label} (${method.maskedDetail})`,
    verificationMode: getActivePaymentVerificationMode(),
    providerRefId: `prov_${Date.now().toString(36)}`,
    status: "created",
    entitlementApplied: false,
    statusMessage: "Ready for explicit payment confirmation.",
    createdAt: now,
    updatedAt: now,
  };

  upsertSavedPaymentOrder(draft);
  return draft;
}

function grantVerifiedOrderEntitlements(order: PaymentOrderRecord): void {
  const tx = mapOrderToPurchaseTransaction(order);
  if (tx) {
    upsertLocalPurchaseTransaction(tx);
  }

  if (order.target.kind === "ai_credits") {
    const quota = getSavedAiQuota();
    const addedCredits = order.target.creditsToGrant;
    saveAiQuota({
      ...quota,
      purchasedCreditsBalance: quota.purchasedCreditsBalance + addedCredits,
      usageHistory: [
        {
          id: `topup-${order.orderId}`,
          jobId: order.orderId,
          kind: "credit_topup" as const,
          title: `${order.target.title} (+${addedCredits} credits)`,
          freeQuotaDelta: 0,
          creditDelta: addedCredits,
          createdAt: order.verifiedAt ?? order.updatedAt,
          note: `Order ${order.orderId} · ${order.paymentMethodLabel}`,
        },
        ...quota.usageHistory,
      ].slice(0, 60),
    });

    prependWalletLedgerEntry({
      id: `ledger-${order.orderId}`,
      orderId: order.orderId,
      entryType: "credit_purchase",
      title: order.target.title,
      creditsDelta: addedCredits,
      amountInr: order.breakdown.totalPayableInr,
      status: "completed",
      createdAt: order.verifiedAt ?? order.updatedAt,
      note: `${order.paymentMethodLabel} · ${order.providerRefId}`,
    });
    return;
  }

  prependWalletLedgerEntry({
    id: `ledger-${order.orderId}`,
    orderId: order.orderId,
    entryType: "asset_unlock",
    title: `Unlocked ${order.target.assetType}: ${order.target.title}`,
    creditsDelta: 0,
    amountInr: order.breakdown.totalPayableInr,
    status: "completed",
    createdAt: order.verifiedAt ?? order.updatedAt,
    note: `${order.paymentMethodLabel} · ${order.providerRefId}`,
  });
}

async function verifyAgainstConfiguredServer(params: {
  order: PaymentOrderRecord;
}): Promise<{
  ok: true;
  status: PaymentOrderLifecycleStatus;
  providerRefId?: string;
  failureReason?: string;
} | { ok: false; error: string }> {
  if (!CONFIGURED_PAYMENT_API) {
    return { ok: false, error: "Payment endpoint is not configured." };
  }

  const supabase = createMobileSupabaseClient();
  const {
    data: { session },
  } = await supabase.auth.getSession();

  if (!session?.access_token) {
    return {
      ok: false,
      error: "Sign in required before verifying live payment orders.",
    };
  }

  const controller = new AbortController();
  const timeoutId = window.setTimeout(() => controller.abort(), 12000);
  try {
    const response = await fetch(`${CONFIGURED_PAYMENT_API}/orders/verify`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${session.access_token}`,
        "Idempotency-Key": params.order.idempotencyKey,
      },
      body: JSON.stringify({
        orderId: params.order.orderId,
        target: params.order.target,
        paymentMethodId: params.order.paymentMethodId,
      }),
      signal: controller.signal,
    });

    if (!response.ok) {
      return {
        ok: false,
        error: `Server verification returned HTTP ${response.status}.`,
      };
    }

    const payload = (await response.json()) as {
      status?: PaymentOrderLifecycleStatus;
      providerRefId?: string;
      failureReason?: string;
    };

    const allowed: PaymentOrderLifecycleStatus[] = [
      "paid",
      "pending",
      "failed",
      "canceled",
      "refunded",
    ];
    const resolvedStatus: PaymentOrderLifecycleStatus = allowed.includes(
      payload.status as PaymentOrderLifecycleStatus,
    )
      ? (payload.status as PaymentOrderLifecycleStatus)
      : "pending";

    return {
      ok: true,
      status: resolvedStatus,
      providerRefId: payload.providerRefId,
      failureReason: payload.failureReason,
    };
  } catch (err) {
    return {
      ok: false,
      error:
        err instanceof Error
          ? err.message
          : "Network timeout contacting payment verification service.",
    };
  } finally {
    window.clearTimeout(timeoutId);
  }
}

export async function confirmAndVerifyPaymentOrder(params: {
  order: PaymentOrderRecord;
  simulatedOutcome?: SandboxOutcomeSimulation;
}): Promise<PaymentOrderRecord> {
  // Always persist processing state first so retries cannot spawn duplicate charges.
  const { updatedOrder: processingOrder } = applyOrderVerificationTransition(
    params.order,
    "processing",
    {
      statusMessage: hasConfiguredLivePaymentEndpoint()
        ? "Verifying transaction with server payment webhook..."
        : "Verifying Sandbox Test transaction & idempotency lock...",
    },
  );
  upsertSavedPaymentOrder(processingOrder);

  if (hasConfiguredLivePaymentEndpoint()) {
    const serverRes = await verifyAgainstConfiguredServer({
      order: processingOrder,
    });
    if (!serverRes.ok) {
      const { updatedOrder: failedOrder } = applyOrderVerificationTransition(
        processingOrder,
        "failed",
        {
          failureReason: serverRes.error,
          verificationMode: "server_webhook",
        },
      );
      upsertSavedPaymentOrder(failedOrder);
      prependWalletLedgerEntry({
        id: `ledger-${failedOrder.orderId}`,
        orderId: failedOrder.orderId,
        entryType: "order_failed",
        title: failedOrder.target.title,
        creditsDelta: 0,
        amountInr: failedOrder.breakdown.totalPayableInr,
        status: "failed",
        createdAt: failedOrder.updatedAt,
        note: serverRes.error,
      });
      return failedOrder;
    }

    const { updatedOrder, shouldGrantEntitlement } =
      applyOrderVerificationTransition(processingOrder, serverRes.status, {
        providerRefId: serverRes.providerRefId,
        failureReason: serverRes.failureReason,
        verificationMode: "server_webhook",
      });
    upsertSavedPaymentOrder(updatedOrder);
    if (shouldGrantEntitlement) {
      grantVerifiedOrderEntitlements(updatedOrder);
    } else if (updatedOrder.status === "pending") {
      recordPendingLedgerAndPurchase(updatedOrder);
    }
    return updatedOrder;
  }

  // Honest Sandbox Simulation (no live INR capture without server payment provider webhook).
  await new Promise((resolve) => window.setTimeout(resolve, 650));

  const outcome = params.simulatedOutcome ?? "paid";
  const failureMsg =
    outcome === "failed"
      ? "Sandbox decline: UPI / issuer authorization timed out or declined."
      : outcome === "canceled"
        ? "Sandbox cancellation: payment sheet dismissed before confirmation."
        : undefined;

  const { updatedOrder, shouldGrantEntitlement } =
    applyOrderVerificationTransition(processingOrder, outcome, {
      verificationMode: "sandbox_simulation",
      providerRefId: `sbx_${processingOrder.orderId.toLowerCase()}`,
      failureReason: failureMsg,
    });

  upsertSavedPaymentOrder(updatedOrder);

  if (shouldGrantEntitlement) {
    grantVerifiedOrderEntitlements(updatedOrder);
  } else if (outcome === "pending") {
    recordPendingLedgerAndPurchase(updatedOrder);
  } else if (outcome === "failed" || outcome === "canceled") {
    prependWalletLedgerEntry({
      id: `ledger-${updatedOrder.orderId}`,
      orderId: updatedOrder.orderId,
      entryType: "order_failed",
      title: updatedOrder.target.title,
      creditsDelta: 0,
      amountInr: updatedOrder.breakdown.totalPayableInr,
      status: "failed",
      createdAt: updatedOrder.updatedAt,
      note: failureMsg ?? "Checkout did not complete.",
    });
  }

  return updatedOrder;
}

function recordPendingLedgerAndPurchase(order: PaymentOrderRecord): void {
  const tx = mapOrderToPurchaseTransaction(order);
  if (tx) {
    upsertLocalPurchaseTransaction(tx);
  }
  prependWalletLedgerEntry({
    id: `ledger-${order.orderId}`,
    orderId: order.orderId,
    entryType: "order_pending",
    title: `${order.target.title} (Pending)`,
    creditsDelta: 0,
    amountInr: order.breakdown.totalPayableInr,
    status: "pending",
    createdAt: order.updatedAt,
    note: `Awaiting confirmation · ${order.paymentMethodLabel}`,
  });
}

export async function recheckPendingOrderVerification(
  orderId: string,
): Promise<PaymentOrderRecord | null> {
  const existing = getSavedPaymentOrders().find((o) => o.orderId === orderId);
  if (!existing) return null;
  if (existing.status === "paid" && existing.entitlementApplied) {
    return existing;
  }
  return confirmAndVerifyPaymentOrder({
    order: existing,
    simulatedOutcome: "paid",
  });
}

export function getAuditableCreditLedger(): CreditWalletLedgerEntry[] {
  const financialEntries = getSavedWalletLedger();
  const aiUsage = getSavedAiQuota().usageHistory;

  const existingIds = new Set(financialEntries.map((e) => e.id));
  const convertedAiEntries: CreditWalletLedgerEntry[] = [];

  for (const u of aiUsage) {
    if (existingIds.has(u.id)) continue;
    if (u.kind === "credit_topup" && existingIds.has(`ledger-${u.jobId}`)) {
      continue;
    }
    const entryType: CreditWalletLedgerEntry["entryType"] =
      u.kind === "credit_topup"
        ? "credit_purchase"
        : u.kind === "failed_job_refund"
          ? "credit_refund"
          : "credit_debit";

    const delta = u.creditDelta !== 0 ? u.creditDelta : u.freeQuotaDelta;
    convertedAiEntries.push({
      id: u.id,
      jobId: u.jobId,
      entryType,
      title: u.title,
      creditsDelta: delta,
      status: "completed",
      createdAt: u.createdAt,
      note:
        u.creditDelta !== 0
          ? u.note
          : `${u.note} (Free daily quota units)`,
    });
  }

  return [...financialEntries, ...convertedAiEntries].sort((a, b) =>
    b.createdAt.localeCompare(a.createdAt),
  );
}

export function getWalletOverviewSnapshot() {
  const quota = getSavedAiQuota();
  const orders = getSavedPaymentOrders();
  const ledger = getAuditableCreditLedger();
  const summary = summarizeCreditLedger(ledger);
  const methods = getSavedPaymentMethods();
  const defaultMethod = methods.find((m) => m.isDefault) ?? methods[0];

  return {
    quota,
    orders,
    ledger,
    summary,
    methods,
    defaultMethod,
    verificationMode: getActivePaymentVerificationMode(),
  };
}
