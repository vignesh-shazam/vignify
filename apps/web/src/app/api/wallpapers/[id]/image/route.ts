import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp, isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

const EXTENSION_BY_MIME: Record<string, string> = {
  "image/jpeg": "jpg",
  "image/png": "png",
  "image/webp": "webp",
};

function buildFingerprint(request: NextRequest, ip: string): string {
  const ua = request.headers.get("user-agent") ?? "";
  return createHash("sha256").update(`${ip}:${ua}`).digest("hex");
}

export async function GET(
  request: NextRequest,
  { params }: RouteContext,
) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid wallpaper ID." }, { status: 400 });
  }

  const clientIp = getClientIp(request.headers);
  const rate = checkRateLimit(`web:wallpapers:image:${clientIp}`, 120, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many image requests. Please try again shortly." },
      {
        status: 429,
        headers: { "Retry-After": String(rate.retryAfterSeconds) },
      },
    );
  }

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: wallpaper, error: wallpaperError } = await supabase
    .from("wallpapers")
    .select("id,creator_id,image_path,status,deleted_at")
    .eq("id", id)
    .maybeSingle();

  if (wallpaperError) {
    return NextResponse.json({ error: "Unable to load wallpaper." }, { status: 500 });
  }

  if (!wallpaper || wallpaper.deleted_at) {
    return NextResponse.json({ error: "Wallpaper not found." }, { status: 404 });
  }

  const isOwner = Boolean(user && user.id === wallpaper.creator_id);
  const isAdmin = user?.app_metadata?.role === "admin";
  const isPublic = wallpaper.status === "published";

  if (!isPublic && !isOwner && !isAdmin) {
    return NextResponse.json({ error: "Wallpaper not found." }, { status: 404 });
  }

  const isDownload = request.nextUrl.searchParams.get("download") === "1";

  if (isDownload && isPublic) {
    const fingerprint = buildFingerprint(request, clientIp);
    const { error: rpcError } = await supabase.rpc("record_wallpaper_download", {
      p_wallpaper_id: wallpaper.id,
      p_fingerprint: fingerprint,
    });
    if (rpcError) {
      console.warn("Download counter RPC skipped:", rpcError.message);
    }
  }

  // Optional signed-URL redirect when direct CDN / image transforms are enabled.
  if (
    !isDownload &&
    request.nextUrl.searchParams.get("signed") === "1" &&
    process.env.SUPABASE_IMAGE_TRANSFORMS === "true"
  ) {
    const widthParam = Number(request.nextUrl.searchParams.get("w") ?? "720");
    const width = Number.isFinite(widthParam)
      ? Math.min(Math.max(160, Math.floor(widthParam)), 2160)
      : 720;

    const { data: signedData, error: signedError } = await supabase.storage
      .from("wallpapers")
      .createSignedUrl(wallpaper.image_path, 300, {
        transform: { width, quality: 82 },
      });

    if (!signedError && signedData?.signedUrl) {
      return NextResponse.redirect(signedData.signedUrl, {
        status: 302,
        headers: {
          "Cache-Control": isPublic
            ? "public, max-age=180"
            : "private, no-store",
        },
      });
    }
  }

  const { data: file, error: storageError } = await supabase.storage
    .from("wallpapers")
    .download(wallpaper.image_path);

  if (storageError || !file) {
    console.error("Wallpaper image download failed:", storageError?.message);
    return NextResponse.json({ error: "Unable to load wallpaper image." }, { status: 404 });
  }

  const contentType = file.type;
  const extension = EXTENSION_BY_MIME[contentType];
  if (!extension) {
    return NextResponse.json({ error: "Unsupported image type." }, { status: 415 });
  }

  const disposition = isDownload
    ? `attachment; filename="vignify-${wallpaper.id}.${extension}"`
    : "inline";

  return new NextResponse(file, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": isPublic
        ? "public, max-age=300, stale-while-revalidate=60"
        : "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": disposition,
      "Vary": "Cookie",
    },
  });
}
