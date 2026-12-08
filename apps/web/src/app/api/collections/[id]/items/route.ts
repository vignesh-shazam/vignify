import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function POST(request: NextRequest, { params }: RouteContext) {
  const { id: collectionId } = await params;
  if (!isValidUuid(collectionId)) {
    return NextResponse.json({ error: "Invalid collection ID." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rate = checkRateLimit(`web:collection-items:${user.id}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: { wallpaperId?: unknown };
  try {
    body = (await request.json()) as { wallpaperId?: unknown };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  if (typeof body.wallpaperId !== "string" || !isValidUuid(body.wallpaperId)) {
    return NextResponse.json({ error: "Valid wallpaperId is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("collection_items")
    .upsert(
      { collection_id: collectionId, wallpaper_id: body.wallpaperId },
      { onConflict: "collection_id,wallpaper_id", ignoreDuplicates: true },
    )
    .select("id,collection_id,wallpaper_id,added_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to add to collection." }, { status: 400 });
  }

  return NextResponse.json({ item: data }, { status: 201 });
}

export async function DELETE(request: NextRequest, { params }: RouteContext) {
  const { id: collectionId } = await params;
  if (!isValidUuid(collectionId)) {
    return NextResponse.json({ error: "Invalid collection ID." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const wallpaperId = request.nextUrl.searchParams.get("wallpaperId") ?? "";
  if (!isValidUuid(wallpaperId)) {
    return NextResponse.json({ error: "Valid wallpaperId is required." }, { status: 400 });
  }

  const { error } = await supabase
    .from("collection_items")
    .delete()
    .eq("collection_id", collectionId)
    .eq("wallpaper_id", wallpaperId);

  if (error) {
    return NextResponse.json({ error: "Unable to remove from collection." }, { status: 400 });
  }

  return NextResponse.json({ removed: true });
}
