import type { DiscoveryItem } from "./discoveryModels.ts";

export type OwnedAssetCategory =
  | "All"
  | "Wallpaper"
  | "Theme"
  | "Icons"
  | "Ringtone"
  | "Widget"
  | "Live Wallpaper"
  | "Controls";

export type OwnershipSource = "uploaded" | "purchased";

export type PurchaseEntitlementStatus =
  | "paid"
  | "refunded"
  | "revoked"
  | "pending";

export type UnifiedOwnedAsset = {
  id: string;
  assetType: Exclude<OwnedAssetCategory, "All">;
  categorySlug: string;
  title: string;
  subtitle: string;
  imageUrl: string;
  source: OwnershipSource;
  entitlementStatus: PurchaseEntitlementStatus;
  isActionable: boolean;
  priceInr: number;
  orderId?: string;
  createdAt: string;
  isDownloaded: boolean;
  downloadLocation?: string;
  likesCount: number;
  downloadsCount: number;
  creatorHandle?: string;
  discoveryItem?: DiscoveryItem;
};

export type PurchaseTransactionRecord = {
  orderId: string;
  assetId: string;
  assetType: Exclude<OwnedAssetCategory, "All">;
  categorySlug: string;
  title: string;
  imageUrl: string;
  amountInr: number;
  status: PurchaseEntitlementStatus;
  paymentMethodLabel: string;
  purchasedAt: string;
  updatedAt: string;
};

export type UserCollectionFolder = {
  id: string;
  title: string;
  description: string;
  isPublic: boolean;
  itemIds: readonly string[];
  createdAt: string;
  updatedAt: string;
};

export type OwnedLibraryFilterOptions = {
  source: "all" | OwnershipSource;
  assetType: OwnedAssetCategory;
  query: string;
  includeRevoked: boolean;
};

export type UploadDraftInput = {
  title: string;
  category: Exclude<OwnedAssetCategory, "All">;
  description: string;
  isFree: boolean;
  priceInr: number;
};

export const OWNED_ASSET_CATEGORY_OPTIONS: readonly OwnedAssetCategory[] = [
  "All",
  "Wallpaper",
  "Theme",
  "Icons",
  "Ringtone",
  "Widget",
  "Live Wallpaper",
  "Controls",
];

export function mapCategorySlugToAssetType(
  slug?: string | null,
): Exclude<OwnedAssetCategory, "All"> {
  const clean = (slug ?? "").trim().toLowerCase();
  if (clean === "themes") return "Theme";
  if (clean === "icon-packs" || clean === "icons") return "Icons";
  if (clean === "ringtones") return "Ringtone";
  if (clean === "widgets") return "Widget";
  if (clean === "live-wallpapers") return "Live Wallpaper";
  if (clean === "controls") return "Controls";
  return "Wallpaper";
}

export function mapAssetTypeToCategorySlug(
  assetType: Exclude<OwnedAssetCategory, "All">,
): string {
  switch (assetType) {
    case "Theme":
      return "themes";
    case "Icons":
      return "icon-packs";
    case "Ringtone":
      return "ringtones";
    case "Widget":
      return "widgets";
    case "Live Wallpaper":
      return "live-wallpapers";
    case "Controls":
      return "controls";
    default:
      return "wallpapers";
  }
}

export function formatInrCurrency(amount: number): string {
  if (!Number.isFinite(amount) || amount <= 0) return "Free";
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function canPerformOwnedAssetAction(
  asset: Pick<UnifiedOwnedAsset, "source" | "entitlementStatus">,
): { allowed: boolean; reason: string } {
  if (asset.source === "uploaded") {
    return {
      allowed: true,
      reason: "Creator ownership verified.",
    };
  }
  switch (asset.entitlementStatus) {
    case "paid":
      return {
        allowed: true,
        reason: "Verified paid entitlement.",
      };
    case "refunded":
      return {
        allowed: false,
        reason: "Access disabled because this order was refunded.",
      };
    case "revoked":
      return {
        allowed: false,
        reason: "Entitlement revoked by issuer or moderation.",
      };
    default:
      return {
        allowed: false,
        reason: "Waiting for payment settlement confirmation.",
      };
  }
}

/**
 * Merges creator uploads and verified/historical purchases, deduplicating by asset ID
 * (keeping creator ownership priority) and computing actionable entitlements.
 */
export function deduplicateAndMergeOwnedAssets(
  uploaded: readonly UnifiedOwnedAsset[],
  purchased: readonly UnifiedOwnedAsset[],
  downloadedMap: ReadonlyMap<string, string>,
): UnifiedOwnedAsset[] {
  const byId = new Map<string, UnifiedOwnedAsset>();

  for (const item of uploaded) {
    const dlLoc = downloadedMap.get(item.id);
    const merged: UnifiedOwnedAsset = {
      ...item,
      source: "uploaded",
      entitlementStatus: "paid",
      isActionable: true,
      isDownloaded: item.isDownloaded || Boolean(dlLoc),
      downloadLocation: item.downloadLocation || dlLoc,
    };
    byId.set(item.id, merged);
  }

  for (const item of purchased) {
    if (byId.has(item.id)) {
      continue;
    }
    const actionCheck = canPerformOwnedAssetAction({
      source: "purchased",
      entitlementStatus: item.entitlementStatus,
    });
    const dlLoc = downloadedMap.get(item.id);
    byId.set(item.id, {
      ...item,
      source: "purchased",
      isActionable: actionCheck.allowed,
      isDownloaded: actionCheck.allowed && (item.isDownloaded || Boolean(dlLoc)),
      downloadLocation: actionCheck.allowed
        ? item.downloadLocation || dlLoc
        : undefined,
    });
  }

  return Array.from(byId.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export function filterOwnedAssets(
  items: readonly UnifiedOwnedAsset[],
  options: OwnedLibraryFilterOptions,
): UnifiedOwnedAsset[] {
  const q = options.query.trim().toLowerCase();

  return items.filter((item) => {
    if (!options.includeRevoked && !item.isActionable) {
      return false;
    }
    if (options.source !== "all" && item.source !== options.source) {
      return false;
    }
    if (
      options.assetType !== "All" &&
      item.assetType !== options.assetType
    ) {
      return false;
    }
    if (q) {
      const fields = [
        item.title,
        item.subtitle,
        item.assetType,
        item.source,
        item.creatorHandle ?? "",
      ];
      if (!fields.some((f) => f.toLowerCase().includes(q))) {
        return false;
      }
    }
    return true;
  });
}

export function validateCollectionFolderInput(input: {
  title: string;
  description: string;
}): {
  valid: boolean;
  error?: string;
  cleanTitle: string;
  cleanDescription: string;
} {
  const cleanTitle = input.title.trim();
  const cleanDescription = input.description.trim();

  if (!cleanTitle || cleanTitle.length > 80) {
    return {
      valid: false,
      error: "Collection title must be between 1 and 80 characters.",
      cleanTitle,
      cleanDescription,
    };
  }
  if (cleanDescription.length > 400) {
    return {
      valid: false,
      error: "Description cannot exceed 400 characters.",
      cleanTitle,
      cleanDescription,
    };
  }
  return { valid: true, cleanTitle, cleanDescription };
}

export function validateUploadDraftInput(
  input: UploadDraftInput,
): { valid: boolean; error?: string } {
  const cleanTitle = input.title.trim();
  if (cleanTitle.length < 2 || cleanTitle.length > 80) {
    return {
      valid: false,
      error: "Title must be between 2 and 80 characters.",
    };
  }
  if (input.description.trim().length > 500) {
    return {
      valid: false,
      error: "Description cannot exceed 500 characters.",
    };
  }
  if (!input.isFree) {
    if (!Number.isFinite(input.priceInr) || input.priceInr < 9 || input.priceInr > 9999) {
      return {
        valid: false,
        error: "Paid creations must be priced between ₹9 and ₹9,999.",
      };
    }
  }
  return { valid: true };
}
