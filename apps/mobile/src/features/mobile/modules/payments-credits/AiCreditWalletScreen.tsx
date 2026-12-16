import { useState } from "react";
import {
  ArrowLeft,
  Coins,
  CreditCard,
  History,
  Info,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  AI_CREDIT_PACKS,
  formatInrExact,
  type AiCreditPackDefinition,
} from "../../core/domain/paymentsCreditsModels";
import { getWalletOverviewSnapshot } from "../../core/services/mobilePaymentsCreditsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type AiCreditWalletScreenProps = {
  onBack: () => void;
  onSelectCreditPackForCheckout: (pack: AiCreditPackDefinition) => void;
  onOpenPaymentMethods: () => void;
  onOpenCreditLedger: () => void;
  onOpenOrderHistory: () => void;
  onOpenAiStudio: () => void;
};

export function AiCreditWalletScreen({
  onBack,
  onSelectCreditPackForCheckout,
  onOpenPaymentMethods,
  onOpenCreditLedger,
  onOpenOrderHistory,
  onOpenAiStudio,
}: AiCreditWalletScreenProps) {
  const [snapshot, setSnapshot] = useState(() => getWalletOverviewSnapshot());
  const [notice, setNotice] = useState<string | null>(null);

  const freeRemaining = Math.max(
    0,
    snapshot.quota.dailyFreeLimit - snapshot.quota.freeQuotaUsedToday,
  );

  function handleRefresh() {
    setSnapshot(getWalletOverviewSnapshot());
    setNotice("Wallet balance and ledger totals reconciled.");
  }

  return (
    <section className="mobile-content" aria-label="AI Credit Wallet">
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
                AI Credit Wallet
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Priority AI balance, top-up packs &amp; quota separation
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Reconcile AI credit wallet"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw size={16} />
          </button>
        </div>

        {notice && <MobileFeedbackBanner tone="info" message={notice} />}

        <div className="grid grid-cols-2 gap-2.5">
          <div
            className="mobile-card flex flex-col gap-1 p-4"
            style={{
              borderColor: "rgba(245, 158, 11, 0.45)",
              background: "var(--mobile-surface)",
            }}
          >
            <div
              className="flex items-center gap-1.5 text-xs"
              style={{ color: "var(--mobile-muted)" }}
            >
              <Coins size={14} className="text-amber-400" />
              Priority Credits
            </div>
            <div className="text-2xl font-extrabold text-amber-300">
              {snapshot.quota.purchasedCreditsBalance}
            </div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Non-expiring paid credits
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
              <Sparkles size={14} className="text-violet-400" />
              Daily Free Quota
            </div>
            <div className="text-2xl font-extrabold">
              {freeRemaining}/{snapshot.quota.dailyFreeLimit}
            </div>
            <div className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
              Resets {snapshot.quota.freeQuotaResetDate} UTC
            </div>
          </div>
        </div>

        <div
          className="mobile-card grid grid-cols-3 gap-2 p-3 text-center text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div>
            <div className="text-sm font-extrabold text-emerald-300">
              +{snapshot.summary.totalPurchasedCredits}
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Purchased
            </div>
          </div>
          <div>
            <div className="text-sm font-extrabold text-rose-300">
              -{snapshot.summary.totalSpentCredits}
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Used
            </div>
          </div>
          <div>
            <div className="text-sm font-extrabold text-cyan-300">
              {formatInrExact(snapshot.summary.totalInrPaid)}
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Verified INR
            </div>
          </div>
        </div>

        <div
          className="mobile-card flex items-center justify-between gap-2 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <CreditCard size={17} className="shrink-0 text-violet-400" />
            <div className="min-w-0">
              <div className="font-bold">
                Default: {snapshot.defaultMethod.label}
              </div>
              <div
                className="truncate text-[11px]"
                style={{ color: "var(--mobile-muted)" }}
              >
                {snapshot.defaultMethod.maskedDetail}
              </div>
            </div>
          </div>
          <button
            type="button"
            onClick={onOpenPaymentMethods}
            className="min-h-[36px] shrink-0 rounded-xl border border-violet-400/40 bg-violet-500/15 px-3 text-[11px] font-bold text-violet-200"
          >
            Methods
          </button>
        </div>

        <div className="flex flex-col gap-2.5">
          <h2 className="text-sm font-extrabold">Top Up Priority Credits</h2>
          {AI_CREDIT_PACKS.map((pack) => (
            <div
              key={pack.id}
              className="mobile-card flex flex-col gap-2.5 p-4"
              style={{
                borderColor: pack.badge
                  ? "rgba(139, 92, 246, 0.55)"
                  : "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-sm font-extrabold">{pack.title}</span>
                    {pack.badge && (
                      <span className="rounded-full bg-violet-500/20 px-2 py-0.5 text-[10px] font-bold text-violet-200">
                        {pack.badge}
                      </span>
                    )}
                  </div>
                  <div className="mt-0.5 text-xs font-bold text-amber-300">
                    {pack.totalCredits} Priority Credits
                    {pack.bonusCredits > 0 && (
                      <span className="ml-1 text-[11px] text-emerald-300">
                        (Includes +{pack.bonusCredits} bonus)
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right">
                  <div className="text-base font-extrabold">
                    {formatInrExact(pack.basePriceInr)}
                  </div>
                  <div
                    className="text-[10px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    +GST &amp; fee · {pack.perCreditEstimateLabel}
                  </div>
                </div>
              </div>

              <p
                className="text-xs leading-relaxed"
                style={{ color: "var(--mobile-muted)" }}
              >
                {pack.description}
              </p>

              <MobileButton
                variant={pack.badge ? "primary" : "secondary"}
                fullWidth
                onClick={() => onSelectCreditPackForCheckout(pack)}
              >
                <Coins size={15} />
                <span>Buy {pack.totalCredits} Credits</span>
              </MobileButton>
            </div>
          ))}
        </div>

        <div
          className="mobile-card flex items-start gap-2.5 p-3.5 text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Info size={16} className="mt-0.5 shrink-0 text-cyan-400" />
          <p className="leading-relaxed" style={{ color: "var(--mobile-muted)" }}>
            <strong>Idempotent Credit Grant Policy:</strong> Purchased credits are
            applied only once per verified order reference. Failed AI jobs refund
            debited credits cleanly back into your balance.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="secondary" onClick={onOpenCreditLedger}>
            <History size={15} />
            <span>Credit Ledger</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenOrderHistory}>
            <ShieldCheck size={15} />
            <span>Order History</span>
          </MobileButton>
        </div>

        <MobileButton variant="ghost" fullWidth onClick={onOpenAiStudio}>
          <Sparkles size={15} />
          <span>Open AI Creation Studio</span>
        </MobileButton>
      </div>
    </section>
  );
}
