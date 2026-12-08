import { NextRequest, NextResponse } from "next/server";
import { isValidUuid } from "@vignify/shared";
import { getAdminSession } from "@/lib/auth";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function GET(
  _request: NextRequest,
  { params }: RouteContext,
) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid wallpaper ID." }, { status: 400 });
  }

  const { supabase, user, isAdmin } = await getAdminSession();
  if (!user || !isAdmin) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { data: wallpaper, error: wallpaperError } = await supabase
    .from("wallpapers")
    .select("id, image_path")
    .eq("id", id)
    .maybeSingle();

  if (wallpaperError) {
    return NextResponse.json({ error: "Unable to load wallpaper." }, { status: 500 });
  }

  if (!wallpaper?.image_path) {
    return NextResponse.json({ error: "Wallpaper not found." }, { status: 404 });
  }

  const { data: file, error: storageError } = await supabase.storage
    .from("wallpapers")
    .download(wallpaper.image_path);

  if (storageError || !file) {
    return NextResponse.json({ error: "Unable to load wallpaper image." }, { status: 404 });
  }

  const contentType = file.type;
  if (!["image/jpeg", "image/png", "image/webp"].includes(contentType)) {
    return NextResponse.json({ error: "Unsupported image type." }, { status: 415 });
  }

  return new NextResponse(file, {
    status: 200,
    headers: {
      "Content-Type": contentType,
      "Cache-Control": "private, no-store",
      "X-Content-Type-Options": "nosniff",
      "Content-Disposition": "inline",
      "Vary": "Cookie",
    },
  });
}
