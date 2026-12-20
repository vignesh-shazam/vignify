import {
  MAX_RECENT_SEARCHES,
  normalizeRecentSearchHistory,
  removeRecentSearchEntry,
  type DiscoveryItem,
  type MobileNotificationItem,
} from "../domain/discoveryModels.ts";

const RECENT_SEARCHES_KEY = "vignify-recent-searches";
const DISCOVERY_CACHE_KEY = "vignify-discovery-feed-cache-v1";
const READ_NOTIFICATIONS_KEY = "vignify-read-notification-ids-v1";
const CACHED_NOTIFICATIONS_KEY = "vignify-notifications-cache-v1";

export type DiscoveryCacheEnvelope = {
  items: DiscoveryItem[];
  cachedAt: string;
};

function readRaw(key: string): string | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage.getItem(key);
  } catch {
    return null;
  }
}

function writeRaw(key: string, value: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.setItem(key, value);
  } catch {
    // Ignore storage quota / private mode failures gracefully.
  }
}

function removeRaw(key: string): void {
  try {
    if (typeof window === "undefined") return;
    window.localStorage.removeItem(key);
  } catch {
    // Ignore storage removal errors gracefully.
  }
}

export function getRecentSearches(): string[] {
  const raw = readRaw(RECENT_SEARCHES_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, MAX_RECENT_SEARCHES);
  } catch {
    return [];
  }
}

export function addRecentSearch(query: string): string[] {
  const next = normalizeRecentSearchHistory(
    getRecentSearches(),
    query,
    MAX_RECENT_SEARCHES,
  );
  writeRaw(RECENT_SEARCHES_KEY, JSON.stringify(next));
  return next;
}

export function removeRecentSearch(query: string): string[] {
  const next = removeRecentSearchEntry(getRecentSearches(), query);
  writeRaw(RECENT_SEARCHES_KEY, JSON.stringify(next));
  return next;
}

export function clearRecentSearches(): string[] {
  removeRaw(RECENT_SEARCHES_KEY);
  return [];
}

export function getCachedDiscoveryFeed(): DiscoveryCacheEnvelope | null {
  const raw = readRaw(DISCOVERY_CACHE_KEY);
  if (!raw) return null;
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    const envelope = parsed as Partial<DiscoveryCacheEnvelope>;
    if (
      !Array.isArray(envelope.items) ||
      typeof envelope.cachedAt !== "string"
    ) {
      return null;
    }
    const sanitized = envelope.items.filter(
      (item): item is DiscoveryItem =>
        Boolean(item && typeof item.id === "string" && typeof item.title === "string"),
    );
    return { items: sanitized, cachedAt: envelope.cachedAt };
  } catch {
    return null;
  }
}

export function setCachedDiscoveryFeed(items: readonly DiscoveryItem[]): void {
  if (items.length === 0) return;
  const envelope: DiscoveryCacheEnvelope = {
    items: items.slice(0, 60),
    cachedAt: new Date().toISOString(),
  };
  writeRaw(DISCOVERY_CACHE_KEY, JSON.stringify(envelope));
}

export function clearCachedDiscoveryFeed(): void {
  removeRaw(DISCOVERY_CACHE_KEY);
}

export function getReadNotificationIds(): string[] {
  const raw = readRaw(READ_NOTIFICATIONS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter((id): id is string => typeof id === "string");
  } catch {
    return [];
  }
}

export function markNotificationReadLocal(id: string): string[] {
  const current = getReadNotificationIds();
  if (current.includes(id)) return current;
  const next = [...current, id].slice(-120);
  writeRaw(READ_NOTIFICATIONS_KEY, JSON.stringify(next));
  return next;
}

export function markAllNotificationsReadLocal(ids: readonly string[]): string[] {
  const merged = Array.from(new Set([...getReadNotificationIds(), ...ids])).slice(
    -150,
  );
  writeRaw(READ_NOTIFICATIONS_KEY, JSON.stringify(merged));
  return merged;
}

export function getCachedNotifications(): MobileNotificationItem[] {
  const raw = readRaw(CACHED_NOTIFICATIONS_KEY);
  if (!raw) return [];
  try {
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.filter(
      (item): item is MobileNotificationItem =>
        Boolean(
          item &&
            typeof item.id === "string" &&
            typeof item.title === "string",
        ),
    );
  } catch {
    return [];
  }
}

export function setCachedNotifications(
  items: readonly MobileNotificationItem[],
): void {
  writeRaw(CACHED_NOTIFICATIONS_KEY, JSON.stringify(items.slice(0, 50)));
}
