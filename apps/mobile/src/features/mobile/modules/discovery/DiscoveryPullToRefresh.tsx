import { useRef, useState, type ReactNode, type TouchEvent } from "react";
import { RefreshCw } from "lucide-react";

type DiscoveryPullToRefreshProps = {
  refreshing: boolean;
  onRefresh: () => void | Promise<void>;
  children: ReactNode;
};

const PULL_THRESHOLD_PX = 58;

export function DiscoveryPullToRefresh({
  refreshing,
  onRefresh,
  children,
}: DiscoveryPullToRefreshProps) {
  const startYRef = useRef<number | null>(null);
  const [pullDistance, setPullDistance] = useState(0);

  function handleTouchStart(event: TouchEvent<HTMLDivElement>) {
    if (refreshing || window.scrollY > 4) {
      startYRef.current = null;
      return;
    }
    startYRef.current = event.touches[0]?.clientY ?? null;
  }

  function handleTouchMove(event: TouchEvent<HTMLDivElement>) {
    if (startYRef.current === null || refreshing) return;
    const currentY = event.touches[0]?.clientY ?? startYRef.current;
    const delta = currentY - startYRef.current;
    if (delta > 6 && window.scrollY <= 4) {
      setPullDistance(Math.min(76, Math.round(delta * 0.45)));
    } else {
      setPullDistance(0);
    }
  }

  function handleTouchEnd() {
    if (pullDistance >= PULL_THRESHOLD_PX && !refreshing) {
      void onRefresh();
    }
    startYRef.current = null;
    setPullDistance(0);
  }

  return (
    <div
      className="flex flex-col gap-2.5"
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleTouchEnd}
      onTouchCancel={handleTouchEnd}
    >
      {(pullDistance > 12 || refreshing) && (
        <div
          className="flex items-center justify-center gap-2 rounded-2xl border border-purple-400/25 bg-purple-500/10 py-2 text-xs font-semibold text-[#c084fc]"
          role="status"
          aria-live="polite"
        >
          <RefreshCw
            size={14}
            className={refreshing ? "vm-spin" : undefined}
            aria-hidden="true"
          />
          <span>
            {refreshing
              ? "Refreshing discovery feed..."
              : pullDistance >= PULL_THRESHOLD_PX
                ? "Release to refresh"
                : "Pull down to refresh"}
          </span>
        </div>
      )}
      {children}
    </div>
  );
}
