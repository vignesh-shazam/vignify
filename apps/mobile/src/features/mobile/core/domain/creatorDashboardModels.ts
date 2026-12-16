export type CreatorOnboardingStatus =
  | "not_applied"
  | "pending_review"
  | "approved"
  | "action_required";

export type CreatorContentStatus =
  | "draft"
  | "pending"
  | "published"
  | "rejected";

export type CreatorUploadCategory =
  | "Wallpaper"
  | "Theme"
  | "Icons"
  | "Ringtone"
  | "Widget"
  | "Live Wallpaper"
  | "Controls";

export type CreatorOnboardingInput = {
  displayName: string;
  bio: string;
  specialties: readonly CreatorUploadCategory[];
  portfolioUrl: string;
  acceptedTerms: boolean;
};

export type CreatorOnboardingProfile = CreatorOnboardingInput & {
  status: CreatorOnboardingStatus;
  appliedAt?: string;
  reviewedAt?: string;
  reviewNote?: string;
};

export type CreatorSubmissionRecord = {
  id: string;
  sourceTable: "wallpapers" | "content_items" | "local";
  category: CreatorUploadCategory;
  categorySlug: string;
  title: string;
  description: string;
  style: string;
  resolution?: string;
  tags: readonly string[];
  imageUrl: string;
  fileName?: string;
  fileSizeBytes?: number;
  isFree: boolean;
  priceInr: number;
  status: CreatorContentStatus;
  rejectionReason?: string | null;
  downloadsCount: number;
  viewsCount: number;
  likesCount: number;
  createdAt: string;
  updatedAt: string;
};

export type CreatorContentSubmissionInput = {
  category: CreatorUploadCategory;
  title: string;
  description: string;
  style: string;
  tags: readonly string[];
  isFree: boolean;
  priceInr: number;
  fileName?: string;
  fileType?: string;
  fileSizeBytes?: number;
  requireFile?: boolean;
};

export type CreatorContentEditInput = {
  title: string;
  description: string;
  style: string;
  isFree: boolean;
  priceInr: number;
};

export type CreatorContentFilterOptions = {
  status: "all" | CreatorContentStatus;
  category: "All" | CreatorUploadCategory;
  query: string;
  sort: "newest" | "downloads" | "views" | "likes";
};

export type AnalyticsPeriodFilter = "7d" | "30d" | "90d" | "all";

export type CategoryPerformanceRow = {
  category: CreatorUploadCategory;
  itemsCount: number;
  views: number;
  downloads: number;
  likes: number;
};

export type ContentPerformanceMetrics = {
  totalItems: number;
  publishedItems: number;
  totalViews: number;
  totalDownloads: number;
  totalLikes: number;
  conversionRatePct: number;
  estimatedGrossSalesInr: number;
  categoryBreakdown: CategoryPerformanceRow[];
  topItems: CreatorSubmissionRecord[];
};

export type PayoutMethodType = "upi" | "bank_transfer";

export type PayoutVerificationStatus =
  | "unverified"
  | "pending_verification"
  | "verified"
  | "reverification_required";

export type PayoutAccountInput = {
  method: PayoutMethodType;
  holderName: string;
  upiId: string;
  bankName: string;
  accountNumber: string;
  ifscCode: string;
  panLast4: string;
};

export type PayoutBeneficiaryRecord = PayoutAccountInput & {
  verificationStatus: PayoutVerificationStatus;
  updatedAt: string;
  maskedAccountSummary: string;
  verificationNote?: string;
};

export type LedgerTransactionType =
  | "sale"
  | "withdrawal"
  | "refund_adjustment"
  | "commission_fee";

export type LedgerTransactionStatus = "completed" | "pending" | "failed";

export type CreatorLedgerTransaction = {
  id: string;
  referenceId: string;
  idempotencyKey?: string;
  type: LedgerTransactionType;
  status: LedgerTransactionStatus;
  title: string;
  assetId?: string;
  grossAmountInr: number;
  commissionInr: number;
  netAmountInr: number;
  destinationMasked?: string;
  createdAt: string;
  calculatedBy: "server_ledger";
};

export type EarningsSummary = {
  grossSalesInr: number;
  refundsInr: number;
  platformCommissionInr: number;
  creatorNetShareInr: number;
  pendingBalanceInr: number;
  availableBalanceInr: number;
  withdrawnTotalInr: number;
  revenueSplitLabel: string;
};

export const CREATOR_UPLOAD_CATEGORIES: readonly CreatorUploadCategory[] = [
  "Wallpaper",
  "Theme",
  "Icons",
  "Ringtone",
  "Widget",
  "Live Wallpaper",
  "Controls",
];

export const CREATOR_REVENUE_SHARE_PCT = 70;
export const PLATFORM_COMMISSION_PCT = 30;
export const MIN_WITHDRAWAL_INR = 200;
export const MAX_WALLPAPER_UPLOAD_BYTES = 10 * 1024 * 1024;
export const MAX_PACK_UPLOAD_BYTES = 25 * 1024 * 1024;

const UPI_HANDLE_REGEX = /^[a-zA-Z0-9._-]{2,64}@[a-zA-Z0-9.-]{2,32}$/;
const IFSC_CODE_REGEX = /^[A-Z]{4}0[A-Z0-9]{6}$/;
const DIGITS_ONLY_REGEX = /^\d{9,18}$/;

export function mapUploadCategoryToSlug(
  category: CreatorUploadCategory,
): string {
  switch (category) {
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

export function mapSlugToUploadCategory(
  slug?: string | null,
): CreatorUploadCategory {
  const clean = (slug ?? "").trim().toLowerCase();
  if (clean === "themes") return "Theme";
  if (clean === "icon-packs" || clean === "icons") return "Icons";
  if (clean === "ringtones") return "Ringtone";
  if (clean === "widgets") return "Widget";
  if (clean === "live-wallpapers") return "Live Wallpaper";
  if (clean === "controls") return "Controls";
  return "Wallpaper";
}

export function validateCreatorOnboardingInput(
  input: CreatorOnboardingInput,
): { valid: boolean; error?: string } {
  const name = input.displayName.trim();
  if (name.length < 2 || name.length > 50) {
    return {
      valid: false,
      error: "Creator display name must be between 2 and 50 characters.",
    };
  }
  const bio = input.bio.trim();
  if (bio.length < 10 || bio.length > 400) {
    return {
      valid: false,
      error: "Creator bio must be between 10 and 400 characters.",
    };
  }
  if (input.specialties.length === 0) {
    return {
      valid: false,
      error: "Select at least one customization specialty.",
    };
  }
  const portfolio = input.portfolioUrl.trim();
  if (
    portfolio.length > 0 &&
    !/^https?:\/\/\S+\.\S+/i.test(portfolio)
  ) {
    return {
      valid: false,
      error: "Portfolio link must start with https:// or http://.",
    };
  }
  if (!input.acceptedTerms) {
    return {
      valid: false,
      error: "Please accept Vignify Creator & Content Originality guidelines.",
    };
  }
  return { valid: true };
}

export function validateCreatorContentSubmission(
  input: CreatorContentSubmissionInput,
): { valid: boolean; error?: string } {
  const title = input.title.trim();
  if (title.length < 2 || title.length > 80) {
    return {
      valid: false,
      error: "Title must be between 2 and 80 characters.",
    };
  }
  const description = input.description.trim();
  if (description.length > 500) {
    return {
      valid: false,
      error: "Description cannot exceed 500 characters.",
    };
  }
  if (input.tags.length > 10) {
    return {
      valid: false,
      error: "Select up to 10 tags maximum.",
    };
  }
  if (!input.isFree) {
    if (
      !Number.isFinite(input.priceInr) ||
      input.priceInr < 9 ||
      input.priceInr > 9999
    ) {
      return {
        valid: false,
        error: "Premium pricing must be between ₹9 and ₹9,999.",
      };
    }
  }
  if (input.requireFile && !input.fileName) {
    return {
      valid: false,
      error: `Attach a ${input.category.toLowerCase()} asset file before submitting.`,
    };
  }
  if (input.fileSizeBytes !== undefined && input.fileSizeBytes > 0) {
    const limit =
      input.category === "Wallpaper"
        ? MAX_WALLPAPER_UPLOAD_BYTES
        : MAX_PACK_UPLOAD_BYTES;
    if (input.fileSizeBytes > limit) {
      const limitMb = Math.round(limit / (1024 * 1024));
      return {
        valid: false,
        error: `Selected file exceeds the ${limitMb} MB limit for ${input.category}.`,
      };
    }
  }
  return { valid: true };
}

export function validateCreatorContentEdit(
  input: CreatorContentEditInput,
): { valid: boolean; error?: string } {
  const title = input.title.trim();
  if (title.length < 2 || title.length > 80) {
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
    if (
      !Number.isFinite(input.priceInr) ||
      input.priceInr < 9 ||
      input.priceInr > 9999
    ) {
      return {
        valid: false,
        error: "Premium pricing must be between ₹9 and ₹9,999.",
      };
    }
  }
  return { valid: true };
}

export function filterCreatorSubmissions(
  items: readonly CreatorSubmissionRecord[],
  options: CreatorContentFilterOptions,
): CreatorSubmissionRecord[] {
  const q = options.query.trim().toLowerCase();

  const filtered = items.filter((item) => {
    if (options.status !== "all" && item.status !== options.status) return false;
    if (options.category !== "All" && item.category !== options.category) {
      return false;
    }
    if (q) {
      const fields = [
        item.title,
        item.description,
        item.category,
        item.style,
        ...item.tags,
      ];
      if (!fields.some((f) => f.toLowerCase().includes(q))) {
        return false;
      }
    }
    return true;
  });

  return [...filtered].sort((a, b) => {
    switch (options.sort) {
      case "downloads":
        return b.downloadsCount - a.downloadsCount;
      case "views":
        return b.viewsCount - a.viewsCount;
      case "likes":
        return b.likesCount - a.likesCount;
      default:
        return (
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime()
        );
    }
  });
}

function isWithinPeriod(
  iso: string,
  period: AnalyticsPeriodFilter,
  nowMs: number,
): boolean {
  if (period === "all") return true;
  const ts = new Date(iso).getTime();
  if (Number.isNaN(ts)) return false;
  const days = period === "7d" ? 7 : period === "30d" ? 30 : 90;
  return nowMs - ts <= days * 24 * 60 * 60 * 1000;
}

export function computeContentPerformanceMetrics(
  items: readonly CreatorSubmissionRecord[],
  period: AnalyticsPeriodFilter = "30d",
  nowMs: number = Date.now(),
): ContentPerformanceMetrics {
  const scoped = items.filter((i) => isWithinPeriod(i.createdAt, period, nowMs));
  const categoryMap = new Map<CreatorUploadCategory, CategoryPerformanceRow>();

  let totalViews = 0;
  let totalDownloads = 0;
  let totalLikes = 0;
  let publishedItems = 0;
  let estimatedGrossSalesInr = 0;

  for (const item of scoped) {
    totalViews += Math.max(0, item.viewsCount);
    totalDownloads += Math.max(0, item.downloadsCount);
    totalLikes += Math.max(0, item.likesCount);
    if (item.status === "published") publishedItems += 1;
    if (!item.isFree && item.priceInr > 0) {
      estimatedGrossSalesInr += item.priceInr * Math.max(0, item.downloadsCount);
    }

    const existing = categoryMap.get(item.category) ?? {
      category: item.category,
      itemsCount: 0,
      views: 0,
      downloads: 0,
      likes: 0,
    };
    existing.itemsCount += 1;
    existing.views += Math.max(0, item.viewsCount);
    existing.downloads += Math.max(0, item.downloadsCount);
    existing.likes += Math.max(0, item.likesCount);
    categoryMap.set(item.category, existing);
  }

  const conversionRatePct =
    totalViews > 0
      ? Math.round((totalDownloads / totalViews) * 1000) / 10
      : 0;

  const categoryBreakdown = Array.from(categoryMap.values()).sort(
    (a, b) => b.downloads - a.downloads || b.views - a.views,
  );

  const topItems = [...scoped]
    .sort((a, b) => b.downloadsCount - a.downloadsCount || b.viewsCount - a.viewsCount)
    .slice(0, 5);

  return {
    totalItems: scoped.length,
    publishedItems,
    totalViews,
    totalDownloads,
    totalLikes,
    conversionRatePct,
    estimatedGrossSalesInr,
    categoryBreakdown,
    topItems,
  };
}

export function summarizeEarningsLedger(
  transactions: readonly CreatorLedgerTransaction[],
  period: AnalyticsPeriodFilter = "all",
  nowMs: number = Date.now(),
): EarningsSummary {
  const scoped = transactions.filter((t) =>
    isWithinPeriod(t.createdAt, period, nowMs),
  );

  let grossSalesInr = 0;
  let refundsInr = 0;
  let platformCommissionInr = 0;
  let creatorNetShareInr = 0;

  for (const tx of scoped) {
    if (tx.type === "sale" && tx.status === "completed") {
      grossSalesInr += Math.max(0, tx.grossAmountInr);
      platformCommissionInr += Math.max(0, tx.commissionInr);
      creatorNetShareInr += Math.max(0, tx.netAmountInr);
    } else if (tx.type === "refund_adjustment") {
      refundsInr += Math.abs(tx.grossAmountInr);
    }
  }

  let totalNetLifetime = 0;
  let pendingSaleNet = 0;
  let withdrawnCompleted = 0;
  let withdrawnPending = 0;

  for (const tx of transactions) {
    if (tx.type === "sale") {
      if (tx.status === "completed") totalNetLifetime += Math.max(0, tx.netAmountInr);
      else if (tx.status === "pending") pendingSaleNet += Math.max(0, tx.netAmountInr);
    } else if (tx.type === "refund_adjustment" && tx.status === "completed") {
      totalNetLifetime -= Math.abs(tx.netAmountInr);
    } else if (tx.type === "withdrawal") {
      if (tx.status === "completed") withdrawnCompleted += Math.abs(tx.netAmountInr);
      else if (tx.status === "pending") withdrawnPending += Math.abs(tx.netAmountInr);
    }
  }

  const availableBalanceInr = Math.max(
    0,
    totalNetLifetime - withdrawnCompleted - withdrawnPending,
  );
  const pendingBalanceInr = Math.max(0, pendingSaleNet + withdrawnPending);

  return {
    grossSalesInr,
    refundsInr,
    platformCommissionInr,
    creatorNetShareInr,
    pendingBalanceInr,
    availableBalanceInr,
    withdrawnTotalInr: withdrawnCompleted,
    revenueSplitLabel: `${CREATOR_REVENUE_SHARE_PCT}% Creator / ${PLATFORM_COMMISSION_PCT}% Platform`,
  };
}

export function maskSensitiveValue(
  rawValue: string,
  visibleTail = 4,
): string {
  const clean = rawValue.trim();
  if (!clean) return "";
  if (clean.includes("@")) {
    const [local, domain] = clean.split("@");
    const visible = local.slice(0, Math.min(2, local.length));
    return `${visible}***@${domain}`;
  }
  if (clean.length <= visibleTail) return "•".repeat(clean.length);
  return `${"•".repeat(Math.max(4, clean.length - visibleTail))} ${clean.slice(-visibleTail)}`;
}

export function validatePayoutAccountInput(
  input: PayoutAccountInput,
): { valid: boolean; error?: string; maskedSummary: string } {
  const holder = input.holderName.trim();
  if (holder.length < 3 || holder.length > 80) {
    return {
      valid: false,
      error: "Account holder name must be between 3 and 80 characters.",
      maskedSummary: "",
    };
  }

  const pan = input.panLast4.trim().toUpperCase();
  if (pan.length > 0 && !/^[A-Z0-9]{4}$/.test(pan)) {
    return {
      valid: false,
      error: "Tax ID last 4 characters must be 4 alphanumeric characters.",
      maskedSummary: "",
    };
  }

  if (input.method === "upi") {
    const upi = input.upiId.trim();
    if (!UPI_HANDLE_REGEX.test(upi)) {
      return {
        valid: false,
        error: "Enter a valid UPI ID (e.g., name@okaxis).",
        maskedSummary: "",
      };
    }
    return {
      valid: true,
      maskedSummary: `UPI ${maskSensitiveValue(upi)}`,
    };
  }

  const bank = input.bankName.trim();
  const acc = input.accountNumber.replace(/\s+/g, "");
  const ifsc = input.ifscCode.trim().toUpperCase();

  if (bank.length < 2 || bank.length > 60) {
    return {
      valid: false,
      error: "Enter a valid bank name.",
      maskedSummary: "",
    };
  }
  if (!DIGITS_ONLY_REGEX.test(acc)) {
    return {
      valid: false,
      error: "Bank account number must contain 9 to 18 digits.",
      maskedSummary: "",
    };
  }
  if (!IFSC_CODE_REGEX.test(ifsc)) {
    return {
      valid: false,
      error: "IFSC code must be 11 characters (e.g., HDFC0001234).",
      maskedSummary: "",
    };
  }

  return {
    valid: true,
    maskedSummary: `${bank} (${maskSensitiveValue(acc)})`,
  };
}

export function validateWithdrawalRequestInput(params: {
  amountInr: number;
  availableBalanceInr: number;
  accountStatus: PayoutVerificationStatus;
  idempotencyKey: string;
}): { valid: boolean; error?: string } {
  if (params.accountStatus !== "verified") {
    return {
      valid: false,
      error:
        "Complete and verify your payout beneficiary account before requesting a withdrawal.",
    };
  }
  if (!params.idempotencyKey.trim()) {
    return {
      valid: false,
      error: "Missing idempotency reference for withdrawal submission.",
    };
  }
  if (!Number.isFinite(params.amountInr) || params.amountInr < MIN_WITHDRAWAL_INR) {
    return {
      valid: false,
      error: `Minimum withdrawal amount is ₹${MIN_WITHDRAWAL_INR}.`,
    };
  }
  if (params.amountInr > params.availableBalanceInr) {
    return {
      valid: false,
      error: `Requested ₹${params.amountInr} exceeds available balance ₹${params.availableBalanceInr}.`,
    };
  }
  return { valid: true };
}

export function createWithdrawalIdempotencyKey(userId?: string | null): string {
  const prefix = (userId ?? "creator").slice(0, 8);
  return `wd-${prefix}-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
}
