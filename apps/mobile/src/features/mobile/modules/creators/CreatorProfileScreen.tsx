import { useCallback, useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  BadgeCheck,
  Calendar,
  Download,
  Heart,
  Layers,
  MapPin,
  MessageSquare,
  RefreshCw,
  ShieldAlert,
  Star,
  UserCheck,
  UserPlus,
  Users,
} from "lucide-react";
import {
  computeAdjustedFollowerCount,
  type CreatorProfileRecord,
  type CreatorUploadAsset,
} from "../../core/domain/creatorModels";
import {
  fetchCreatorProfileByIdentifier,
  formatCreatorCount,
  isCreatorFollowedByViewer,
  toggleFollowCreatorState,
} from "../../core/services/mobileCreatorService";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";
import { MobileStatusView } from "../../shared/ui/MobileStatusView";

type CreatorProfileScreenProps = {
  creatorIdOrHandle: string;
  initialCreator?: CreatorProfileRecord | null;
  isAuthenticated: boolean;
  onBack: () => void;
  onRequireAuth: (message: string) => void;
  onSelectUploadAsset: (asset: CreatorUploadAsset) => void;
  onSelectCreator: (creator: CreatorProfileRecord) => void;
  onOpenUploads: (
    creator: CreatorProfileRecord,
    uploads: CreatorUploadAsset[],
  ) => void;
  onOpenFollowers: (creator: CreatorProfileRecord) => void;
  onOpenFollowing: () => void;
  onOpenReviews: (creator: CreatorProfileRecord) => void;
};

function formatJoinDate(iso: string): string {
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return "2025";
  return d.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}

export function CreatorProfileScreen({
  creatorIdOrHandle,
  initialCreator = null,
  isAuthenticated,
  onBack,
  onRequireAuth,
  onSelectUploadAsset,
  onSelectCreator,
  onOpenUploads,
  onOpenFollowers,
  onOpenFollowing,
  onOpenReviews,
}: CreatorProfileScreenProps) {
  const [profile, setProfile] = useState<CreatorProfileRecord | null>(
    initialCreator,
  );
  const [uploads, setUploads] = useState<CreatorUploadAsset[]>([]);
  const [recommended, setRecommended] = useState<CreatorProfileRecord[]>([]);
  const [followed, setFollowed] = useState(false);
  const [categoryFilter, setCategoryFilter] = useState("All");
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [banner, setBanner] = useState<{
    tone: "error" | "warning" | "success" | "info";
    message: string;
  } | null>(null);

  const loadProfile = useCallback(
    async (isRefresh = false) => {
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      const res = await fetchCreatorProfileByIdentifier({
        creatorIdOrHandle,
        fallbackRecord: initialCreator ?? undefined,
      });

      setProfile(res.profile);
      setUploads(res.uploads);
      setRecommended(res.recommended);
      if (res.profile) {
        setFollowed(
          isCreatorFollowedByViewer(res.profile.slug || res.profile.id),
        );
      }

      if (res.errorMessage) {
        setBanner({
          tone: res.networkStatus === "offline" ? "warning" : "error",
          message: res.errorMessage,
        });
      } else {
        setBanner(null);
      }

      setLoading(false);
      setRefreshing(false);
    },
    [creatorIdOrHandle, initialCreator],
  );

  useEffect(() => {
    const timer = window.setTimeout(() => {
      void loadProfile(false);
    }, 0);
    return () => window.clearTimeout(timer);
  }, [loadProfile]);

  const categories = useMemo(() => {
    const unique = Array.from(new Set(uploads.map((item) => item.assetType)));
    return ["All", ...unique];
  }, [uploads]);

  const filteredUploads = useMemo(() => {
    if (categoryFilter === "All") return uploads;
    return uploads.filter((item) => item.assetType === categoryFilter);
  }, [categoryFilter, uploads]);

  function handleFollowPress() {
    if (!profile) return;
    if (profile.accountStatus === "suspended") {
      setBanner({
        tone: "warning",
        message: "Follow is disabled while this creator profile is under review.",
      });
      return;
    }

    const res = toggleFollowCreatorState({
      creator: profile,
      isAuthenticated,
    });
    if (res.requiresAuth) {
      onRequireAuth(`Sign in to follow ${profile.displayName}.`);
      return;
    }
    setFollowed(res.followed);
    setBanner({
      tone: res.followed ? "success" : "info",
      message: res.followed
        ? `Following ${profile.displayName}.`
        : `Unfollowed ${profile.displayName}.`,
    });
  }

  if (loading && !profile) {
    return (
      <section className="mobile-content" aria-label="Creator Profile">
        <div className="flex flex-col gap-4 pb-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <h1 className="text-xl font-extrabold">Creator Profile</h1>
          </div>
          <MobileStatusView
            kind="loading"
            title="Loading Creator Profile"
            description="Retrieving bio, stats, and published packs..."
          />
        </div>
      </section>
    );
  }

  if (!profile) {
    return (
      <section className="mobile-content" aria-label="Creator Profile">
        <div className="flex flex-col gap-4 pb-6">
          <div className="flex items-center gap-2.5">
            <button
              type="button"
              onClick={onBack}
              aria-label="Go back"
              className="grid h-11 w-11 place-items-center rounded-2xl border"
              style={{
                borderColor: "var(--mobile-border)",
                background: "var(--mobile-surface)",
              }}
            >
              <ArrowLeft size={19} />
            </button>
            <h1 className="text-xl font-extrabold">Creator Not Found</h1>
          </div>
          <MobileStatusView
            kind="empty"
            title="Creator profile unavailable"
            description="This creator handle could not be found."
            primaryActionLabel="Back to Creators"
            onPrimaryAction={onBack}
          />
        </div>
      </section>
    );
  }

  const displayFollowers = computeAdjustedFollowerCount(
    profile.followersCount,
    followed,
  );
  const isSuspended = profile.accountStatus === "suspended";

  return (
    <section className="mobile-content" aria-label="Creator Profile">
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
              <h1 className="truncate text-lg font-extrabold tracking-tight">
                {profile.displayName}
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                @{profile.handle.replace(/^@+/, "")}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => void loadProfile(true)}
            aria-label="Refresh creator profile"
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

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div
          className="mobile-card overflow-hidden p-0"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div
            className="h-24 w-full"
            style={{ background: profile.bannerGradient }}
          />
          <div className="px-4 pb-4">
            <div className="-mt-9 flex items-end justify-between gap-3">
              <img
                src={profile.avatarUrl}
                alt={profile.displayName}
                className="h-18 w-18 rounded-2xl border-2 object-cover"
                style={{
                  width: 72,
                  height: 72,
                  borderColor: "var(--mobile-bg, #0d0e15)",
                  background: "var(--mobile-surface-strong)",
                }}
              />
              <MobileButton
                variant={followed ? "secondary" : "primary"}
                disabled={isSuspended}
                onClick={handleFollowPress}
              >
                {followed ? <UserCheck size={15} /> : <UserPlus size={15} />}
                <span>{followed ? "Following" : "Follow"}</span>
              </MobileButton>
            </div>

            <div className="mt-3 flex items-center gap-1.5">
              <h2 className="text-lg font-extrabold">{profile.displayName}</h2>
              {profile.verified && (
                <BadgeCheck size={17} className="text-violet-400" />
              )}
            </div>

            <p
              className="mt-1 text-xs leading-relaxed"
              style={{ color: "var(--mobile-muted)" }}
            >
              {profile.bio}
            </p>

            <div
              className="mt-2.5 flex flex-wrap items-center gap-3 text-xs"
              style={{ color: "var(--mobile-muted)" }}
            >
              <span className="inline-flex items-center gap-1">
                <MapPin size={13} />
                {profile.location}
              </span>
              <span className="inline-flex items-center gap-1">
                <Calendar size={13} />
                Joined {formatJoinDate(profile.joinedAt)}
              </span>
            </div>

            <div className="mt-3 flex flex-wrap gap-1.5">
              {profile.specialties.map((spec) => (
                <span
                  key={spec}
                  className="rounded-lg px-2.5 py-1 text-[11px] font-semibold"
                  style={{
                    background: "var(--mobile-surface-strong)",
                    color: "var(--mobile-text)",
                  }}
                >
                  {spec}
                </span>
              ))}
            </div>

            <div
              className="mt-4 grid grid-cols-4 gap-2 border-t pt-3 text-center"
              style={{ borderColor: "var(--mobile-border)" }}
            >
              <button
                type="button"
                onClick={() => onOpenFollowers(profile)}
                className="rounded-xl p-1.5 transition-colors hover:opacity-80"
              >
                <div className="text-sm font-extrabold">
                  {formatCreatorCount(displayFollowers)}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  Followers
                </div>
              </button>

              <button
                type="button"
                onClick={() => onOpenUploads(profile, uploads)}
                className="rounded-xl p-1.5 transition-colors hover:opacity-80"
              >
                <div className="text-sm font-extrabold">
                  {uploads.length || profile.uploadsCount}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  Uploads
                </div>
              </button>

              <div className="rounded-xl p-1.5">
                <div className="text-sm font-extrabold">
                  {formatCreatorCount(profile.totalDownloadsCount)}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  Downloads
                </div>
              </div>

              <button
                type="button"
                onClick={() => onOpenReviews(profile)}
                className="rounded-xl p-1.5 transition-colors hover:opacity-80"
              >
                <div className="inline-flex items-center gap-0.5 text-sm font-extrabold">
                  <Star size={12} className="fill-amber-400 text-amber-400" />
                  {profile.averageRating.toFixed(1)}
                </div>
                <div
                  className="text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  Reviews
                </div>
              </button>
            </div>
          </div>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <MobileButton
            variant="secondary"
            onClick={() => onOpenUploads(profile, uploads)}
          >
            <Layers size={14} />
            <span>Uploads</span>
          </MobileButton>
          <MobileButton
            variant="secondary"
            onClick={() => onOpenReviews(profile)}
          >
            <MessageSquare size={14} />
            <span>Reviews</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onOpenFollowing}>
            <Users size={14} />
            <span>Following</span>
          </MobileButton>
        </div>

        {isSuspended ? (
          <div
            className="mobile-card flex flex-col gap-2 p-4"
            style={{
              borderColor: "rgba(245, 158, 11, 0.45)",
              background: "rgba(245, 158, 11, 0.08)",
            }}
          >
            <div className="flex items-center gap-2 text-sm font-bold text-amber-300">
              <ShieldAlert size={18} />
              <span>Creator Account Temporarily Suspended</span>
            </div>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              {profile.suspensionNotice ||
                "Public uploads and follow interactions are paused during policy verification."}
            </p>
          </div>
        ) : uploads.length === 0 ? (
          <MobileStatusView
            kind="empty"
            title="No published uploads yet"
            description="This creator has not published public items yet. Check back soon or explore similar creators below."
            primaryActionLabel="Open Creator Uploads"
            onPrimaryAction={() => onOpenUploads(profile, uploads)}
          />
        ) : (
          <div className="flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold">
                Published Creations ({filteredUploads.length})
              </h3>
              <button
                type="button"
                onClick={() => onOpenUploads(profile, uploads)}
                className="text-xs font-semibold text-violet-400"
              >
                Manage & See All
              </button>
            </div>

            {categories.length > 1 && (
              <div className="flex gap-2 overflow-x-auto pb-1">
                {categories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => setCategoryFilter(cat)}
                    className={`mobile-pill shrink-0 ${
                      categoryFilter === cat ? "mobile-pill-active" : ""
                    }`}
                  >
                    {cat}
                  </button>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-3">
              {filteredUploads.map((asset) => (
                <button
                  key={asset.id}
                  type="button"
                  onClick={() => onSelectUploadAsset(asset)}
                  className="mobile-card overflow-hidden p-0 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <div className="relative h-32 w-full">
                    <img
                      src={asset.imageUrl}
                      alt={asset.title}
                      className="h-full w-full object-cover"
                    />
                    <span className="absolute right-2 top-2 rounded-full bg-black/70 px-2 py-0.5 text-[10px] font-bold text-white">
                      {asset.isFree ? "Free" : `₹${asset.priceInr}`}
                    </span>
                  </div>
                  <div className="p-2.5">
                    <div className="truncate text-xs font-bold">
                      {asset.title}
                    </div>
                    <div
                      className="mt-1 flex items-center justify-between text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      <span>{asset.assetType}</span>
                      <span className="inline-flex items-center gap-2">
                        <span className="inline-flex items-center gap-0.5">
                          <Heart size={10} />
                          {formatCreatorCount(asset.likesCount)}
                        </span>
                        <span className="inline-flex items-center gap-0.5">
                          <Download size={10} />
                          {formatCreatorCount(asset.downloadsCount)}
                        </span>
                      </span>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {recommended.length > 0 && (
          <div className="flex flex-col gap-2.5 pt-1">
            <h3 className="text-sm font-bold">Recommended Similar Creators</h3>
            <div className="flex gap-2.5 overflow-x-auto pb-1">
              {recommended.map((rec) => (
                <button
                  key={rec.id}
                  type="button"
                  onClick={() => onSelectCreator(rec)}
                  className="mobile-card flex w-44 shrink-0 items-center gap-2.5 p-2.5 text-left"
                  style={{
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }}
                >
                  <img
                    src={rec.avatarUrl}
                    alt={rec.displayName}
                    className="h-10 w-10 shrink-0 rounded-xl object-cover"
                  />
                  <div className="min-w-0">
                    <div className="flex items-center gap-1">
                      <span className="truncate text-xs font-bold">
                        {rec.displayName}
                      </span>
                      {rec.verified && (
                        <BadgeCheck
                          size={13}
                          className="shrink-0 text-violet-400"
                        />
                      )}
                    </div>
                    <div
                      className="truncate text-[11px]"
                      style={{ color: "var(--mobile-muted)" }}
                    >
                      {rec.specialties[0]}
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
