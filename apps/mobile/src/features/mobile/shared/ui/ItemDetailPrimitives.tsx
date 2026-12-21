import type { ReactNode } from "react";
import {
  BadgeCheck,
  Flag,
  Heart,
  Lock,
  Share2,
  ShieldCheck,
} from "lucide-react";

export async function shareMobileItem({
  title,
  creatorHandle,
  kindLabel,
}: {
  title: string;
  creatorHandle: string;
  kindLabel: string;
}): Promise<string | null> {
  const shareText = `${title} by ${creatorHandle} on Vignify`;
  try {
    if (
      typeof navigator !== "undefined" &&
      typeof navigator.share === "function"
    ) {
      await navigator.share({
        title,
        text: shareText,
        url: window.location.href,
      });
      return `Shared ${kindLabel} link.`;
    }
    if (typeof navigator !== "undefined" && navigator.clipboard) {
      await navigator.clipboard.writeText(shareText);
      return `${kindLabel} details copied to clipboard.`;
    }
    return "Ready to share.";
  } catch {
    return null;
  }
}

export function DetailTopActionsBar({
  itemLabel,
  reported = false,
  onShare,
  onReport,
}: {
  itemLabel: string;
  reported?: boolean;
  onShare: () => void;
  onReport: () => void;
}) {
  return (
    <div className="vignify-detail-topbar">
      <button
        type="button"
        onClick={onShare}
        aria-label={`Share ${itemLabel}`}
        className="vignify-detail-action-btn"
      >
        <Share2 size={15} aria-hidden="true" />
      </button>
      <button
        type="button"
        onClick={onReport}
        aria-label={`Report ${itemLabel}`}
        className={`vignify-detail-action-btn${reported ? " is-reported" : ""}`}
      >
        <Flag size={15} aria-hidden="true" />
      </button>
    </div>
  );
}

export function DetailTitleHeader({
  title,
  creatorHandle,
  creatorVerified = false,
  metaSuffix,
  description,
  isSaved,
  saveLabel,
  onToggleSave,
  children,
}: {
  title: string;
  creatorHandle: string;
  creatorVerified?: boolean;
  metaSuffix?: string;
  description?: string | null;
  isSaved: boolean;
  saveLabel: string;
  onToggleSave: () => void;
  children?: ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0 flex-1">
          <h1 className="vignify-detail-title">{title}</h1>
          <div
            className="mt-1 flex flex-wrap items-center gap-1.5 text-xs font-semibold"
            style={{ color: "var(--mobile-muted)" }}
          >
            <span className="inline-flex items-center gap-1 text-[#d8b4fe]">
              <span>{creatorHandle}</span>
              {creatorVerified && (
                <BadgeCheck
                  size={13}
                  className="shrink-0 text-cyan-400"
                  aria-label="Verified creator"
                />
              )}
            </span>
            {metaSuffix && (
              <span className="truncate opacity-85">· {metaSuffix}</span>
            )}
          </div>
        </div>

        <button
          type="button"
          onClick={onToggleSave}
          aria-label={isSaved ? `Remove ${saveLabel} from saved` : `Save ${saveLabel}`}
          aria-pressed={isSaved}
          className={`vignify-detail-heart-btn${isSaved ? " is-saved" : ""}`}
        >
          <Heart
            size={19}
            strokeWidth={2.2}
            className={
              isSaved
                ? "fill-pink-500 text-pink-400"
                : "text-white/90"
            }
            aria-hidden="true"
          />
        </button>
      </div>

      {description && (
        <p
          className="text-xs leading-relaxed"
          style={{ color: "var(--mobile-muted)" }}
        >
          {description}
        </p>
      )}

      {children}
    </div>
  );
}

export function DetailEntitlementStrip({
  unlocked,
  title,
  detail,
}: {
  unlocked: boolean;
  title: string;
  detail: string;
}) {
  return (
    <div
      className={`vignify-detail-entitlement${unlocked ? " is-unlocked" : " is-locked"}`}
    >
      {unlocked ? (
        <ShieldCheck
          size={15}
          className="shrink-0 text-emerald-400"
          aria-hidden="true"
        />
      ) : (
        <Lock
          size={15}
          className="shrink-0 text-[#c084fc]"
          aria-hidden="true"
        />
      )}
      <div className="min-w-0 flex-1 truncate text-[11.5px]">
        <strong className="font-extrabold">{title}</strong>
        <span className="ml-1.5 opacity-75">· {detail}</span>
      </div>
    </div>
  );
}

export type DetailStatItem = {
  value: string;
  label: string;
  icon?: ReactNode;
};

export function DetailStatsBar({ stats }: { stats: DetailStatItem[] }) {
  return (
    <div className="vm-cosmic-card grid grid-cols-3 divide-x divide-white/10 rounded-2xl py-2.5 text-center">
      {stats.map((stat, idx) => (
        <div key={idx} className="px-2">
          <strong className="block truncate text-sm font-extrabold tabular-nums">
            {stat.value}
          </strong>
          <span
            className="mt-0.5 inline-flex items-center justify-center gap-1 text-[10.5px] font-semibold"
            style={{ color: "var(--mobile-muted)" }}
          >
            {stat.icon}
            <span>{stat.label}</span>
          </span>
        </div>
      ))}
    </div>
  );
}

export type DetailSpecTile = {
  label: string;
  value: string;
};

export function DetailSpecsGrid({ specs }: { specs: DetailSpecTile[] }) {
  return (
    <div className="vignify-detail-spec-grid">
      {specs.map((spec, idx) => (
        <div key={idx} className="vignify-detail-spec-tile">
          <span className="vignify-detail-spec-label">{spec.label}</span>
          <strong className="vignify-detail-spec-value">{spec.value}</strong>
        </div>
      ))}
    </div>
  );
}
