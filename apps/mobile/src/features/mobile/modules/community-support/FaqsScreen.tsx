import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronUp,
  Headphones,
  Search,
  ThumbsUp,
} from "lucide-react";
import {
  HELP_FAQ_CATEGORIES,
  HELP_FAQ_ITEMS,
  filterHelpFaqs,
  type HelpFaqCategory,
} from "../../core/domain/communitySupportModels";
import {
  getVotedFaqIds,
  toggleVotedFaqId,
} from "../../core/services/communitySupportStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type FaqsScreenProps = {
  initialCategory?: HelpFaqCategory;
  initialQuery?: string;
  onBack: () => void;
  onOpenContactSupport: () => void;
};

export function FaqsScreen({
  initialCategory = "All",
  initialQuery = "",
  onBack,
  onOpenContactSupport,
}: FaqsScreenProps) {
  const [category, setCategory] = useState<HelpFaqCategory>(initialCategory);
  const [query, setQuery] = useState(initialQuery);
  const [expandedId, setExpandedId] = useState<string | null>(
    HELP_FAQ_ITEMS[0]?.id ?? null,
  );
  const [votedIds, setVotedIds] = useState<string[]>(() => getVotedFaqIds());

  const visibleFaqs = useMemo(
    () => filterHelpFaqs(HELP_FAQ_ITEMS, { category, query }),
    [category, query],
  );

  function handleHelpfulVote(faqId: string) {
    setVotedIds(toggleVotedFaqId(faqId));
  }

  return (
    <section className="mobile-content" aria-label="FAQs">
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
            <h1 className="text-xl font-extrabold tracking-tight">FAQs</h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              Frequently asked questions ({visibleFaqs.length})
            </p>
          </div>
        </div>

        <div className="mobile-search-bar">
          <Search size={16} aria-hidden="true" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Filter FAQs by keyword..."
            aria-label="Filter FAQs"
          />
        </div>

        <div className="flex flex-wrap gap-1.5">
          {HELP_FAQ_CATEGORIES.map((cat) => (
            <button
              key={cat}
              type="button"
              onClick={() => setCategory(cat)}
              className={`mobile-pill ${
                category === cat ? "mobile-pill-active" : ""
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {visibleFaqs.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No Matching FAQ Found"
            description="Adjust your search filter or reach out to Vignify Support directly."
            primaryActionLabel="Contact Support"
            onPrimaryAction={onOpenContactSupport}
            secondaryActionLabel="Show All FAQs"
            onSecondaryAction={() => {
              setCategory("All");
              setQuery("");
            }}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {visibleFaqs.map((faq) => {
              const expanded = expandedId === faq.id;
              const voted = votedIds.includes(faq.id);
              const helpfulCount = faq.helpfulCount + (voted ? 1 : 0);

              return (
                <div
                  key={faq.id}
                  className="mobile-card flex flex-col gap-2 p-3.5"
                  style={{
                    borderColor: expanded
                      ? "rgba(139, 92, 246, 0.5)"
                      : "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setExpandedId(expanded ? null : faq.id)}
                    className="flex items-start justify-between gap-2 text-left"
                  >
                    <div>
                      <div className="text-[10px] font-bold uppercase text-cyan-300">
                        {faq.category}
                      </div>
                      <div className="mt-0.5 text-sm font-extrabold">
                        {faq.question}
                      </div>
                    </div>
                    {expanded ? (
                      <ChevronUp size={17} className="mt-1 shrink-0 opacity-75" />
                    ) : (
                      <ChevronDown size={17} className="mt-1 shrink-0 opacity-75" />
                    )}
                  </button>

                  {expanded && (
                    <div
                      className="flex flex-col gap-2.5 border-t pt-2.5 text-xs leading-relaxed"
                      style={{
                        borderColor: "var(--mobile-border)",
                        color: "var(--mobile-muted)",
                      }}
                    >
                      <p className="text-white/90">{faq.answer}</p>
                      <div className="flex items-center justify-between gap-2">
                        <button
                          type="button"
                          onClick={() => handleHelpfulVote(faq.id)}
                          className={`inline-flex items-center gap-1.5 rounded-xl border px-2.5 py-1.5 text-[11px] font-bold ${
                            voted
                              ? "border-emerald-400/50 bg-emerald-500/15 text-emerald-300"
                              : "border-white/15 opacity-80"
                          }`}
                        >
                          <ThumbsUp size={13} />
                          <span>Helpful ({helpfulCount})</span>
                        </button>

                        <button
                          type="button"
                          onClick={onOpenContactSupport}
                          className="text-[11px] font-bold text-violet-300"
                        >
                          Still need help? →
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        <MobileButton variant="secondary" fullWidth onClick={onOpenContactSupport}>
          <Headphones size={15} />
          <span>Contact Support Team</span>
        </MobileButton>
      </div>
    </section>
  );
}
