import { useEffect, useRef, type RefObject } from "react";
import { Loader2 } from "lucide-react";

type ModuleFeedFooterProps = {
  hasMore: boolean;
  loadingMore: boolean;
  itemCount: number;
  onLoadMore: () => void;
  sentinelRef?: RefObject<HTMLDivElement | null>;
};

const BOTTOM_PROXIMITY_PX = 260;

export function ModuleFeedFooter({
  hasMore,
  loadingMore,
  itemCount,
  onLoadMore,
  sentinelRef,
}: ModuleFeedFooterProps) {
  const internalRef = useRef<HTMLDivElement | null>(null);
  const touchStartYRef = useRef<number | null>(null);
  const targetRef = sentinelRef ?? internalRef;

  useEffect(() => {
    const node = targetRef.current;
    if (!node || !hasMore || loadingMore) return;
    if (typeof IntersectionObserver === "undefined") return;

    const obs = new IntersectionObserver(
      (entries) => {
        if (entries[0]?.isIntersecting) {
          onLoadMore();
        }
      },
      { rootMargin: "140px" },
    );
    obs.observe(node);
    return () => obs.disconnect();
  }, [hasMore, loadingMore, onLoadMore, targetRef]);

  useEffect(() => {
    if (!hasMore || loadingMore || itemCount === 0) return;

    function isNearBottom() {
      const scrollBottom = window.scrollY + window.innerHeight;
      const docHeight = document.documentElement.scrollHeight;
      return scrollBottom >= docHeight - BOTTOM_PROXIMITY_PX;
    }

    function handleTouchStart(event: TouchEvent) {
      touchStartYRef.current = event.touches[0]?.clientY ?? null;
    }

    function handleTouchEnd(event: TouchEvent) {
      const startY = touchStartYRef.current;
      touchStartYRef.current = null;
      if (startY === null) return;
      const endY = event.changedTouches[0]?.clientY ?? startY;
      // Swipe up moves finger up (endY < startY)
      if (startY - endY > 28 && isNearBottom()) {
        onLoadMore();
      }
    }

    function handleScroll() {
      if (isNearBottom()) {
        onLoadMore();
      }
    }

    window.addEventListener("touchstart", handleTouchStart, { passive: true });
    window.addEventListener("touchend", handleTouchEnd, { passive: true });
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => {
      window.removeEventListener("touchstart", handleTouchStart);
      window.removeEventListener("touchend", handleTouchEnd);
      window.removeEventListener("scroll", handleScroll);
    };
  }, [hasMore, itemCount, loadingMore, onLoadMore]);

  if (loadingMore) {
    return (
      <div
        className="flex items-center justify-center gap-2 py-3 text-xs font-semibold text-[#c4b5fd]"
        role="status"
        aria-live="polite"
      >
        <Loader2
          size={18}
          className="vm-spin text-[#c084fc]"
          aria-hidden="true"
        />
        <span>Loading more items...</span>
      </div>
    );
  }

  if (hasMore) {
    return (
      <div
        ref={targetRef}
        className="flex items-center justify-center gap-2 py-3 text-xs font-medium text-[#a6add4]"
        aria-live="polite"
      >
        <Loader2
          size={17}
          className="vm-spin text-[#c084fc]"
          aria-hidden="true"
        />
        <span>Swipe up to load more...</span>
      </div>
    );
  }

  return (
    <p
      className="py-3 text-center text-[11.5px] font-semibold text-[#9498c2]"
      role="status"
    >
      No more items
    </p>
  );
}
