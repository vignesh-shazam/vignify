import type {
  PurchaseTransactionRecord,
  UploadDraftInput,
  UserCollectionFolder,
} from "../domain/collectionsModels";

const USER_FOLDERS_KEY = "vignify-user-collections-v1";
const USER_PURCHASES_KEY = "vignify-user-purchases-v1";
const UPLOAD_DRAFT_KEY = "vignify-collection-upload-draft-v1";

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

export function getLocalCollectionFolders(): UserCollectionFolder[] {
  const list = safeReadJson<UserCollectionFolder[]>(USER_FOLDERS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveLocalCollectionFolders(
  folders: readonly UserCollectionFolder[],
): boolean {
  return safeWriteJson(USER_FOLDERS_KEY, folders);
}

export function getLocalPurchaseTransactions(): PurchaseTransactionRecord[] {
  const list = safeReadJson<PurchaseTransactionRecord[]>(
    USER_PURCHASES_KEY,
    [],
  );
  return Array.isArray(list) ? list : [];
}

export function saveLocalPurchaseTransactions(
  transactions: readonly PurchaseTransactionRecord[],
): boolean {
  return safeWriteJson(USER_PURCHASES_KEY, transactions.slice(0, 100));
}

export function upsertLocalPurchaseTransaction(
  tx: PurchaseTransactionRecord,
): PurchaseTransactionRecord[] {
  const current = getLocalPurchaseTransactions();
  const idx = current.findIndex((item) => item.orderId === tx.orderId);
  const next =
    idx >= 0
      ? current.map((item, pos) => (pos === idx ? tx : item))
      : [tx, ...current];
  saveLocalPurchaseTransactions(next);
  return next;
}

export function hasPaidLocalPurchase(assetId: string): boolean {
  return getLocalPurchaseTransactions().some(
    (tx) => tx.assetId === assetId && tx.status === "paid",
  );
}

export function clearLocalPurchaseTransactions(): void {
  try {
    window.localStorage.removeItem(USER_PURCHASES_KEY);
  } catch {
    /* ignore */
  }
}

export function getSavedUploadDraft(): UploadDraftInput | null {
  return safeReadJson<UploadDraftInput | null>(UPLOAD_DRAFT_KEY, null);
}

export function persistUploadDraft(draft: UploadDraftInput | null): void {
  if (!draft) {
    try {
      window.localStorage.removeItem(UPLOAD_DRAFT_KEY);
    } catch {
      /* ignore */
    }
    return;
  }
  safeWriteJson(UPLOAD_DRAFT_KEY, draft);
}
