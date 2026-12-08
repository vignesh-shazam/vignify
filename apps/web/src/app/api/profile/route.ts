import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

const USERNAME_PATTERN = /^[a-z0-9][a-z0-9_-]{2,31}$/;

export async function GET() {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .select(
      "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at,updated_at",
    )
    .eq("id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to load profile." }, { status: 500 });
  }

  return NextResponse.json({ profile });
}

export async function PATCH(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rate = checkRateLimit(`web:profile:update:${user.id}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many profile updates. Please try again shortly." },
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
    display_name?: string;
    username?: string | null;
    bio?: string;
    location?: string;
  } = {};

  if ("displayName" in body) {
    if (typeof body.displayName !== "string") {
      return NextResponse.json({ error: "Invalid display name." }, { status: 400 });
    }
    const clean = body.displayName.trim();
    if (!clean || clean.length > 100) {
      return NextResponse.json(
        { error: "Display name must be between 1 and 100 characters." },
        { status: 400 },
      );
    }
    updates.display_name = clean;
  }

  if ("username" in body) {
    if (body.username === null || body.username === "") {
      updates.username = null;
    } else if (typeof body.username === "string") {
      const clean = body.username.trim().toLowerCase();
      if (!USERNAME_PATTERN.test(clean)) {
        return NextResponse.json(
          {
            error:
              "Username must be 3–32 characters using lowercase letters, numbers, hyphens, or underscores.",
          },
          { status: 400 },
        );
      }
      updates.username = clean;
    } else {
      return NextResponse.json({ error: "Invalid username." }, { status: 400 });
    }
  }

  if ("bio" in body) {
    if (typeof body.bio !== "string") {
      return NextResponse.json({ error: "Invalid bio." }, { status: 400 });
    }
    const clean = body.bio.trim();
    if (clean.length > 500) {
      return NextResponse.json(
        { error: "Bio cannot exceed 500 characters." },
        { status: 400 },
      );
    }
    updates.bio = clean;
  }

  if ("location" in body) {
    if (typeof body.location !== "string") {
      return NextResponse.json({ error: "Invalid location." }, { status: 400 });
    }
    const clean = body.location.trim();
    if (clean.length > 100) {
      return NextResponse.json(
        { error: "Location cannot exceed 100 characters." },
        { status: 400 },
      );
    }
    updates.location = clean;
  }

  if (Object.keys(updates).length === 0) {
    return NextResponse.json({ error: "No profile fields provided." }, { status: 400 });
  }

  const { data: profile, error } = await supabase
    .from("profiles")
    .upsert({ id: user.id, ...updates }, { onConflict: "id" })
    .select(
      "id,username,display_name,bio,avatar_path,location,is_verified_creator,created_at,updated_at",
    )
    .single();

  if (error) {
    const status = error.code === "23505" ? 409 : 400;
    return NextResponse.json(
      {
        error:
          error.code === "23505"
            ? "That username is already taken."
            : "Unable to update profile.",
      },
      { status },
    );
  }

  return NextResponse.json({ profile });
}
