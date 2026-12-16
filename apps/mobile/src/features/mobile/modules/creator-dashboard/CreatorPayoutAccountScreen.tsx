import { useState } from "react";
import {
  ArrowLeft,
  CheckCircle2,
  Lock,
  RefreshCw,
  ShieldAlert,
} from "lucide-react";
import type {
  PayoutAccountInput,
  PayoutBeneficiaryRecord,
} from "../../core/domain/creatorDashboardModels";
import { getSavedPayoutAccount } from "../../core/services/creatorDashboardStorage";
import {
  requestPayoutAccountReverification,
  saveCreatorPayoutBeneficiary,
} from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type CreatorPayoutAccountScreenProps = {
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
};

const EMPTY_PAYOUT_FORM: PayoutAccountInput = {
  method: "upi",
  holderName: "",
  upiId: "",
  bankName: "",
  accountNumber: "",
  ifscCode: "",
  panLast4: "",
};

export function CreatorPayoutAccountScreen({
  isAuthenticated,
  onBack,
  onRequireAuth,
}: CreatorPayoutAccountScreenProps) {
  const [savedAccount, setSavedAccount] =
    useState<PayoutBeneficiaryRecord | null>(() => getSavedPayoutAccount());
  const [editing, setEditing] = useState(() => !getSavedPayoutAccount());
  const [form, setForm] = useState<PayoutAccountInput>(() => {
    const existing = getSavedPayoutAccount();
    return existing
      ? {
          method: existing.method,
          holderName: existing.holderName,
          upiId: "",
          bankName: existing.bankName,
          accountNumber: "",
          ifscCode: existing.ifscCode,
          panLast4: existing.panLast4,
        }
      : EMPTY_PAYOUT_FORM;
  });
  const [confirmAccurate, setConfirmAccurate] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  function handleSaveBeneficiary() {
    if (submitting) return;
    if (!isAuthenticated) {
      onRequireAuth(
        "Sign in to save or update payout beneficiary details.",
      );
      return;
    }
    if (!confirmAccurate) {
      setBanner({
        tone: "error",
        message: "Confirm beneficiary accuracy before saving.",
      });
      return;
    }

    setSubmitting(true);
    setBanner(null);

    const res = saveCreatorPayoutBeneficiary(form);
    if (!res.ok) {
      setBanner({ tone: "error", message: res.message });
      setSubmitting(false);
      return;
    }

    if (res.record) {
      setSavedAccount(res.record);
      setEditing(false);
      setForm({
        ...EMPTY_PAYOUT_FORM,
        method: res.record.method,
        holderName: res.record.holderName,
        bankName: res.record.bankName,
        ifscCode: res.record.ifscCode,
        panLast4: res.record.panLast4,
      });
      setConfirmAccurate(false);
    }
    setBanner({ tone: "success", message: res.message });
    setSubmitting(false);
  }

  function handleTriggerReverification() {
    const updated = requestPayoutAccountReverification();
    if (updated) {
      setSavedAccount(updated);
      setEditing(true);
      setBanner({
        tone: "warning",
        message:
          "Beneficiary marked for re-verification. Re-enter and confirm details to unlock withdrawals.",
      });
    }
  }

  return (
    <section className="mobile-content" aria-label="Earning Account Details">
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
              Earning Account Details
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Masked beneficiary setup & re-verification
            </p>
          </div>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Lock size={15} className="mt-0.5 shrink-0 text-violet-400" />
          <span style={{ color: "var(--mobile-muted)" }}>
            Sensitive UPI handles and bank numbers are masked in the UI and
            at rest. Only the authenticated account owner or authorized admins
            can review payout endpoints.
          </span>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {savedAccount && (
          <div
            className="mobile-card flex flex-col gap-2.5 p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div className="flex items-center justify-between gap-2">
              <span className="text-sm font-bold">Configured Payout Endpoint</span>
              <span
                className="rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase"
                style={
                  savedAccount.verificationStatus === "verified"
                    ? {
                        background: "rgba(16, 185, 129, 0.16)",
                        color: "#6ee7b7",
                      }
                    : {
                        background: "rgba(245, 158, 11, 0.16)",
                        color: "#fcd34d",
                      }
                }
              >
                {savedAccount.verificationStatus === "verified"
                  ? "Verified"
                  : "Re-verification Needed"}
              </span>
            </div>

            <div className="text-xs">
              <div>
                <span style={{ color: "var(--mobile-muted)" }}>Holder: </span>
                <strong>{savedAccount.holderName}</strong>
              </div>
              <div className="mt-1">
                <span style={{ color: "var(--mobile-muted)" }}>
                  Masked Destination:{" "}
                </span>
                <strong>{savedAccount.maskedAccountSummary}</strong>
              </div>
              {savedAccount.ifscCode && (
                <div className="mt-1">
                  <span style={{ color: "var(--mobile-muted)" }}>IFSC: </span>
                  <strong>{savedAccount.ifscCode}</strong>
                </div>
              )}
              {savedAccount.panLast4 && (
                <div className="mt-1">
                  <span style={{ color: "var(--mobile-muted)" }}>Tax ID: </span>
                  <strong>•••• •• {savedAccount.panLast4}</strong>
                </div>
              )}
            </div>

            {savedAccount.verificationStatus !== "verified" && (
              <div className="flex items-center gap-2 text-xs text-amber-300">
                <ShieldAlert size={14} />
                <span>{savedAccount.verificationNote}</span>
              </div>
            )}

            <div className="flex flex-wrap gap-2 pt-1">
              <MobileButton
                variant="secondary"
                onClick={() => setEditing((prev) => !prev)}
              >
                <span>{editing ? "Hide Form" : "Edit Details"}</span>
              </MobileButton>
              {savedAccount.verificationStatus === "verified" && (
                <MobileButton
                  variant="secondary"
                  onClick={handleTriggerReverification}
                >
                  <RefreshCw size={14} />
                  <span>Require Re-verification</span>
                </MobileButton>
              )}
            </div>
          </div>
        )}

        {editing && (
          <div
            className="mobile-card flex flex-col gap-3 p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <h2 className="text-sm font-bold">
              {savedAccount ? "Update & Re-verify Beneficiary" : "Add Beneficiary"}
            </h2>

            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setForm((p) => ({ ...p, method: "upi" }))}
                className={`mobile-pill ${
                  form.method === "upi" ? "mobile-pill-active" : ""
                }`}
              >
                UPI ID
              </button>
              <button
                type="button"
                onClick={() =>
                  setForm((p) => ({ ...p, method: "bank_transfer" }))
                }
                className={`mobile-pill ${
                  form.method === "bank_transfer" ? "mobile-pill-active" : ""
                }`}
              >
                Bank Transfer (IFSC)
              </button>
            </div>

            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Account Holder Legal Name</span>
              <input
                type="text"
                value={form.holderName}
                onChange={(e) =>
                  setForm((p) => ({ ...p, holderName: e.target.value }))
                }
                placeholder="Full name as on bank/UPI record"
                className="rounded-xl border px-3 py-2 text-sm outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            </label>

            {form.method === "upi" ? (
              <label className="flex flex-col gap-1 text-xs font-semibold">
                <span>UPI Handle</span>
                <input
                  type="text"
                  value={form.upiId}
                  onChange={(e) =>
                    setForm((p) => ({ ...p, upiId: e.target.value }))
                  }
                  placeholder="username@okaxis"
                  className="rounded-xl border px-3 py-2 text-sm outline-none"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface-strong)",
                  }}
                />
              </label>
            ) : (
              <>
                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>Bank Name</span>
                  <input
                    type="text"
                    value={form.bankName}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, bankName: e.target.value }))
                    }
                    placeholder="e.g., HDFC Bank"
                    className="rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface-strong)",
                    }}
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>Bank Account Number (9–18 digits)</span>
                  <input
                    type="password"
                    inputMode="numeric"
                    value={form.accountNumber}
                    onChange={(e) =>
                      setForm((p) => ({ ...p, accountNumber: e.target.value }))
                    }
                    placeholder="Enter account number"
                    className="rounded-xl border px-3 py-2 text-sm outline-none"
                    style={{
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface-strong)",
                    }}
                  />
                </label>

                <label className="flex flex-col gap-1 text-xs font-semibold">
                  <span>IFSC Code</span>
                  <input
                    type="text"
                    maxLength={11}
                    value={form.ifscCode}
                    onChange={(e) =>
                      setForm((p) => ({
                        ...p,
                        ifscCode: e.target.value.toUpperCase(),
                      }))
                    }
                    placeholder="HDFC0001234"
                    className="rounded-xl border px-3 py-2 text-sm uppercase outline-none"
                    style={{
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface-strong)",
                    }}
                  />
                </label>
              </>
            )}

            <label className="flex flex-col gap-1 text-xs font-semibold">
              <span>Tax ID / PAN Last 4 Characters (optional)</span>
              <input
                type="text"
                maxLength={4}
                value={form.panLast4}
                onChange={(e) =>
                  setForm((p) => ({
                    ...p,
                    panLast4: e.target.value.toUpperCase(),
                  }))
                }
                placeholder="123A"
                className="rounded-xl border px-3 py-2 text-sm uppercase outline-none"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
            </label>

            <label className="flex items-start gap-2.5 text-xs">
              <input
                type="checkbox"
                checked={confirmAccurate}
                onChange={(e) => setConfirmAccurate(e.target.checked)}
                className="mt-0.5 h-4 w-4 accent-violet-500"
              />
              <span style={{ color: "var(--mobile-muted)" }}>
                I confirm these payout account details belong to me and are
                accurate.
              </span>
            </label>

            <MobileButton
              variant="primary"
              busy={submitting}
              disabled={submitting}
              fullWidth
              onClick={handleSaveBeneficiary}
            >
              <CheckCircle2 size={15} />
              <span>Save & Verify Beneficiary</span>
            </MobileButton>
          </div>
        )}
      </div>
    </section>
  );
}
