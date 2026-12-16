import { useState } from "react";
import {
  BatteryCharging,
  Bluetooth,
  Flame,
  Moon,
  Music2,
  Pause,
  Plane,
  Play,
  RotateCw,
  Sun,
  Volume2,
  Wifi,
} from "lucide-react";
import {
  createDefaultControlConfig,
  type ControlPackConfig,
  type ControlPackDetailRecord,
  type ControlShapeId,
} from "../../core/domain/controlsModels";

type ControlCenterPreviewCanvasProps = {
  pack: ControlPackDetailRecord;
  config?: ControlPackConfig | null;
  compact?: boolean;
  interactive?: boolean;
};

function getTileBorderRadius(shape: ControlShapeId): string {
  switch (shape) {
    case "Circle":
    case "Pill":
      return "9999px";
    case "Square":
      return "8px";
    default:
      return "16px";
  }
}

function getTileIcon(name: string) {
  const lower = name.toLowerCase();
  if (lower.includes("wi-fi")) return Wifi;
  if (lower.includes("bluetooth")) return Bluetooth;
  if (lower.includes("torch")) return Flame;
  if (lower.includes("dnd")) return Moon;
  if (lower.includes("rotate")) return RotateCw;
  if (lower.includes("airplane")) return Plane;
  return BatteryCharging;
}

export function ControlCenterPreviewCanvas({
  pack,
  config,
  compact = false,
  interactive = false,
}: ControlCenterPreviewCanvasProps) {
  const effectiveConfig = config ?? createDefaultControlConfig(pack);
  const accentHex = effectiveConfig.accentHex || "#22d3ee";
  const radius = getTileBorderRadius(effectiveConfig.shape);
  const opacityAlpha = Math.max(
    0.25,
    Math.min(0.95, effectiveConfig.blurIntensityPercent / 100),
  );

  const [activeTiles, setActiveTiles] = useState<string[]>([
    "Wi-Fi",
    "Bluetooth",
  ]);
  const [brightness, setBrightness] = useState(74);
  const [volume, setVolume] = useState(62);
  const [playingMedia, setPlayingMedia] = useState(false);

  const visibleTiles = compact
    ? effectiveConfig.enabledTiles.slice(0, 4)
    : effectiveConfig.enabledTiles;
  const colsClass =
    effectiveConfig.tileColumns === 3 ? "grid-cols-3" : "grid-cols-4";

  return (
    <div
      className={`flex w-full flex-col gap-2.5 overflow-hidden rounded-2xl border backdrop-blur-md ${
        compact ? "p-3" : "p-4"
      }`}
      style={{
        borderColor: `${accentHex}55`,
        backgroundColor: `rgba(10, 14, 34, ${opacityAlpha})`,
        backgroundImage: `radial-gradient(circle at 85% 15%, ${accentHex}30, transparent 55%)`,
      }}
    >
      <div className="flex items-center justify-between text-[10px] font-extrabold text-white/75 uppercase">
        <span>{pack.deviceTarget} Control Center</span>
        <span style={{ color: accentHex }}>
          {effectiveConfig.shape} · {effectiveConfig.blurIntensityPercent}%
        </span>
      </div>

      <div className={`grid gap-2 ${colsClass}`}>
        {visibleTiles.map((tileName) => {
          const Icon = getTileIcon(tileName);
          const active = activeTiles.includes(tileName);
          return (
            <button
              key={tileName}
              type="button"
              disabled={!interactive}
              onClick={(e) => {
                if (!interactive) return;
                e.stopPropagation();
                setActiveTiles((prev) =>
                  prev.includes(tileName)
                    ? prev.filter((t) => t !== tileName)
                    : [...prev, tileName],
                );
              }}
              aria-label={`Toggle preview tile ${tileName}`}
              className={`flex flex-col items-center justify-center gap-1 border text-white transition ${
                compact ? "min-h-[48px] px-1 py-1.5" : "min-h-[60px] px-1.5 py-2"
              }`}
              style={{
                borderRadius: radius,
                borderColor: active ? accentHex : "rgba(255,255,255,0.14)",
                backgroundColor: active
                  ? `${accentHex}42`
                  : "rgba(255,255,255,0.06)",
              }}
            >
              <Icon size={compact ? 14 : 16} />
              <span className="max-w-full truncate text-[9.5px] font-bold">
                {tileName}
              </span>
            </button>
          );
        })}
      </div>

      {!compact && effectiveConfig.showMediaCard && (
        <div
          className="flex items-center justify-between gap-2 border px-3 py-2 text-white"
          style={{
            borderRadius: radius,
            borderColor: "rgba(255,255,255,0.14)",
            backgroundColor: "rgba(255,255,255,0.06)",
          }}
        >
          <div className="flex items-center gap-2 min-w-0">
            <Music2 size={15} style={{ color: accentHex }} />
            <div className="min-w-0">
              <strong className="block truncate text-xs font-extrabold">
                Synthwave Drive
              </strong>
              <span className="block truncate text-[10px] text-white/70">
                Speaker Output
              </span>
            </div>
          </div>
          <button
            type="button"
            disabled={!interactive}
            aria-label={playingMedia ? "Pause control media" : "Play control media"}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              setPlayingMedia((p) => !p);
            }}
            className="grid h-8 w-8 shrink-0 place-items-center rounded-full text-white"
            style={{ backgroundColor: accentHex }}
          >
            {playingMedia ? <Pause size={13} /> : <Play size={13} />}
          </button>
        </div>
      )}

      {(effectiveConfig.showBrightnessSlider ||
        effectiveConfig.showVolumeSlider) && (
        <div className="space-y-1.5">
          {effectiveConfig.showBrightnessSlider && (
            <div className="flex items-center gap-2 text-[10.5px] font-bold text-white/85">
              <Sun size={13} style={{ color: accentHex }} />
              <input
                type="range"
                min={10}
                max={100}
                disabled={!interactive}
                value={brightness}
                onChange={(e) => setBrightness(Number(e.target.value))}
                aria-label="Preview display brightness slider"
                className="h-1.5 flex-1 cursor-pointer accent-purple-400"
              />
              <span className="w-7 text-right tabular-nums">{brightness}%</span>
            </div>
          )}
          {!compact && effectiveConfig.showVolumeSlider && (
            <div className="flex items-center gap-2 text-[10.5px] font-bold text-white/85">
              <Volume2 size={13} style={{ color: accentHex }} />
              <input
                type="range"
                min={0}
                max={100}
                disabled={!interactive}
                value={volume}
                onChange={(e) => setVolume(Number(e.target.value))}
                aria-label="Preview media volume slider"
                className="h-1.5 flex-1 cursor-pointer accent-cyan-400"
              />
              <span className="w-7 text-right tabular-nums">{volume}%</span>
            </div>
          )}
        </div>
      )}
    </div>
  );
}
