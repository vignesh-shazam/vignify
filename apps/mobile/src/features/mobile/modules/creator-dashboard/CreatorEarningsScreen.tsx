import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  CreditCard,
  Info,
  Receipt,
  RefreshCw,
  Wallet,
} from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type {
  AnalyticsPeriodFilter,
  CreatorSubmissionRecord,
} from "../../core/domain/creatorDashboardModels";
import {
  fetchCreatorDashboardSubmissions,
  fetchCreatorFinancialLedger,
} from "../../core/services/mobileCreatorDashboardService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorEarningsScreenProps = {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
  onOpenPayoutAccount: () => void;
  onOpenWithdrawal: () => void;
  onOpenTransactions: () => void;
};

const PERIODS: { id: AnalyticsPeriodFilter; label: string }[] = [
  { id: "7d", label: "7D" },
  { id: "30d", label: "30D" },
  { id: "90d", label: "90D" },
  { id: "all", label: "All Time" },
];

export function CreatorEarningsScreen({
  userId = null,
  localUploads,
  onBack,
  onOpenPayoutAccount,
  onOpenWithdrawal,
  onOpenTransactions,
}: CreatorEarningsScreenProps) {
  const [submissions, setSubmissions] = useState<CreatorSubmissionRecord[]>([]);
  const [period, setPeriod] = useState<AnalyticsPeriodFilter>("30d");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);
      const res = await fetchCreatorDashboardSubmissions({
        userId,
        localUploads,
      });
      setSubmissions(res.items);
      setLoading(false);
      setRefreshing(false);
    },
    [localUploads, userId],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadData(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadData]);

  const financial = useMemo(
    () => fetchCreatorFinancialLedger({ submissions, period }),
    [period, submissions],
  );

  return (
    <section className="mobile-content" aria-label="Earnings Dashboard">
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
                Earnings Dashboard
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Revenue share, balances & settlement ledger
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadData(true)}
            aria-label="Refresh earnings"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {PERIODS.map((p) => (
            <button
              key={p.id}
              type="button"
              onClick={() => setPeriod(p.id)}
              className={`mobile-pill shrink-0 ${
                period === p.id ? "mobile-pill-active" : ""
              }`}
            >
              {p.label}
            </button>
          ))}
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Earnings Ledger"
            description="Retrieving server-calculated split balances..."
          />
        ) : (
          <>
            <div
              className="mobile-card flex flex-col gap-2 p-4"
              style={{
                borderColor: "var(--mobile-border)",
                background:
                  "linear-gradient(135deg, rgba(16,185,129,0.16), rgba(139,92,246,0.12))",
              }}
            >
              <div className="flex items-center justify-between text-xs">
                <span style={{ color: "var(--mobile-muted)" }}>
                  Available for Withdrawal
                </span>
                <span className="rounded-full bg-white/10 px-2.5 py-0.5 text-[11px] font-bold">
                  {financial.summary.revenueSplitLabel}
                </span>
              </div>
              <div className="text-3xl font-extrabold">
                ₹{financial.summary.availableBalanceInr}
              </div>
              <div
                className="flex flex-wrap gap-4 text-xs"
                style={{ color: "var(--mobile-muted)" }}
              >
                <span>Pending: ₹{financial.summary.pendingBalanceInr}</span>
                <span>Withdrawn: ₹{financial.summary.withdrawnTotalInr}</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                  Gross Sales
                </div>
                <div className="mt-1 text-lg font-extrabold">
                  ₹{financial.summary.grossSalesInr}
                </div>
              </div>

              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                  Creator Net Share
                </div>
                <div className="mt-1 text-lg font-extrabold text-emerald-400">
                  ₹{financial.summary.creatorNetShareInr}
                </div>
              </div>

              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                  Platform Commission
                </div>
                <div className="mt-1 text-lg font-extrabold">
                  ₹{financial.summary.platformCommissionInr}
                </div>
              </div>

              <div
                className="mobile-card p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                  Refunds / Adjustments
                </div>
                <div className="mt-1 text-lg font-extrabold text-amber-300">
                  ₹{financial.summary.refundsInr}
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
              <span style={{ color: "var(--mobile-muted)" }}>
                {financial.revenueShareDisclosure}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <MobileButton
                variant="primary"
                fullWidth
                onClick={onOpenWithdrawal}
              >
                <Wallet size={15} />
                <span>Request Withdrawal</span>
              </MobileButton>
              <MobileButton
                variant="secondary"
                fullWidth
                onClick={onOpenPayoutAccount}
              >
                <CreditCard size={15} />
                <span>Payout Account</span>
              </MobileButton>
            </div>

            <div className="flex items-center justify-between pt-1">
              <h2 className="text-sm font-bold">
                Payout & Ledger Activity ({financial.transactions.length})
              </h2>
              <button
                type="button"
                onClick={onOpenTransactions}
                className="text-xs font-semibold text-violet-400"
              >
                See All
              </button>
            </div>

            {financial.transactions.length === 0 ? (
              <MobileStatusView
                kind="empty"
                title="No paid ledger entries yet"
                description="Earnings, platform commission calculations, and payout requests will appear here once paid purchases settle."
              />
            ) : (
              <div className="flex flex-col gap-2">
                {financial.transactions.slice(0, 4).map((tx) => (
                  <button
                    key={tx.id}
                    type="button"
                    onClick={onOpenTransactions}
                    className="mobile-card flex items-center justify-between gap-2 p-3 text-left"
                    style={{
                      borderColor: "var(--mobile-border)",
                      background: "var(--mobile-surface)",
                    }}
                  >
                    <div className="min-w-0">
                      <div className="truncate text-xs font-bold">
                        {tx.title}
                      </div>
                      <div
                        className="text-[11px]"
                        style={{ color: "var(--mobile-muted)" }}
                      >
                        {tx.referenceId} · {tx.status}
                      </div>
                    </div>
                    <div className="shrink-0 text-right text-xs font-extrabold">
                      {tx.type === "withdrawal" ? "-" : "+"}₹{tx.netAmountInr}
                    </div>
                  </button>
                ))}
                <MobileButton
                  variant="secondary"
                  fullWidth
                  onClick={onOpenTransactions}
                >
                  <Receipt size={15} />
                  <span>Full Transaction History</span>
                </MobileButton>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
