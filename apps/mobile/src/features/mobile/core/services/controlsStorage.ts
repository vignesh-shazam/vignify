import type { ControlPackConfig } from "../domain/controlsModels";

const CONTROL_CONFIGS_KEY = "vignify-control-configs-v1";
const CONTROL_EXPORTS_KEY = "vignify-control-exports-v1";
const ACTIVE_CONTROL_PACK_KEY = "vignify-active-control-pack-v1";
const REPORTED_CONTROLS_KEY = "vignify-reported-controls-v1";

function safeReadJson<T>(key: string, fallback: T): T {
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

function safeWriteJson(key: string, value: unknown): boolean {
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getSavedControlConfigs(): Record<string, ControlPackConfig> {
  const map = safeReadJson<Record<string, ControlPackConfig>>(
    CONTROL_CONFIGS_KEY,
    {},
  );
  return map && typeof map === "object" && !Array.isArray(map) ? map : {};
}

export function getSavedControlConfigById(
  packId: string,
): ControlPackConfig | null {
  return getSavedControlConfigs()[packId] ?? null;
}

export function persistControlConfig(config: ControlPackConfig): boolean {
  const all = getSavedControlConfigs();
  all[config.packId] = config;
  return safeWriteJson(CONTROL_CONFIGS_KEY, all);
}

export function getLocalExportedControlIds(): string[] {
  const list = safeReadJson<string[]>(CONTROL_EXPORTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function markLocalControlExported(packId: string): void {
  const next = Array.from(new Set([...getLocalExportedControlIds(), packId]));
  safeWriteJson(CONTROL_EXPORTS_KEY, next);
}

export function getActiveControlPackId(): string | null {
  try {
    return window.localStorage.getItem(ACTIVE_CONTROL_PACK_KEY) || null;
  } catch {
    return null;
  }
}

export function setActiveControlPackId(packId: string | null): void {
  try {
    if (!packId) {
      window.localStorage.removeItem(ACTIVE_CONTROL_PACK_KEY);
    } else {
      window.localStorage.setItem(ACTIVE_CONTROL_PACK_KEY, packId);
    }
  } catch {
    /* ignore */
  }
}

export function getLocallyReportedControlIds(): string[] {
  const list = safeReadJson<string[]>(REPORTED_CONTROLS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function markLocallyReportedControlId(packId: string): void {
  const next = Array.from(new Set([...getLocallyReportedControlIds(), packId]));
  safeWriteJson(REPORTED_CONTROLS_KEY, next);
}
