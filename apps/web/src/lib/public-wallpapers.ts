import type { ContentStyle } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

export type PublicWallpaper = {
  id: string;
  title: string;
  description: string;
  creator_id: string;
  creator_username?: string | null;
  creator_display_name?: string | null;
  creator_verified?: boolean;
  created_at: string;
  style: ContentStyle | null;
  resolution: string | null;
  is_free: boolean;
  price_inr: number;
  downloads_count: number;
  views_count: number;
  likes_count: number;
};

export type PublicWallpaperSort =
  | "featured"
  | "latest"
  | "trending"
  | "title-az"
  | "price-low"
  | "price-high";

export type PublicWallpaperResult =
  | {
      status: "ready";
      wallpapers: PublicWallpaper[];
      hasMore: boolean;
      nextCursor: string | null;
      total: number;
      page: number;
      totalPages: number;
    }
  | {
      status: "unconfigured" | "error";
      wallpapers: [];
      hasMore: false;
      nextCursor: null;
      total: 0;
      page: 1;
      totalPages: 1;
    };

export type PublicWallpaperQueryOptions = {
  limit?: number;
  cursor?: string | null;
  page?: number;
  style?: ContentStyle | null;
  price?: "free" | "paid" | null;
  sort?: PublicWallpaperSort;
};

const DEFAULT_PAGE_SIZE = 24;
const MAX_PAGE_SIZE = 48;

function isSupabaseConfigured() {
  return Boolean(
    process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() &&
      process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim(),
  );
}

function escapeIlike(value: string) {
  return value.replace(/[%_\\]/g, "\\$&");
}

function encodeCursor(createdAt: string, id: string): string {
  return Buffer.from(`${createdAt}|${id}`, "utf8").toString("base64url");
}

function decodeCursor(cursor: string): { createdAt: string; id: string } | null {
  try {
    const decoded = Buffer.from(cursor, "base64url").toString("utf8");
    const [createdAt, id] = decoded.split("|");
    if (!createdAt || !id) return null;
    if (Number.isNaN(Date.parse(createdAt))) return null;
    if (!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(id)) {
      return null;
    }
    return { createdAt, id };
  } catch {
    return null;
  }
}

async function attachCreatorProfiles(
  supabase: Awaited<ReturnType<typeof createClient>>,
  items: PublicWallpaper[],
): Promise<PublicWallpaper[]> {
  if (items.length === 0) return items;

  const creatorIds = Array.from(new Set(items.map((item) => item.creator_id).filter(Boolean)));
  if (creatorIds.length === 0) return items;

  try {
    const { data, error } = await supabase
      .from("profiles")
      .select("id,username,display_name,is_verified_creator")
      .in("id", creatorIds);

    if (error || !data) return items;

    const map = new Map(
      data.map((profile) => [profile.id, profile] as const),
    );
    return items.map((item) => {
      const profile = map.get(item.creator_id);
      return {
        ...item,
        creator_username: profile?.username ?? null,
        creator_display_name: profile?.display_name || null,
        creator_verified: Boolean(profile?.is_verified_creator),
      };
    });
  } catch {
    return items;
  }
}

export async function getPublishedWallpapers(
  query?: string,
  options: PublicWallpaperQueryOptions = {},
): Promise<PublicWallpaperResult> {
  if (!isSupabaseConfigured()) {
    return {
      status: "unconfigured",
      wallpapers: [],
      hasMore: false,
      nextCursor: null,
      total: 0,
      page: 1,
      totalPages: 1,
    };
  }

  const rawLimit = options.limit ?? DEFAULT_PAGE_SIZE;
  const limit = Math.min(Math.max(1, Math.floor(rawLimit)), MAX_PAGE_SIZE);
  const page = Math.max(1, Math.floor(options.page ?? 1));
  const term = query?.trim();
  const parsedCursor = options.cursor ? decodeCursor(options.cursor) : null;
  const sort = options.sort ?? "latest";

  const supabase = await createClient();

  let request = supabase
    .from("wallpapers")
    .select(
      "id,title,description,creator_id,created_at,style,resolution,is_free,price_inr,downloads_count,views_count,likes_count",
      { count: "exact" },
    )
    .eq("status", "published")
    .is("deleted_at", null);

  if (term) {
    const escaped = escapeIlike(term);
    request = request.or(`title.ilike.%${escaped}%,description.ilike.%${escaped}%`);
  }

  if (options.style) {
    request = request.eq("style", options.style);
  }

  if (options.price === "free") {
    request = request.eq("is_free", true);
  } else if (options.price === "paid") {
    request = request.eq("is_free", false);
  }

  switch (sort) {
    case "trending":
      request = request
        .order("downloads_count", { ascending: false })
        .order("likes_count", { ascending: false })
        .order("created_at", { ascending: false });
      break;
    case "title-az":
      request = request.order("title", { ascending: true }).order("id", { ascending: true });
      break;
    case "price-low":
      request = request
        .order("price_inr", { ascending: true })
        .order("created_at", { ascending: false });
      break;
    case "price-high":
      request = request
        .order("price_inr", { ascending: false })
        .order("created_at", { ascending: false });
      break;
    case "featured":
    case "latest":
    default:
      request = request
        .order("created_at", { ascending: false })
        .order("id", { ascending: false });
      break;
  }

  if (parsedCursor && (sort === "latest" || sort === "featured")) {
    request = request
      .or(
        `created_at.lt.${parsedCursor.createdAt},and(created_at.eq.${parsedCursor.createdAt},id.lt.${parsedCursor.id})`,
      )
      .limit(limit + 1);
  } else {
    const from = (page - 1) * limit;
    request = request.range(from, from + limit);
  }

  const { data, error, count } = await request;

  // Fallback for environments that have not yet applied the Phase 2 column expansion migration.
  if (error && error.message.includes("column")) {
    let fallbackReq = supabase
      .from("wallpapers")
      .select("id,title,description,creator_id,created_at", { count: "exact" })
      .eq("status", "published")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .order("id", { ascending: false });

    if (term) {
      fallbackReq = fallbackReq.ilike("title", `%${escapeIlike(term)}%`);
    }

    const from = (page - 1) * limit;
    const fallback = await fallbackReq.range(from, from + limit);

    if (fallback.error) {
      console.error("Unable to load public wallpapers:", fallback.error.message);
      return {
        status: "error",
        wallpapers: [],
        hasMore: false,
        nextCursor: null,
        total: 0,
        page: 1,
        totalPages: 1,
      };
    }

    const fallbackRows = fallback.data ?? [];
    const hasMore = fallbackRows.length > limit;
    const sliced = hasMore ? fallbackRows.slice(0, limit) : fallbackRows;
    const total = fallback.count ?? sliced.length;
    const enrichedFallback = await attachCreatorProfiles(
      supabase,
      sliced.map((row) => ({
        ...row,
        description: row.description ?? "",
        style: null,
        resolution: null,
        is_free: true,
        price_inr: 0,
        downloads_count: 0,
        views_count: 0,
        likes_count: 0,
      })),
    );

    return {
      status: "ready",
      wallpapers: enrichedFallback,
      hasMore,
      nextCursor: null,
      total,
      page,
      totalPages: Math.max(1, Math.ceil(total / limit)),
    };
  }

  if (error) {
    console.error("Unable to load public wallpapers:", error.message);
    return {
      status: "error",
      wallpapers: [],
      hasMore: false,
      nextCursor: null,
      total: 0,
      page: 1,
      totalPages: 1,
    };
  }

  const rows = data ?? [];
  const hasMore = rows.length > limit;
  const slicedRows = hasMore ? rows.slice(0, limit) : rows;
  const wallpapers = await attachCreatorProfiles(supabase, slicedRows);
  const lastItem = wallpapers[wallpapers.length - 1];
  const nextCursor =
    hasMore && lastItem ? encodeCursor(lastItem.created_at, lastItem.id) : null;
  const total = count ?? wallpapers.length;

  return {
    status: "ready",
    wallpapers,
    hasMore,
    nextCursor,
    total,
    page,
    totalPages: Math.max(1, Math.ceil(total / limit)),
  };
}
