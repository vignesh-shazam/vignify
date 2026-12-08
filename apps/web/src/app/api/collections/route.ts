import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit } from "@vignify/shared";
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
    .from("collections")
    .select("id,title,description,is_public,created_at,updated_at")
    .eq("owner_id", user.id)
    .order("updated_at", { ascending: false })
    .limit(limit);

  if (error) {
    return NextResponse.json({ error: "Unable to load collections." }, { status: 500 });
  }

  return NextResponse.json({ collections: data ?? [] });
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

  const rate = checkRateLimit(`web:collections:create:${user.id}`, 20, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many collection requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: { title?: unknown; description?: unknown; isPublic?: unknown };
  try {
    body = (await request.json()) as {
      title?: unknown;
      description?: unknown;
      isPublic?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const title = typeof body.title === "string" ? body.title.trim() : "";
  const description = typeof body.description === "string" ? body.description.trim() : "";
  const isPublic = typeof body.isPublic === "boolean" ? body.isPublic : false;

  if (!title || title.length > 80) {
    return NextResponse.json(
      { error: "Collection title must be between 1 and 80 characters." },
      { status: 400 },
    );
  }

  if (description.length > 400) {
    return NextResponse.json(
      { error: "Collection description cannot exceed 400 characters." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("collections")
    .insert({
      owner_id: user.id,
      title,
      description,
      is_public: isPublic,
    })
    .select("id,title,description,is_public,created_at,updated_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Unable to create collection." }, { status: 400 });
  }

  return NextResponse.json({ collection: data }, { status: 201 });
}
