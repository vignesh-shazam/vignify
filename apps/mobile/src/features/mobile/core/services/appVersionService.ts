const WEB_FALLBACK_VERSION = "1.0.0";
const APP_INFO_TIMEOUT_MS = 1200;

export async function getInstalledAppVersion(): Promise<string> {
  try {
    const infoPromise = import("@capacitor/app").then(({ App }) =>
      App.getInfo(),
    );
    const timeoutPromise = new Promise<never>((_, reject) => {
      window.setTimeout(() => {
        reject(new Error("App info timeout"));
      }, APP_INFO_TIMEOUT_MS);
    });

    const info = await Promise.race([infoPromise, timeoutPromise]);
    if (info?.version) {
      return `${info.version}+${info.build ?? "0"}`;
    }
  } catch {
    // Web preview or Capacitor plugin unavailable — use deterministic web build version.
  }
  return WEB_FALLBACK_VERSION;
}
