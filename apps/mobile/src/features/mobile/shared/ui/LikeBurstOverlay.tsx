import { useCallback, useEffect, useRef, useState } from "react";
import { Crown, Heart, HeartCrack } from "lucide-react";

export type LikeBurstKind = "like" | "unlike" | null;

export function formatCardPriceLabel(
  isFree: boolean,
  priceInr: number,
): string {
  if (isFree || priceInr <= 0) return "Free";
  return `₹${Math.round(priceInr)}`;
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
  label,
  compact = false,
  onToggle,
}: {
  isSaved: boolean;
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
      className={`inline-flex shrink-0 items-center justify-center bg-transparent p-0 transition-transform duration-150 hover:scale-110 active:scale-75 ${
        compact ? "h-6 w-6" : "h-7 w-7"
      }`}
    >
      <Heart
        size={compact ? 15 : 17}
        strokeWidth={2.2}
        className={
          isSaved
            ? "fill-pink-500 text-pink-400 drop-shadow-[0_2px_8px_rgba(236,72,153,0.8)]"
            : "text-white drop-shadow-[0_2px_6px_rgba(0,0,0,0.9)]"
        }
        aria-hidden="true"
      />
    </button>
  );
}
