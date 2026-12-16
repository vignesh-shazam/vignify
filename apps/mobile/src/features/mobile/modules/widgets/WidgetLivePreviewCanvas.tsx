import { useEffect, useState } from "react";
import {
  BatteryCharging,
  Bluetooth,
  CalendarDays,
  CloudSun,
  Flame,
  Footprints,
  Music2,
  Pause,
  Plane,
  Play,
  SlidersHorizontal,
  Sparkles,
  Wifi,
} from "lucide-react";
import {
  WIDGET_ACCENT_HEX,
  createDefaultWidgetConfig,
  type WidgetCustomizationConfig,
  type WidgetDetailRecord,
} from "../../core/domain/widgetModels";

type WidgetLivePreviewCanvasProps = {
  widget: WidgetDetailRecord;
  config?: WidgetCustomizationConfig | null;
  compact?: boolean;
  interactive?: boolean;
};

function formatClockParts(now: Date, timeFormat: "12h" | "24h") {
  const rawHours = now.getHours();
  const minutes = now.getMinutes().toString().padStart(2, "0");
  const is24 = timeFormat === "24h";
  const hours = is24
    ? rawHours.toString().padStart(2, "0")
    : ((rawHours % 12) || 12).toString().padStart(2, "0");
  const meridiem = is24 ? "24H" : rawHours >= 12 ? "PM" : "AM";
  const dateLabel = now.toLocaleDateString("en-US", {
    weekday: "short",
    month: "short",
    day: "numeric",
  });
  return { hours, minutes, meridiem, dateLabel };
}

export function WidgetLivePreviewCanvas({
  widget,
  config,
  compact = false,
  interactive = false,
}: WidgetLivePreviewCanvasProps) {
  const effectiveConfig = config ?? createDefaultWidgetConfig(widget);
  const accentHex = WIDGET_ACCENT_HEX[effectiveConfig.accent] ?? "#8b5cf6";
  const [now, setNow] = useState<Date>(() => new Date());
  const [musicPlaying, setMusicPlaying] = useState(false);
  const [toggles, setToggles] = useState({
    wifi: true,
    bluetooth: true,
    torch: false,
    airplane: false,
  });

  useEffect(() => {
    const timer = window.setInterval(() => {
      setNow(new Date());
    }, 30000);
    return () => {
      window.clearInterval(timer);
    };
  }, []);

  const { hours, minutes, meridiem, dateLabel } = formatClockParts(
    now,
    effectiveConfig.timeFormat,
  );
  const displayTempC = widget.previewKind === "aurora-weather" ? 14 : 28;
  const displayTemp =
    effectiveConfig.temperatureUnit === "F"
      ? `${Math.round((displayTempC * 9) / 5 + 32)}°F`
      : `${displayTempC}°C`;
  const customTag = effectiveConfig.customLabel.trim();
  const radius = `${effectiveConfig.cornerRadiusPx}px`;
  const opacityAlpha = Math.max(
    0.2,
    Math.min(0.95, effectiveConfig.glassOpacityPercent / 100),
  );

  const boxStyle = {
    borderRadius: radius,
    borderColor: `${accentHex}66`,
    backgroundColor: `rgba(11, 16, 38, ${opacityAlpha})`,
  } as const;

  const heightClass = compact ? "min-h-[108px] p-2.5" : "min-h-[138px] p-3.5";

  switch (widget.previewKind) {
    case "weather-pro":
    case "aurora-weather":
      return (
        <div
          className={`relative flex w-full items-center justify-between overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={{
            ...boxStyle,
            backgroundImage: `radial-gradient(circle at 85% 20%, ${accentHex}40, transparent 58%)`,
          }}
        >
          <div className="flex items-center gap-2.5">
            <div
              className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl"
              style={{ backgroundColor: `${accentHex}29`, color: accentHex }}
            >
              <CloudSun size={24} />
            </div>
            <div className="min-w-0">
              <p className="text-2xl leading-none font-extrabold text-white tabular-nums">
                {displayTemp}
              </p>
              {effectiveConfig.showSecondsOrSubtitle && (
                <p className="mt-1 truncate text-[11px] font-medium text-cyan-100/85">
                  {widget.previewKind === "aurora-weather"
                    ? "Clear Aurora · UV Low"
                    : "Partly Cloudy · Humidity 62%"}
                </p>
              )}
            </div>
          </div>
          <div className="text-right">
            <span
              className="inline-block rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
              style={{ backgroundColor: `${accentHex}30`, color: accentHex }}
            >
              {customTag || effectiveConfig.size}
            </span>
          </div>
        </div>
      );

    case "minimal-calendar":
    case "cyber-grid-agenda":
      return (
        <div
          className={`relative flex w-full flex-col justify-between overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={boxStyle}
        >
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider text-white/90 uppercase">
              <CalendarDays size={12} style={{ color: accentHex }} />
              {customTag || now.toLocaleDateString("en-US", { month: "short", year: "numeric" })}
            </span>
            <span
              className="rounded-full px-1.5 py-0.5 text-[9px] font-bold"
              style={{ backgroundColor: `${accentHex}33`, color: accentHex }}
            >
              {effectiveConfig.size}
            </span>
          </div>
          <div className="mt-1.5 grid grid-cols-7 gap-1 text-center font-mono text-[9.5px]">
            {["S", "M", "T", "W", "T", "F", "S"].map((day, idx) => (
              <span key={`${day}-${idx}`} className="font-bold text-slate-400">
                {day}
              </span>
            ))}
            {[13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26].map(
              (dayNum) => {
                const isToday = dayNum === now.getDate();
                return (
                  <span
                    key={dayNum}
                    className={`mx-auto grid h-4 w-4 place-items-center rounded-full tabular-nums ${
                      isToday ? "font-extrabold text-white" : "text-slate-300"
                    }`}
                    style={isToday ? { backgroundColor: accentHex } : undefined}
                  >
                    {dayNum}
                  </span>
                );
              },
            )}
          </div>
        </div>
      );

    case "music-player":
    case "lofi-tape-player":
      return (
        <div
          className={`relative flex w-full items-center justify-between gap-2.5 overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={{
            ...boxStyle,
            backgroundImage: `linear-gradient(125deg, ${accentHex}2a, transparent 65%)`,
          }}
        >
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="grid h-12 w-12 shrink-0 place-items-center rounded-2xl text-white"
              style={{ background: widget.accentGradient }}
            >
              <Music2 size={20} />
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-extrabold text-white">
                {customTag || "Midnight Synthwave"}
              </p>
              {effectiveConfig.showSecondsOrSubtitle && (
                <p className="truncate text-[10.5px] text-white/75">
                  Vignify Player · {effectiveConfig.size}
                </p>
              )}
              <div className="mt-1.5 h-1.5 w-24 overflow-hidden rounded-full bg-white/15">
                <div
                  className="h-full rounded-full"
                  style={{ width: musicPlaying ? "68%" : "42%", backgroundColor: accentHex }}
                />
              </div>
            </div>
          </div>
          <button
            type="button"
            disabled={!interactive}
            aria-label={musicPlaying ? "Pause sample music widget" : "Play sample music widget"}
            onClick={(e) => {
              if (!interactive) return;
              e.stopPropagation();
              setMusicPlaying((prev) => !prev);
            }}
            className="grid h-10 w-10 shrink-0 place-items-center rounded-full text-white"
            style={{ backgroundColor: accentHex }}
          >
            {musicPlaying ? <Pause size={16} /> : <Play size={16} />}
          </button>
        </div>
      );

    case "battery-ring":
    case "solar-charge-ring":
      return (
        <div
          className={`relative flex w-full items-center justify-between overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={boxStyle}
        >
          <div className="flex items-center gap-3">
            <div
              className="grid h-14 w-14 place-items-center rounded-full border-4 text-white"
              style={{ borderColor: accentHex, backgroundColor: `${accentHex}1f` }}
            >
              <span className="text-xs font-extrabold tabular-nums">84%</span>
            </div>
            <div>
              <p className="inline-flex items-center gap-1 text-xs font-extrabold text-white">
                <BatteryCharging size={14} style={{ color: accentHex }} />
                {customTag || "Fast Charging"}
              </p>
              {effectiveConfig.showSecondsOrSubtitle && (
                <p className="text-[10.5px] text-white/75">
                  33W Turbo · 18 mins to full
                </p>
              )}
            </div>
          </div>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold"
            style={{ backgroundColor: `${accentHex}29`, color: accentHex }}
          >
            {effectiveConfig.size}
          </span>
        </div>
      );

    case "quick-controls":
    case "hyper-control-pill":
      return (
        <div
          className={`relative flex w-full flex-col justify-center gap-2 overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={boxStyle}
        >
          <div className="flex items-center justify-between text-[10px] font-bold text-white/80">
            <span className="inline-flex items-center gap-1 uppercase">
              <SlidersHorizontal size={11} style={{ color: accentHex }} />
              {customTag || "Quick Controls"}
            </span>
            <span>{effectiveConfig.size}</span>
          </div>
          <div className="grid grid-cols-4 gap-2">
            {(
              [
                { key: "wifi", label: "Wi-Fi", Icon: Wifi },
                { key: "bluetooth", label: "BT", Icon: Bluetooth },
                { key: "torch", label: "Torch", Icon: Flame },
                { key: "airplane", label: "Flight", Icon: Plane },
              ] as const
            ).map(({ key, label, Icon }) => {
              const active = toggles[key];
              return (
                <button
                  key={key}
                  type="button"
                  disabled={!interactive}
                  onClick={(e) => {
                    if (!interactive) return;
                    e.stopPropagation();
                    setToggles((prev) => ({ ...prev, [key]: !prev[key] }));
                  }}
                  aria-label={`Toggle ${label}`}
                  className="flex flex-col items-center justify-center gap-1 rounded-xl border py-2 text-[10px] font-bold text-white transition"
                  style={{
                    borderColor: active ? accentHex : "rgba(255,255,255,0.12)",
                    backgroundColor: active ? `${accentHex}38` : "rgba(255,255,255,0.06)",
                  }}
                >
                  <Icon size={14} />
                  <span>{label}</span>
                </button>
              );
            })}
          </div>
        </div>
      );

    case "fitness-steps":
      return (
        <div
          className={`relative flex w-full items-center justify-between overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={boxStyle}
        >
          <div className="flex items-center gap-3">
            <div
              className="grid h-12 w-12 place-items-center rounded-2xl text-white"
              style={{ backgroundColor: `${accentHex}33`, color: accentHex }}
            >
              <Footprints size={22} />
            </div>
            <div>
              <p className="text-xl leading-none font-extrabold text-white tabular-nums">
                7,842
              </p>
              {effectiveConfig.showSecondsOrSubtitle && (
                <p className="mt-1 text-[10.5px] text-white/75">
                  {customTag || "Steps · Goal 10,000 (78%)"}
                </p>
              )}
            </div>
          </div>
          <span
            className="rounded-full px-2 py-0.5 text-[10px] font-bold"
            style={{ backgroundColor: `${accentHex}2e`, color: accentHex }}
          >
            {effectiveConfig.size}
          </span>
        </div>
      );

    default:
      return (
        <div
          className={`relative flex w-full items-center justify-between overflow-hidden border backdrop-blur-md ${heightClass}`}
          style={{
            ...boxStyle,
            backgroundImage: `linear-gradient(135deg, ${accentHex}33, rgba(10,14,34,0.85))`,
          }}
        >
          <div className="min-w-0">
            <span
              className="inline-flex items-center gap-1 text-[10px] font-extrabold tracking-wider uppercase"
              style={{ color: accentHex }}
            >
              <Sparkles size={10} />
              {customTag || widget.widgetStyle}
            </span>
            <p className="mt-0.5 text-3xl leading-none font-extrabold text-white tabular-nums">
              {hours}:{minutes}
              <span className="ml-1.5 text-xs font-bold text-white/75">
                {meridiem}
              </span>
            </p>
            {effectiveConfig.showSecondsOrSubtitle && (
              <p className="mt-1 text-[11px] font-semibold text-white/80">
                {dateLabel}
              </p>
            )}
          </div>
          <span
            className="rounded-xl border px-2 py-1 text-[10px] font-extrabold"
            style={{
              borderColor: `${accentHex}55`,
              backgroundColor: `${accentHex}26`,
              color: "#ffffff",
            }}
          >
            {effectiveConfig.size}
          </span>
        </div>
      );
  }
}
