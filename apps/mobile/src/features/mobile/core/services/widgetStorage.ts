import type {
  WidgetCustomizationConfig,
  WidgetExportHistoryEntry,
} from "../domain/widgetModels";

const WIDGET_CONFIGS_KEY = "vignify-widget-configs-v1";
const WIDGET_EXPORTS_KEY = "vignify-widget-exports-v1";
const REPORTED_WIDGETS_KEY = "vignify-reported-widget-ids-v1";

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

export function getSavedWidgetConfigs(): Record<string, WidgetCustomizationConfig> {
  const map = safeReadJson<Record<string, WidgetCustomizationConfig>>(
    WIDGET_CONFIGS_KEY,
    {},
  );
  return map && typeof map === "object" && !Array.isArray(map) ? map : {};
}

export function getSavedWidgetConfigById(
  widgetId: string,
): WidgetCustomizationConfig | null {
  const all = getSavedWidgetConfigs();
  return all[widgetId] ?? null;
}

export function persistWidgetConfig(config: WidgetCustomizationConfig): boolean {
  const all = getSavedWidgetConfigs();
  all[config.widgetId] = config;
  return safeWriteJson(WIDGET_CONFIGS_KEY, all);
}

export function deleteSavedWidgetConfig(widgetId: string): boolean {
  const all = getSavedWidgetConfigs();
  if (!(widgetId in all)) return true;
  delete all[widgetId];
  return safeWriteJson(WIDGET_CONFIGS_KEY, all);
}

export function getLocalWidgetExports(): WidgetExportHistoryEntry[] {
  const list = safeReadJson<WidgetExportHistoryEntry[]>(WIDGET_EXPORTS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function saveLocalWidgetExport(entry: WidgetExportHistoryEntry): void {
  const existing = getLocalWidgetExports().filter(
    (item) => item.widgetId !== entry.widgetId,
  );
  safeWriteJson(WIDGET_EXPORTS_KEY, [entry, ...existing].slice(0, 60));
}

export function getReportedWidgetIds(): string[] {
  const list = safeReadJson<string[]>(REPORTED_WIDGETS_KEY, []);
  return Array.isArray(list) ? list : [];
}

export function markReportedWidgetId(widgetId: string): void {
  const next = Array.from(new Set([...getReportedWidgetIds(), widgetId]));
  safeWriteJson(REPORTED_WIDGETS_KEY, next);
}
