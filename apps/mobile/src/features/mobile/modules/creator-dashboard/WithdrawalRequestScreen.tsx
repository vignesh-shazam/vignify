import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  CreditCard,
  Receipt,
  ShieldAlert,
  Wallet,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  MIN_WITHDRAWAL_INR,
  createWithdrawalIdempotencyKey,
  type CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import {
  fetchCreatorDashboardSubmissions,
  fetchCreatorFinancialLedger,
  submitCreatorWithdrawalRequest,
} from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type WithdrawalRequestScreenProps = {
  userId?: string | null;
  isAuthenticated: boolean;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onOpenPayoutAccount: () => void;
  onOpenTransactions: () => void;
};

export function WithdrawalRequestScreen({
  userId = null,
  isAuthenticated,
  localUploads,
  onBack,
  onRequireAuth,
  onOpenPayoutAccount,
  onOpenTransactions,
}: WithdrawalRequestScreenProps) {
  const [submissions, setSubmissions] = useState<CreatorSubmissionRecord[]>([]);
  const [ledgerVersion, setLedgerVersion] = useState(0);
  const [amountInput, setAmountInput] = useState("");
  const [idempotencyKey, setIdempotencyKey] = useState(() =>
    createWithdrawalIdempotencyKey(userId),
  );
  const [confirming, setConfirming] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [loading, setLoading] = useState(true);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadLedger = useCallback(async () => {
    setLoading(true);
    const res = await fetchCreatorDashboardSubmissions({
      userId,
      localUploads,
    });
    setSubmissions(res.items);
    setLoading(false);
  }, [localUploads, userId]);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadLedger();
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadLedger]);

  const financial = useMemo(
    () => {
      void ledgerVersion;
      return fetchCreatorFinancialLedger({ submissions, period: "all" });
    },
    [ledgerVersion, submissions],
  );

  const parsedAmount = Number(amountInput) || 0;
  const available = financial.summary.availableBalanceInr;
  const payout = financial.payoutAccount;
  const isVerifiedAccount = payout?.verificationStatus === "verified";

  function handleOpenConfirm() {
    if (!isAuthenticated) {
      onRequireAuth("Sign in to request a creator withdrawal.");
      return;
    }
    setBanner(null);
    if (!isVerifiedAccount) {
      setBanner({
        tone: "error",
        message: "Verify your payout beneficiary account before requesting a withdrawal.",
      });
      return;
    }
    if (parsedAmount < MIN_WITHDRAWAL_INR || parsedAmount > available) {
      setBanner({
        tone: "error",
        message: `Enter an amount between ₹${MIN_WITHDRAWAL_INR} and ₹${available}.`,
      });
      return;
    }
    setConfirming(true);
  }

  function handleExecuteWithdrawal() {
    if (submitting) return;
    setSubmitting(true);
    setBanner(null);

    const res = submitCreatorWithdrawalRequest({
      amountInr: parsedAmount,
      availableBalanceInr: available,
      payoutAccount: payout,
      idempotencyKey,
    });

    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSubmitting(false);
      return;
    }

    setConfirming(false);
    setAmountInput("");
    setLedgerVersion((v) => v + 1);
    setIdempotencyKey(createWithdrawalIdempotencyKey(userId));
    setBanner({ tone: "success", message: res.message });
    setSubmitting(false);
  }

  return (
    <section className="mobile-content" aria-label="Withdrawal Request">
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
              Withdrawal Request
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Idempotent server-authoritative payout request
            </p>
          </div>
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Balance"
            description="Checking available balance and beneficiary status..."
          />
        ) : (
          <>
            <div
              className="mobile-card flex flex-col gap-2 p-4"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--mobile-muted)" }}>
                  Available Balance
                </span>
                <span style={{ color: "var(--mobile-muted)" }}>
                  Min: ₹{MIN_WITHDRAWAL_INR}
                </span>
              </div>
              <div className="text-3xl font-extrabold">₹{available}</div>
            </div>

            {!isVerifiedAccount ? (
              <div
                className="mobile-card flex flex-col gap-2.5 p-4"
                style={{
                  borderColor: "rgba(245, 158, 11, 0.45)",
                  background: "rgba(245, 158, 11, 0.08)",
                }}
              >
                <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
                  <ShieldAlert size={17} />
                  <span>Verified Payout Account Required</span>
                </div>
                <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                  Add and confirm your UPI or Bank destination in Earning
                  Account Details before withdrawing funds.
                </p>
                <MobileButton
                  variant="primary"
                  onClick={onOpenPayoutAccount}
                >
                  <CreditCard size={15} />
                  <span>Setup Payout Account</span>
                </MobileButton>
              </div>
            ) : (
              <div
                className="mobile-card flex items-center justify-between gap-2 p-3.5 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div>
                  <div style={{ color: "var(--mobile-muted)" }}>
                    Payout Destination
                  </div>
                  <div className="mt-0.5 font-bold">
                    {payout?.maskedAccountSummary}
                  </div>
                </div>
                <button
                  type="button"
                  onClick={onOpenPayoutAccount}
                  className="font-semibold text-violet-400"
                >
                  Change
                </button>
              </div>
            )}

            {banner && (
              <MobileFeedbackBanner
                tone={banner.tone}
                message={banner.message}
              />
            )}

            <div
              className="mobile-card flex flex-col gap-3 p-4"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>Withdrawal Amount (INR)</span>
                <input
                  type="number"
                  min={MIN_WITHDRAWAL_INR}
                  max={available}
                  value={amountInput}
                  onChange={(e) => {
                    setAmountInput(e.target.value);
                    setConfirming(false);
                  }}
                  placeholder={`₹${MIN_WITHDRAWAL_INR} – ₹${available}`}
                  className="rounded-xl border px-3 py-2 text-base font-bold outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>

              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={() => setAmountInput(String(MIN_WITHDRAWAL_INR))}
                  className="mobile-pill"
                >
                  ₹{MIN_WITHDRAWAL_INR}
                </button>
                <button
                  type="button"
                  onClick={() =>
                    setAmountInput(String(Math.floor(available / 2)))
                  }
                  className="mobile-pill"
                >
                  50% (₹{Math.floor(available / 2)})
                </button>
                <button
                  type="button"
                  onClick={() => setAmountInput(String(available))}
                  className="mobile-pill"
                >
                  Max (₹{available})
                </button>
              </div>

              {confirming ? (
                <div
                  className="flex flex-col gap-2.5 rounded-xl border p-3 text-xs"
                  style={{
                    borderColor: "rgba(139, 92, 246, 0.45)",
                    background: "rgba(139, 92, 246, 0.12)",
                  }}
                >
                  <div className="font-bold">Confirm Withdrawal Details</div>
                  <div>Amount: ₹{Math.round(parsedAmount)}</div>
                  <div>Destination: {payout?.maskedAccountSummary}</div>
                  <div
                    className="truncate text-[10px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    Idempotency Key: {idempotencyKey}
                  </div>
                  <div className="flex gap-2">
                    <MobileButton
                      variant="primary"
                      busy={submitting}
                      disabled={submitting}
                      onClick={handleExecuteWithdrawal}
                      className="flex-1"
                    >
                      <CheckCircle2 size={15} />
                      <span>Confirm Request</span>
                    </MobileButton>
                    <MobileButton
                      variant="secondary"
                      onClick={() => setConfirming(false)}
                    >
                      <span>Cancel</span>
                    </MobileButton>
                  </div>
                </div>
              ) : (
                <MobileButton
                  variant="primary"
                  fullWidth
                  disabled={!isVerifiedAccount || available < MIN_WITHDRAWAL_INR}
                  onClick={handleOpenConfirm}
                >
                  <Wallet size={15} />
                  <span>Review Withdrawal</span>
                </MobileButton>
              )}
            </div>

            <MobileButton
              variant="secondary"
              fullWidth
              onClick={onOpenTransactions}
            >
              <Receipt size={15} />
              <span>View Auditable Transaction History</span>
            </MobileButton>
          </>
        )}
      </div>
    </section>
  );
}
