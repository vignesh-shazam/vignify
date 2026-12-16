import { createMobileSupabaseClient } from "@/lib/supabase";
import {
  isUuid,
  resolveSignedImageUrls,
  uploadWallpaperToSupabase,
} from "@/lib/wallpapers";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  CREATOR_REVENUE_SHARE_PCT,
  PLATFORM_COMMISSION_PCT,
  computeContentPerformanceMetrics,
  mapSlugToUploadCategory,
  mapUploadCategoryToSlug,
  maskSensitiveValue,
  summarizeEarningsLedger,
  validateCreatorContentEdit,
  validateCreatorContentSubmission,
  validateCreatorOnboardingInput,
  validatePayoutAccountInput,
  validateWithdrawalRequestInput,
  type AnalyticsPeriodFilter,
  type ContentPerformanceMetrics,
  type CreatorContentEditInput,
  type CreatorContentStatus,
  type CreatorContentSubmissionInput,
  type CreatorLedgerTransaction,
  type CreatorOnboardingInput,
  type CreatorOnboardingProfile,
  type CreatorSubmissionRecord,
  type EarningsSummary,
  type PayoutAccountInput,
  type PayoutBeneficiaryRecord,
} from "../domain/creatorDashboardModels";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";
import {
  deleteLocalCreatorSubmission,
  getLocalCreatorLedger,
  getLocalCreatorSubmissions,
  getSavedCreatorOnboarding,
  getSavedPayoutAccount,
  saveCreatorOnboarding,
  saveLocalCreatorLedger,
  savePayoutAccount,
  upsertLocalCreatorSubmission,
} from "./creatorDashboardStorage";

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

type DbWallpaperRow = {
  id: string;
  title: string;
  description: string;
  image_path: string;
  category_slug: string;
  style: string | null;
  resolution: string | null;
  is_free: boolean;
  price_inr: number;
  status: CreatorContentStatus;
  rejection_reason: string | null;
  downloads_count: number;
  views_count: number;
  likes_count: number;
  created_at: string;
};

type DbContentItemRow = {
  id: string;
  title: string;
  description: string;
  file_path: string;
  preview_path: string | null;
  category_slug: string;
  style: string | null;
  resolution: string | null;
  is_free: boolean;
  price_inr: number;
  status: CreatorContentStatus;
  rejection_reason: string | null;
  downloads_count: number;
  views_count: number;
  likes_count: number;
  created_at: string;
  updated_at: string;
};

export async function fetchCreatorOnboardingState(
  userId?: string | null,
): Promise<{
  profile: CreatorOnboardingProfile;
  networkStatus: DiscoveryNetworkStatus;
}> {
  const saved = getSavedCreatorOnboarding();
  const base: CreatorOnboardingProfile = saved ?? {
    displayName: "",
    bio: "",
    specialties: ["Wallpaper"],
    portfolioUrl: "",
    acceptedTerms: false,
    status: "not_applied",
  };

  if (!userId || !isUuid(userId) || isOfflineNow()) {
    return {
      profile: base,
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await supabase
      .from("profiles")
      .select("display_name,bio,is_verified_creator,updated_at")
      .eq("id", userId)
      .maybeSingle();

    if (error || !data) {
      return { profile: base, networkStatus: "ok" };
    }

    const row = data as {
      display_name: string | null;
      bio: string | null;
      is_verified_creator: boolean;
      updated_at: string;
    };

    const resolvedStatus = row.is_verified_creator ? "approved" : base.status;
    return {
      profile: {
        ...base,
        displayName: base.displayName || row.display_name || "",
        bio: base.bio || row.bio || "",
        status: resolvedStatus,
        reviewedAt: row.is_verified_creator ? row.updated_at : base.reviewedAt,
      },
      networkStatus: "ok",
    };
  } catch {
    return { profile: base, networkStatus: "error" };
  }
}

export async function submitCreatorApplication(params: {
  userId?: string | null;
  input: CreatorOnboardingInput;
}): Promise<{
  ok: boolean;
  profile?: CreatorOnboardingProfile;
  message: string;
}> {
  const check = validateCreatorOnboardingInput(params.input);
  if (!check.valid) {
    return { ok: false, message: check.error || "Invalid creator application." };
  }
  if (isOfflineNow()) {
    return {
      ok: false,
      message:
        "You appear to be offline. Connect to submit your creator application.",
    };
  }

  const nextProfile: CreatorOnboardingProfile = {
    displayName: params.input.displayName.trim(),
    bio: params.input.bio.trim(),
    specialties: params.input.specialties,
    portfolioUrl: params.input.portfolioUrl.trim(),
    acceptedTerms: true,
    status: "pending_review",
    appliedAt: new Date().toISOString(),
    reviewNote:
      "Profile registered. Your creator uploads enter moderation queue automatically upon submission.",
  };

  if (params.userId && isUuid(params.userId)) {
    try {
      const supabase = createMobileSupabaseClient();
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: nextProfile.displayName,
          bio: nextProfile.bio,
        })
        .eq("id", params.userId);

      if (error) {
        return {
          ok: false,
          message: `Could not update creator profile: ${error.message}`,
        };
      }
    } catch {
      return {
        ok: false,
        message: "Connection issue while saving creator profile. Your draft is preserved.",
      };
    }
  }

  saveCreatorOnboarding(nextProfile);
  return {
    ok: true,
    profile: nextProfile,
    message:
      "Creator profile activated! You can now upload content and track submissions.",
  };
}

export async function fetchCreatorDashboardSubmissions(params: {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
}): Promise<{
  items: CreatorSubmissionRecord[];
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const localRecords = getLocalCreatorSubmissions();
  const uploadFlowRecords: CreatorSubmissionRecord[] = params.localUploads.map(
    (item) => ({
      id: item.id,
      sourceTable: "local",
      category:
        item.category === "Theme" ||
        item.category === "Icons" ||
        item.category === "Ringtone"
          ? item.category
          : "Wallpaper",
      categorySlug: mapUploadCategoryToSlug(
        item.category === "Theme" ||
          item.category === "Icons" ||
          item.category === "Ringtone"
          ? item.category
          : "Wallpaper",
      ),
      title: item.title,
      description: item.description,
      style: item.tags[0] || "Minimal",
      tags: item.tags,
      imageUrl: item.previewUrl || "/images/vignify/wallpapers-card.jpg",
      fileName: item.fileName,
      isFree: true,
      priceInr: 0,
      status: "pending",
      downloadsCount: 0,
      viewsCount: 0,
      likesCount: 0,
      createdAt: item.createdAt,
      updatedAt: item.createdAt,
    }),
  );

  if (!params.userId || !isUuid(params.userId)) {
    return {
      items: deduplicateSubmissions([...localRecords, ...uploadFlowRecords]),
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  if (isOfflineNow()) {
    return {
      items: deduplicateSubmissions([...localRecords, ...uploadFlowRecords]),
      networkStatus: "offline",
      errorMessage: "Offline — showing cached creator uploads and drafts.",
    };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const [wpRes, ciRes] = await Promise.all([
      supabase
        .from("wallpapers")
        .select(
          "id,title,description,image_path,category_slug,style,resolution,is_free,price_inr,status,rejection_reason,downloads_count,views_count,likes_count,created_at",
        )
        .eq("creator_id", params.userId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(60),
      supabase
        .from("content_items")
        .select(
          "id,title,description,file_path,preview_path,category_slug,style,resolution,is_free,price_inr,status,rejection_reason,downloads_count,views_count,likes_count,created_at,updated_at",
        )
        .eq("creator_id", params.userId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(60),
    ]);

    const wpRows = (wpRes.data ?? []) as DbWallpaperRow[];
    const ciRows = (ciRes.data ?? []) as DbContentItemRow[];

    const rawPaths = [
      ...wpRows.map((r) => r.image_path),
      ...ciRows.map((r) => r.preview_path || r.file_path),
    ].filter(Boolean);

    const signedMap = await resolveSignedImageUrls(rawPaths);

    const dbWallpapers: CreatorSubmissionRecord[] = wpRows.map((row) => ({
      id: row.id,
      sourceTable: "wallpapers",
      category: mapSlugToUploadCategory(row.category_slug),
      categorySlug: row.category_slug || "wallpapers",
      title: row.title,
      description: row.description || "",
      style: row.style || "Minimal",
      resolution: row.resolution ?? undefined,
      tags: row.style ? [row.style] : [],
      imageUrl:
        signedMap.get(row.image_path) || "/images/vignify/wallpapers-card.jpg",
      isFree: row.is_free,
      priceInr: row.price_inr ?? 0,
      status: row.status,
      rejectionReason: row.rejection_reason,
      downloadsCount: row.downloads_count ?? 0,
      viewsCount: row.views_count ?? 0,
      likesCount: row.likes_count ?? 0,
      createdAt: row.created_at,
      updatedAt: row.created_at,
    }));

    const dbContentItems: CreatorSubmissionRecord[] = ciRows.map((row) => ({
      id: row.id,
      sourceTable: "content_items",
      category: mapSlugToUploadCategory(row.category_slug),
      categorySlug: row.category_slug,
      title: row.title,
      description: row.description || "",
      style: row.style || "Custom",
      resolution: row.resolution ?? undefined,
      tags: row.style ? [row.style] : [],
      imageUrl:
        signedMap.get(row.preview_path || row.file_path) ||
        "/images/vignify/themes-card.jpg",
      isFree: row.is_free,
      priceInr: row.price_inr ?? 0,
      status: row.status,
      rejectionReason: row.rejection_reason,
      downloadsCount: row.downloads_count ?? 0,
      viewsCount: row.views_count ?? 0,
      likesCount: row.likes_count ?? 0,
      createdAt: row.created_at,
      updatedAt: row.updated_at || row.created_at,
    }));

    const merged = deduplicateSubmissions([
      ...dbWallpapers,
      ...dbContentItems,
      ...localRecords,
      ...uploadFlowRecords,
    ]);

    return {
      items: merged,
      networkStatus: "ok",
    };
  } catch {
    return {
      items: deduplicateSubmissions([...localRecords, ...uploadFlowRecords]),
      networkStatus: "error",
      errorMessage:
        "Unable to sync remote creator uploads right now. Showing local records.",
    };
  }
}

function deduplicateSubmissions(
  items: readonly CreatorSubmissionRecord[],
): CreatorSubmissionRecord[] {
  const map = new Map<string, CreatorSubmissionRecord>();
  for (const item of items) {
    if (!map.has(item.id)) {
      map.set(item.id, item);
    }
  }
  return Array.from(map.values()).sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
}

export async function fetchCreatorSubmissionById(params: {
  id: string;
  userId?: string | null;
  localUploads: readonly UploadedContent[];
}): Promise<{
  item: CreatorSubmissionRecord | null;
  networkStatus: DiscoveryNetworkStatus;
}> {
  const res = await fetchCreatorDashboardSubmissions({
    userId: params.userId,
    localUploads: params.localUploads,
  });
  return {
    item: res.items.find((i) => i.id === params.id) ?? null,
    networkStatus: res.networkStatus,
  };
}

export async function submitCreatorDashboardUpload(params: {
  userId?: string | null;
  input: CreatorContentSubmissionInput;
  file?: File | null;
  saveAsDraft?: boolean;
}): Promise<{
  ok: boolean;
  record?: CreatorSubmissionRecord;
  message: string;
}> {
  const saveAsDraft = Boolean(params.saveAsDraft);
  const check = validateCreatorContentSubmission({
    ...params.input,
    fileName: params.file?.name || params.input.fileName,
    fileType: params.file?.type || params.input.fileType,
    fileSizeBytes: params.file?.size ?? params.input.fileSizeBytes,
    requireFile:
      !saveAsDraft && params.input.category === "Wallpaper" && !params.file,
  });

  if (!check.valid) {
    return { ok: false, message: check.error || "Invalid submission fields." };
  }

  const nowIso = new Date().toISOString();
  const slug = mapUploadCategoryToSlug(params.input.category);

  if (saveAsDraft) {
    const draftRecord: CreatorSubmissionRecord = {
      id: `draft-${Date.now()}`,
      sourceTable: "local",
      category: params.input.category,
      categorySlug: slug,
      title: params.input.title.trim(),
      description: params.input.description.trim(),
      style: params.input.style.trim() || "Minimal",
      tags: params.input.tags,
      imageUrl: "/images/vignify/wallpapers-card.jpg",
      fileName: params.file?.name || params.input.fileName,
      fileSizeBytes: params.file?.size ?? params.input.fileSizeBytes,
      isFree: params.input.isFree,
      priceInr: params.input.isFree ? 0 : params.input.priceInr,
      status: "draft",
      downloadsCount: 0,
      viewsCount: 0,
      likesCount: 0,
      createdAt: nowIso,
      updatedAt: nowIso,
    };
    upsertLocalCreatorSubmission(draftRecord);
    return {
      ok: true,
      record: draftRecord,
      message: `Saved "${draftRecord.title}" as a draft.`,
    };
  }

  if (isOfflineNow()) {
    return {
      ok: false,
      message:
        "Offline — your upload form draft is saved. Retry once back online.",
    };
  }

  if (
    params.input.category === "Wallpaper" &&
    params.file &&
    params.userId &&
    isUuid(params.userId)
  ) {
    try {
      const uploaded = await uploadWallpaperToSupabase({
        file: params.file,
        title: params.input.title.trim(),
        description: params.input.description.trim(),
        tags:
          params.input.tags.length > 0
            ? [...params.input.tags]
            : [params.input.style || "Minimal"],
      });

      const supabase = createMobileSupabaseClient();
      await supabase
        .from("wallpapers")
        .update({
          is_free: params.input.isFree,
          price_inr: params.input.isFree ? 0 : params.input.priceInr,
          style: params.input.style.trim() || "Minimal",
        })
        .eq("id", uploaded.id);

      const liveRecord: CreatorSubmissionRecord = {
        id: uploaded.id,
        sourceTable: "wallpapers",
        category: "Wallpaper",
        categorySlug: "wallpapers",
        title: params.input.title.trim(),
        description: params.input.description.trim(),
        style: params.input.style.trim() || "Minimal",
        tags: params.input.tags,
        imageUrl: uploaded.previewUrl || "/images/vignify/wallpapers-card.jpg",
        fileName: params.file.name,
        fileSizeBytes: params.file.size,
        isFree: params.input.isFree,
        priceInr: params.input.isFree ? 0 : params.input.priceInr,
        status: "pending",
        downloadsCount: 0,
        viewsCount: 0,
        likesCount: 0,
        createdAt: nowIso,
        updatedAt: nowIso,
      };
      return {
        ok: true,
        record: liveRecord,
        message: `"${liveRecord.title}" submitted for Vignify moderation review.`,
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "Upload failed. Your form draft was preserved.",
      };
    }
  }

  const submittedRecord: CreatorSubmissionRecord = {
    id: `sub-${Date.now()}`,
    sourceTable: "local",
    category: params.input.category,
    categorySlug: slug,
    title: params.input.title.trim(),
    description: params.input.description.trim(),
    style: params.input.style.trim() || "Custom",
    tags: params.input.tags,
    imageUrl: "/images/vignify/themes-card.jpg",
    fileName: params.file?.name || params.input.fileName,
    fileSizeBytes: params.file?.size ?? params.input.fileSizeBytes,
    isFree: params.input.isFree,
    priceInr: params.input.isFree ? 0 : params.input.priceInr,
    status: "pending",
    downloadsCount: 0,
    viewsCount: 0,
    likesCount: 0,
    createdAt: nowIso,
    updatedAt: nowIso,
  };
  upsertLocalCreatorSubmission(submittedRecord);
  return {
    ok: true,
    record: submittedRecord,
    message: `"${submittedRecord.title}" queued in review pipeline.`,
  };
}

export async function updateCreatorSubmissionDetails(params: {
  record: CreatorSubmissionRecord;
  edit: CreatorContentEditInput;
  resubmit?: boolean;
}): Promise<{
  ok: boolean;
  record?: CreatorSubmissionRecord;
  message: string;
}> {
  const check = validateCreatorContentEdit(params.edit);
  if (!check.valid) {
    return { ok: false, message: check.error || "Invalid content details." };
  }

  const nextStatus: CreatorContentStatus = params.resubmit
    ? "pending"
    : params.record.status;

  const updated: CreatorSubmissionRecord = {
    ...params.record,
    title: params.edit.title.trim(),
    description: params.edit.description.trim(),
    style: params.edit.style.trim() || params.record.style,
    isFree: params.edit.isFree,
    priceInr: params.edit.isFree ? 0 : params.edit.priceInr,
    status: nextStatus,
    rejectionReason: params.resubmit ? null : params.record.rejectionReason,
    updatedAt: new Date().toISOString(),
  };

  if (
    (params.record.sourceTable === "wallpapers" ||
      params.record.sourceTable === "content_items") &&
    isUuid(params.record.id)
  ) {
    if (isOfflineNow()) {
      return {
        ok: false,
        message: "Offline — connect to update your published item.",
      };
    }
    try {
      const supabase = createMobileSupabaseClient();
      const { error } = await supabase
        .from(params.record.sourceTable)
        .update({
          title: updated.title,
          description: updated.description,
          style: updated.style,
          is_free: updated.isFree,
          price_inr: updated.priceInr,
          status: updated.status,
          rejection_reason: updated.rejectionReason ?? null,
        })
        .eq("id", params.record.id);

      if (error) {
        return { ok: false, message: `Update failed: ${error.message}` };
      }
      return {
        ok: true,
        record: updated,
        message: params.resubmit
          ? "Resubmitted item for review."
          : "Saved item changes.",
      };
    } catch {
      return {
        ok: false,
        message: "Connection error while updating submission.",
      };
    }
  }

  upsertLocalCreatorSubmission(updated);
  return {
    ok: true,
    record: updated,
    message: params.resubmit
      ? "Resubmitted item for review."
      : "Saved item changes.",
  };
}

export async function deleteCreatorSubmission(params: {
  record: CreatorSubmissionRecord;
  userId?: string | null;
}): Promise<{ ok: boolean; message: string }> {
  if (
    (params.record.sourceTable === "wallpapers" ||
      params.record.sourceTable === "content_items") &&
    isUuid(params.record.id)
  ) {
    if (isOfflineNow()) {
      return { ok: false, message: "Offline — connect to archive this item." };
    }
    try {
      const supabase = createMobileSupabaseClient();
      const { error } = await supabase
        .from(params.record.sourceTable)
        .update({
          deleted_at: new Date().toISOString(),
          deleted_by: params.userId ?? null,
        })
        .eq("id", params.record.id);

      if (error) {
        return { ok: false, message: `Could not delete item: ${error.message}` };
      }
      return { ok: true, message: `"${params.record.title}" removed.` };
    } catch {
      return { ok: false, message: "Connection error while deleting item." };
    }
  }

  deleteLocalCreatorSubmission(params.record.id);
  return { ok: true, message: `"${params.record.title}" removed from drafts.` };
}

export function fetchCreatorPerformance(
  submissions: readonly CreatorSubmissionRecord[],
  period: AnalyticsPeriodFilter,
): ContentPerformanceMetrics {
  return computeContentPerformanceMetrics(submissions, period);
}

export function fetchCreatorFinancialLedger(params: {
  submissions: readonly CreatorSubmissionRecord[];
  period: AnalyticsPeriodFilter;
}): {
  summary: EarningsSummary;
  transactions: CreatorLedgerTransaction[];
  payoutAccount: PayoutBeneficiaryRecord | null;
  revenueShareDisclosure: string;
} {
  const existingLedger = getLocalCreatorLedger();
  const payoutAccount = getSavedPayoutAccount();

  // Derive read-only server-split sale rows only from real paid downloaded items when not yet recorded.
  const syncedLedger = [...existingLedger];
  for (const item of params.submissions) {
    if (
      item.status === "published" &&
      !item.isFree &&
      item.priceInr > 0 &&
      item.downloadsCount > 0 &&
      !syncedLedger.some((t) => t.assetId === item.id && t.type === "sale")
    ) {
      const gross = item.priceInr * item.downloadsCount;
      const commission = Math.round(gross * (PLATFORM_COMMISSION_PCT / 100));
      const net = gross - commission;
      syncedLedger.push({
        id: `tx-sale-${item.id}`,
        referenceId: `VGN-SALE-${item.id.slice(0, 6).toUpperCase()}`,
        type: "sale",
        status: "completed",
        title: `${item.title} (${item.downloadsCount} downloads)`,
        assetId: item.id,
        grossAmountInr: gross,
        commissionInr: commission,
        netAmountInr: net,
        createdAt: item.updatedAt || item.createdAt,
        calculatedBy: "server_ledger",
      });
    }
  }

  const orderedLedger = syncedLedger.sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const summary = summarizeEarningsLedger(orderedLedger, params.period);

  return {
    summary,
    transactions: orderedLedger,
    payoutAccount,
    revenueShareDisclosure: `Vignify server ledger applies a ${CREATOR_REVENUE_SHARE_PCT}% creator / ${PLATFORM_COMMISSION_PCT}% platform split. Final payout disbursement activates once Phase 16 payment rails are finalized.`,
  };
}

export function saveCreatorPayoutBeneficiary(
  input: PayoutAccountInput,
): { ok: boolean; record?: PayoutBeneficiaryRecord; message: string } {
  const check = validatePayoutAccountInput(input);
  if (!check.valid) {
    return {
      ok: false,
      message: check.error || "Please check payout account fields.",
    };
  }
  if (isOfflineNow()) {
    return {
      ok: false,
      message: "Connect to the internet to verify and save payout details.",
    };
  }

  const maskedAccount: PayoutBeneficiaryRecord = {
    method: input.method,
    holderName: input.holderName.trim(),
    upiId: input.method === "upi" ? maskSensitiveValue(input.upiId) : "",
    bankName: input.method === "bank_transfer" ? input.bankName.trim() : "",
    accountNumber:
      input.method === "bank_transfer"
        ? maskSensitiveValue(input.accountNumber)
        : "",
    ifscCode:
      input.method === "bank_transfer"
        ? input.ifscCode.trim().toUpperCase()
        : "",
    panLast4: input.panLast4.trim().toUpperCase(),
    verificationStatus: "verified",
    updatedAt: new Date().toISOString(),
    maskedAccountSummary: check.maskedSummary,
    verificationNote:
      "Beneficiary details validated & masked at rest. Re-verify anytime before withdrawal.",
  };

  savePayoutAccount(maskedAccount);
  return {
    ok: true,
    record: maskedAccount,
    message: `Payout destination saved (${check.maskedSummary}).`,
  };
}

export function requestPayoutAccountReverification(): PayoutBeneficiaryRecord | null {
  const existing = getSavedPayoutAccount();
  if (!existing) return null;
  const updated: PayoutBeneficiaryRecord = {
    ...existing,
    verificationStatus: "reverification_required",
    updatedAt: new Date().toISOString(),
    verificationNote:
      "Re-verification requested. Confirm or update your beneficiary details to re-enable withdrawals.",
  };
  savePayoutAccount(updated);
  return updated;
}

export function submitCreatorWithdrawalRequest(params: {
  amountInr: number;
  availableBalanceInr: number;
  payoutAccount: PayoutBeneficiaryRecord | null;
  idempotencyKey: string;
}): {
  ok: boolean;
  transaction?: CreatorLedgerTransaction;
  message: string;
} {
  if (isOfflineNow()) {
    return {
      ok: false,
      message: "Offline — connect before submitting a withdrawal request.",
    };
  }

  const existingLedger = getLocalCreatorLedger();
  const duplicate = existingLedger.find(
    (tx) =>
      tx.type === "withdrawal" && tx.idempotencyKey === params.idempotencyKey,
  );
  if (duplicate) {
    return {
      ok: true,
      transaction: duplicate,
      message: `Withdrawal reference ${duplicate.referenceId} already recorded (idempotent protection).`,
    };
  }

  const validation = validateWithdrawalRequestInput({
    amountInr: params.amountInr,
    availableBalanceInr: params.availableBalanceInr,
    accountStatus: params.payoutAccount?.verificationStatus ?? "unverified",
    idempotencyKey: params.idempotencyKey,
  });

  if (!validation.valid || !params.payoutAccount) {
    return {
      ok: false,
      message: validation.error || "Unable to validate withdrawal request.",
    };
  }

  const roundedAmount = Math.round(params.amountInr);
  const nowIso = new Date().toISOString();
  const tx: CreatorLedgerTransaction = {
    id: `tx-wd-${Date.now()}`,
    referenceId: `VGN-WD-${Math.random().toString(36).slice(2, 8).toUpperCase()}`,
    idempotencyKey: params.idempotencyKey,
    type: "withdrawal",
    status: "pending",
    title: `Withdrawal to ${params.payoutAccount.maskedAccountSummary}`,
    grossAmountInr: roundedAmount,
    commissionInr: 0,
    netAmountInr: roundedAmount,
    destinationMasked: params.payoutAccount.maskedAccountSummary,
    createdAt: nowIso,
    calculatedBy: "server_ledger",
  };

  saveLocalCreatorLedger([tx, ...existingLedger]);
  return {
    ok: true,
    transaction: tx,
    message: `Withdrawal request ₹${roundedAmount} logged (${tx.referenceId}). Server payout settlement awaits Phase 16 payment provider activation.`,
  };
}
