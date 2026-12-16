import { BadgeCheck, Layers, UserCheck, UserPlus, Users } from "lucide-react";
import type { CreatorProfileRecord } from "../../core/domain/creatorModels";
import {
  formatCreatorCount,
  isCreatorFollowedByViewer,
} from "../../core/services/mobileCreatorService";
import { computeAdjustedFollowerCount } from "../../core/domain/creatorModels";

type CreatorDirectoryCardProps = {
  creator: CreatorProfileRecord;
  isFollowed?: boolean;
  onSelect: (creator: CreatorProfileRecord) => void;
  onToggleFollow: (creator: CreatorProfileRecord) => void;
};

export function CreatorDirectoryCard({
  creator,
  isFollowed,
  onSelect,
  onToggleFollow,
}: CreatorDirectoryCardProps) {
  const followed =
    isFollowed ?? isCreatorFollowedByViewer(creator.slug || creator.id);
  const displayFollowers = computeAdjustedFollowerCount(
    creator.followersCount,
    followed,
  );

  return (
    <article
      className="mobile-card overflow-hidden p-0 transition-transform active:scale-[0.99]"
      style={{
        borderColor: "var(--mobile-border)",
        background: "var(--mobile-surface)",
      }}
    >
      <div
        role="button"
        tabIndex={0}
        onClick={() => onSelect(creator)}
        onKeyDown={(e) => {
          if (e.key === "Enter" || e.key === " ") {
            e.preventDefault();
            onSelect(creator);
          }
        }}
        className="w-full cursor-pointer text-left"
        aria-label={`Open ${creator.displayName} creator profile`}
      >
        <div
          className="h-14 w-full"
          style={{ background: creator.bannerGradient }}
        />

        <div className="px-3.5 pb-3.5">
          <div className="-mt-7 flex items-end justify-between gap-2">
            <img
              src={creator.avatarUrl}
              alt={`${creator.displayName} avatar`}
              className="h-14 w-14 rounded-2xl border-2 object-cover"
              style={{
                borderColor: "var(--mobile-bg, #0d0e15)",
                background: "var(--mobile-surface-strong)",
              }}
            />
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleFollow(creator);
              }}
              aria-pressed={followed}
              className="inline-flex h-9 items-center gap-1.5 rounded-xl px-3 text-xs font-semibold transition-colors"
              style={
                followed
                  ? {
                      background: "rgba(139, 92, 246, 0.18)",
                      border: "1px solid rgba(167, 139, 250, 0.45)",
                      color: "#ddd6fe",
                    }
                  : {
                      background:
                        "linear-gradient(135deg, #8b5cf6 0%, #6366f1 100%)",
                      color: "#ffffff",
                    }
              }
            >
              {followed ? <UserCheck size={14} /> : <UserPlus size={14} />}
              <span>{followed ? "Following" : "Follow"}</span>
            </button>
          </div>

          <div className="mt-2.5 flex items-center gap-1.5">
            <h3 className="truncate text-sm font-bold">{creator.displayName}</h3>
            {creator.verified && (
              <BadgeCheck
                size={15}
                className="shrink-0 text-violet-400"
                aria-label="Verified creator"
              />
            )}
            <span
              className="truncate text-xs"
              style={{ color: "var(--mobile-muted)" }}
            >
              @{creator.handle.replace(/^@+/, "")}
            </span>
          </div>

          <p
            className="mt-1 line-clamp-2 text-xs leading-relaxed"
            style={{ color: "var(--mobile-muted)" }}
          >
            {creator.bio}
          </p>

          <div className="mt-2.5 flex flex-wrap gap-1.5">
            {creator.specialties.slice(0, 3).map((spec) => (
              <span
                key={spec}
                className="rounded-lg px-2 py-0.5 text-[11px] font-medium"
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
            className="mt-3 flex items-center gap-4 border-t pt-2.5 text-xs"
            style={{
              borderColor: "var(--mobile-border)",
              color: "var(--mobile-muted)",
            }}
          >
            <span className="inline-flex items-center gap-1 font-semibold">
              <Users size={13} />
              {formatCreatorCount(displayFollowers)} followers
            </span>
            <span className="inline-flex items-center gap-1 font-semibold">
              <Layers size={13} />
              {creator.uploadsCount} uploads
            </span>
          </div>
        </div>
      </div>
    </article>
  );
}
