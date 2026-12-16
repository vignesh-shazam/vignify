import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronRight,
  Flag,
  Headphones,
  HelpCircle,
  MessageSquarePlus,
  Search,
  ShieldCheck,
  Wallet,
} from "lucide-react";
import {
  HELP_FAQ_ITEMS,
  filterHelpFaqs,
  type HelpFaqCategory,
} from "../../core/domain/communitySupportModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type HelpCenterScreenProps = {
  onBack: () => void;
  onOpenFaqs: (initialCategory?: HelpFaqCategory, initialQuery?: string) => void;
  onOpenContactSupport: () => void;
  onOpenReportContent: () => void;
  onOpenFeedback: () => void;
  onOpenOrderHistory: () => void;
  onOpenAccountSettings: () => void;
};

const QUICK_TOPICS: readonly {
  category: Exclude<HelpFaqCategory, "All">;
  title: string;
  sub: string;
}[] = [
  {
    category: "Accounts & Login",
    title: "Accounts & Sign-In",
    sub: "Recovery links, verification, sessions & deletion",
  },
  {
    category: "Downloads & Apply",
    title: "Applying Wallpapers & Themes",
    sub: "Pixel, HyperOS, One UI, launchers & ringtone permissions",
  },
  {
    category: "Payments & Credits",
    title: "Payments, GST & AI Credits",
    sub: "Pending UPI orders, idempotency & AI refunds",
  },
  {
    category: "Creator & Uploads",
    title: "Creator Queue & Payouts",
    sub: "Moderation rules, rejections & payout accounts",
  },
];

export function HelpCenterScreen({
  onBack,
  onOpenFaqs,
  onOpenContactSupport,
  onOpenReportContent,
  onOpenFeedback,
  onOpenOrderHistory,
  onOpenAccountSettings,
}: HelpCenterScreenProps) {
  const [searchQuery, setSearchQuery] = useState("");

  const matchingArticles = useMemo(() => {
    if (!searchQuery.trim()) return [];
    return filterHelpFaqs(HELP_FAQ_ITEMS, {
      category: "All",
      query: searchQuery,
    });
  }, [searchQuery]);

  return (
    <section className="mobile-content" aria-label="Help Center">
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
              Help Center
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Search guides, FAQs, tickets &amp; content safety
            </p>
          </div>
        </div>

        <div className="mobile-search-bar">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search help articles (e.g. UPI, HyperOS, password)..."
            aria-label="Search help center"
          />
        </div>

        {searchQuery.trim() ? (
          <div className="flex flex-col gap-2">
            <div className="flex items-center justify-between text-xs">
              <span className="font-bold">
                Search Matches ({matchingArticles.length})
              </span>
              <button
                type="button"
                onClick={() => onOpenFaqs("All", searchQuery)}
                className="font-bold text-violet-300"
              >
                Open in FAQs →
              </button>
            </div>
            {matchingArticles.length === 0 ? (
              <MobileStatusView
                kind="empty"
                title="No Matching Help Articles"
                description="Couldn't find an exact match in offline FAQs. Contact support and our team can assist."
                primaryActionLabel="Contact Support"
                onPrimaryAction={onOpenContactSupport}
              />
            ) : (
              matchingArticles.map((faq) => (
                <button
                  key={faq.id}
                  type="button"
                  onClick={() => onOpenFaqs(faq.category, searchQuery)}
                  className="mobile-card flex flex-col gap-1 p-3.5 text-left text-xs"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="text-[10px] font-bold uppercase text-cyan-300">
                    {faq.category}
                  </div>
                  <div className="text-sm font-bold">{faq.question}</div>
                  <p className="line-clamp-2 opacity-75">{faq.answer}</p>
                </button>
              ))
            )}
          </div>
        ) : null}

        <div className="flex flex-col gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider opacity-70">
            Browse by Topic
          </h2>
          {QUICK_TOPICS.map(({ category, title, sub }) => (
            <button
              key={category}
              type="button"
              onClick={() => onOpenFaqs(category, "")}
              className="mobile-card flex items-center justify-between gap-3 p-3.5 text-left"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <div className="flex min-w-0 items-center gap-3">
                <div className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-cyan-500/15 text-cyan-300">
                  <HelpCircle size={17} />
                </div>
                <div className="min-w-0">
                  <div className="truncate text-sm font-bold">{title}</div>
                  <div
                    className="truncate text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {sub}
                  </div>
                </div>
              </div>
              <ChevronRight size={17} className="shrink-0 opacity-60" />
            </button>
          ))}
        </div>

        <div className="flex flex-col gap-2">
          <h2 className="text-xs font-bold uppercase tracking-wider opacity-70">
            Direct Actions
          </h2>
          <MobileButton variant="primary" fullWidth onClick={onOpenContactSupport}>
            <Headphones size={16} />
            <span>Contact Support &amp; Track Tickets</span>
          </MobileButton>

          <div className="grid grid-cols-2 gap-2">
            <MobileButton variant="secondary" onClick={() => onOpenFaqs("All", "")}>
              <HelpCircle size={15} />
              <span>All FAQs</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={onOpenReportContent}>
              <Flag size={15} />
              <span>Report Content</span>
            </MobileButton>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <MobileButton variant="secondary" onClick={onOpenFeedback}>
              <MessageSquarePlus size={15} />
              <span>Share Feedback</span>
            </MobileButton>
            <MobileButton variant="secondary" onClick={onOpenOrderHistory}>
              <Wallet size={15} />
              <span>Order Issues</span>
            </MobileButton>
          </div>

          <MobileButton variant="ghost" fullWidth onClick={onOpenAccountSettings}>
            <ShieldCheck size={15} />
            <span>Privacy, Security &amp; Account Controls</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
