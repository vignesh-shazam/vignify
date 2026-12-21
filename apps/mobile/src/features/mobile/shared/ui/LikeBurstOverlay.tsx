import { useCallback, useEffect, useRef, useState } from "react";
import { Crown, Heart, HeartCrack } from "lucide-react";
import { formatCompactCount } from "../../core/domain/discoveryModels.ts";

export type LikeBurstKind = "like" | "unlike" | null;

export function formatCardPriceLabel(
  isFree: boolean,
  priceInr: number,
): string {
  if (isFree || priceInr <= 0) return "Free";
  return `₹${Math.round(priceInr)}`;
}

export function formatCardLikeCount(
  baseLikesCount: number,
  isSaved: boolean,
): string {
  const safeBase = Number.isFinite(baseLikesCount) ? baseLikesCount : 0;
  return formatCompactCount(Math.max(0, safeBase + (isSaved ? 1 : 0)));
}

export function useLikeBurst() {
  const [burstKind, setBurstKind] = useState<LikeBurstKind>(null);
  const timerRef = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, []);

  const triggerLikeBurst = useCallback((nextLiked: boolean) => {
    if (timerRef.current !== null) {
      window.clearTimeout(timerRef.current);
    }
    setBurstKind(nextLiked ? "like" : "unlike");
    timerRef.current = window.setTimeout(() => {
      setBurstKind(null);
      timerRef.current = null;
    }, 760);
  }, []);

  return { burstKind, triggerLikeBurst };
}

export function LikeBurstOverlay({ kind }: { kind: LikeBurstKind }) {
  if (!kind) return null;

  if (kind === "like") {
    return (
      <div className="vignify-like-overlay is-like" aria-hidden="true">
        <span className="vignify-like-ring" />
        <span className="vignify-like-particle p1" />
        <span className="vignify-like-particle p2" />
        <span className="vignify-like-particle p3" />
        <span className="vignify-like-particle p4" />
        <span className="vignify-like-heart-badge">
          <Heart
            size={28}
            className="fill-pink-500 text-pink-300"
            strokeWidth={2.2}
          />
        </span>
      </div>
    );
  }

  return (
    <div className="vignify-like-overlay is-unlike" aria-hidden="true">
      <span className="vignify-unlike-crumb c1" />
      <span className="vignify-unlike-crumb c2" />
      <span className="vignify-unlike-crumb c3" />
      <span className="vignify-unlike-crumb c4" />
      <span className="vignify-unlike-heart-badge">
        <HeartCrack
          size={26}
          className="text-slate-100"
          strokeWidth={2.2}
        />
      </span>
    </div>
  );
}

export function CardPriceBadge({
  isFree,
  priceInr,
  compact = false,
}: {
  isFree: boolean;
  priceInr: number;
  compact?: boolean;
}) {
  const label = formatCardPriceLabel(isFree, priceInr);
  return (
    <span
      className={`pointer-events-none inline-flex shrink-0 items-center gap-0.5 rounded-full font-extrabold backdrop-blur-md shadow-sm ${
        compact ? "px-1.5 py-0.5 text-[8.5px]" : "px-2 py-0.5 text-[9.5px]"
      } ${
        isFree
          ? "bg-emerald-500/85 text-white"
          : "bg-gradient-to-r from-[#7c3aed]/95 to-[#db2777]/95 text-white"
      }`}
    >
      {!isFree && <Crown size={compact ? 8 : 9} aria-hidden="true" />}
      <span>{label}</span>
    </span>
  );
}

export function CardLikeButton({
  isSaved,
  likesCount,
  label,
  compact = false,
  onToggle,
}: {
  isSaved: boolean;
  likesCount: number;
  label: string;
  compact?: boolean;
  onToggle: () => void;
}) {
  return (
    <button
      type="button"
      onClick={(event) => {
        event.stopPropagation();
        onToggle();
      }}
      aria-label={isSaved ? `Unlike ${label}` : `Like ${label}`}
      aria-pressed={isSaved}
      className={`inline-flex shrink-0 items-center gap-1 rounded-full border backdrop-blur-md transition-transform active:scale-90 ${
        compact
          ? "px-1.5 py-0.5 text-[9px] font-bold"
          : "px-2 py-1 text-[10.5px] font-bold"
      } ${
        isSaved
          ? "border-pink-400/75 bg-pink-500/30 text-pink-100"
          : "border-white/25 bg-black/60 text-white"
      }`}
    >
      <Heart
        size={compact ? 10 : 12}
        className={isSaved ? "fill-pink-500 text-pink-400" : "text-white"}
        aria-hidden="true"
      />
      <span className="tabular-nums">
        {formatCardLikeCount(likesCount, isSaved)}
      </span>
    </button>
  );
}
