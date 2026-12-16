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
  openWallpaperChooser(options: {
    url: string;
  }): Promise<{ opened: boolean }>;
  syncWidgetConfig(options: {
    widgetTitle: string;
    customLabel: string;
    accentHex: string;
    timeFormat: "12h" | "24h";
    size: string;
  }): Promise<{ synced: boolean }>;
  requestPinWidget(options: {
    widgetTitle: string;
    customLabel: string;
    accentHex: string;
    timeFormat: "12h" | "24h";
    size: string;
  }): Promise<{ supported: boolean; requested: boolean; message: string }>;
  openLiveWallpaperPicker(): Promise<{ opened: boolean; message: string }>;
  openSystemControlPanel(options: {
    panel: "volume" | "internet" | "display";
  }): Promise<{ opened: boolean; message: string }>;
}

const VignifyWallpaper =
  registerPlugin<VignifyWallpaperPlugin>("VignifyWallpaper");

export function normalizeNativeSourceUrl(url: string): string {
  const trimmed = url.trim();
  if (typeof window !== "undefined" && window.location?.origin) {
    const prefix = `${window.location.origin}/images/`;
    if (trimmed.startsWith(prefix)) {
      return trimmed.slice(window.location.origin.length);
    }
  }
  return trimmed;
}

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
): Promise<{ ok: boolean; savedTo?: string; message: string }> {
  if (!imageUrl) {
    return { ok: false, message: "No wallpaper image URL available." };
  }

  const filename = sanitizeFilename(title);
  const nativeUrl = normalizeNativeSourceUrl(imageUrl);

  if (isNativeAndroid()) {
    try {
      const result = await VignifyWallpaper.downloadWallpaper({
        url: nativeUrl,
        filename,
      });
      const destination = result.savedTo || `Pictures/Vignify/${filename}`;
      return {
        ok: true,
        savedTo: destination,
        message: `Saved to ${destination}`,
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
    return {
      ok: true,
      savedTo: `Browser Downloads/${filename}`,
      message: `Downloading ${filename}`,
    };
  } catch {
    window.open(imageUrl, "_blank", "noopener,noreferrer");
    return {
      ok: true,
      savedTo: "Opened in Browser Tab",
      message: "Opened wallpaper image in a new tab.",
    };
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
      url: normalizeNativeSourceUrl(imageUrl),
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

export async function openSystemWallpaperPicker(
  imageUrl: string,
): Promise<{ ok: boolean; message: string }> {
  if (!imageUrl) {
    return { ok: false, message: "No wallpaper image URL available." };
  }

  if (!isNativeAndroid()) {
    return {
      ok: false,
      message:
        "System Wallpaper Picker is only available inside the installed Vignify Android app.",
    };
  }

  try {
    await VignifyWallpaper.openWallpaperChooser({
      url: normalizeNativeSourceUrl(imageUrl),
    });
    return {
      ok: true,
      message: "Opened Android system wallpaper chooser.",
    };
  } catch (err) {
    return {
      ok: false,
      message:
        err instanceof Error
          ? err.message
          : "Unable to launch system wallpaper chooser.",
    };
  }
}

export type NativeWidgetPayload = {
  widgetTitle: string;
  customLabel: string;
  accentHex: string;
  timeFormat: "12h" | "24h";
  size: string;
};

export async function syncNativeWidgetConfig(
  payload: NativeWidgetPayload,
): Promise<{ synced: boolean }> {
  if (!isNativeAndroid()) {
    return { synced: false };
  }
  try {
    return await VignifyWallpaper.syncWidgetConfig(payload);
  } catch {
    return { synced: false };
  }
}

export async function requestPinNativeWidget(
  payload: NativeWidgetPayload,
): Promise<{
  supported: boolean;
  requested: boolean;
  message: string;
}> {
  if (!isNativeAndroid()) {
    return {
      supported: false,
      requested: false,
      message:
        "Widget pinning requires the Vignify Android APK. Configuration was saved and can be exported as a preset JSON.",
    };
  }
  try {
    return await VignifyWallpaper.requestPinWidget(payload);
  } catch (err) {
    return {
      supported: false,
      requested: false,
      message:
        err instanceof Error
          ? err.message
          : "Launcher blocked programmatic widget pinning. Add Vignify manually from your Home Screen Widgets picker.",
    };
  }
}

export async function openSystemLiveWallpaperPicker(): Promise<{
  opened: boolean;
  message: string;
}> {
  if (!isNativeAndroid()) {
    return {
      opened: false,
      message:
        "Android Live Wallpaper Picker requires the installed Vignify Android APK. Use Static Keyframe Apply or inspect OEM steps below.",
    };
  }
  try {
    return await VignifyWallpaper.openLiveWallpaperPicker();
  } catch (err) {
    return {
      opened: false,
      message:
        err instanceof Error
          ? err.message
          : "Unable to open Android Live Wallpaper Picker.",
    };
  }
}

export async function openAndroidSystemControlPanel(
  panel: "volume" | "internet" | "display",
): Promise<{ opened: boolean; message: string }> {
  if (!isNativeAndroid()) {
    return {
      opened: false,
      message:
        "Opening native Android Volume/Internet/Display panels requires the installed Vignify Android APK.",
    };
  }
  try {
    return await VignifyWallpaper.openSystemControlPanel({ panel });
  } catch (err) {
    return {
      opened: false,
      message:
        err instanceof Error
          ? err.message
          : "Unable to open Android control panel.",
    };
  }
}
