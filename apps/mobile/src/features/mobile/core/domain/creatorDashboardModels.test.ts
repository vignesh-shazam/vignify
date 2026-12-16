import assert from "node:assert/strict";
import { describe, it } from "node:test";
import {
  MAX_PACK_UPLOAD_BYTES,
  MAX_WALLPAPER_UPLOAD_BYTES,
  MIN_WITHDRAWAL_INR,
  computeContentPerformanceMetrics,
  filterCreatorSubmissions,
  maskSensitiveValue,
  summarizeEarningsLedger,
  validateCreatorContentEdit,
  validateCreatorContentSubmission,
  validateCreatorOnboardingInput,
  validatePayoutAccountInput,
  validateWithdrawalRequestInput,
  type CreatorLedgerTransaction,
  type CreatorSubmissionRecord,
} from "./creatorDashboardModels.ts";

const SAMPLE_SUBMISSIONS: CreatorSubmissionRecord[] = [
  {
    id: "sub-1",
    sourceTable: "wallpapers",
    category: "Wallpaper",
    categorySlug: "wallpapers",
    title: "Solar Eclipse 4K",
    description: "True black eclipse sky",
    style: "AMOLED",
    tags: ["AMOLED", "Dark"],
    imageUrl: "/w1.jpg",
    isFree: false,
    priceInr: 49,
    status: "published",
    downloadsCount: 100,
    viewsCount: 500,
    likesCount: 60,
    createdAt: "2026-12-10T00:00:00.000Z",
    updatedAt: "2026-12-11T00:00:00.000Z",
  },
  {
    id: "sub-2",
    sourceTable: "content_items",
    category: "Theme",
    categorySlug: "themes",
    title: "Glass Minimal OS",
    description: "Translucent launcher setup",
    style: "Glass",
    tags: ["Glass"],
    imageUrl: "/t1.jpg",
    isFree: true,
    priceInr: 0,
    status: "rejected",
    rejectionReason: "Increase icon legibility on light backgrounds.",
    downloadsCount: 0,
    viewsCount: 15,
    likesCount: 2,
    createdAt: "2026-12-14T00:00:00.000Z",
    updatedAt: "2026-12-14T00:00:00.000Z",
  },
  {
    id: "sub-3",
    sourceTable: "local",
    category: "Icons",
    categorySlug: "icon-packs",
    title: "Neon Grid Icons",
    description: "Draft pack",
    style: "Neon",
    tags: ["Neon"],
    imageUrl: "/i1.jpg",
    isFree: false,
    priceInr: 79,
    status: "draft",
    downloadsCount: 0,
    viewsCount: 0,
    likesCount: 0,
    createdAt: "2026-06-01T00:00:00.000Z",
    updatedAt: "2026-06-01T00:00:00.000Z",
  },
];

describe("creatorDashboardModels domain rules", () => {
  it("validates creator onboarding application fields and URL format", () => {
    assert.equal(
      validateCreatorOnboardingInput({
        displayName: "A",
        bio: "Detailed studio bio here",
        specialties: ["Wallpaper"],
        portfolioUrl: "",
        acceptedTerms: true,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorOnboardingInput({
        displayName: "Vignify Art",
        bio: "Too short",
        specialties: ["Wallpaper"],
        portfolioUrl: "",
        acceptedTerms: true,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorOnboardingInput({
        displayName: "Vignify Art",
        bio: "Crafting AMOLED wallpapers and glass packs.",
        specialties: [],
        portfolioUrl: "",
        acceptedTerms: true,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorOnboardingInput({
        displayName: "Vignify Art",
        bio: "Crafting AMOLED wallpapers and glass packs.",
        specialties: ["Wallpaper"],
        portfolioUrl: "not-a-url",
        acceptedTerms: true,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorOnboardingInput({
        displayName: "Vignify Art",
        bio: "Crafting AMOLED wallpapers and glass packs.",
        specialties: ["Wallpaper", "Theme"],
        portfolioUrl: "https://vignify.app/portfolio",
        acceptedTerms: true,
      }).valid,
      true,
    );
  });

  it("validates upload submissions, pricing bounds, file size limits, and metadata edits", () => {
    assert.equal(
      validateCreatorContentSubmission({
        category: "Wallpaper",
        title: "Aurora Ridge",
        description: "Crisp landscape",
        style: "Nature",
        tags: ["Nature"],
        isFree: true,
        priceInr: 0,
        requireFile: true,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorContentSubmission({
        category: "Wallpaper",
        title: "Aurora Ridge",
        description: "Crisp landscape",
        style: "Nature",
        tags: ["Nature"],
        isFree: true,
        priceInr: 0,
        fileName: "huge.png",
        fileSizeBytes: MAX_WALLPAPER_UPLOAD_BYTES + 1,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorContentSubmission({
        category: "Theme",
        title: "HyperOS Glass",
        description: "Full UI pack",
        style: "Glass",
        tags: ["Glass"],
        isFree: false,
        priceInr: 49,
        fileName: "theme.zip",
        fileSizeBytes: MAX_PACK_UPLOAD_BYTES - 1024,
      }).valid,
      true,
    );
    assert.equal(
      validateCreatorContentEdit({
        title: "X",
        description: "Ok",
        style: "Dark",
        isFree: true,
        priceInr: 0,
      }).valid,
      false,
    );
    assert.equal(
      validateCreatorContentEdit({
        title: "Solar Eclipse V2",
        description: "Updated resolution",
        style: "AMOLED",
        isFree: false,
        priceInr: 99,
      }).valid,
      true,
    );
  });

  it("filters submissions and computes scoped analytics performance metrics", () => {
    const rejected = filterCreatorSubmissions(SAMPLE_SUBMISSIONS, {
      status: "rejected",
      category: "All",
      query: "legibility",
      sort: "newest",
    });
    assert.equal(rejected.length, 0);

    const byRejectedTitle = filterCreatorSubmissions(SAMPLE_SUBMISSIONS, {
      status: "rejected",
      category: "Theme",
      query: "Glass",
      sort: "views",
    });
    assert.equal(byRejectedTitle.length, 1);
    assert.equal(byRejectedTitle[0].id, "sub-2");

    const nowMs = new Date("2026-12-16T00:00:00.000Z").getTime();
    const recentMetrics = computeContentPerformanceMetrics(
      SAMPLE_SUBMISSIONS,
      "30d",
      nowMs,
    );
    assert.equal(recentMetrics.totalItems, 2);
    assert.equal(recentMetrics.totalViews, 515);
    assert.equal(recentMetrics.totalDownloads, 100);
    assert.equal(recentMetrics.conversionRatePct, 19.4);
    assert.equal(recentMetrics.estimatedGrossSalesInr, 4900);
  });

  it("summarizes server revenue split, commissions, refunds, pending and available balances", () => {
    const nowIso = "2026-12-15T10:00:00.000Z";
    const ledger: CreatorLedgerTransaction[] = [
      {
        id: "t1",
        referenceId: "VGN-SALE-1",
        type: "sale",
        status: "completed",
        title: "Solar Eclipse Pack",
        grossAmountInr: 1000,
        commissionInr: 300,
        netAmountInr: 700,
        createdAt: nowIso,
        calculatedBy: "server_ledger",
      },
      {
        id: "t2",
        referenceId: "VGN-REF-1",
        type: "refund_adjustment",
        status: "completed",
        title: "Chargeback Adjustment",
        grossAmountInr: 100,
        commissionInr: 0,
        netAmountInr: 70,
        createdAt: nowIso,
        calculatedBy: "server_ledger",
      },
      {
        id: "t3",
        referenceId: "VGN-WD-1",
        type: "withdrawal",
        status: "pending",
        title: "Pending Payout",
        grossAmountInr: 250,
        commissionInr: 0,
        netAmountInr: 250,
        createdAt: nowIso,
        calculatedBy: "server_ledger",
      },
    ];

    const summary = summarizeEarningsLedger(
      ledger,
      "30d",
      new Date("2026-12-16T00:00:00.000Z").getTime(),
    );
    assert.equal(summary.grossSalesInr, 1000);
    assert.equal(summary.platformCommissionInr, 300);
    assert.equal(summary.creatorNetShareInr, 700);
    assert.equal(summary.refundsInr, 100);
    assert.equal(summary.pendingBalanceInr, 250);
    assert.equal(summary.availableBalanceInr, 380);
  });

  it("validates and masks UPI/bank payout beneficiaries and checks withdrawal guards", () => {
    assert.equal(maskSensitiveValue("123456789012"), "•••••••• 9012");
    assert.equal(maskSensitiveValue("vignesh@okaxis"), "vi***@okaxis");

    const badUpi = validatePayoutAccountInput({
      method: "upi",
      holderName: "Vignesh Durai",
      upiId: "invalid-upi",
      bankName: "",
      accountNumber: "",
      ifscCode: "",
      panLast4: "",
    });
    assert.equal(badUpi.valid, false);

    const goodBank = validatePayoutAccountInput({
      method: "bank_transfer",
      holderName: "Vignesh Durai",
      upiId: "",
      bankName: "HDFC Bank",
      accountNumber: "50100234567890",
      ifscCode: "HDFC0001234",
      panLast4: "123A",
    });
    assert.equal(goodBank.valid, true);
    assert.ok(goodBank.maskedSummary.includes("7890"));

    assert.equal(
      validateWithdrawalRequestInput({
        amountInr: MIN_WITHDRAWAL_INR,
        availableBalanceInr: 500,
        accountStatus: "reverification_required",
        idempotencyKey: "wd-key-1",
      }).valid,
      false,
    );
    assert.equal(
      validateWithdrawalRequestInput({
        amountInr: MIN_WITHDRAWAL_INR - 1,
        availableBalanceInr: 500,
        accountStatus: "verified",
        idempotencyKey: "wd-key-1",
      }).valid,
      false,
    );
    assert.equal(
      validateWithdrawalRequestInput({
        amountInr: 600,
        availableBalanceInr: 500,
        accountStatus: "verified",
        idempotencyKey: "wd-key-1",
      }).valid,
      false,
    );
    assert.equal(
      validateWithdrawalRequestInput({
        amountInr: 350,
        availableBalanceInr: 500,
        accountStatus: "verified",
        idempotencyKey: "wd-key-1",
      }).valid,
      true,
    );
  });
});
