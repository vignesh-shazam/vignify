import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

export async function GET(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rawLimit = Number(request.nextUrl.searchParams.get("limit") ?? "24");
  const limit = Math.min(Math.max(1, Math.floor(Number.isFinite(rawLimit) ? rawLimit : 24)), 48);

  const { data, error } = await supabase
    .from("favorites")
    .select("id,wallpaper_id,created_at,wallpapers(id,title,likes_count)")
    .eq("user_id", user.id)
    .not("wallpaper_id", "is", null)
    .order("created_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: "Unable to load favorites." }, { status: 500 });
  }

  return NextResponse.json({ favorites: data ?? [] });
}

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rate = checkRateLimit(`web:favorites:${user.id}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many favorite actions. Please try again shortly." },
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
    .from("favorites")
    .upsert(
      { user_id: user.id, wallpaper_id: body.wallpaperId },
      { onConflict: "user_id,wallpaper_id", ignoreDuplicates: true },
    )
    .select("id,wallpaper_id,created_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to save favorite." }, { status: 400 });
  }

  return NextResponse.json({ favorite: data, favorited: true }, { status: 201 });
}

export async function DELETE(request: NextRequest) {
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
    .from("favorites")
    .delete()
    .eq("user_id", user.id)
    .eq("wallpaper_id", wallpaperId);

  if (error) {
    return NextResponse.json({ error: "Unable to remove favorite." }, { status: 400 });
  }

  return NextResponse.json({ favorited: false });
}
