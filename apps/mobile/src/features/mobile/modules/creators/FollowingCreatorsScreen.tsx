import { useCallback, useEffect, useMemo, useState } from "react";
import { ArrowLeft, RefreshCw, Search, Users, X } from "lucide-react";
import type { CreatorProfileRecord } from "../../core/domain/creatorModels";
import { getFollowedCreatorIds } from "../../core/services/creatorStorage";
import {
  fetchFollowingCreatorsDirectory,
  toggleFollowCreatorState,
} from "../../core/services/mobileCreatorService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";
import { CreatorDirectoryCard } from "./CreatorDirectoryCard";

type FollowingCreatorsScreenProps = {
  isAuthenticated: boolean;
  onBack: () => void;
  onOpenDiscover: () => void;
  onSelectCreator: (creator: CreatorProfileRecord) => void;
  onRequireAuth: (message: string) => void;
};

export function FollowingCreatorsScreen({
  isAuthenticated,
  onBack,
  onOpenDiscover,
  onSelectCreator,
  onRequireAuth,
}: FollowingCreatorsScreenProps) {
  const [creators, setCreators] = useState<CreatorProfileRecord[]>([]);
  const [followedKeys, setFollowedKeys] = useState<string[]>([]);
  const [query, setQuery] = useState("");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadFollowing = useCallback((isRefresh = false) => {
    if (isRefresh) setRefreshing(true);
    else setLoading(true);

    try {
      const list = fetchFollowingCreatorsDirectory();
      setCreators(list);
      setFollowedKeys(getFollowedCreatorIds());
    } catch {
      setBanner({
        tone: "error",
        message: "Unable to load followed creators right now.",
      });
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  }, []);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      loadFollowing(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadFollowing]);

  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return creators;
    return creators.filter(
      (c) =>
        c.displayName.toLowerCase().includes(q) ||
        c.handle.toLowerCase().includes(q) ||
        c.bio.toLowerCase().includes(q) ||
        c.specialties.some((s) => s.toLowerCase().includes(q)),
    );
  }, [creators, query]);

  function handleToggleFollow(creator: CreatorProfileRecord) {
    const res = toggleFollowCreatorState({ creator, isAuthenticated });
    if (res.requiresAuth) {
      onRequireAuth(`Sign in to manage following for ${creator.displayName}.`);
      return;
    }
    const nextList = fetchFollowingCreatorsDirectory();
    setCreators(nextList);
    setFollowedKeys(getFollowedCreatorIds());
    setBanner({
      tone: res.followed ? "success" : "info",
      message: res.followed
        ? `Following ${creator.displayName}.`
        : `Unfollowed ${creator.displayName}.`,
    });
  }

  return (
    <section className="mobile-content" aria-label="Following Creators">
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
            <div>
              <h1 className="text-xl font-extrabold tracking-tight">
                Following
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {creators.length} creators you follow
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => loadFollowing(true)}
            aria-label="Refresh following list"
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
            placeholder="Filter followed creators..."
            className="w-full bg-transparent text-sm outline-none"
          />
          {query.length > 0 && (
            <button
              type="button"
              onClick={() => setQuery("")}
              aria-label="Clear filter"
              className="grid h-7 w-7 shrink-0 place-items-center rounded-lg"
            >
              <X size={15} />
            </button>
          )}
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        {!isAuthenticated && (
          <MobileFeedbackBanner
            tone="info"
            message="Sign in to sync followed creators across your Vignify sessions."
          />
        )}

        {loading ? (
          <MobileStatusView
            kind="loading"
            title="Loading Following"
            description="Fetching your followed creators..."
          />
        ) : creators.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="Not following any creators yet"
            description="Follow verified artists across wallpapers, themes, icons, and live backgrounds."
            primaryActionLabel="Discover Creators"
            onPrimaryAction={onOpenDiscover}
          />
        ) : filtered.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No matches in Following"
            description="Try a different search keyword."
            primaryActionLabel="Clear Search"
            onPrimaryAction={() => setQuery("")}
          />
        ) : (
          <div className="flex flex-col gap-3">
            {filtered.map((creator) => (
              <CreatorDirectoryCard
                key={creator.id}
                creator={creator}
                isFollowed={followedKeys.includes(creator.slug || creator.id)}
                onSelect={onSelectCreator}
                onToggleFollow={handleToggleFollow}
              />
            ))}

            <MobileButton
              variant="secondary"
              fullWidth
              onClick={onOpenDiscover}
            >
              <Users size={15} />
              <span>Discover More Creators</span>
            </MobileButton>
          </div>
        )}
      </div>
    </section>
  );
}
