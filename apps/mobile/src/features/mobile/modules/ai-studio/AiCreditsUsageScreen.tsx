import { useState } from "react";
import { ArrowLeft, Coins, Info, RefreshCw, Sparkles } from "lucide-react";
import { getSavedAiQuota } from "../../core/services/aiStudioStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type AiCreditsUsageScreenProps = {
  onBack: () => void;
  onOpenSettings: () => void;
  onOpenWallet?: () => void;
  onOpenCreditLedger?: () => void;
};

export function AiCreditsUsageScreen({
  onBack,
  onOpenSettings,
  onOpenWallet,
  onOpenCreditLedger,
}: AiCreditsUsageScreenProps) {
  const [quota, setQuota] = useState(() => getSavedAiQuota());

  const freeRemaining = Math.max(
    0,
    quota.dailyFreeLimit - quota.freeQuotaUsedToday,
  );

  function handleRefresh() {
    setQuota(getSavedAiQuota());
  }

  return (
    <section className="mobile-content" aria-label="AI Credits & Usage">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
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
                AI Credits & Usage
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Free daily quota vs purchased priority credits
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Reconcile quota balance"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div
            className="mobile-card flex flex-col gap-1 p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div
              className="flex items-center gap-1.5 text-xs"
              style={{ color: "var(--mobile-muted)" }}
            >
              <Sparkles size={14} className="text-violet-400" />
              Free Daily Quota
            </div>
            <div className="text-2xl font-extrabold">
              {freeRemaining}/{quota.dailyFreeLimit}
            </div>
            <div
              className="text-[11px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              Reset Date: {quota.freeQuotaResetDate} (00:00 UTC)
            </div>
          </div>

          <div
            className="mobile-card flex flex-col gap-1 p-4"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <div
              className="flex items-center gap-1.5 text-xs"
              style={{ color: "var(--mobile-muted)" }}
            >
              <Coins size={14} className="text-amber-400" />
              Purchased Credits
            </div>
            <div className="text-2xl font-extrabold">
              {quota.purchasedCreditsBalance}
            </div>
            <div
              className="text-[11px]"
              style={{ color: "var(--mobile-muted)" }}
            >
              Non-expiring backend balance
            </div>
          </div>
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Info size={16} className="mt-0.5 shrink-0 text-cyan-400" />
          <div className="leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            <strong>Quota, Refund &amp; Infrastructure Policy:</strong> Daily free
            model units ({quota.dailyFreeLimit}/day) are kept separate from paid
            credits. Failed or canceled jobs automatically refund debited units.
            Priority AI credit packs can be purchased anytime in the AI Credit Wallet.
          </div>
        </div>

        {(onOpenWallet || onOpenCreditLedger) && (
          <div className="grid grid-cols-2 gap-2">
            {onOpenWallet && (
              <MobileButton variant="primary" onClick={onOpenWallet}>
                <Coins size={15} />
                <span>Buy Credits</span>
              </MobileButton>
            )}
            {onOpenCreditLedger && (
              <MobileButton variant="secondary" onClick={onOpenCreditLedger}>
                <span>Credit Ledger</span>
              </MobileButton>
            )}
          </div>
        )}

        <MobileButton variant="secondary" fullWidth onClick={onOpenSettings}>
          <span>Configure Default Provider Tier</span>
        </MobileButton>

        <h2 className="pt-1 text-sm font-bold">
          Usage & Refund Ledger ({quota.usageHistory.length})
        </h2>

        {quota.usageHistory.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No usage events yet"
            description="Every job debit, daily reset, and automatic failure refund appears here."
          />
        ) : (
          <div className="flex flex-col gap-2">
            {quota.usageHistory.map((entry) => (
              <div
                key={entry.id}
                className="mobile-card flex items-center justify-between gap-2 p-3 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="min-w-0">
                  <div className="truncate font-bold">{entry.title}</div>
                  <div
                    className="mt-0.5 text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {entry.note}
                  </div>
                </div>
                <div className="shrink-0 text-right font-extrabold">
                  {entry.freeQuotaDelta !== 0 && (
                    <span
                      className={
                        entry.freeQuotaDelta > 0
                          ? "text-emerald-400"
                          : "text-rose-300"
                      }
                    >
                      {entry.freeQuotaDelta > 0
                        ? `+${entry.freeQuotaDelta}u`
                        : `${entry.freeQuotaDelta}u`}
                    </span>
                  )}
                  {entry.creditDelta !== 0 && (
                    <span
                      className={
                        entry.creditDelta > 0
                          ? "ml-2 text-emerald-400"
                          : "ml-2 text-amber-300"
                      }
                    >
                      {entry.creditDelta > 0
                        ? `+${entry.creditDelta}c`
                        : `${entry.creditDelta}c`}
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </section>
  );
}
