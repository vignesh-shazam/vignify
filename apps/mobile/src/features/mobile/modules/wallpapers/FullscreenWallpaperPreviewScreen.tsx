import { useRef, useState, type PointerEvent } from "react";
import {
  ArrowLeft,
  Download,
  Heart,
  Home,
  Lock,
  Smartphone,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { WallpaperDetailRecord } from "../../core/domain/wallpaperModels.ts";

type FullscreenWallpaperPreviewScreenProps = {
  wallpaper: WallpaperDetailRecord;
  isSaved: boolean;
  onBack: () => void;
  onToggleSave: (id: string) => void;
  onOpenDownload: (detail: WallpaperDetailRecord) => void;
  onOpenApply: (detail: WallpaperDetailRecord) => void;
};

type OverlayPreviewMode = "clean" | "lock" | "home";

export function FullscreenWallpaperPreviewScreen({
  wallpaper,
  isSaved,
  onBack,
  onToggleSave,
  onOpenDownload,
  onOpenApply,
}: FullscreenWallpaperPreviewScreenProps) {
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [hudVisible, setHudVisible] = useState(true);
  const [overlayMode, setOverlayMode] =
    useState<OverlayPreviewMode>("clean");

  const dragStartRef = useRef<{
    pointerX: number;
    pointerY: number;
    originX: number;
    originY: number;
    moved: boolean;
  } | null>(null);
  const lastTapRef = useRef<number>(0);

  function setZoomLevel(nextZoom: number) {
    setZoom(nextZoom);
    if (nextZoom <= 1) {
      setOffset({ x: 0, y: 0 });
    }
  }

  function handlePointerDown(event: PointerEvent<HTMLDivElement>) {
    dragStartRef.current = {
      pointerX: event.clientX,
      pointerY: event.clientY,
      originX: offset.x,
      originY: offset.y,
      moved: false,
    };
  }

  function handlePointerMove(event: PointerEvent<HTMLDivElement>) {
    const start = dragStartRef.current;
    if (!start || zoom <= 1) return;
    const dx = event.clientX - start.pointerX;
    const dy = event.clientY - start.pointerY;
    if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
      start.moved = true;
    }
    const maxPan = 140 * (zoom - 1);
    setOffset({
      x: Math.max(-maxPan, Math.min(maxPan, start.originX + dx)),
      y: Math.max(-maxPan, Math.min(maxPan, start.originY + dy)),
    });
  }

  function handlePointerUp() {
    const start = dragStartRef.current;
    dragStartRef.current = null;
    if (start && !start.moved) {
      const now = Date.now();
      if (now - lastTapRef.current < 280) {
        setZoomLevel(zoom > 1 ? 1 : 2);
      } else {
        setHudVisible((prev) => !prev);
      }
      lastTapRef.current = now;
    }
  }

  return (
    <div
      className="fixed inset-0 z-50 flex flex-col justify-between overflow-hidden bg-[#05060f] text-white select-none"
      role="dialog"
      aria-modal="true"
      aria-label={`Fullscreen preview: ${wallpaper.title}`}
    >
      <div
        className="absolute inset-0 flex items-center justify-center overflow-hidden touch-none"
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
        onPointerCancel={() => {
          dragStartRef.current = null;
        }}
      >
        <img
          src={wallpaper.imageUrl}
          alt={wallpaper.title}
          draggable={false}
          className="h-full w-full object-cover transition-transform duration-150"
          style={{
            transform: `translate3d(${offset.x}px, ${offset.y}px, 0) scale(${zoom})`,
          }}
        />
      </div>

      {overlayMode === "lock" && (
        <div className="pointer-events-none relative z-10 flex flex-1 flex-col items-center justify-between pt-20 pb-28">
          <div className="flex flex-col items-center text-center drop-shadow-lg">
            <span className="text-xs font-semibold tracking-wider uppercase text-white/85">
              Wed, Dec 16
            </span>
            <strong className="text-6xl font-black tracking-tight text-white">
              13:15
            </strong>
            <span className="mt-2 rounded-full bg-black/35 px-3 py-1 text-[11px] font-medium backdrop-blur-md">
              26°C · Light Breeze
            </span>
          </div>
          <span className="rounded-full bg-black/45 px-4 py-1.5 text-[11px] font-semibold backdrop-blur-md">
            Swipe up to unlock
          </span>
        </div>
      )}

      {overlayMode === "home" && (
        <div className="pointer-events-none relative z-10 flex flex-1 flex-col justify-between pt-20 pb-28 px-6">
          <div className="rounded-3xl border border-white/25 bg-black/35 p-4 backdrop-blur-md">
            <span className="text-[11px] font-semibold text-white/80">
              Vignify Widget Preview
            </span>
            <div className="mt-1 flex items-baseline justify-between">
              <strong className="text-2xl font-extrabold">13:15</strong>
              <span className="text-xs text-white/80">Android 15</span>
            </div>
          </div>

          <div className="grid grid-cols-4 gap-3 rounded-3xl border border-white/20 bg-black/40 p-3 backdrop-blur-md">
            {["Phone", "Browser", "Camera", "Vignify"].map((app) => (
              <div key={app} className="flex flex-col items-center gap-1">
                <span className="h-11 w-11 rounded-2xl border border-white/25 bg-white/20" />
                <span className="text-[10px] font-medium">{app}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {hudVisible && (
        <>
          <header className="relative z-20 flex items-center justify-between gap-2 bg-gradient-to-b from-black/80 to-transparent px-4 pt-[calc(14px+env(safe-area-inset-top))] pb-4">
            <button
              type="button"
              onClick={onBack}
              aria-label="Exit fullscreen preview"
              className="grid h-11 w-11 place-items-center rounded-2xl border border-white/20 bg-black/50 backdrop-blur-md"
            >
              <ArrowLeft size={18} />
            </button>

            <div className="min-w-0 text-center">
              <strong className="block truncate text-sm font-extrabold">
                {wallpaper.title}
              </strong>
              <span className="text-[11px] text-white/75">
                {wallpaper.resolution || "1440x3200"} · {zoom.toFixed(1)}x zoom
              </span>
            </div>

            <button
              type="button"
              onClick={() => onToggleSave(wallpaper.id)}
              aria-label={isSaved ? "Unsave wallpaper" : "Save wallpaper"}
              aria-pressed={isSaved}
              className="grid h-11 w-11 place-items-center rounded-2xl border border-white/20 bg-black/50 backdrop-blur-md"
            >
              <Heart
                size={18}
                className={isSaved ? "fill-pink-500 text-pink-400" : undefined}
              />
            </button>
          </header>

          <footer className="relative z-20 flex flex-col gap-3 bg-gradient-to-t from-black/90 via-black/70 to-transparent px-4 pt-6 pb-[calc(18px+env(safe-area-inset-bottom))]">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-1 rounded-2xl border border-white/15 bg-black/55 p-1 backdrop-blur-md">
                {(
                  [
                    { id: "clean", label: "Clean", Icon: Smartphone },
                    { id: "lock", label: "Lock", Icon: Lock },
                    { id: "home", label: "Home", Icon: Home },
                  ] as const
                ).map(({ id, label, Icon }) => (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setOverlayMode(id)}
                    className={`inline-flex min-h-[34px] items-center gap-1 rounded-xl px-2.5 text-[11px] font-bold ${
                      overlayMode === id
                        ? "bg-white text-[#111827]"
                        : "text-white/80"
                    }`}
                  >
                    <Icon size={12} />
                    {label}
                  </button>
                ))}
              </div>

              <div className="flex items-center gap-1 rounded-2xl border border-white/15 bg-black/55 p-1 backdrop-blur-md">
                <button
                  type="button"
                  onClick={() =>
                    setZoomLevel(Math.max(1, Number((zoom - 0.5).toFixed(1))))
                  }
                  aria-label="Zoom out"
                  className="grid h-8 w-8 place-items-center rounded-xl text-white/90"
                >
                  <ZoomOut size={15} />
                </button>
                <span className="min-w-[36px] text-center text-[11px] font-bold">
                  {zoom.toFixed(1)}x
                </span>
                <button
                  type="button"
                  onClick={() =>
                    setZoomLevel(Math.min(3, Number((zoom + 0.5).toFixed(1))))
                  }
                  aria-label="Zoom in"
                  className="grid h-8 w-8 place-items-center rounded-xl text-white/90"
                >
                  <ZoomIn size={15} />
                </button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <button
                type="button"
                onClick={() => onOpenDownload(wallpaper)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl border border-white/25 bg-white/15 text-xs font-extrabold text-white backdrop-blur-md"
              >
                <Download size={16} />
                Download
              </button>
              <button
                type="button"
                onClick={() => onOpenApply(wallpaper)}
                className="inline-flex min-h-[46px] items-center justify-center gap-2 rounded-2xl bg-gradient-to-r from-[#8b5cf6] to-[#c026d3] text-xs font-extrabold text-white shadow-lg"
              >
                <Smartphone size={16} />
                Apply Wallpaper
              </button>
            </div>
          </footer>
        </>
      )}
    </div>
  );
}
