import { useState } from "react";
import { ArrowLeft, CheckCircle2, Palette, RotateCcw } from "lucide-react";
import {
  useMobileTheme,
  type MobileTheme,
} from "../../components/MobileThemeProvider";
import {
  DEFAULT_APPEARANCE_PREFS,
  type AppearancePreferences,
  type FontScaleMode,
  type GridDensityMode,
} from "../../core/domain/profileSettingsModels";
import { updateAppearanceSettings } from "../../core/services/mobileProfileSettingsService";
import { getSavedAppearancePreferences } from "../../core/services/profileSettingsStorage";
import { MobileButton } from "../../shared/ui/MobileButton";
import { MobileFeedbackBanner } from "../../shared/ui/MobileFeedbackBanner";

type AppearanceSettingsScreenProps = {
  activeCustomThemeId: string | null;
  onRemoveCustomTheme: () => void;
  onBack: () => void;
};

const THEME_MODES: { id: MobileTheme; label: string; desc: string }[] = [
  { id: "dark", label: "Dark", desc: "True midnight obsidian surfaces" },
  { id: "light", label: "Light", desc: "Crisp daylight cards and surfaces" },
  { id: "glass", label: "Glass", desc: "Translucent backdrop blur aesthetic" },
];

export function AppearanceSettingsScreen({
  activeCustomThemeId,
  onRemoveCustomTheme,
  onBack,
}: AppearanceSettingsScreenProps) {
  const { theme, setTheme } = useMobileTheme();
  const [prefs, setPrefs] = useState<AppearancePreferences>(() =>
    getSavedAppearancePreferences(),
  );
  const [banner, setBanner] = useState<{
    tone: "success" | "info";
    message: string;
  } | null>(null);

  function handleSave() {
    const res = updateAppearanceSettings(prefs);
    setBanner({ tone: "success", message: res.message });
  }

  function handleReset() {
    setTheme("dark");
    setPrefs(DEFAULT_APPEARANCE_PREFS);
    updateAppearanceSettings(DEFAULT_APPEARANCE_PREFS);
    setBanner({ tone: "info", message: "Restored default Dark appearance." });
  }

  return (
    <section className="mobile-content" aria-label="Appearance Settings">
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
              <h1 className="text-xl font-extrabold tracking-tight">
                Appearance Settings
              </h1>
              <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
                Theme mode, accessibility typography & grid density
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleReset}
            aria-label="Reset appearance defaults"
            className="grid h-10 w-10 place-items-center rounded-xl border"
            style={{
              borderColor: "var(--mobile-border)",
              background: "var(--mobile-surface)",
            }}
          >
            <RotateCcw size={16} />
          </button>
        </div>

        <div
          className="mobile-card flex flex-col gap-2.5 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex items-center gap-1.5 text-xs font-bold">
            <Palette size={15} className="text-violet-400" />
            <span>App Theme Mode</span>
          </div>

          {THEME_MODES.map((m) => {
            const active = theme === m.id;
            return (
              <button
                key={m.id}
                type="button"
                onClick={() => setTheme(m.id)}
                className="rounded-xl border p-3 text-left"
                style={{
                  borderColor: active ? "#8b5cf6" : "var(--mobile-border)",
                  background: active
                    ? "rgba(139, 92, 246, 0.14)"
                    : "var(--mobile-surface-strong)",
                }}
              >
                <div className="text-xs font-extrabold">{m.label}</div>
                <div
                  className="mt-0.5 text-[11px]"
                  style={{ color: "var(--mobile-muted)" }}
                >
                  {m.desc}
                </div>
              </button>
            );
          })}

          {activeCustomThemeId && (
            <div className="flex items-center justify-between gap-2 rounded-xl border border-cyan-400/35 bg-cyan-500/10 p-2.5 text-xs">
              <span>Live Theme Active ({activeCustomThemeId})</span>
              <button
                type="button"
                onClick={onRemoveCustomTheme}
                className="font-bold text-rose-300"
              >
                Reset
              </button>
            </div>
          )}
        </div>

        <div
          className="mobile-card flex flex-col gap-3 p-4"
          style={{
            borderColor: "var(--mobile-border)",
            background: "var(--mobile-surface)",
          }}
        >
          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Text Scale</span>
            <div className="flex gap-2">
              {(["compact", "default", "comfortable"] as FontScaleMode[]).map(
                (scale) => (
                  <button
                    key={scale}
                    type="button"
                    onClick={() =>
                      setPrefs((p) => ({ ...p, fontScale: scale }))
                    }
                    className={`mobile-pill capitalize ${
                      prefs.fontScale === scale ? "mobile-pill-active" : ""
                    }`}
                  >
                    {scale}
                  </button>
                ),
              )}
            </div>
          </div>

          <div className="flex flex-col gap-1.5 text-xs font-semibold">
            <span>Catalog Grid Density</span>
            <div className="flex gap-2">
              {(
                [
                  { id: "2col", label: "2 Columns" },
                  { id: "3col", label: "3 Columns" },
                ] as { id: GridDensityMode; label: string }[]
              ).map((g) => (
                <button
                  key={g.id}
                  type="button"
                  onClick={() => setPrefs((p) => ({ ...p, gridDensity: g.id }))}
                  className={`mobile-pill ${
                    prefs.gridDensity === g.id ? "mobile-pill-active" : ""
                  }`}
                >
                  {g.label}
                </button>
              ))}
            </div>
          </div>

          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold">Reduce UI motion & animations</span>
            <input
              type="checkbox"
              checked={prefs.reducedMotion}
              onChange={(e) =>
                setPrefs((p) => ({ ...p, reducedMotion: e.target.checked }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>

          <label className="flex items-center justify-between gap-3 text-xs">
            <span className="font-semibold">High-contrast card borders</span>
            <input
              type="checkbox"
              checked={prefs.highContrastBorders}
              onChange={(e) =>
                setPrefs((p) => ({
                  ...p,
                  highContrastBorders: e.target.checked,
                }))
              }
              className="h-4 w-4 accent-violet-500"
            />
          </label>
        </div>

        {banner && (
          <MobileFeedbackBanner tone={banner.tone} message={banner.message} />
        )}

        <div className="flex gap-2">
          <MobileButton
            variant="primary"
            className="flex-1"
            onClick={handleSave}
          >
            <CheckCircle2 size={15} />
            <span>Save Preferences</span>
          </MobileButton>
          <MobileButton variant="secondary" onClick={onBack}>
            <span>Cancel</span>
          </MobileButton>
        </div>
      </div>
    </section>
  );
}
