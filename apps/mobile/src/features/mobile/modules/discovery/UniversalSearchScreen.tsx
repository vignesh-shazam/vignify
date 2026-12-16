import { useMemo, useState, type FormEvent } from "react";
import { ArrowLeft, Clock, Search, Sparkles, Trash2, X } from "lucide-react";
import {
  CURATED_DISCOVERY_ITEMS,
  MOBILE_DISCOVERY_CATEGORIES,
  SUGGESTED_SEARCH_KEYWORDS,
  filterDiscoveryItems,
  sortDiscoveryItems,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
} from "../../core/domain/discoveryModels.ts";
import {
  addRecentSearch,
  clearRecentSearches,
  getRecentSearches,
  removeRecentSearch,
} from "../../core/services/discoveryStorage.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";

type UniversalSearchScreenProps = {
  initialQuery: string;
  initialCategory: DiscoveryCategorySlug;
  knownItems: readonly DiscoveryItem[];
  onBack: () => void;
  onSubmitSearch: (query: string, category: DiscoveryCategorySlug) => void;
  onSelectItem: (item: DiscoveryItem) => void;
};

export function UniversalSearchScreen({
  initialQuery,
  initialCategory,
  knownItems,
  onBack,
  onSubmitSearch,
  onSelectItem,
}: UniversalSearchScreenProps) {
  const [draftQuery, setDraftQuery] = useState(initialQuery);
  const [scopeCategory, setScopeCategory] =
    useState<DiscoveryCategorySlug>(initialCategory);
  const [recentSearches, setRecentSearches] = useState<string[]>(() =>
    getRecentSearches(),
  );

  const quickMatches = useMemo(() => {
    const trimmed = draftQuery.trim();
    if (!trimmed) return [];
    const pool =
      knownItems.length > 0 ? knownItems : CURATED_DISCOVERY_ITEMS;
    return sortDiscoveryItems(
      filterDiscoveryItems(pool, { category: scopeCategory, query: trimmed }),
      "relevant",
      trimmed,
    ).slice(0, 5);
  }, [draftQuery, knownItems, scopeCategory]);

  function executeSearch(nextQuery: string, nextCategory = scopeCategory) {
    const clean = nextQuery.trim();
    if (clean) {
      setRecentSearches(addRecentSearch(clean));
    }
    onSubmitSearch(clean, nextCategory);
  }

  function handleFormSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    executeSearch(draftQuery);
  }

  function handleRemoveRecent(entry: string) {
    setRecentSearches(removeRecentSearch(entry));
  }

  function handleClearAllRecent() {
    setRecentSearches(clearRecentSearches());
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label="Universal Search"
    >
      <div className="flex items-center gap-2">
        <button
          type="button"
          onClick={onBack}
          aria-label="Go back"
          className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <ArrowLeft size={18} />
        </button>

        <form
          onSubmit={handleFormSubmit}
          role="search"
          className="flex min-h-[46px] flex-1 items-center gap-2 rounded-2xl border px-3"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          <Search size={17} style={{ color: "var(--mobile-muted)" }} />
          <input
            type="search"
            autoFocus
            enterKeyHint="search"
            value={draftQuery}
            onChange={(event) => setDraftQuery(event.target.value)}
            placeholder="Search walls, themes, icons, ringtones..."
            aria-label="Search Vignify catalog"
            className="w-full bg-transparent text-sm outline-none"
            style={{ color: "var(--mobile-text)" }}
          />
          {draftQuery && (
            <button
              type="button"
              onClick={() => setDraftQuery("")}
              aria-label="Clear search text"
              className="grid h-8 w-8 place-items-center rounded-full"
              style={{ color: "var(--mobile-muted)" }}
            >
              <X size={15} />
            </button>
          )}
        </form>
      </div>

      <div className="flex flex-col gap-2">
        <span
          className="text-xs font-bold tracking-wide uppercase"
          style={{ color: "var(--mobile-muted)" }}
        >
          Search Scope
        </span>
        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => setScopeCategory("all")}
            className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
              scopeCategory === "all"
                ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
            style={
              scopeCategory === "all"
                ? undefined
                : {
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                  }
            }
          >
            All Categories
          </button>
          {MOBILE_DISCOVERY_CATEGORIES.map((cat) => {
            const active = scopeCategory === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => setScopeCategory(cat.slug)}
                className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
                  active
                    ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                    : ""
                }`}
                style={
                  active
                    ? undefined
                    : {
                        background: "var(--mobile-surface)",
                        borderColor: "var(--mobile-border)",
                      }
                }
              >
                {cat.shortLabel}
              </button>
            );
          })}
        </div>
      </div>

      {quickMatches.length > 0 && (
        <div className="flex flex-col gap-2">
          <span
            className="text-xs font-bold tracking-wide uppercase"
            style={{ color: "var(--mobile-muted)" }}
          >
            Instant Matches
          </span>
          <div className="flex flex-col gap-1.5">
            {quickMatches.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => onSelectItem(item)}
                className="flex min-h-[48px] items-center justify-between gap-3 rounded-2xl border px-3 py-2 text-left"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <div className="min-w-0">
                  <strong className="block truncate text-xs font-bold">
                    {item.title}
                  </strong>
                  <span
                    className="text-[11px]"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {item.category} · {item.creatorHandle}
                  </span>
                </div>
                <span className="shrink-0 text-[11px] font-bold text-[#c084fc]">
                  Open
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {recentSearches.length > 0 && (
        <div className="flex flex-col gap-2">
          <div className="flex items-center justify-between">
            <span
              className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase"
              style={{ color: "var(--mobile-muted)" }}
            >
              <Clock size={13} aria-hidden="true" />
              Recent Searches
            </span>
            <button
              type="button"
              onClick={handleClearAllRecent}
              className="inline-flex min-h-[34px] items-center gap-1 text-xs font-semibold text-rose-400"
            >
              <Trash2 size={13} aria-hidden="true" />
              Clear all
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            {recentSearches.map((entry) => (
              <div
                key={entry}
                className="inline-flex items-center overflow-hidden rounded-full border"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setDraftQuery(entry);
                    executeSearch(entry);
                  }}
                  className="min-h-[36px] px-3 text-xs font-semibold"
                >
                  {entry}
                </button>
                <button
                  type="button"
                  onClick={() => handleRemoveRecent(entry)}
                  aria-label={`Remove ${entry} from recent searches`}
                  className="grid h-9 w-8 place-items-center opacity-70"
                >
                  <X size={13} />
                </button>
              </div>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <span
          className="inline-flex items-center gap-1.5 text-xs font-bold tracking-wide uppercase"
          style={{ color: "var(--mobile-muted)" }}
        >
          <Sparkles size={13} className="text-[#c084fc]" aria-hidden="true" />
          Popular Searches
        </span>
        <div className="flex flex-wrap gap-2">
          {SUGGESTED_SEARCH_KEYWORDS.map((keyword) => (
            <button
              key={keyword}
              type="button"
              onClick={() => {
                setDraftQuery(keyword);
                executeSearch(keyword);
              }}
              className="min-h-[36px] rounded-full border px-3.5 text-xs font-semibold transition-transform active:scale-95"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              {keyword}
            </button>
          ))}
        </div>
      </div>

      <MobileButton
        type="button"
        variant="primary"
        fullWidth
        leadingIcon={<Search size={16} aria-hidden="true" />}
        onClick={() => executeSearch(draftQuery)}
      >
        {draftQuery.trim()
          ? `Search "${draftQuery.trim()}"`
          : "Browse Filtered Results"}
      </MobileButton>
    </section>
  );
}
