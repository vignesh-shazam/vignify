import type { DiscoveryItem } from "../../core/domain/discoveryModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { ModuleFeedFooter } from "../../shared/ui/ModuleFeedFooter.tsx";
import { DiscoveryAssetCard } from "./DiscoveryAssetCard.tsx";

type DiscoveryFeedGridProps = {
  items: readonly DiscoveryItem[];
  layout?: "grid" | "row";
  columns?: 2 | 3;
  loading: boolean;
  loadingMore: boolean;
  hasMore: boolean;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
  fromCache: boolean;
  savedIds: readonly string[];
  emptyTitle: string;
  emptyDescription: string;
  emptyActionLabel?: string;
  onEmptyAction?: () => void;
  onRetry: () => void;
  onLoadMore: () => void;
  onToggleSave: (id: string) => void;
  onSelect: (item: DiscoveryItem) => void;
};

export function DiscoveryFeedGrid({
  items,
  layout = "grid",
  columns = 2,
  loading,
  loadingMore,
  hasMore,
  networkStatus,
  errorMessage,
  fromCache,
  savedIds,
  emptyTitle,
  emptyDescription,
  emptyActionLabel,
  onEmptyAction,
  onRetry,
  onLoadMore,
  onToggleSave,
  onSelect,
}: DiscoveryFeedGridProps) {
  if (loading && items.length === 0) {
    return (
      <div
        className={
          layout === "row"
            ? "flex flex-col gap-3"
            : columns === 3
              ? "grid grid-cols-3 gap-2"
              : "grid grid-cols-2 gap-3"
        }
        aria-busy="true"
        aria-label="Loading items"
      >
        {Array.from({ length: columns === 3 ? 9 : 6 }).map((_, index) => (
          <div
            key={index}
            className={
              layout === "row"
                ? "vm-skeleton h-24 w-full"
                : "vm-skeleton aspect-[3/4] w-full"
            }
          />
        ))}
      </div>
    );
  }

  const showOfflineOrErrorFullState =
    items.length === 0 &&
    (networkStatus === "offline" ||
      networkStatus === "timeout" ||
      networkStatus === "error");

  if (showOfflineOrErrorFullState) {
    return (
      <MobileStatusView
        kind={networkStatus === "offline" ? "offline" : networkStatus === "timeout" ? "timeout" : "error"}
        title={
          networkStatus === "offline"
            ? "You are offline"
            : networkStatus === "timeout"
              ? "Request timed out"
              : "Could not load items"
        }
        description={
          errorMessage ||
          "Check your connection and tap Retry to load live items."
        }
        primaryActionLabel="Retry"
        onPrimaryAction={onRetry}
      />
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex flex-col gap-2">
        <MobileStatusView
          kind="empty"
          title={emptyTitle}
          description={emptyDescription}
          primaryActionLabel={emptyActionLabel}
          onPrimaryAction={onEmptyAction}
        />
        <ModuleFeedFooter
          hasMore={false}
          loadingMore={false}
          itemCount={0}
          onLoadMore={onLoadMore}
        />
      </div>
    );
  }

  const showWarningBanner =
    Boolean(errorMessage) && networkStatus === "offline";

  return (
    <div className="flex flex-col gap-3">
      {showWarningBanner && errorMessage && (
        <MobileFeedbackBanner
          tone="offline"
          message={
            fromCache ? `${errorMessage} (Cached preview)` : errorMessage
          }
        />
      )}

      <div
        className={
          layout === "row"
            ? "flex flex-col gap-2.5"
            : columns === 3
              ? "grid grid-cols-3 gap-2"
              : "grid grid-cols-2 gap-3"
        }
      >
        {items.map((item) => (
          <DiscoveryAssetCard
            key={item.id}
            item={item}
            variant={
              layout === "row" ? "row" : columns === 3 ? "tile" : "grid"
            }
            isSaved={savedIds.includes(item.id)}
            onToggleSave={onToggleSave}
            onSelect={onSelect}
          />
        ))}
      </div>

      <ModuleFeedFooter
        hasMore={hasMore}
        loadingMore={loadingMore}
        itemCount={items.length}
        onLoadMore={onLoadMore}
      />
    </div>
  );
}
