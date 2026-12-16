import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, BadgeCheck, RefreshCw, Search, Users, X } from "lucide-react";
import {
  computeAdjustedFollowerCount,
  type CreatorFollowerUser,
  type CreatorProfileRecord,
} from "../../core/domain/creatorModels";
import {
  fetchCreatorFollowersSample,
  formatCreatorCount,
  isCreatorFollowedByViewer,
} from "../../core/services/mobileCreatorService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorFollowersScreenProps = {
  creator: CreatorProfileRecord;
  viewerHandle?: string | null;
  onBack: () => void;
  onOpenDiscover: () => void;
};

export function CreatorFollowersScreen({
  creator,
  viewerHandle = null,
  onBack,
  onOpenDiscover,
}: CreatorFollowersScreenProps) {
  const [followers, setFollowers] = useState<CreatorFollowerUser[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadFollowers = useCallback(
    (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const followed = isCreatorFollowedByViewer(creator.slug || creator.id);
      const effectiveHandle = followed ? viewerHandle || "@you" : viewerHandle;
      const list = fetchCreatorFollowersSample(creator, effectiveHandle);
      setFollowers(list);
      setLoading(false);
      setRefreshing(false);
    },
    [creator, viewerHandle],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadFollowers(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadFollowers]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return followers;
    return followers.filter(
      (f) =>
        f.displayName.toLowerCase().includes(q) ||
        f.handle.toLowerCase().includes(q) ||
        f.bio.toLowerCase().includes(q) ||
        f.specialties.some((s) => s.toLowerCase().includes(q)),
    );
  }, [followers, query]);

  const isFollowed = isCreatorFollowedByViewer(creator.slug || creator.id);
  const totalFollowerCount = computeAdjustedFollowerCount(
    creator.followersCount,
    isFollowed,
  );

  return (
    <section className="mobile-content" aria-label="Creator Followers">
      <div className="flex flex-col gap-4 pb-6">
        <div className="flex items-center justify-between gap-2">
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
            <div className="min-w-0">
              <h1 className="truncate text-xl font-extrabold tracking-tight">
                {creator.displayName} Followers
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {formatCreatorCount(totalFollowerCount)} community followers
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadFollowers(true)}
            aria-label="Refresh followers"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RefreshCw
              size={16}
              className={refreshing ? "vm-spin" : undefined}
            />
          </button>
        </div>

        <div
          className="flex items-center gap-2 rounded-2xl border px-3 py-2"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <Search
            size={16}
            className="shrink-0"
            style={{ color: "var(--mobile-muted)" }}
          />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search followers by name or handle..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear search"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Followers"
            description="Fetching recent followers..."
          />
        ) : filtered.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No followers match"
            description="Try a different keyword or browse more creators."
            primaryActionLabel={query ? "Clear Search" : "Discover Creators"}
            onPrimaryAction={query ? () => setQuery("") : onOpenDiscover}
          />
        ) : (
          <div className="flex flex-col gap-2.5">
            {filtered.map((follower) => (
              <div
                key={follower.id}
                className="mobile-card flex items-start gap-3 p-3.5"
                style={{
                  borderColor: "var(--mobile-border)",
                  background: "var(--mobile-surface)",
                }}
              >
                <img
                  src={follower.avatarUrl}
                  alt={follower.displayName}
                  className="h-11 w-11 shrink-0 rounded-xl object-cover"
                />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-1.5">
                    <span className="truncate text-sm font-bold">
                      {follower.displayName}
                    </span>
                    {follower.verified && (
                      <BadgeCheck size={14} className="shrink-0 text-violet-400" />
                    )}
                    <span
                      className="truncate text-xs"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {follower.handle}
                    </span>
                  </div>
                  <p
                    className="mt-1 text-xs leading-relaxed"
                    style={{ color: "var(--mobile-muted)" }}
                  >
                    {follower.bio}
                  </p>
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {follower.specialties.slice(0, 3).map((spec) => (
                      <span
                        key={spec}
                        className="rounded-lg px-2 py-0.5 text-[10px] font-medium"
                        style={{
                          background: "var(--mobile-surface-strong)",
                          color: "var(--mobile-text)",
                        }}
                      >
                        {spec}
                      </span>
                    ))}
                  </div>
                </div>
              </div>
            ))}

            <MobileButton
              variant="secondary"
              fullWidth
              onClick={onOpenDiscover}
            >
              <Users size={15} />
              <span>Browse More Creators</span>
            </MobileButton>
          </div>
        )}
      </div>
    </section>
  );
}
