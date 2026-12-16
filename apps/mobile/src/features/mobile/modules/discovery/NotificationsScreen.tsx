import { useState } from "react";
import {
  ArrowLeft,
  Bell,
  CheckCheck,
  Heart,
  RefreshCw,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import {
  computeUnreadNotificationCount,
  filterNotificationsByCategory,
  formatRelativeTimestamp,
  type MobileNotificationItem,
  type NotificationCategory,
  type NotificationFilterTab,
} from "../../core/domain/discoveryModels.ts";
import type { DiscoveryNetworkStatus } from "../../core/services/mobileDiscoveryService.ts";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";
import { MobileStatusView } from "../../shared/ui/MobileStatusView.tsx";
import { DiscoveryPullToRefresh } from "./DiscoveryPullToRefresh.tsx";

type NotificationsScreenProps = {
  notifications: readonly MobileNotificationItem[];
  loading: boolean;
  refreshing: boolean;
  networkStatus: DiscoveryNetworkStatus;
  errorMessage: string | null;
  fromCache: boolean;
  onBack: () => void;
  onRefresh: () => void | Promise<void>;
  onMarkRead: (notification: MobileNotificationItem) => void;
  onMarkAllRead: () => void;
  onNavigateTarget: (notification: MobileNotificationItem) => void;
};

function NotificationIcon({ category }: { category: NotificationCategory }) {
  switch (category) {
    case "likes":
      return <Heart size={16} className="text-pink-400" />;
    case "releases":
      return <Sparkles size={16} className="text-[#c084fc]" />;
    case "system":
    default:
      return <ShieldCheck size={16} className="text-cyan-400" />;
  }
}

const FILTER_TABS: readonly { id: NotificationFilterTab; label: string }[] = [
  { id: "all", label: "All" },
  { id: "releases", label: "Releases" },
  { id: "likes", label: "Likes" },
  { id: "system", label: "System" },
];

export function NotificationsScreen({
  notifications,
  loading,
  refreshing,
  networkStatus,
  errorMessage,
  fromCache,
  onBack,
  onRefresh,
  onMarkRead,
  onMarkAllRead,
  onNavigateTarget,
}: NotificationsScreenProps) {
  const [activeTab, setActiveTab] = useState<NotificationFilterTab>("all");

  const unreadCount = computeUnreadNotificationCount(notifications);
  const filtered = filterNotificationsByCategory(notifications, activeTab);

  function handleItemPress(item: MobileNotificationItem) {
    if (!item.isRead) {
      onMarkRead(item);
    }
    onNavigateTarget(item);
  }

  return (
    <section className="mobile-content" aria-label="Notifications">
      <DiscoveryPullToRefresh
        refreshing={refreshing}
        onRefresh={onRefresh}
      >
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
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
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Notifications
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {unreadCount > 0
                  ? `${unreadCount} unread update${unreadCount === 1 ? "" : "s"}`
                  : "You are all caught up"}
              </p>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            {unreadCount > 0 && (
              <button
                type="button"
                onClick={onMarkAllRead}
                aria-label="Mark all notifications as read"
                className="inline-flex h-10 items-center gap-1 rounded-xl border px-2.5 text-xs font-bold text-[#c084fc]"
                style={{
                  background: "var(--mobile-surface)",
                  borderColor: "var(--mobile-border)",
                }}
              >
                <CheckCheck size={14} aria-hidden="true" />
                <span>Read all</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => void onRefresh()}
              aria-label="Refresh notifications"
              className="grid h-10 w-10 place-items-center rounded-xl border"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <RefreshCw
                size={15}
                className={refreshing ? "vm-spin" : undefined}
              />
            </button>
          </div>
        </div>

        <div
          className="flex gap-2 overflow-x-auto pb-1"
          role="tablist"
          aria-label="Notification filter categories"
        >
          {FILTER_TABS.map(({ id, label }) => {
            const active = activeTab === id;
            return (
              <button
                key={id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setActiveTab(id)}
                className={`min-h-[36px] shrink-0 rounded-full border px-3.5 text-xs font-bold ${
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
                {label}
              </button>
            );
          })}
        </div>

        {errorMessage && (
          <MobileFeedbackBanner
            tone={networkStatus === "offline" ? "offline" : "warning"}
            message={
              fromCache ? `${errorMessage} (Cached inbox)` : errorMessage
            }
          />
        )}

        {loading && notifications.length === 0 ? (
          <div className="flex flex-col gap-2.5" aria-busy="true">
            {Array.from({ length: 4 }).map((_, idx) => (
              <div key={idx} className="vm-skeleton h-20 w-full" />
            ))}
          </div>
        ) : filtered.length === 0 ? (
          <MobileStatusView
            kind="empty"
            customIcon={<Bell size={24} />}
            title="No notifications here"
            description={
              activeTab === "all"
                ? "New wallpaper drops, likes and system notices will appear here."
                : `No ${activeTab} notifications right now.`
            }
            primaryActionLabel={activeTab === "all" ? "Refresh" : "Show All"}
            onPrimaryAction={
              activeTab === "all"
                ? () => void onRefresh()
                : () => setActiveTab("all")
            }
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map((item) => (
              <article
                key={item.id}
                className="flex items-start gap-3 rounded-2xl border p-3 transition-colors"
                style={{
                  background: item.isRead
                    ? "var(--mobile-surface)"
                    : "var(--mobile-surface-raised)",
                  borderColor: item.isRead
                    ? "var(--mobile-border)"
                    : "rgba(192, 132, 252, 0.52)",
                }}
              >
                <div
                  className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border"
                  style={{
                    background: "rgba(15, 23, 42, 0.35)",
                    borderColor: "var(--mobile-border)",
                  }}
                >
                  <NotificationIcon category={item.category} />
                </div>

                <button
                  type="button"
                  onClick={() => handleItemPress(item)}
                  className="flex min-w-0 flex-1 flex-col items-start gap-1 text-left"
                >
                  <div className="flex w-full items-center justify-between gap-2">
                    <strong className="truncate text-xs font-extrabold">
                      {item.title}
                    </strong>
                    <span
                      className="shrink-0 text-[10.5px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {formatRelativeTimestamp(item.createdAt)}
                    </span>
                  </div>
                  <p
                    className="text-xs leading-relaxed"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {item.body}
                  </p>
                  <div className="flex items-center gap-2 pt-0.5 text-[11px] font-bold text-[#c084fc]">
                    <span>Open feed</span>
                    {!item.isRead && (
                      <span
                        className="inline-block h-2 w-2 rounded-full bg-fuchsia-400"
                        aria-label="Unread"
                      />
                    )}
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </DiscoveryPullToRefresh>
    </section>
  );
}
