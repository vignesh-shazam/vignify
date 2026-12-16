import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, Receipt, RefreshCw, Search, X } from "lucide-react";
import type { UploadedContent } from "../../components/UploadContentFlow";
import type {
  CreatorLedgerTransaction,
  CreatorSubmissionRecord,
  LedgerTransactionStatus,
  LedgerTransactionType,
} from "../../core/domain/creatorDashboardModels";
import {
  fetchCreatorDashboardSubmissions,
  fetchCreatorFinancialLedger,
} from "../../core/services/mobileCreatorDashboardService";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorTransactionHistoryScreenProps = {
  userId?: string | null;
  localUploads: readonly UploadedContent[];
  onBack: () => void;
};

const TYPE_FILTERS: { id: "all" | LedgerTransactionType; label: string }[] = [
  { id: "all", label: "All Types" },
  { id: "sale", label: "Sales" },
  { id: "withdrawal", label: "Withdrawals" },
  { id: "refund_adjustment", label: "Adjustments" },
];

const STATUS_FILTERS: {
  id: "all" | LedgerTransactionStatus;
  label: string;
}[] = [
  { id: "all", label: "All Status" },
  { id: "completed", label: "Completed" },
  { id: "pending", label: "Pending" },
  { id: "failed", label: "Failed" },
];

export function CreatorTransactionHistoryScreen({
  userId = null,
  localUploads,
  onBack,
}: CreatorTransactionHistoryScreenProps) {
  const [submissions, setSubmissions] = useState<CreatorSubmissionRecord[]>([]);
  const [typeFilter, setTypeFilter] = useState<"all" | LedgerTransactionType>(
    "all",
  );
  const [statusFilter, setStatusFilter] = useState<
    "all" | LedgerTransactionStatus
  >("all");
  const [query, setQuery] = useState("");
  const [expandedId, setExpandedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadLedger = useCallback(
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
      void loadLedger(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadLedger]);

  const financial = useMemo(
    () => fetchCreatorFinancialLedger({ submissions, period: "all" }),
    [submissions],
  );

  const visibleRows = useMemo(() => {
    const q = query.trim().toLowerCase();
    return financial.transactions.filter((tx: CreatorLedgerTransaction) => {
      if (typeFilter !== "all" && tx.type !== typeFilter) return false;
      if (statusFilter !== "all" && tx.status !== statusFilter) return false;
      if (q) {
        const hay = `${tx.referenceId} ${tx.title} ${tx.destinationMasked ?? ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [financial.transactions, query, statusFilter, typeFilter]);

  return (
    <section className="mobile-content" aria-label="Transaction History">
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
                Transaction History
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Auditable sales, commissions & payout requests
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadLedger(true)}
            aria-label="Refresh ledger"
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

        <div
          className="flex items-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Search
            size={16}
            className="shrink-0"
            style={{ color: "var(--mobile-muted)" }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference ID or title..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
            >
              <X size={15} />
            </button>
          )}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {TYPE_FILTERS.map((f) => (
            <button
              key={f.id}
              type="button"
              onClick={() => setTypeFilter(f.id)}
              className={`mobile-pill shrink-0 ${
                typeFilter === f.id ? "mobile-pill-active" : ""
              }`}
            >
              {f.label}
            </button>
          ))}
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          {STATUS_FILTERS.map((s) => (
            <button
              key={s.id}
              type="button"
              onClick={() => setStatusFilter(s.id)}
              className={`mobile-pill shrink-0 ${
                statusFilter === s.id ? "mobile-pill-active" : ""
              }`}
            >
              {s.label}
            </button>
          ))}
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Ledger"
            description="Fetching financial audit entries..."
          />
        ) : visibleRows.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No matching transactions"
            description="No creator ledger records match the selected filters."
            primaryActionLabel={
              typeFilter !== "all" || statusFilter !== "all" || query
                ? "Reset Filters"
                : undefined
            }
            onPrimaryAction={() => {
              setTypeFilter("all");
              setStatusFilter("all");
              setQuery("");
            }}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleRows.map((tx) => {
              const expanded = expandedId === tx.id;
              return (
                <button
                  key={tx.id}
                  type="button"
                  onClick={() => setExpandedId(expanded ? null : tx.id)}
                  className="mobile-card flex flex-col gap-2 p-3.5 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex min-w-0 items-center gap-2">
                      <Receipt
                        size={15}
                        className="shrink-0 text-violet-400"
                      />
                      <span className="truncate text-xs font-bold">
                        {tx.title}
                      </span>
                    </div>
                    <span className="shrink-0 text-sm font-extrabold">
                      {tx.type === "withdrawal" ? "-" : "+"}₹{tx.netAmountInr}
                    </span>
                  </div>

                  <div
                    className="flex items-center justify-between text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    <span>{tx.referenceId}</span>
                    <span className="uppercase">{tx.status}</span>
                  </div>

                  {expanded && (
                    <div
                      className="mt-1 flex flex-col gap-1 border-t pt-2 text-[11px]"
                      style={{
                        borderColor: "var(--mobile-border)",
                        color: "var(--mobile-muted)",
                      }}
                    >
                      <div>
                        Gross: ₹{tx.grossAmountInr} · Platform Fee: ₹
                        {tx.commissionInr} · Net: ₹{tx.netAmountInr}
                      </div>
                      <div>Calculation Source: {tx.calculatedBy}</div>
                      {tx.destinationMasked && (
                        <div>Destination: {tx.destinationMasked}</div>
                      )}
                      {tx.idempotencyKey && (
                        <div className="truncate">
                          Idempotency: {tx.idempotencyKey}
                        </div>
                      )}
                    </div>
                  )}
                </button>
              );
            })}
          </div>
        )}
      </div>
    </section>
  );
}
