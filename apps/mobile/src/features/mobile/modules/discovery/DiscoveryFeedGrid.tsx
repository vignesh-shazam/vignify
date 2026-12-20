import { useEffect, useRef } from "react";
import { Loader2, RefreshCw } from "lucide-react";
import type { DiscoveryItem } from "../../core/domain/discoveryModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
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
  const sentinelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const node = sentinelRef.current;
    if (!node || !hasMore || loading || loadingMore) return;
    if (typeof IntersectionObserver === "undefined") return;

    const observer = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "160px" },
    );

    observer.observe(node);
    return () => observer.disconnect();
  }, [hasMore, loading, loadingMore, onLoadMore]);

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
      <MobileStatusView
        kind="empty"
        title={emptyTitle}
        description={emptyDescription}
        primaryActionLabel={emptyActionLabel}
        onPrimaryAction={onEmptyAction}
      />
    );
  }

  const showWarningBanner =
    Boolean(errorMessage) &&
    (networkStatus === "offline" ||
      networkStatus === "timeout" ||
      networkStatus === "error");

  return (
    <div className="flex flex-col gap-3">
      {showWarningBanner && errorMessage && (
        <div className="flex flex-col gap-2">
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={
              fromCache ? `${errorMessage} (Cached preview)` : errorMessage
            }
          />
          <MobileButton
            type="button"
            variant="secondary"
            leadingIcon={<RefreshCw size={14} aria-hidden="true" />}
            onClick={onRetry}
          >
            Retry Connection
          </MobileButton>
        </div>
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

      {hasMore ? (
        <div
          ref={sentinelRef}
          className="flex flex-col items-center gap-2 pt-2"
        >
          <MobileButton
            type="button"
            variant="secondary"
            fullWidth
            disabled={loadingMore}
            leadingIcon={
              loadingMore ? (
                <Loader2 size={15} className="vm-spin" aria-hidden="true" />
              ) : undefined
            }
            onClick={onLoadMore}
          >
            {loadingMore ? "Loading more items..." : "Load More"}
          </MobileButton>
        </div>
      ) : (
        <p
          className="py-2 text-center text-[11px] font-medium"
          style={{ color: "var(--mobile-muted)" }}
        >
          You have reached the end of this feed.
        </p>
      )}
    </div>
  );
}
