import { Capacitor, registerPlugin } from "@capacitor/core";

export type WallpaperTarget = "home" | "lock" | "both";

interface VignifyWallpaperPlugin {
  downloadWallpaper(options: {
    url: string;
    filename: string;
  }): Promise<{ savedTo: string }>;
  setWallpaper(options: {
    url: string;
    target: WallpaperTarget;
  }): Promise<{ appliedTo: WallpaperTarget }>;
}

const VignifyWallpaper =
  registerPlugin<VignifyWallpaperPlugin>("VignifyWallpaper");

export function isNativeAndroid(): boolean {
  return Capacitor.isNativePlatform() && Capacitor.getPlatform() === "android";
}

function sanitizeFilename(title: string): string {
  const slug = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 48);
  return `${slug || "vignify-wallpaper"}.jpg`;
}

export async function downloadWallpaperImage(
  imageUrl: string,
  title: string,
): Promise<{ ok: boolean; message: string }> {
  if (!imageUrl) {
    return { ok: false, message: "No wallpaper image URL available." };
  }

  const filename = sanitizeFilename(title);

  if (isNativeAndroid()) {
    try {
      const result = await VignifyWallpaper.downloadWallpaper({
        url: imageUrl,
        filename,
      });
      return {
        ok: true,
        message: `Saved to ${result.savedTo || `Pictures/Vignify/${filename}`}`,
      };
    } catch (err) {
      return {
        ok: false,
        message:
          err instanceof Error
            ? err.message
            : "Unable to save wallpaper to device gallery.",
      };
    }
  }

  // Browser / PWA fallback
  try {
    const response = await fetch(imageUrl);
    if (!response.ok) {
      throw new Error(`HTTP ${response.status}`);
    }
    const blob = await response.blob();
    const objectUrl = URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = objectUrl;
    link.download = filename;
    document.body.appendChild(link);
    link.click();
    link.remove();
    window.setTimeout(() => URL.revokeObjectURL(objectUrl), 1000);
    return { ok: true, message: `Downloading ${filename}` };
  } catch {
    window.open(imageUrl, "_blank", "noopener,noreferrer");
    return { ok: true, message: "Opened wallpaper image in a new tab." };
  }
}

export async function setDeviceWallpaper(
  imageUrl: string,
  target: WallpaperTarget,
): Promise<{ ok: boolean; message: string }> {
  if (!imageUrl) {
    return { ok: false, message: "No wallpaper image URL available." };
  }

  if (!isNativeAndroid()) {
    return {
      ok: false,
      message:
        "Direct home/lock screen setting requires the Vignify Android app. Use Download to save the image instead.",
    };
  }

  try {
    const result = await VignifyWallpaper.setWallpaper({
      url: imageUrl,
      target,
    });
    const label =
      result.appliedTo === "home"
        ? "Home screen"
        : result.appliedTo === "lock"
          ? "Lock screen"
          : "Home and Lock screens";
    return {
      ok: true,
      message: `Wallpaper applied to ${label}.`,
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error ? err.message : "Failed to apply wallpaper.",
    };
  }
}
