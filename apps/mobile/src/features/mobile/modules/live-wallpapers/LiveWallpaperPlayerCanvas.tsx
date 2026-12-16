import { useEffect, useRef, useState } from "react";
import { Pause, Play, Volume2, VolumeX, Zap } from "lucide-react";
import {
  shouldPauseLivePlayback,
  type LiveWallpaperDetailRecord,
} from "../../core/domain/liveWallpaperModels";

type LiveWallpaperPlayerCanvasProps = {
  wallpaper: LiveWallpaperDetailRecord;
  autoPlay?: boolean;
  heightClass?: string;
  showControls?: boolean;
  parallaxOffset?: number;
};

export function LiveWallpaperPlayerCanvas({
  wallpaper,
  autoPlay = true,
  heightClass = "h-52",
  showControls = true,
  parallaxOffset = 0,
}: LiveWallpaperPlayerCanvasProps) {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  const [isVisibleInViewport, setIsVisibleInViewport] = useState(true);
  const [isAppForeground, setIsAppForeground] = useState(() =>
    typeof document !== "undefined" ? !document.hidden : true,
  );
  const [isUserPaused, setIsUserPaused] = useState(!autoPlay);
  const [isMuted, setIsMuted] = useState(true);

  const isPaused = shouldPauseLivePlayback({
    isVisibleInViewport,
    isAppForeground,
    isUserPaused,
  });

  useEffect(() => {
    const el = containerRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;
    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        if (entry) {
          setIsVisibleInViewport(entry.isIntersecting);
        }
      },
      { threshold: 0.15 },
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    const handleVisibility = () => {
      setIsAppForeground(!document.hidden);
    };
    const handleBlur = () => setIsAppForeground(false);
    const handleFocus = () => setIsAppForeground(!document.hidden);

    document.addEventListener("visibilitychange", handleVisibility);
    window.addEventListener("blur", handleBlur);
    window.addEventListener("focus", handleFocus);
    return () => {
      document.removeEventListener("visibilitychange", handleVisibility);
      window.removeEventListener("blur", handleBlur);
      window.removeEventListener("focus", handleFocus);
    };
  }, []);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = isMuted;
    if (isPaused) {
      video.pause();
    } else {
      void video.play().catch(() => {
        /* autoplay policy gracefully waits for tap */
      });
    }
  }, [isPaused, isMuted]);

  const animState = isPaused ? "paused" : "running";
  const particleAccent =
    wallpaper.motionStyle === "neon-scanline"
      ? "bg-cyan-300"
      : wallpaper.motionStyle === "ember-particles"
        ? "bg-amber-300"
        : "bg-purple-300";

  return (
    <div
      ref={containerRef}
      className={`relative w-full overflow-hidden rounded-2xl border border-white/15 bg-black ${heightClass}`}
    >
      {wallpaper.videoUrl ? (
        <video
          ref={videoRef}
          src={wallpaper.videoUrl}
          poster={wallpaper.imageUrl}
          loop
          playsInline
          muted={isMuted}
          className="h-full w-full object-cover"
        />
      ) : (
        <img
          src={wallpaper.imageUrl}
          alt={wallpaper.title}
          className="vignify-live-media-anim h-full w-full object-cover"
          style={{
            animationPlayState: animState,
            transform: parallaxOffset
              ? `scale(1.08) translateX(${parallaxOffset}px)`
              : undefined,
          }}
        />
      )}

      {/* Atmospheric Motion Layer */}
      <div
        className="vignify-live-shimmer-anim pointer-events-none absolute inset-0"
        style={{
          animationPlayState: animState,
          background:
            wallpaper.motionStyle === "neon-scanline"
              ? "linear-gradient(120deg, transparent 20%, rgba(34,211,238,0.22) 50%, transparent 80%)"
              : "linear-gradient(120deg, transparent 20%, rgba(192,132,252,0.22) 50%, transparent 80%)",
        }}
      />

      {/* Ambient Floating Particles */}
      {!wallpaper.videoUrl && (
        <div className="pointer-events-none absolute inset-0">
          <span
            className={`vignify-live-particle-anim absolute top-6 left-8 h-2 w-2 rounded-full blur-[1px] ${particleAccent}`}
            style={{ animationPlayState: animState }}
          />
          <span
            className={`vignify-live-particle-anim absolute right-10 bottom-12 h-2.5 w-2.5 rounded-full blur-[1px] ${particleAccent}`}
            style={{ animationPlayState: animState, animationDelay: "1.4s" }}
          />
          <span
            className={`vignify-live-particle-anim absolute top-1/2 left-1/3 h-1.5 w-1.5 rounded-full ${particleAccent}`}
            style={{ animationPlayState: animState, animationDelay: "2.3s" }}
          />
        </div>
      )}

      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/40" />

      <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
        <span className="inline-flex items-center gap-1 rounded-full bg-black/65 px-2.5 py-0.5 text-[10px] font-extrabold text-white backdrop-blur-sm">
          <Zap size={10} className="text-fuchsia-400" />
          {wallpaper.fpsTarget} FPS · {wallpaper.batteryImpact}
        </span>
      </div>

      {showControls && (
        <div className="absolute right-2.5 bottom-2.5 flex items-center gap-1.5">
          {(wallpaper.hasAmbientAudio || Boolean(wallpaper.videoUrl)) && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                setIsMuted((prev) => !prev);
              }}
              aria-label={isMuted ? "Unmute live preview" : "Mute live preview"}
              className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-black/60 text-white backdrop-blur-md"
            >
              {isMuted ? <VolumeX size={15} /> : <Volume2 size={15} />}
            </button>
          )}
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setIsUserPaused((prev) => !prev);
            }}
            aria-label={isPaused ? "Play live animation" : "Pause live animation"}
            className="grid h-9 w-9 place-items-center rounded-full border border-white/25 bg-purple-600/85 text-white backdrop-blur-md"
          >
            {isPaused ? <Play size={15} /> : <Pause size={15} />}
          </button>
        </div>
      )}
    </div>
  );
}
