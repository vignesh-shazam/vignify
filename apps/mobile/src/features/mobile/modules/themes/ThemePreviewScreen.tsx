import { useState } from "react";
import {
  ArrowLeft,
  Check,
  Copy,
  Download,
  Palette,
  Smartphone,
} from "lucide-react";
import type { ThemeDetailRecord } from "../../core/domain/themeModels.ts";
import type { VignitiThemeV1 } from "../../themes/types.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner.tsx";

type ThemePreviewScreenProps = {
  theme: ThemeDetailRecord;
  isAppliedLive: boolean;
  onBack: () => void;
  onApplyLiveTheme: (themeId: string, manifest: VignitiThemeV1) => void;
  onRemoveLiveTheme: () => void;
  onOpenDownload: (detail: ThemeDetailRecord) => void;
  onOpenApplyInstructions: (detail: ThemeDetailRecord) => void;
};

type SimulatedTab = "home" | "lock" | "controls" | "icons";

export function ThemePreviewScreen({
  theme,
  isAppliedLive,
  onBack,
  onApplyLiveTheme,
  onRemoveLiveTheme,
  onOpenDownload,
  onOpenApplyInstructions,
}: ThemePreviewScreenProps) {
  const [selectedScreenshotIndex, setSelectedScreenshotIndex] = useState(0);
  const [simulatedTab, setSimulatedTab] = useState<SimulatedTab>("home");
  const [copiedHex, setCopiedHex] = useState<string | null>(null);

  const activeShot =
    theme.screenshots[selectedScreenshotIndex] ?? theme.screenshots[0];
  const [bgHex, surfaceHex, accentHex, cyanHex] = theme.paletteColors;

  async function copyColorHex(hex: string) {
    try {
      if (typeof navigator !== "undefined" && navigator.clipboard) {
        await navigator.clipboard.writeText(hex);
      }
      setCopiedHex(hex);
      window.setTimeout(() => setCopiedHex(null), 1800);
    } catch {
      setCopiedHex(hex);
    }
  }

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label={`Interactive preview for ${theme.title}`}
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onBack}
            aria-label="Go back"
            className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl border"
            style={{
              background: "var(--mobile-surface)",
              borderColor: "var(--mobile-border)",
            }}
          >
            <ArrowLeft size={18} />
          </button>
          <div>
            <h1 className="text-lg font-extrabold tracking-tight">
              {theme.title} Preview
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              {theme.version} · {theme.minAndroidVersion}
            </p>
          </div>
        </div>

        {theme.themeJson && (
          <button
            type="button"
            onClick={() => {
              if (isAppliedLive) {
                onRemoveLiveTheme();
              } else if (theme.themeJson) {
                onApplyLiveTheme(theme.id, theme.themeJson);
              }
            }}
            className="inline-flex min-h-[38px] items-center gap-1.5 rounded-xl border px-3 text-xs font-extrabold"
            style={{
              background: isAppliedLive ? accentHex : "var(--mobile-surface)",
              borderColor: isAppliedLive ? accentHex : "var(--mobile-border)",
              color: isAppliedLive ? "#ffffff" : "var(--mobile-text)",
            }}
          >
            {isAppliedLive ? <Check size={14} /> : <Palette size={14} />}
            <span>{isAppliedLive ? "Applied" : "Try Live"}</span>
          </button>
        )}
      </div>

      <div
        className="relative overflow-hidden rounded-3xl border p-4 text-white shadow-xl"
        style={{
          background: bgHex,
          borderColor: accentHex,
        }}
      >
        <div className="flex items-center justify-between text-[11px] opacity-85">
          <span>13:25 · Preview Shell</span>
          <span>{simulatedTab.toUpperCase()}</span>
        </div>

        {activeShot && (
          <div className="mt-3 overflow-hidden rounded-2xl border border-white/15">
            <img
              src={activeShot.imageUrl}
              alt={`${theme.title} ${activeShot.label}`}
              className="aspect-[16/10] w-full object-cover"
            />
          </div>
        )}

        <div
          className="mt-3 rounded-2xl border p-3"
          style={{
            background: surfaceHex,
            borderColor: `${accentHex}55`,
          }}
        >
          {simulatedTab === "lock" ? (
            <div className="flex items-center justify-between">
              <div>
                <span className="block text-[11px] opacity-75">
                  Wednesday, Dec 16
                </span>
                <strong className="text-3xl font-black">13:25</strong>
              </div>
              <span
                className="rounded-full px-3 py-1 text-xs font-bold"
                style={{ background: accentHex }}
              >
                AOD Ready
              </span>
            </div>
          ) : simulatedTab === "controls" ? (
            <div className="grid grid-cols-4 gap-2 text-center text-[10px] font-bold">
              {["Wi-Fi", "5G Data", "Bluetooth", "Torch"].map((ctrl, idx) => (
                <div
                  key={ctrl}
                  className="rounded-xl py-2.5"
                  style={{
                    background:
                      idx < 2 ? accentHex : "rgba(255,255,255,0.1)",
                  }}
                >
                  {ctrl}
                </div>
              ))}
            </div>
          ) : simulatedTab === "icons" ? (
            <div className="grid grid-cols-4 gap-2.5">
              {["Calls", "Camera", "Music", "Settings"].map((label, idx) => (
                <div key={label} className="flex flex-col items-center gap-1">
                  <span
                    className="h-10 w-10 rounded-2xl border border-white/25"
                    style={{
                      background: idx % 2 === 0 ? accentHex : cyanHex,
                    }}
                  />
                  <span className="text-[10px]">{label}</span>
                </div>
              ))}
            </div>
          ) : (
            <div className="flex items-center justify-between gap-2">
              <div>
                <strong className="block text-xs font-extrabold">
                  Vignify System Accent
                </strong>
                <span className="text-[11px] opacity-75">
                  {theme.supportedLaunchers.slice(0, 2).join(" · ")}
                </span>
              </div>
              <span
                className="rounded-xl px-3 py-1.5 text-xs font-bold text-white"
                style={{ background: cyanHex, color: "#06101c" }}
              >
                Live Tokens
              </span>
            </div>
          )}
        </div>

        <div className="mt-3 grid grid-cols-4 gap-1.5">
          {(
            [
              { id: "home", label: "Home" },
              { id: "lock", label: "Lock" },
              { id: "controls", label: "Controls" },
              { id: "icons", label: "Icons" },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              onClick={() => setSimulatedTab(tab.id)}
              className={`min-h-[34px] rounded-xl text-[11px] font-bold ${
                simulatedTab === tab.id ? "text-white" : "bg-white/10 text-white/75"
              }`}
              style={
                simulatedTab === tab.id ? { background: accentHex } : undefined
              }
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {theme.screenshots.length > 1 && (
        <div className="flex flex-col gap-2">
          <span className="text-xs font-bold">Screenshots Gallery</span>
          <div className="flex gap-2 overflow-x-auto pb-1">
            {theme.screenshots.map((shot, index) => (
              <button
                key={shot.id}
                type="button"
                onClick={() => setSelectedScreenshotIndex(index)}
                className="relative h-20 w-28 shrink-0 overflow-hidden rounded-2xl border-2 text-left"
                style={{
                  borderColor:
                    index === selectedScreenshotIndex
                      ? accentHex
                      : "var(--mobile-border)",
                }}
              >
                <img
                  src={shot.imageUrl}
                  alt={shot.label}
                  className="h-full w-full object-cover"
                />
                <span className="absolute inset-x-0 bottom-0 bg-black/70 px-1.5 py-0.5 text-[10px] font-bold text-white">
                  {shot.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      <div className="flex flex-col gap-2">
        <span className="text-xs font-bold">Tap Color Token to Copy Hex</span>
        {copiedHex && (
          <MobileFeedbackBanner
            tone="success"
            message={`Copied ${copiedHex} to clipboard.`}
          />
        )}
        <div className="grid grid-cols-2 gap-2">
          {theme.paletteColors.map((hex, idx) => (
            <button
              key={`${hex}-${idx}`}
              type="button"
              onClick={() => void copyColorHex(hex)}
              className="flex min-h-[44px] items-center justify-between rounded-2xl border px-3 text-xs font-mono font-bold"
              style={{
                background: "var(--mobile-surface)",
                borderColor: "var(--mobile-border)",
              }}
            >
              <span className="inline-flex items-center gap-2">
                <span
                  className="h-4 w-4 rounded-full border border-white/30"
                  style={{ background: hex }}
                />
                {hex}
              </span>
              <Copy size={13} className="opacity-70" />
            </button>
          ))}
        </div>
      </div>

      <div className="grid grid-cols-2 gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={<Download size={16} />}
          onClick={() => onOpenDownload(theme)}
        >
          Download
        </MobileButton>
        <MobileButton
          type="button"
          variant="secondary"
          fullWidth
          leadingIcon={<Smartphone size={16} />}
          onClick={() => onOpenApplyInstructions(theme)}
        >
          Apply Guide
        </MobileButton>
      </div>
    </section>
  );
}
