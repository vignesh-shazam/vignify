import { useMemo, useState } from "react";
import {
  ArrowLeft,
  Coins,
  RefreshCw,
  Search,
  ShoppingBag,
} from "lucide-react";
import {
  formatInrExact,
  summarizeCreditLedger,
  type CreditWalletLedgerEntry,
  type CreditWalletLedgerEntryType,
} from "../../core/domain/paymentsCreditsModels";
import { getAuditableCreditLedger } from "../../core/services/mobilePaymentsCreditsService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreditTransactionHistoryScreenProps = {
  onBack: () => void;
  onOpenWallet: () => void;
  onOpenOrderHistory: () => void;
};

type LedgerFilterTab = "all" | "topups" | "spends" | "refunds" | "orders";

export function CreditTransactionHistoryScreen({
  onBack,
  onOpenWallet,
  onOpenOrderHistory,
}: CreditTransactionHistoryScreenProps) {
  const [entries, setEntries] = useState<CreditWalletLedgerEntry[]>(() =>
    getAuditableCreditLedger(),
  );
  const [filterTab, setFilterTab] = useState<LedgerFilterTab>("all");
  const [query, setQuery] = useState("");
  const [notice, setNotice] = useState<string | null>(null);

  const summary = useMemo(() => summarizeCreditLedger(entries), [entries]);

  const filteredEntries = useMemo(() => {
    const clean = query.trim().toLowerCase();
    return entries.filter((entry) => {
      if (filterTab === "topups" && entry.entryType !== "credit_purchase") {
        return false;
      }
      if (filterTab === "spends" && entry.entryType !== "credit_debit") {
        return false;
      }
      if (filterTab === "refunds" && entry.entryType !== "credit_refund") {
        return false;
      }
      if (
        filterTab === "orders" &&
        entry.entryType !== "asset_unlock" &&
        entry.entryType !== "order_pending" &&
        entry.entryType !== "order_failed" &&
        entry.entryType !== "credit_purchase"
      ) {
        return false;
      }

      if (!clean) return true;
      return (
        entry.title.toLowerCase().includes(clean) ||
        entry.note.toLowerCase().includes(clean) ||
        (entry.orderId ?? "").toLowerCase().includes(clean)
      );
    });
  }, [entries, filterTab, query]);

  function handleRefresh() {
    setEntries(getAuditableCreditLedger());
    setNotice("Auditable ledger refreshed.");
  }

  function formatBadge(entryType: CreditWalletLedgerEntryType) {
    switch (entryType) {
      case "credit_purchase":
        return "bg-emerald-500/20 text-emerald-300";
      case "credit_refund":
        return "bg-cyan-500/20 text-cyan-200";
      case "asset_unlock":
        return "bg-violet-500/20 text-violet-200";
      case "order_pending":
        return "bg-amber-500/20 text-amber-300";
      case "order_failed":
        return "bg-rose-500/20 text-rose-300";
      default:
        return "bg-white/10 text-white/80";
    }
  }

  return (
    <section className="mobile-content" aria-label="Credit Transaction History">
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
                Credit Transaction History
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Auditable top-ups, AI debits, refunds &amp; store settlements
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            aria-label="Refresh credit ledger"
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

        <div
          className="mobile-card grid grid-cols-3 gap-2 p-3 text-center text-xs"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div>
            <div className="text-sm font-extrabold text-emerald-300">
              +{summary.totalPurchasedCredits}c
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Top-Ups
            </div>
          </div>
          <div>
            <div className="text-sm font-extrabold text-amber-300">
              +{summary.totalRefundedCredits}c
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Refunds
            </div>
          </div>
          <div>
            <div className="text-sm font-extrabold text-rose-300">
              -{summary.totalSpentCredits}c
            </div>
            <div className="text-[10px]" style={{ color: "var(--mobile-muted)" }}>
              Debits
            </div>
          </div>
        </div>

        <div className="mobile-search-bar">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter by title, order ID, or job..."
            aria-label="Filter transaction history"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {(
            [
              { id: "all", label: `All (${entries.length})` },
              { id: "topups", label: "Top-Ups" },
              { id: "spends", label: "Spends" },
              { id: "refunds", label: "Refunds" },
              { id: "orders", label: "Orders" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setFilterTab(tab.id)}
              className={`mobile-pill ${
                filterTab === tab.id ? "mobile-pill-active" : ""
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {filteredEntries.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Ledger Events Yet"
            description="Credit purchases, AI generation debits, automatic job failure refunds, and paid asset unlocks appear here automatically."
            primaryActionLabel="Buy Credit Pack"
            onPrimaryAction={onOpenWallet}
            secondaryActionLabel="Order History"
            onSecondaryAction={onOpenOrderHistory}
          />
        ) : (
          <div className="flex flex-col gap-2">
            {filteredEntries.map((entry) => (
              <div
                key={entry.id}
                className="mobile-card flex items-center justify-between gap-2.5 p-3 text-xs"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold uppercase ${formatBadge(
                        entry.entryType,
                      )}`}
                    >
                      {entry.entryType.replace("_", " ")}
                    </span>
                    {entry.orderId && (
                      <span
                        className="font-mono text-[10px]"
                        style={{ color: "var(--mobile-muted)" }}
                      >
                        {entry.orderId}
                      </span>
                    )}
                  </div>
                  <div className="mt-1 truncate text-sm font-bold">
                    {entry.title}
                  </div>
                  <div
                    className="mt-0.5 truncate text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {entry.note}
                  </div>
                </div>

                <div className="shrink-0 text-right font-extrabold">
                  {entry.creditsDelta !== 0 && (
                    <div
                      className={
                        entry.creditsDelta > 0
                          ? "text-emerald-300"
                          : "text-amber-300"
                      }
                    >
                      {entry.creditsDelta > 0
                        ? `+${entry.creditsDelta}c`
                        : `${entry.creditsDelta}c`}
                    </div>
                  )}
                  {typeof entry.amountInr === "number" && (
                    <div
                      className="text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {formatInrExact(entry.amountInr)}
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}

        <div className="grid grid-cols-2 gap-2">
          <MobileButton variant="primary" onClick={onOpenWallet}>
            <Coins size={15} />
            <span>Buy Credits</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenOrderHistory}>
            <ShoppingBag size={15} />
            <span>Order History</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
