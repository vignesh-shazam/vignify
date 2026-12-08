import { NextRequest, NextResponse } from "next/server";
import {
  CONTENT_STYLES,
  WALLPAPER_DESCRIPTION_MAX_LENGTH,
  WALLPAPER_TEXT_PATTERN,
  WALLPAPER_TITLE_MAX_LENGTH,
  checkRateLimit,
  isValidUuid,
  type ContentStyle,
} from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

type RouteContext = {
  params: Promise<{ id: string }>;
};

export async function PATCH(request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid wallpaper ID." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rate = checkRateLimit(`web:wallpapers:edit:${user.id}`, 30, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many edits. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const updates: {
    title?: string;
    description?: string;
    style?: ContentStyle | null;
    resolution?: string | null;
  } = {};

  if ("title" in body) {
    if (typeof body.title !== "string") {
      return NextResponse.json({ error: "Invalid title." }, { status: 400 });
    }
    const clean = body.title.trim();
    if (!clean || clean.length > WALLPAPER_TITLE_MAX_LENGTH) {
      return NextResponse.json(
        { error: `Title must be between 1 and ${WALLPAPER_TITLE_MAX_LENGTH} characters.` },
        { status: 400 },
      );
    }
    if (!WALLPAPER_TEXT_PATTERN.test(clean)) {
      return NextResponse.json(
        { error: "Title may contain letters, numbers, spaces, and punctuation only." },
        { status: 400 },
      );
    }
    updates.title = clean;
  }

  if ("description" in body) {
    if (typeof body.description !== "string") {
      return NextResponse.json({ error: "Invalid description." }, { status: 400 });
    }
    const clean = body.description.trim();
    if (clean.length > WALLPAPER_DESCRIPTION_MAX_LENGTH) {
      return NextResponse.json(
        {
          error: `Description cannot exceed ${WALLPAPER_DESCRIPTION_MAX_LENGTH} characters.`,
        },
        { status: 400 },
      );
    }
    if (!WALLPAPER_TEXT_PATTERN.test(clean)) {
      return NextResponse.json(
        {
          error:
            "Description may contain letters, numbers, spaces, and punctuation only.",
        },
        { status: 400 },
      );
    }
    updates.description = clean;
  }

  if ("style" in body) {
    if (body.style === null || body.style === "") {
      updates.style = null;
    } else if (
      typeof body.style === "string" &&
      (CONTENT_STYLES as readonly string[]).includes(body.style)
    ) {
      updates.style = body.style as ContentStyle;
    } else {
      return NextResponse.json({ error: "Invalid style." }, { status: 400 });
    }
  }

  if ("resolution" in body) {
    if (body.resolution === null || body.resolution === "") {
      updates.resolution = null;
    } else if (
      typeof body.resolution === "string" &&
      body.resolution.trim().length <= 40
    ) {
      updates.resolution = body.resolution.trim();
    } else {
      return NextResponse.json({ error: "Invalid resolution." }, { status: 400 });
    }
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No fields provided to update." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("wallpapers")
    .update(updates)
    .eq("id", id)
    .eq("creator_id", user.id)
    .is("deleted_at", null)
    .select("id,title,description,status,style,resolution,created_at")
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to update wallpaper." }, { status: 400 });
  }

  if (!data) {
    return NextResponse.json({ error: "Wallpaper not found." }, { status: 404 });
  }

  return NextResponse.json({ wallpaper: data });
}

export async function DELETE(_request: NextRequest, { params }: RouteContext) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid wallpaper ID." }, { status: 400 });
  }

  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from("wallpapers")
    .select("id,image_path")
    .eq("id", id)
    .eq("creator_id", user.id)
    .is("deleted_at", null)
    .maybeSingle();

  if (fetchError) {
    return NextResponse.json({ error: "Unable to find wallpaper." }, { status: 500 });
  }

  if (!existing) {
    return NextResponse.json({ error: "Wallpaper not found." }, { status: 404 });
  }

  const { error: deleteError } = await supabase
    .from("wallpapers")
    .delete()
    .eq("id", id)
    .eq("creator_id", user.id);

  if (deleteError) {
    return NextResponse.json({ error: "Unable to delete wallpaper." }, { status: 400 });
  }

  // Best-effort cleanup of the stored image object.
  await supabase.storage.from("wallpapers").remove([existing.image_path]);

  return NextResponse.json({ deleted: true });
}
