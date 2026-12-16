import { useState } from "react";
import { ArrowLeft, LayoutGrid, List, RefreshCw, Search } from "lucide-react";
import {
  MOBILE_DISCOVERY_CATEGORIES,
  getCategoryDisplayName,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import { DiscoveryFeedGrid } from "./DiscoveryFeedGrid.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";
import { usePaginatedDiscovery } from "./usePaginatedDiscovery.ts";

type SearchResultsScreenProps = {
  query: string;
  category: DiscoveryCategorySlug;
  savedIds: readonly string[];
  onBackToSearch: () => void;
  onEditSearch: () => void;
  onCategoryChange: (category: DiscoveryCategorySlug) => void;
  onResetSearch: () => void;
  onToggleSave: (id: string) => void;
  onSelect: (item: DiscoveryItem) => void;
};

export function SearchResultsScreen({
  query,
  category,
  savedIds,
  onBackToSearch,
  onEditSearch,
  onCategoryChange,
  onResetSearch,
  onToggleSave,
  onSelect,
}: SearchResultsScreenProps) {
  const [sortMode, setSortMode] = useState<DiscoverySortMode>("relevant");
  const [pricingFilter, setPricingFilter] =
    useState<DiscoveryPricingFilter>("all");
  const [layoutMode, setLayoutMode] = useState<"grid" | "row">("grid");

  const results = usePaginatedDiscovery({
    sort: sortMode,
    category,
    pricing: pricingFilter,
    query,
    pageSize: 10,
  });

  function handleResetAll() {
    setPricingFilter("all");
    setSortMode("relevant");
    onResetSearch();
  }

  return (
    <section className="mobile-content" aria-label="Search Results">
      <DiscoveryPullToRefresh
        refreshing={results.refreshing}
        onRefresh={results.refresh}
      >
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onBackToSearch}
            aria-label="Back to search"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <ArrowLeft size={18} />
          </button>

          <button
            type="button"
            onClick={onEditSearch}
            className="flex min-h-[46px] flex-1 items-center gap-2 rounded-2xl border px-3 text-left text-xs"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <Search size={15} style={{ color: "var(--mobile-muted)" }} />
            <span className="truncate font-semibold">
              {query.trim()
                ? query.trim()
                : `All in ${getCategoryDisplayName(category)}`}
            </span>
          </button>

          <button
            type="button"
            onClick={() => void results.refresh()}
            aria-label="Refresh search results"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <RefreshCw
              size={15}
              className={results.refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div className="flex items-center justify-between gap-2 text-xs">
          <span style={{ color: "var(--mobile-muted)" }}>
            {results.loading
              ? "Searching catalog..."
              : `${results.items.length} result${results.items.length === 1 ? "" : "s"}${query.trim() ? ` for "${query.trim()}"` : ""}`}
          </span>

          <div className="flex items-center gap-1.5">
            <select
              aria-label="Filter by pricing"
              value={pricingFilter}
              onChange={(event) =>
                setPricingFilter(event.target.value as DiscoveryPricingFilter)
              }
              className="min-h-[34px] rounded-xl border px-2 text-xs font-semibold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
                color: "var(--mobile-text)",
              }}
            >
              <option value="all">All</option>
              <option value="free">Free</option>
              <option value="premium">Premium</option>
            </select>

            <button
              type="button"
              onClick={() =>
                setLayoutMode((prev) => (prev === "grid" ? "row" : "grid"))
              }
              aria-label="Toggle layout"
              className="grid h-9 w-9 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              {layoutMode === "grid" ? (
                <List size={15} />
              ) : (
                <LayoutGrid size={15} />
              )}
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1">
          <button
            type="button"
            onClick={() => onCategoryChange("all")}
            className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
              category === "all"
                ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                : ""
            }`}
            style={
              category === "all"
                ? undefined
                : {
                    background: "var(--mobile-surface)",
                    borderColor: "var(--mobile-border)",
                  }
            }
          >
            All
          </button>
          {MOBILE_DISCOVERY_CATEGORIES.map((cat) => {
            const active = category === cat.slug;
            return (
              <button
                key={cat.slug}
                type="button"
                onClick={() => onCategoryChange(cat.slug)}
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

        <div className="flex items-center gap-1.5" role="group" aria-label="Sort search results">
          {(
            [
              { id: "relevant", label: "Relevant" },
              { id: "trending", label: "Most Popular" },
              { id: "latest", label: "Latest" },
            ] as const
          ).map(({ id, label }) => {
            const active = sortMode === id;
            return (
              <button
                key={id}
                type="button"
                aria-pressed={active}
                onClick={() => setSortMode(id)}
                className={`min-h-[34px] rounded-xl border px-3 text-xs font-bold ${
                  active ? "border-[#c084fc] bg-purple-500/20 text-[#e9d5ff]" : ""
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
                {label}
              </button>
            );
          })}
        </div>

        <DiscoveryFeedGrid
          items={results.items}
          layout={layoutMode}
          loading={results.loading}
          loadingMore={results.loadingMore}
          hasMore={results.hasMore}
          networkStatus={results.networkStatus}
          errorMessage={results.errorMessage}
          fromCache={results.fromCache}
          savedIds={savedIds}
          emptyTitle="No matching items found"
          emptyDescription={
            query.trim()
              ? `No results matched "${query.trim()}". Try clearing filters or searching another style.`
              : "No items matched these filters."
          }
          emptyActionLabel="Reset Filters & Search"
          onEmptyAction={handleResetAll}
          onRetry={() => void results.refresh()}
          onLoadMore={() => void results.loadMore()}
          onToggleSave={onToggleSave}
          onSelect={onSelect}
        />
      </DiscoveryPullToRefresh>
    </section>
  );
}
