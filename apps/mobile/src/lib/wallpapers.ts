import { createMobileSupabaseClient } from "@/lib/supabase";
import type { MobileWallpaper } from "@/features/mobile/components/MobileWallpaperCard";

export type LiveWallpaper = MobileWallpaper & {
  description?: string;
  resolution?: string;
  downloadsCount?: number;
  viewsCount?: number;
  likesCount?: number;
  createdAt?: string;
  isLive?: boolean;
};

type WallpaperRow = {
  id: string;
  title: string;
  description?: string | null;
  image_path: string;
  style?: string | null;
  resolution?: string | null;
  downloads_count?: number | null;
  views_count?: number | null;
  likes_count?: number | null;
  created_at?: string | null;
};

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export function isUuid(value: string): boolean {
  return UUID_REGEX.test(value);
}

function formatRating(row: WallpaperRow): string {
  const likes = row.likes_count ?? 0;
  const downloads = row.downloads_count ?? 0;
  if (likes >= 25 || downloads >= 100) return "4.9";
  if (likes >= 10 || downloads >= 30) return "4.8";
  if (likes >= 3 || downloads >= 5) return "4.7";
  return "4.8";
}

function mapExtensionFromMime(mimeType: string, fileName: string): string {
  const mime = mimeType.toLowerCase();
  if (mime === "image/png") return "png";
  if (mime === "image/webp") return "webp";
  if (mime === "image/avif") return "avif";
  if (mime === "image/jpeg" || mime === "image/jpg") return "jpg";
  const match = /\.([a-z0-9]+)$/i.exec(fileName);
  return match ? match[1].toLowerCase() : "jpg";
}

function createUuid(): string {
  if (typeof crypto !== "undefined" && typeof crypto.randomUUID === "function") {
    return crypto.randomUUID();
  }
  return `${Date.now()}-${Math.random().toString(16).slice(2)}-${Math.random().toString(16).slice(2)}`;
}

export async function resolveSignedImageUrls(
  paths: string[],
): Promise<Map<string, string>> {
  const resolved = new Map<string, string>();
  const storagePaths: string[] = [];

  for (const path of paths) {
    if (!path) continue;
    if (
      path.startsWith("http://") ||
      path.startsWith("https://") ||
      path.startsWith("/")
    ) {
      resolved.set(path, path);
    } else {
      storagePaths.push(path);
    }
  }

  if (storagePaths.length === 0) return resolved;

  const supabase = createMobileSupabaseClient();
  const uniquePaths = Array.from(new Set(storagePaths));
  const { data, error } = await supabase.storage
    .from("wallpapers")
    .createSignedUrls(uniquePaths, 3600);

  if (!error && Array.isArray(data)) {
    for (const entry of data) {
      if (entry.path && entry.signedUrl) {
        resolved.set(entry.path, entry.signedUrl);
      }
    }
  }

  // Fallback for any path that didn't get a signed URL (e.g. public bucket)
  for (const path of uniquePaths) {
    if (!resolved.has(path)) {
      const { data: publicData } = supabase.storage
        .from("wallpapers")
        .getPublicUrl(path);
      if (publicData?.publicUrl) {
        resolved.set(path, publicData.publicUrl);
      }
    }
  }

  return resolved;
}

export async function fetchMobileWallpapers(
  limit = 40,
): Promise<{ items: LiveWallpaper[]; fromLive: boolean; error?: string }> {
  try {
    const supabase = createMobileSupabaseClient();

    let rows: WallpaperRow[] | null = null;
    const primary = await supabase
      .from("wallpapers")
      .select(
        "id,title,description,image_path,style,resolution,downloads_count,views_count,likes_count,created_at",
      )
      .eq("status", "published")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(limit);

    if (!primary.error) {
      rows = (primary.data ?? []) as WallpaperRow[];
    } else {
      // Fallback for pre-Phase-2 databases missing new metric columns or deleted_at
      const fallback = await supabase
        .from("wallpapers")
        .select("id,title,description,image_path,style,created_at")
        .eq("status", "published")
        .order("created_at", { ascending: false })
        .limit(limit);

      if (fallback.error) {
        return {
          items: [],
          fromLive: false,
          error: fallback.error.message,
        };
      }
      rows = (fallback.data ?? []) as WallpaperRow[];
    }

    if (!rows || rows.length === 0) {
      return { items: [], fromLive: true };
    }

    const urlMap = await resolveSignedImageUrls(
      rows.map((row) => row.image_path),
    );

    const items: LiveWallpaper[] = rows
      .map((row): LiveWallpaper | null => {
        const imageUrl = urlMap.get(row.image_path) ?? "";
        if (!imageUrl) return null;
        return {
          id: row.id,
          title: row.title,
          category: row.style?.trim() || "Wallpaper",
          imageUrl,
          rating: formatRating(row),
          description: row.description ?? undefined,
          resolution: row.resolution ?? undefined,
          downloadsCount: row.downloads_count ?? 0,
          viewsCount: row.views_count ?? 0,
          likesCount: row.likes_count ?? 0,
          createdAt: row.created_at ?? undefined,
          isLive: true,
        };
      })
      .filter((item): item is LiveWallpaper => item !== null);

    return { items, fromLive: true };
  } catch (err) {
    return {
      items: [],
      fromLive: false,
      error: err instanceof Error ? err.message : "Unable to load wallpapers",
    };
  }
}

export async function fetchUserFavoriteIds(userId: string): Promise<string[]> {
  try {
    const supabase = createMobileSupabaseClient();
    const { data, error } = await supabase
      .from("favorites")
      .select("wallpaper_id,content_id")
      .eq("user_id", userId);

    if (error || !Array.isArray(data)) {
      return [];
    }

    const ids: string[] = [];
    for (const row of data as {
      wallpaper_id?: string | null;
      content_id?: string | null;
    }[]) {
      if (row.wallpaper_id) ids.push(row.wallpaper_id);
      if (row.content_id) ids.push(row.content_id);
    }
    return Array.from(new Set(ids));
  } catch {
    return [];
  }
}

export async function toggleFavoriteWallpaper(
  userId: string,
  itemId: string,
  nextSaved: boolean,
  targetKind: "wallpaper" | "content" = "wallpaper",
): Promise<{ ok: boolean; error?: string }> {
  if (!isUuid(itemId)) {
    return { ok: true };
  }

  try {
    const supabase = createMobileSupabaseClient();
    const column = targetKind === "content" ? "content_id" : "wallpaper_id";

    if (nextSaved) {
      const { error } =
        targetKind === "content"
          ? await supabase
              .from("favorites")
              .insert({ user_id: userId, content_id: itemId })
          : await supabase
              .from("favorites")
              .insert({ user_id: userId, wallpaper_id: itemId });
      // Ignore unique constraint race gracefully if already favorited
      if (error && error.code !== "23505") {
        return { ok: false, error: error.message };
      }
    } else {
      const { error } = await supabase
        .from("favorites")
        .delete()
        .eq("user_id", userId)
        .eq(column, itemId);
      if (error) return { ok: false, error: error.message };
    }

    return { ok: true };
  } catch (err) {
    return {
      ok: false,
      error: err instanceof Error ? err.message : "Unable to update favorite",
    };
  }
}

export async function uploadWallpaperToSupabase(input: {
  file: File;
  title: string;
  description: string;
  tags: string[];
}): Promise<{
  id: string;
  previewUrl: string;
  imagePath: string;
}> {
  const supabase = createMobileSupabaseClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    throw new Error("Sign in to upload wallpapers to Vignify.");
  }

  const ext = mapExtensionFromMime(input.file.type, input.file.name);
  const imagePath = `${user.id}/${createUuid()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("wallpapers")
    .upload(imagePath, input.file, {
      contentType: input.file.type || "image/jpeg",
      upsert: false,
    });

  if (uploadError) {
    throw new Error(uploadError.message);
  }

  const primaryTag = input.tags[0]?.trim() || "Minimal";

  const { data: inserted, error: insertError } = await supabase
    .from("wallpapers")
    .insert({
      creator_id: user.id,
      title: input.title,
      description: input.description,
      image_path: imagePath,
      style: primaryTag,
      mime_type: input.file.type || "image/jpeg",
      file_size: input.file.size,
      status: "pending",
    })
    .select("id")
    .single();

  if (insertError || !inserted) {
    // Clean up orphaned storage file if metadata insert fails.
    await supabase.storage.from("wallpapers").remove([imagePath]);
    throw new Error(
      insertError?.message || "Failed to save wallpaper metadata.",
    );
  }

  const signed = await resolveSignedImageUrls([imagePath]);
  return {
    id: (inserted as { id: string }).id,
    imagePath,
    previewUrl: signed.get(imagePath) ?? "",
  };
}

export async function recordWallpaperView(wallpaperId: string): Promise<void> {
  if (!isUuid(wallpaperId)) return;
  try {
    const supabase = createMobileSupabaseClient();
    await supabase.rpc("record_wallpaper_view", {
      p_wallpaper_id: wallpaperId,
    });
  } catch {
    // Best-effort analytics RPC
  }
}

export async function recordWallpaperDownload(
  wallpaperId: string,
): Promise<void> {
  if (!isUuid(wallpaperId)) return;
  try {
    const supabase = createMobileSupabaseClient();
    await supabase.rpc("record_wallpaper_download", {
      p_wallpaper_id: wallpaperId,
    });
  } catch {
    // Best-effort analytics RPC
  }
}
