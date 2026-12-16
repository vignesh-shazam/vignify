import { useState } from "react";
import { ArrowDownToLine, ArrowLeft, Clock, Smartphone } from "lucide-react";
import {
  getBatteryImpactGuidance,
  type LiveWallpaperDetailRecord,
} from "../../core/domain/liveWallpaperModels";
import { MobileButton } from "../../shared/ui/MobileButton";
import { LiveWallpaperPlayerCanvas } from "./LiveWallpaperPlayerCanvas";

type LiveWallpaperPreviewScreenProps = {
  wallpaper: LiveWallpaperDetailRecord;
  onBack: () => void;
  onOpenDownload: (detail: LiveWallpaperDetailRecord) => void;
  onOpenApply: (detail: LiveWallpaperDetailRecord) => void;
};

export function LiveWallpaperPreviewScreen({
  wallpaper,
  onBack,
  onOpenDownload,
  onOpenApply,
}: LiveWallpaperPreviewScreenProps) {
  const [showLockClock, setShowLockClock] = useState(true);
  const [parallaxOffset, setParallaxOffset] = useState(0);

  const battery = getBatteryImpactGuidance(wallpaper.batteryImpact);

  return (
    <section
      className="mobile-content"
      aria-label="Live wallpaper lock and home preview"
    >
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
              <h1 className="text-lg font-extrabold tracking-tight">
                Live Preview
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                {wallpaper.title} · {wallpaper.fpsTarget} FPS
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setShowLockClock((prev) => !prev)}
            className={`inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-bold ${
              showLockClock ? "border-purple-400 bg-purple-600/25 text-white" : ""
            }`}
            style={
              showLockClock
                ? undefined
                : {
                    borderColor: "var(--mobile-border)",
                    background: "var(--mobile-surface)",
                  }
            }
          >
            <Clock size={14} />
            <span>{showLockClock ? "Clock On" : "Clean View"}</span>
          </button>
        </div>

        <div className="relative overflow-hidden rounded-[30px] border border-white/20 shadow-2xl">
          <LiveWallpaperPlayerCanvas
            wallpaper={wallpaper}
            heightClass="h-[430px]"
            parallaxOffset={parallaxOffset}
          />
          {showLockClock && (
            <div className="pointer-events-none absolute top-14 inset-x-0 flex flex-col items-center text-white drop-shadow-[0_4px_14px_rgba(0,0,0,0.85)]">
              <span className="text-5xl font-extrabold tracking-tight tabular-nums">
                10:08
              </span>
              <span className="mt-1 text-xs font-bold tracking-wide text-white/90">
                Wed, Dec 16 · Lock Screen Simulation
              </span>
            </div>
          )}
        </div>

        <div
          className="space-y-2 rounded-2xl border p-3.5"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center justify-between text-xs font-bold">
            <span>Gyroscope Parallax Tilt Test</span>
            <span>{parallaxOffset}px</span>
          </div>
          <input
            type="range"
            min={-18}
            max={18}
            value={parallaxOffset}
            onChange={(e) => setParallaxOffset(Number(e.target.value))}
            aria-label="Test gyroscope parallax tilt offset"
            className="w-full accent-purple-500"
          />
          <p className="text-[11px]" style={{ color: "var(--mobile-muted)" }}>
            {battery.summary} — animations auto-pause when off-screen or app sleeps.
          </p>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <MobileButton
            variant="secondary"
            fullWidth
            onClick={() => onOpenDownload(wallpaper)}
          >
            <ArrowDownToLine size={16} />
            Download
          </MobileButton>
          <MobileButton
            variant="primary"
            fullWidth
            onClick={() => onOpenApply(wallpaper)}
          >
            <Smartphone size={16} />
            Apply Live
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
