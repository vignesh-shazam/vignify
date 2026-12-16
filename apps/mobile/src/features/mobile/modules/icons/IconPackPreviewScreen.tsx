import { useState } from "react";
import {
  ArrowLeft,
  Download,
  Moon,
  Search,
  Smartphone,
  Sun,
} from "lucide-react";
import {
  ICON_SAMPLE_GRID_APPS,
  formatIconCountLabel,
  getShapeBorderRadius,
  type IconPackDetailRecord,
  type IconShapeType,
} from "../../core/domain/iconPackModels.ts";
import { MobileButton } from "../../shared/ui/MobileButton.tsx";
import { IconSampleGlyphs } from "./IconSampleGlyphs.tsx";

type IconPackPreviewScreenProps = {
  pack: IconPackDetailRecord;
  onBack: () => void;
  onOpenDownload: (detail: IconPackDetailRecord) => void;
  onOpenApplyInstructions: (detail: IconPackDetailRecord) => void;
};

const SHAPES: readonly { id: IconShapeType; label: string }[] = [
  { id: "squircle", label: "Squircle" },
  { id: "circle", label: "Circle" },
  { id: "rounded", label: "Rounded" },
  { id: "teardrop", label: "Teardrop" },
];

export function IconPackPreviewScreen({
  pack,
  onBack,
  onOpenDownload,
  onOpenApplyInstructions,
}: IconPackPreviewScreenProps) {
  const [previewShape, setPreviewShape] = useState<IconShapeType>(pack.shape);
  const [darkBackdrop, setDarkBackdrop] = useState(true);
  const [showUnmappedFallback, setShowUnmappedFallback] = useState(true);
  const [appFilter, setAppFilter] = useState("");

  const matchingApps = ICON_SAMPLE_GRID_APPS.filter((a) =>
    a.appName.toLowerCase().includes(appFilter.trim().toLowerCase()),
  );
  const isQueryUnmapped =
    appFilter.trim().length > 0 && matchingApps.length === 0;

  return (
    <section
      className="mobile-content flex flex-col gap-4"
      aria-label={`Interactive icon preview for ${pack.title}`}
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
              {pack.title} Preview
            </h1>
            <p className="text-xs" style={{ color: "var(--mobile-muted)" }}>
              {formatIconCountLabel(pack.iconCount)} · {pack.iconStyle}
            </p>
          </div>
        </div>

        <button
          type="button"
          onClick={() => setDarkBackdrop((d) => !d)}
          aria-label="Toggle wallpaper backdrop contrast"
          className="inline-flex h-10 items-center gap-1.5 rounded-xl border px-3 text-xs font-bold"
          style={{
            background: "var(--mobile-surface)",
            borderColor: "var(--mobile-border)",
          }}
        >
          {darkBackdrop ? <Moon size={14} /> : <Sun size={14} />}
          <span>{darkBackdrop ? "AMOLED" : "Light"}</span>
        </button>
      </div>

      <div
        className="flex min-h-[46px] items-center gap-2 rounded-2xl border px-3"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <Search size={16} style={{ color: "var(--mobile-muted)" }} />
        <input
          type="search"
          value={appFilter}
          onChange={(e) => setAppFilter(e.target.value)}
          placeholder="Search sample app or test unmapped app..."
          aria-label="Search icons in pack"
          className="w-full bg-transparent text-xs outline-none"
          style={{ color: "var(--mobile-text)" }}
        />
      </div>

      <div className="flex gap-1.5 overflow-x-auto pb-1">
        {SHAPES.map(({ id, label }) => {
          const active = previewShape === id;
          return (
            <button
              key={id}
              type="button"
              aria-pressed={active}
              onClick={() => setPreviewShape(id)}
              className={`min-h-[36px] shrink-0 rounded-full border px-3 text-xs font-bold ${
                active
                  ? "border-transparent bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-white"
                  : ""
              }`}
              style={
                active
                  ? undefined
                  : {
                      background: "var(--mobile-surface)",
                      borderColor: "var(--mobile-border)",
                    }
              }
            >
              {label}
            </button>
          );
        })}
      </div>

      <div
        className="flex flex-col items-center gap-4 rounded-3xl border p-5 transition-colors"
        style={{
          background: darkBackdrop
            ? `radial-gradient(circle at top, ${pack.accentColors[1]}25, #05060f 75%)`
            : "linear-gradient(135deg, #e2e8f0, #f8fafc)",
          borderColor: "var(--mobile-border)",
          color: darkBackdrop ? "#ffffff" : "#0f172a",
        }}
      >
        {isQueryUnmapped ? (
          <div className="flex flex-col items-center gap-2 py-4 text-center">
            <span
              className="grid h-14 w-14 place-items-center border-2 border-dashed text-xs font-extrabold text-white"
              style={{
                borderRadius: getShapeBorderRadius(previewShape),
                background: `linear-gradient(135deg, ${pack.accentColors[0]}, ${pack.accentColors[1]}55)`,
                borderColor: pack.accentColors[1],
              }}
            >
              AUTO
            </span>
            <strong className="text-sm font-extrabold">
              Adaptive Mask Applied to &quot;{appFilter.trim()}&quot;
            </strong>
            <p className="max-w-xs text-xs opacity-75">
              Unmapped apps are automatically shaped into your {previewShape}{" "}
              mask with matching icon-back tinting. You can also submit an icon
              request on Details.
            </p>
          </div>
        ) : (
          <IconSampleGlyphs
            iconStyle={pack.iconStyle}
            shape={previewShape}
            accentColors={pack.accentColors}
            count={12}
            showLabels
            includeUnmappedFallback={showUnmappedFallback}
          />
        )}
      </div>

      <label
        className="flex min-h-[44px] items-center justify-between gap-2 rounded-2xl border px-3.5 text-xs font-semibold"
        style={{
          background: "var(--mobile-surface)",
          borderColor: "var(--mobile-border)",
        }}
      >
        <span>Show Adaptive Missing-Icon Fallback Mask</span>
        <input
          type="checkbox"
          checked={showUnmappedFallback}
          onChange={(e) => setShowUnmappedFallback(e.target.checked)}
        />
      </label>

      <div className="grid grid-cols-2 gap-2.5">
        <MobileButton
          type="button"
          variant="primary"
          fullWidth
          leadingIcon={<Download size={16} />}
          onClick={() => onOpenDownload(pack)}
        >
          Download Pack
        </MobileButton>
        <MobileButton
          type="button"
          variant="secondary"
          fullWidth
          leadingIcon={<Smartphone size={16} />}
          onClick={() => onOpenApplyInstructions(pack)}
        >
          Apply Guide
        </MobileButton>
      </div>
    </section>
  );
}
