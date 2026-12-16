import {
  Calendar,
  Camera,
  Clock,
  Compass,
  Folder,
  Globe,
  Image as ImageIcon,
  MessageSquare,
  Music,
  Phone,
  Settings,
  Sun,
} from "lucide-react";
import {
  ICON_SAMPLE_GRID_APPS,
  getShapeBorderRadius,
  type IconShapeType,
  type IconStyleCategory,
} from "../../core/domain/iconPackModels.ts";

type IconSampleGlyphsProps = {
  iconStyle: IconStyleCategory;
  shape: IconShapeType;
  accentColors: readonly [string, string, string, string];
  count?: 9 | 12;
  showLabels?: boolean;
  includeUnmappedFallback?: boolean;
};

function renderGlyphSvg(key: string, size: number) {
  switch (key) {
    case "phone":
      return <Phone size={size} />;
    case "messages":
      return <MessageSquare size={size} />;
    case "camera":
      return <Camera size={size} />;
    case "gallery":
      return <ImageIcon size={size} />;
    case "browser":
      return <Globe size={size} />;
    case "music":
      return <Music size={size} />;
    case "settings":
      return <Settings size={size} />;
    case "calendar":
      return <Calendar size={size} />;
    case "weather":
      return <Sun size={size} />;
    case "clock":
      return <Clock size={size} />;
    case "maps":
      return <Compass size={size} />;
    case "files":
    default:
      return <Folder size={size} />;
  }
}

export function IconSampleGlyphs({
  iconStyle,
  shape,
  accentColors,
  count = 9,
  showLabels = false,
  includeUnmappedFallback = false,
}: IconSampleGlyphsProps) {
  const [baseHex, primaryHex, secondaryHex, tertiaryHex] = accentColors;
  const radius = getShapeBorderRadius(shape);
  const apps = ICON_SAMPLE_GRID_APPS.slice(0, count);

  const isMinimal = iconStyle === "Minimal";
  const isNeon = iconStyle === "Neon";
  const isGlass = iconStyle === "Glass";
  const is3D = iconStyle === "3D";

  return (
    <div
      className={
        count === 12 ? "grid grid-cols-4 gap-2.5" : "grid grid-cols-3 gap-1.5"
      }
    >
      {apps.map((app, index) => {
        const swatch =
          index % 3 === 0
            ? primaryHex
            : index % 3 === 1
              ? secondaryHex
              : tertiaryHex;
        const backgroundStyle = isMinimal
          ? baseHex
          : isGlass
            ? `linear-gradient(135deg, ${swatch}99, ${baseHex}ee)`
            : is3D
              ? `linear-gradient(145deg, ${swatch}, ${baseHex})`
              : baseHex;

        return (
          <div key={app.id} className="flex flex-col items-center gap-1">
            <span
              className={`grid place-items-center border ${
                count === 12 ? "h-12 w-12" : "h-9 w-9"
              }`}
              style={{
                borderRadius: radius,
                background: backgroundStyle,
                borderColor: isNeon
                  ? swatch
                  : isGlass
                    ? "rgba(255,255,255,0.28)"
                    : "rgba(255,255,255,0.14)",
                boxShadow: isNeon
                  ? `0 0 10px ${swatch}55`
                  : is3D
                    ? "0 4px 10px rgba(0,0,0,0.45)"
                    : undefined,
                color: isMinimal ? primaryHex : isNeon ? swatch : "#ffffff",
              }}
              aria-hidden={!showLabels}
            >
              {renderGlyphSvg(app.key, count === 12 ? 20 : 15)}
            </span>
            {showLabels && (
              <span className="truncate text-[10px] font-semibold opacity-85">
                {app.appName}
              </span>
            )}
          </div>
        );
      })}

      {includeUnmappedFallback && (
        <div className="flex flex-col items-center gap-1">
          <span
            className="grid h-12 w-12 place-items-center border border-dashed text-[10px] font-extrabold"
            style={{
              borderRadius: radius,
              background: `linear-gradient(135deg, ${baseHex}, ${primaryHex}44)`,
              borderColor: primaryHex,
              color: "#ffffff",
            }}
          >
            AUTO
          </span>
          <span className="truncate text-[10px] font-semibold text-[#c084fc]">
            Masked App
          </span>
        </div>
      )}
    </div>
  );
}
