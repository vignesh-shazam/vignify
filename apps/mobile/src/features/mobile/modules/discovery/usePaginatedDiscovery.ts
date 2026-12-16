import { useCallback, useEffect, useRef, useState } from "react";
import {
  DISCOVERY_PAGE_SIZE,
  mergePaginatedDiscoveryItems,
  type DiscoveryCategorySlug,
  type DiscoveryItem,
  type DiscoveryPricingFilter,
  type DiscoverySortMode,
} from "../../core/domain/discoveryModels.ts";
import {
  fetchPaginatedDiscovery,
  type DiscoveryNetworkStatus,
} from "../../core/services/mobileDiscoveryService.ts";

export type UsePaginatedDiscoveryParams = {
  sort: DiscoverySortMode;
  category: DiscoveryCategorySlug;
  pricing?: DiscoveryPricingFilter;
  query?: string;
  pageSize?: number;
  initialSeed?: readonly DiscoveryItem[];
};

type FeedState = {
  items: DiscoveryItem[];
  page: number;
  hasMore: boolean;
  loading: boolean;
  loadingMore: boolean;
  refreshing: boolean;
  fromCache: boolean;
  source: "live" | "cache" | "curated";
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
  loadedKey: string;
};

function makeFilterKey(params: {
  sort: DiscoverySortMode;
  category: DiscoveryCategorySlug;
  pricing: DiscoveryPricingFilter;
  query: string;
}): string {
  return `${params.sort}|${params.category}|${params.pricing}|${params.query.trim().toLowerCase()}`;
}

export function usePaginatedDiscovery({
  sort,
  category,
  pricing = "all",
  query = "",
  pageSize = DISCOVERY_PAGE_SIZE,
  initialSeed = [],
}: UsePaginatedDiscoveryParams) {
  const filterKey = makeFilterKey({ sort, category, pricing, query });
  const requestSeqRef = useRef(0);

  const [state, setState] = useState<FeedState>(() => ({
    items: [...initialSeed],
    page: 0,
    hasMore: false,
    loading: initialSeed.length === 0,
    loadingMore: false,
    refreshing: false,
    fromCache: false,
    source: "curated",
    networkStatus: "ok",
    errorMessage: null,
    loadedKey: "",
  }));

  const executeFetch = useCallback(
    async (
      targetPage: number,
      mode: "initial" | "refresh" | "more",
      seq: number,
      activeKey: string,
    ) => {
      const response = await fetchPaginatedDiscovery({
        page: targetPage,
        pageSize,
        sort,
        category,
        pricing,
        query,
        forceRefresh: mode === "refresh",
      });

      if (seq !== requestSeqRef.current) return;

      setState((prev) => ({
        items:
          targetPage === 0
            ? response.items
            : mergePaginatedDiscoveryItems(prev.items, response.items),
        page: targetPage,
        hasMore: response.hasMore,
        loading: false,
        loadingMore: false,
        refreshing: false,
        fromCache: response.fromCache,
        source: response.source,
        networkStatus: response.networkStatus,
        errorMessage: response.errorMessage,
        loadedKey: activeKey,
      }));
    },
    [category, pageSize, pricing, query, sort],
  );

  useEffect(() => {
    const seq = ++requestSeqRef.current;
    const activeKey = filterKey;
    const timer = window.setTimeout(() => {
      void executeFetch(0, "initial", seq, activeKey);
    }, 0);

    return () => {
      window.clearTimeout(timer);
    };
  }, [executeFetch, filterKey]);

  const refresh = useCallback(async () => {
    const seq = ++requestSeqRef.current;
    setState((prev) => ({
      ...prev,
      refreshing: true,
      errorMessage: null,
    }));
    await executeFetch(0, "refresh", seq, filterKey);
  }, [executeFetch, filterKey]);

  const loadMore = useCallback(async () => {
    if (state.loadingMore || state.loading || !state.hasMore) return;
    const seq = ++requestSeqRef.current;
    const nextPage = state.page + 1;
    setState((prev) => ({ ...prev, loadingMore: true }));
    await executeFetch(nextPage, "more", seq, filterKey);
  }, [executeFetch, filterKey, state.hasMore, state.loading, state.loadingMore, state.page]);

  const isTransitioning = state.loadedKey !== filterKey;

  return {
    items: state.items,
    loading: state.loading || (isTransitioning && state.items.length === 0),
    isUpdating: isTransitioning,
    loadingMore: state.loadingMore,
    refreshing: state.refreshing,
    hasMore: state.hasMore,
    fromCache: state.fromCache,
    source: state.source,
    networkStatus: state.networkStatus,
    errorMessage: state.errorMessage,
    refresh,
    loadMore,
  };
}
