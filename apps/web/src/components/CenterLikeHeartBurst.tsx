import type { CSSProperties } from "react";
import { Heart } from "lucide-react";

const SAND_PARTICLES: readonly {
  sx: string;
  sy: string;
  delay: string;
  size: string;
}[] = [
  { sx: "-18px", sy: "52px", delay: "40ms", size: "4px" },
  { sx: "-10px", sy: "64px", delay: "90ms", size: "3.5px" },
  { sx: "-4px", sy: "58px", delay: "20ms", size: "4.5px" },
  { sx: "3px", sy: "66px", delay: "110ms", size: "3.5px" },
  { sx: "9px", sy: "54px", delay: "60ms", size: "4px" },
  { sx: "16px", sy: "60px", delay: "130ms", size: "3px" },
  { sx: "-14px", sy: "44px", delay: "160ms", size: "3px" },
  { sx: "-2px", sy: "72px", delay: "150ms", size: "4px" },
  { sx: "7px", sy: "48px", delay: "180ms", size: "3px" },
  { sx: "13px", sy: "68px", delay: "200ms", size: "3.5px" },
  { sx: "-7px", sy: "76px", delay: "220ms", size: "3px" },
  { sx: "1px", sy: "46px", delay: "75ms", size: "3px" },
];

export type CenterHeartEffect = {
  mode: "like" | "unlike";
  seq: number;
};

function BrokenHeartSandBurst() {
  return (
    <div className="relative flex items-center justify-center">
      <svg
        width="68"
        height="68"
        viewBox="0 0 64 64"
        fill="none"
        aria-hidden="true"
        className="drop-shadow-[0_6px_22px_rgba(244,63,94,0.45)]"
      >
        <path
          d="M32 54C30.8 53 10 38.6 10 22.8C10 15.2 15.8 9.5 23.2 9.5C27.1 9.5 30.2 11.4 32 14.3L28.5 23.8L33.4 30.8L29.6 39.2L32 54Z"
          fill="#fb7185"
          className="v-exp-heart-split-left"
        />
        <path
          d="M32 14.3C33.8 11.4 36.9 9.5 40.8 9.5C48.2 9.5 54 15.2 54 22.8C54 38.6 33.2 53 32 54L30.2 39.2L34.1 30.8L29.1 23.8L32 14.3Z"
          fill="#e11d48"
          className="v-exp-heart-split-right"
        />
      </svg>

      {SAND_PARTICLES.map((grain, idx) => (
        <span
          key={idx}
          aria-hidden="true"
          className="v-exp-sand-grain absolute top-1/2 left-1/2 rounded-full bg-gradient-to-b from-rose-300 via-amber-200 to-rose-400"
          style={
            {
              width: grain.size,
              height: grain.size,
              animationDelay: grain.delay,
              "--sx": grain.sx,
              "--sy": grain.sy,
            } as CSSProperties
          }
        />
      ))}
    </div>
  );
}

export function CenterLikeHeartBurst({ mode }: { mode: "like" | "unlike" }) {
  if (mode === "unlike") {
    return <BrokenHeartSandBurst />;
  }

  return (
    <div className="relative flex items-center justify-center">
      <span
        aria-hidden="true"
        className="v-exp-center-like-ring absolute h-16 w-16 rounded-full border-2 border-pink-400/75"
      />
      <Heart
        size={56}
        strokeWidth={2}
        className="v-exp-center-like-outline absolute text-white drop-shadow-[0_4px_14px_rgba(255,255,255,0.5)]"
        aria-hidden="true"
      />
      <Heart
        size={58}
        className="v-exp-center-like-fill fill-rose-500 text-rose-500"
        aria-hidden="true"
      />
    </div>
  );
}
