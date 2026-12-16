import {
  DEFAULT_SAVED_PAYMENT_METHODS,
  type CreditWalletLedgerEntry,
  type PaymentOrderRecord,
  type SavedPaymentMethodRecord,
} from "../domain/paymentsCreditsModels";

const PAYMENT_METHODS_KEY = "vignify-payment-methods-v1";
const PAYMENT_ORDERS_KEY = "vignify-payment-orders-v1";
const WALLET_LEDGER_KEY = "vignify-wallet-ledger-v1";

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getSavedPaymentMethods(): SavedPaymentMethodRecord[] {
  const stored = safeReadJson<SavedPaymentMethodRecord[] | null>(
    PAYMENT_METHODS_KEY,
    null,
  );
  if (!Array.isArray(stored) || stored.length === 0) {
    return [...DEFAULT_SAVED_PAYMENT_METHODS];
  }
  const hasDefault = stored.some((m) => m.isDefault);
  return hasDefault
    ? stored
    : stored.map((m, idx) => ({ ...m, isDefault: idx === 0 }));
}

export function savePaymentMethods(
  methods: readonly SavedPaymentMethodRecord[],
): boolean {
  return safeWriteJson(PAYMENT_METHODS_KEY, methods);
}

export function getSavedPaymentOrders(): PaymentOrderRecord[] {
  const list = safeReadJson<PaymentOrderRecord[]>(PAYMENT_ORDERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function savePaymentOrders(
  orders: readonly PaymentOrderRecord[],
): boolean {
  return safeWriteJson(PAYMENT_ORDERS_KEY, orders.slice(0, 100));
}

export function upsertSavedPaymentOrder(
  order: PaymentOrderRecord,
): PaymentOrderRecord[] {
  const current = getSavedPaymentOrders();
  const idx = current.findIndex(
    (item) =>
      item.orderId === order.orderId ||
      item.idempotencyKey === order.idempotencyKey,
  );
  const next =
    idx >= 0
      ? current.map((item, pos) => (pos === idx ? order : item))
      : [order, ...current];
  savePaymentOrders(next);
  return next;
}

export function getSavedWalletLedger(): CreditWalletLedgerEntry[] {
  const list = safeReadJson<CreditWalletLedgerEntry[]>(WALLET_LEDGER_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveWalletLedger(
  entries: readonly CreditWalletLedgerEntry[],
): boolean {
  return safeWriteJson(WALLET_LEDGER_KEY, entries.slice(0, 150));
}

export function prependWalletLedgerEntry(
  entry: CreditWalletLedgerEntry,
): CreditWalletLedgerEntry[] {
  const current = getSavedWalletLedger();
  const existingIdx = current.findIndex((item) => item.id === entry.id);
  const next =
    existingIdx >= 0
      ? current.map((item, idx) => (idx === existingIdx ? entry : item))
      : [entry, ...current];
  saveWalletLedger(next);
  return next;
}

export function clearPaymentsCreditsStorage(): void {
  try {
    window.localStorage.removeItem(PAYMENT_METHODS_KEY);
    window.localStorage.removeItem(PAYMENT_ORDERS_KEY);
    window.localStorage.removeItem(WALLET_LEDGER_KEY);
  } catch {
    /* ignore */
  }
}
