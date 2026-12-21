import { createMobileSupabaseClient } from "@/lib/supabase";
import { isUuid, resolveSignedImageUrls } from "@/lib/wallpapers";
import type { UploadedContent } from "../../components/UploadContentFlow";
import {
  CURATED_DISCOVERY_ITEMS,
  formatCompactCount,
  type DiscoveryItem,
} from "../domain/discoveryModels";
import { CURATED_THEME_CATALOG } from "../domain/themeModels";
import { CURATED_ICON_PACKS } from "../domain/iconPackModels";
import { CURATED_RINGTONES } from "../domain/ringtoneModels";
import { CURATED_WIDGET_ITEMS } from "../domain/widgetModels";
import { CURATED_LIVE_WALLPAPERS } from "../domain/liveWallpaperModels";
import { CURATED_CONTROL_PACKS } from "../domain/controlsModels";
import {
  deduplicateAndMergeOwnedAssets,
  mapAssetTypeToCategorySlug,
  mapCategorySlugToAssetType,
  validateCollectionFolderInput,
  type PurchaseTransactionRecord,
  type UnifiedOwnedAsset,
  type UserCollectionFolder,
} from "../domain/collectionsModels";
import {
  getLocalCollectionFolders,
  getLocalPurchaseTransactions,
  saveLocalCollectionFolders,
} from "./collectionsStorage";
import { getLocalDownloadHistory } from "./wallpaperStorage";
import { getLocalThemeDownloadHistory } from "./themeStorage";
import { getLocalIconDownloadHistory } from "./iconStorage";
import { getLocalRingtoneDownloadHistory } from "./ringtoneStorage";
import { getLocalWidgetExports } from "./widgetStorage";
import { getLocalLiveWallpaperDownloads } from "./liveWallpaperStorage";
import { getLocalExportedControlIds } from "./controlsStorage";
import type { DiscoveryNetworkStatus } from "./mobileDiscoveryService";

function isOfflineNow(): boolean {
  return (
    typeof navigator !== "undefined" &&
    "onLine" in navigator &&
    navigator.onLine === false
  );
}

function getAllCuratedCatalogItems(): DiscoveryItem[] {
  return [
    ...CURATED_DISCOVERY_ITEMS,
    ...CURATED_THEME_CATALOG,
    ...CURATED_ICON_PACKS,
    ...CURATED_RINGTONES,
    ...CURATED_WIDGET_ITEMS,
    ...CURATED_LIVE_WALLPAPERS,
    ...CURATED_CONTROL_PACKS,
  ];
}

function localUploadCategoryToAssetType(
  category: UploadedContent["category"],
): UnifiedOwnedAsset["assetType"] {
  if (category === "Theme") return "Theme";
  if (category === "Icons") return "Icons";
  if (category === "Ringtone") return "Ringtone";
  return "Wallpaper";
}

function buildLocalDownloadsIndex(): {
  downloadedMap: Map<string, string>;
  entries: UnifiedOwnedAsset[];
} {
  const downloadedMap = new Map<string, string>();
  const entries: UnifiedOwnedAsset[] = [];

  for (const w of getLocalDownloadHistory()) {
    downloadedMap.set(w.wallpaperId, w.savedLocation);
    entries.push({
      id: w.wallpaperId,
      assetType: "Wallpaper",
      categorySlug: "wallpapers",
      title: w.title,
      subtitle: `${w.category} · ${w.savedLocation}`,
      imageUrl: w.imageUrl,
      source: w.isFree ? "uploaded" : "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: w.priceInr,
      createdAt: w.downloadedAt,
      isDownloaded: true,
      downloadLocation: w.savedLocation,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  for (const t of getLocalThemeDownloadHistory()) {
    downloadedMap.set(t.themeId, t.savedLocation);
    entries.push({
      id: t.themeId,
      assetType: "Theme",
      categorySlug: "themes",
      title: t.title,
      subtitle: `${t.platformStyle} · ${t.savedLocation}`,
      imageUrl: t.imageUrl,
      source: "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: t.priceInr,
      createdAt: t.downloadedAt,
      isDownloaded: true,
      downloadLocation: t.savedLocation,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  for (const i of getLocalIconDownloadHistory()) {
    downloadedMap.set(i.packId, i.savedLocation);
    entries.push({
      id: i.packId,
      assetType: "Icons",
      categorySlug: "icon-packs",
      title: i.title,
      subtitle: `${i.iconStyle} · ${i.savedLocation}`,
      imageUrl: i.imageUrl,
      source: "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: i.priceInr,
      createdAt: i.downloadedAt,
      isDownloaded: true,
      downloadLocation: i.savedLocation,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  for (const r of getLocalRingtoneDownloadHistory()) {
    downloadedMap.set(r.ringtoneId, r.savedLocation);
    entries.push({
      id: r.ringtoneId,
      assetType: "Ringtone",
      categorySlug: "ringtones",
      title: r.title,
      subtitle: `${r.ringtoneCategory} · ${r.savedLocation}`,
      imageUrl: r.imageUrl,
      source: "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: r.priceInr,
      createdAt: r.downloadedAt,
      isDownloaded: true,
      downloadLocation: r.savedLocation,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  for (const wg of getLocalWidgetExports()) {
    downloadedMap.set(wg.widgetId, wg.savedLocation);
    entries.push({
      id: wg.widgetId,
      assetType: "Widget",
      categorySlug: "widgets",
      title: wg.title,
      subtitle: `${wg.widgetStyle} (${wg.size}) · ${wg.savedLocation}`,
      imageUrl: wg.imageUrl,
      source: "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: wg.priceInr,
      createdAt: wg.exportedAt,
      isDownloaded: true,
      downloadLocation: wg.savedLocation,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  for (const lw of getLocalLiveWallpaperDownloads()) {
    downloadedMap.set(lw.wallpaperId, lw.savedLocation);
    entries.push({
      id: lw.wallpaperId,
      assetType: "Live Wallpaper",
      categorySlug: "live-wallpapers",
      title: lw.title,
      subtitle: `${lw.resolutionLabel} · ${lw.savedLocation}`,
      imageUrl: lw.imageUrl,
      source: "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: lw.priceInr,
      createdAt: lw.downloadedAt,
      isDownloaded: true,
      downloadLocation: lw.savedLocation,
      likesCount: 0,
      downloadsCount: 0,
    });
  }

  for (const ctrlId of getLocalExportedControlIds()) {
    const matched = CURATED_CONTROL_PACKS.find((c) => c.id === ctrlId);
    downloadedMap.set(ctrlId, "Exported Preset");
    entries.push({
      id: ctrlId,
      assetType: "Controls",
      categorySlug: "controls",
      title: matched?.title || "Control Pack Preset",
      subtitle: "Exported .vignify-controls.json",
      imageUrl: matched?.imageUrl || "/images/live-wallpapers/tile-scifi.jpg",
      source: "purchased",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: matched?.priceInr ?? 0,
      createdAt: new Date().toISOString(),
      isDownloaded: true,
      downloadLocation: "Vignify Presets",
      likesCount: matched?.likesCount ?? 0,
      downloadsCount: matched?.downloadsCount ?? 0,
    });
  }

  return { downloadedMap, entries };
}

export async function fetchUnifiedOwnedLibrary(params: {
  userId?: string | null;
  localUploads?: readonly UploadedContent[];
}): Promise<{
  items: UnifiedOwnedAsset[];
  transactions: PurchaseTransactionRecord[];
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const { downloadedMap } = buildLocalDownloadsIndex();
  const transactions = getLocalPurchaseTransactions();

  const localUploadedAssets: UnifiedOwnedAsset[] = (
    params.localUploads ?? []
  ).map((u) => {
    const assetType = localUploadCategoryToAssetType(u.category);
    return {
      id: u.id,
      assetType,
      categorySlug: mapAssetTypeToCategorySlug(assetType),
      title: u.title,
      subtitle: `Local Upload · ${u.category}`,
      imageUrl: u.previewUrl || "/images/live-wallpapers/hero-cosmos.jpg",
      source: "uploaded",
      entitlementStatus: "paid",
      isActionable: true,
      priceInr: 0,
      createdAt: u.createdAt,
      isDownloaded: downloadedMap.has(u.id),
      downloadLocation: downloadedMap.get(u.id),
      likesCount: 0,
      downloadsCount: 0,
    };
  });

  const purchasedAssets: UnifiedOwnedAsset[] = transactions.map((tx) => ({
    id: tx.assetId,
    assetType: tx.assetType,
    categorySlug: tx.categorySlug,
    title: tx.title,
    subtitle: `Order ${tx.orderId} · ${tx.status.toUpperCase()}`,
    imageUrl: tx.imageUrl,
    source: "purchased",
    entitlementStatus: tx.status,
    isActionable: tx.status === "paid",
    priceInr: tx.amountInr,
    orderId: tx.orderId,
    createdAt: tx.purchasedAt,
    isDownloaded: downloadedMap.has(tx.assetId),
    downloadLocation: downloadedMap.get(tx.assetId),
    likesCount: 0,
    downloadsCount: 0,
  }));

  if (!params.userId || isOfflineNow()) {
    return {
      items: deduplicateAndMergeOwnedAssets(
        localUploadedAssets,
        purchasedAssets,
        downloadedMap,
      ),
      transactions,
      networkStatus: isOfflineNow() ? "offline" : "ok",
      errorMessage: isOfflineNow()
        ? "Offline — showing cached uploads and verified entitlements."
        : undefined,
    };
  }

  let networkStatus: DiscoveryNetworkStatus = "ok";
  let errorMessage: string | undefined;
  const remoteUploads: UnifiedOwnedAsset[] = [];

  try {
    const supabaseClient = createMobileSupabaseClient();
    const [wpRes, ciRes] = await Promise.all([
      supabaseClient
        .from("wallpapers")
        .select(
          "id,title,style,image_path,is_free,price_inr,likes_count,downloads_count,created_at,status",
        )
        .eq("creator_id", params.userId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(40),
      supabaseClient
        .from("content_items")
        .select(
          "id,category_slug,title,style,resolution,file_path,preview_path,is_free,price_inr,likes_count,downloads_count,created_at,status",
        )
        .eq("creator_id", params.userId)
        .is("deleted_at", null)
        .order("created_at", { ascending: false })
        .limit(40),
    ]);

    if (wpRes.error || ciRes.error) {
      networkStatus = "error";
      errorMessage = "Could not sync all remote uploads.";
    }

    const wpRows =
      (wpRes.data as {
        id: string;
        title: string;
        style: string | null;
        image_path: string;
        is_free: boolean;
        price_inr: number;
        likes_count: number;
        downloads_count: number;
        created_at: string;
        status: string;
      }[] | null) ?? [];
    const ciRows =
      (ciRes.data as {
        id: string;
        category_slug: string;
        title: string;
        style: string | null;
        resolution: string | null;
        file_path: string;
        preview_path: string | null;
        is_free: boolean;
        price_inr: number;
        likes_count: number;
        downloads_count: number;
        created_at: string;
        status: string;
      }[] | null) ?? [];

    const paths = [
      ...wpRows.map((w) => w.image_path),
      ...ciRows.map((c) => c.preview_path || c.file_path),
    ].filter((p) => Boolean(p) && !p.startsWith("http") && !p.startsWith("/"));

    const signedUrls =
      paths.length > 0
        ? await resolveSignedImageUrls(paths)
        : new Map<string, string>();

    for (const wp of wpRows) {
      const imageUrl =
        wp.image_path.startsWith("http") || wp.image_path.startsWith("/")
          ? wp.image_path
          : signedUrls.get(wp.image_path) || "/images/live-wallpapers/hero-cosmos.jpg";
      remoteUploads.push({
        id: wp.id,
        assetType: "Wallpaper",
        categorySlug: "wallpapers",
        title: wp.title,
        subtitle: `Uploaded · ${wp.status}`,
        imageUrl,
        source: "uploaded",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: Number(wp.price_inr ?? 0),
        createdAt: wp.created_at,
        isDownloaded: downloadedMap.has(wp.id),
        downloadLocation: downloadedMap.get(wp.id),
        likesCount: Number(wp.likes_count ?? 0),
        downloadsCount: Number(wp.downloads_count ?? 0),
      });
    }

    for (const ci of ciRows) {
      const assetType = mapCategorySlugToAssetType(ci.category_slug);
      const rawPath = ci.preview_path || ci.file_path;
      const imageUrl =
        rawPath.startsWith("http") || rawPath.startsWith("/")
          ? rawPath
          : signedUrls.get(rawPath) || "/images/live-wallpapers/tile-fantasy.jpg";
      remoteUploads.push({
        id: ci.id,
        assetType,
        categorySlug: ci.category_slug,
        title: ci.title,
        subtitle: `Uploaded ${assetType} · ${ci.status}`,
        imageUrl,
        source: "uploaded",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: Number(ci.price_inr ?? 0),
        createdAt: ci.created_at,
        isDownloaded: downloadedMap.has(ci.id),
        downloadLocation: downloadedMap.get(ci.id),
        likesCount: Number(ci.likes_count ?? 0),
        downloadsCount: Number(ci.downloads_count ?? 0),
      });
    }
  } catch {
    networkStatus = "error";
    errorMessage = "Network error while syncing My Collections.";
  }

  return {
    items: deduplicateAndMergeOwnedAssets(
      [...remoteUploads, ...localUploadedAssets],
      purchasedAssets,
      downloadedMap,
    ),
    transactions,
    networkStatus,
    errorMessage,
  };
}

export async function fetchUnifiedDownloadedItems(
  userId?: string | null,
): Promise<{
  items: UnifiedOwnedAsset[];
  networkStatus: DiscoveryNetworkStatus;
}> {
  const { entries } = buildLocalDownloadsIndex();
  const byId = new Map<string, UnifiedOwnedAsset>();
  for (const item of entries) {
    if (!byId.has(item.id)) {
      byId.set(item.id, item);
    }
  }

  if (!userId || isOfflineNow()) {
    return {
      items: Array.from(byId.values()).sort(
        (a, b) =>
          new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
      ),
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("download_history")
      .select(
        "id,wallpaper_id,content_id,created_at,wallpapers(id,title,is_free,price_inr),content_items(id,title,category_slug,is_free,price_inr)",
      )
      .eq("user_id", userId)
      .order("created_at", { ascending: false })
      .limit(50);

    if (!error && Array.isArray(data)) {
      type JoinedRow = {
        id: string;
        wallpaper_id: string | null;
        content_id: string | null;
        created_at: string;
        wallpapers: {
          id: string;
          title: string;
          is_free: boolean;
          price_inr: number;
        } | null;
        content_items: {
          id: string;
          title: string;
          category_slug: string;
          is_free: boolean;
          price_inr: number;
        } | null;
      };

      for (const row of data as unknown as JoinedRow[]) {
        if (row.wallpapers && !byId.has(row.wallpapers.id)) {
          byId.set(row.wallpapers.id, {
            id: row.wallpapers.id,
            assetType: "Wallpaper",
            categorySlug: "wallpapers",
            title: row.wallpapers.title,
            subtitle: "Cloud Download History",
            imageUrl: "/images/live-wallpapers/hero-cosmos.jpg",
            source: "purchased",
            entitlementStatus: "paid",
            isActionable: true,
            priceInr: Number(row.wallpapers.price_inr ?? 0),
            createdAt: row.created_at,
            isDownloaded: true,
            downloadLocation: "Cloud History",
            likesCount: 0,
            downloadsCount: 0,
          });
        } else if (row.content_items && !byId.has(row.content_items.id)) {
          const assetType = mapCategorySlugToAssetType(
            row.content_items.category_slug,
          );
          byId.set(row.content_items.id, {
            id: row.content_items.id,
            assetType,
            categorySlug: row.content_items.category_slug,
            title: row.content_items.title,
            subtitle: `Cloud Download (${assetType})`,
            imageUrl: "/images/live-wallpapers/tile-fantasy.jpg",
            source: "purchased",
            entitlementStatus: "paid",
            isActionable: true,
            priceInr: Number(row.content_items.price_inr ?? 0),
            createdAt: row.created_at,
            isDownloaded: true,
            downloadLocation: "Cloud History",
            likesCount: 0,
            downloadsCount: 0,
          });
        }
      }
    }
  } catch {
    /* keep local downloaded records on transient failure */
  }

  return {
    items: Array.from(byId.values()).sort(
      (a, b) =>
        new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
    ),
    networkStatus: "ok",
  };
}

export async function fetchLikedItemsCatalog(params: {
  userId?: string | null;
  savedIds: readonly string[];
}): Promise<{
  items: UnifiedOwnedAsset[];
  networkStatus: DiscoveryNetworkStatus;
}> {
  const byId = new Map<string, UnifiedOwnedAsset>();
  const curatedPool = getAllCuratedCatalogItems();
  const curatedById = new Map(curatedPool.map((item) => [item.id, item]));

  for (const favId of params.savedIds) {
    const match = curatedById.get(favId);
    if (match) {
      const assetType = mapCategorySlugToAssetType(match.categorySlug);
      byId.set(match.id, {
        id: match.id,
        assetType,
        categorySlug: match.categorySlug,
        title: match.title,
        subtitle: `${match.creatorHandle} · ${assetType}`,
        imageUrl: match.imageUrl || "/images/live-wallpapers/hero-cosmos.jpg",
        source: "purchased",
        entitlementStatus: "paid",
        isActionable: true,
        priceInr: match.priceInr,
        createdAt: match.createdAt,
        isDownloaded: false,
        likesCount: match.likesCount,
        downloadsCount: match.downloadsCount,
        creatorHandle: match.creatorHandle,
        discoveryItem: match,
      });
    }
  }

  if (params.userId && !isOfflineNow()) {
    try {
      const supabaseClient = createMobileSupabaseClient();
      const { data, error } = await supabaseClient
        .from("favorites")
        .select(
          "id,created_at,wallpapers(id,title,style,image_path,is_free,price_inr,likes_count,downloads_count),content_items(id,category_slug,title,style,file_path,preview_path,is_free,price_inr,likes_count,downloads_count)",
        )
        .eq("user_id", params.userId)
        .order("created_at", { ascending: false })
        .limit(50);

      if (!error && Array.isArray(data)) {
        type FavRow = {
          id: string;
          created_at: string;
          wallpapers: {
            id: string;
            title: string;
            style: string | null;
            image_path: string;
            is_free: boolean;
            price_inr: number;
            likes_count: number;
            downloads_count: number;
          } | null;
          content_items: {
            id: string;
            category_slug: string;
            title: string;
            style: string | null;
            file_path: string;
            preview_path: string | null;
            is_free: boolean;
            price_inr: number;
            likes_count: number;
            downloads_count: number;
          } | null;
        };

        const rows = data as unknown as FavRow[];
        const paths = rows
          .flatMap((r) => [
            r.wallpapers?.image_path,
            r.content_items?.preview_path || r.content_items?.file_path,
          ])
          .filter(
            (p): p is string =>
              typeof p === "string" &&
              p.length > 0 &&
              !p.startsWith("http") &&
              !p.startsWith("/"),
          );

        const signedUrls =
          paths.length > 0
            ? await resolveSignedImageUrls(paths)
            : new Map<string, string>();

        for (const r of rows) {
          if (r.wallpapers && !byId.has(r.wallpapers.id)) {
            const raw = r.wallpapers.image_path;
            const img =
              raw.startsWith("http") || raw.startsWith("/")
                ? raw
                : signedUrls.get(raw) || "/images/live-wallpapers/hero-cosmos.jpg";
            byId.set(r.wallpapers.id, {
              id: r.wallpapers.id,
              assetType: "Wallpaper",
              categorySlug: "wallpapers",
              title: r.wallpapers.title,
              subtitle: r.wallpapers.style
                ? `${r.wallpapers.style} · Favorite`
                : "Favorite Wallpaper",
              imageUrl: img,
              source: "purchased",
              entitlementStatus: "paid",
              isActionable: true,
              priceInr: Number(r.wallpapers.price_inr ?? 0),
              createdAt: r.created_at,
              isDownloaded: false,
              likesCount: Number(r.wallpapers.likes_count ?? 0),
              downloadsCount: Number(r.wallpapers.downloads_count ?? 0),
            });
          } else if (r.content_items && !byId.has(r.content_items.id)) {
            const ci = r.content_items;
            const assetType = mapCategorySlugToAssetType(ci.category_slug);
            const raw = ci.preview_path || ci.file_path;
            const img =
              raw.startsWith("http") || raw.startsWith("/")
                ? raw
                : signedUrls.get(raw) || "/images/live-wallpapers/tile-fantasy.jpg";
            byId.set(ci.id, {
              id: ci.id,
              assetType,
              categorySlug: ci.category_slug,
              title: ci.title,
              subtitle: `Favorite ${assetType}`,
              imageUrl: img,
              source: "purchased",
              entitlementStatus: "paid",
              isActionable: true,
              priceInr: Number(ci.price_inr ?? 0),
              createdAt: r.created_at,
              isDownloaded: false,
              likesCount: Number(ci.likes_count ?? 0),
              downloadsCount: Number(ci.downloads_count ?? 0),
            });
          }
        }
      }
    } catch {
      return {
        items: Array.from(byId.values()),
        networkStatus: "error",
      };
    }
  }

  return {
    items: Array.from(byId.values()),
    networkStatus: isOfflineNow() ? "offline" : "ok",
  };
}

export async function fetchSavedCollectionFolders(
  userId?: string | null,
): Promise<{
  folders: UserCollectionFolder[];
  networkStatus: DiscoveryNetworkStatus;
  errorMessage?: string;
}> {
  const local = getLocalCollectionFolders();
  if (!userId || isOfflineNow()) {
    return {
      folders: local,
      networkStatus: isOfflineNow() ? "offline" : "ok",
    };
  }

  try {
    const supabaseClient = createMobileSupabaseClient();
    const { data, error } = await supabaseClient
      .from("collections")
      .select(
        "id,title,description,is_public,created_at,updated_at,collection_items(wallpaper_id,content_id)",
      )
      .eq("owner_id", userId)
      .order("updated_at", { ascending: false })
      .limit(30);

    if (error || !Array.isArray(data)) {
      return {
        folders: local,
        networkStatus: "error",
        errorMessage: "Showing locally saved collection folders.",
      };
    }

    type ColRow = {
      id: string;
      title: string;
      description: string;
      is_public: boolean;
      created_at: string;
      updated_at: string;
      collection_items: {
        wallpaper_id: string | null;
        content_id: string | null;
      }[];
    };

    const remoteFolders: UserCollectionFolder[] = (
      data as unknown as ColRow[]
    ).map((row) => ({
      id: row.id,
      title: row.title,
      description: row.description,
      isPublic: row.is_public,
      itemIds: (row.collection_items ?? [])
        .map((ci) => ci.wallpaper_id || ci.content_id)
        .filter((id): id is string => Boolean(id)),
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    }));

    const remoteIds = new Set(remoteFolders.map((f) => f.id));
    const merged = [
      ...remoteFolders,
      ...local.filter((l) => !remoteIds.has(l.id)),
    ];
    saveLocalCollectionFolders(merged);

    return { folders: merged, networkStatus: "ok" };
  } catch {
    return {
      folders: local,
      networkStatus: "error",
      errorMessage: "Unable to sync cloud collections right now.",
    };
  }
}

export async function createOrRenameCollectionFolder(params: {
  userId?: string | null;
  folderId?: string | null;
  title: string;
  description: string;
  isPublic: boolean;
}): Promise<{
  ok: boolean;
  folder?: UserCollectionFolder;
  message: string;
}> {
  const check = validateCollectionFolderInput({
    title: params.title,
    description: params.description,
  });
  if (!check.valid) {
    return { ok: false, message: check.error || "Invalid folder details." };
  }

  const now = new Date().toISOString();
  const existing = getLocalCollectionFolders();

  if (params.folderId) {
    if (params.userId && isUuid(params.folderId) && !isOfflineNow()) {
      try {
        const supabaseClient = createMobileSupabaseClient();
        await supabaseClient
          .from("collections")
          .update({
            title: check.cleanTitle,
            description: check.cleanDescription,
            is_public: params.isPublic,
            updated_at: now,
          })
          .eq("id", params.folderId)
          .eq("owner_id", params.userId);
      } catch {
        /* local state updated cleanly */
      }
    }

    const updatedList = existing.map((f) =>
      f.id === params.folderId
        ? {
            ...f,
            title: check.cleanTitle,
            description: check.cleanDescription,
            isPublic: params.isPublic,
            updatedAt: now,
          }
        : f,
    );
    saveLocalCollectionFolders(updatedList);
    const updatedFolder = updatedList.find((f) => f.id === params.folderId);
    return {
      ok: true,
      folder: updatedFolder,
      message: "Updated collection folder.",
    };
  }

  let newId = `col-${Date.now()}`;
  if (params.userId && !isOfflineNow()) {
    try {
      const supabaseClient = createMobileSupabaseClient();
      const { data } = await supabaseClient
        .from("collections")
        .insert({
          owner_id: params.userId,
          title: check.cleanTitle,
          description: check.cleanDescription,
          is_public: params.isPublic,
        })
        .select("id")
        .single();
      if (data?.id) {
        newId = data.id;
      }
    } catch {
      /* fallback to local folder ID */
    }
  }

  const created: UserCollectionFolder = {
    id: newId,
    title: check.cleanTitle,
    description: check.cleanDescription,
    isPublic: params.isPublic,
    itemIds: [],
    createdAt: now,
    updatedAt: now,
  };
  saveLocalCollectionFolders([created, ...existing]);
  return {
    ok: true,
    folder: created,
    message: `Created collection "${check.cleanTitle}".`,
  };
}

export async function deleteCollectionFolderById(params: {
  userId?: string | null;
  folderId: string;
}): Promise<{ ok: boolean; message: string }> {
  if (params.userId && isUuid(params.folderId) && !isOfflineNow()) {
    try {
      const supabaseClient = createMobileSupabaseClient();
      await supabaseClient
        .from("collections")
        .delete()
        .eq("id", params.folderId)
        .eq("owner_id", params.userId);
    } catch {
      /* remove locally as well */
    }
  }

  const next = getLocalCollectionFolders().filter(
    (f) => f.id !== params.folderId,
  );
  saveLocalCollectionFolders(next);
  return { ok: true, message: "Collection deleted." };
}

export function formatCollectionCount(value: number): string {
  return formatCompactCount(value);
}
