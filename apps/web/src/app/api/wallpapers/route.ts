import { NextRequest, NextResponse } from "next/server";
import {
  CONTENT_STYLES,
  checkRateLimit,
  getClientIp,
  type ContentStyle,
} from "@vignify/shared";
import {
  getPublishedWallpapers,
  type PublicWallpaperSort,
} from "@/lib/public-wallpapers";

const VALID_SORTS = new Set<PublicWallpaperSort>([
  "featured",
  "latest",
  "trending",
  "title-az",
  "price-low",
  "price-high",
]);

export async function GET(request: NextRequest) {
  const clientIp = getClientIp(request.headers);
  const rate = checkRateLimit(`web:wallpapers:list:${clientIp}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please slow down." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  const { searchParams } = request.nextUrl;
  const q = searchParams.get("q") ?? undefined;
  const cursor = searchParams.get("cursor");
  const limitParam = Number(searchParams.get("limit") ?? "24");
  const pageParam = Number(searchParams.get("page") ?? "1");
  const rawStyle = searchParams.get("style");
  const rawPrice = searchParams.get("price");
  const rawSort = searchParams.get("sort");

  const style =
    rawStyle && (CONTENT_STYLES as readonly string[]).includes(rawStyle)
      ? (rawStyle as ContentStyle)
      : null;
  const price = rawPrice === "free" || rawPrice === "paid" ? rawPrice : null;
  const sort =
    rawSort && VALID_SORTS.has(rawSort as PublicWallpaperSort)
      ? (rawSort as PublicWallpaperSort)
      : "latest";

  const limit = Number.isFinite(limitParam) ? limitParam : 24;
  const page = Number.isFinite(pageParam) ? pageParam : 1;

  const result = await getPublishedWallpapers(q, {
    limit,
    cursor,
    page,
    style,
    price,
    sort,
  });

  if (result.status === "unconfigured") {
    return NextResponse.json(
      { error: "Marketplace storage is not configured." },
      { status: 503 },
    );
  }

  if (result.status === "error") {
    return NextResponse.json(
      { error: "Unable to load wallpapers." },
      { status: 500 },
    );
  }

  return NextResponse.json(
    {
      wallpapers: result.wallpapers,
      hasMore: result.hasMore,
      nextCursor: result.nextCursor,
      total: result.total,
      page: result.page,
      totalPages: result.totalPages,
    },
    {
      headers: {
        "Cache-Control": "public, max-age=60, stale-while-revalidate=30",
        "X-RateLimit-Limit": String(rate.limit),
        "X-RateLimit-Remaining": String(rate.remaining),
      },
    },
  );
}
