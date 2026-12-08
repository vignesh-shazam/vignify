import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

export async function POST(request: NextRequest) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rate = checkRateLimit(`web:reports:${user.id}`, 10, 60 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many reports submitted. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: { wallpaperId?: unknown; reason?: unknown; details?: unknown };
  try {
    body = (await request.json()) as {
      wallpaperId?: unknown;
      reason?: unknown;
      details?: unknown;
    };
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const wallpaperId =
    typeof body.wallpaperId === "string" ? body.wallpaperId : "";
  const reason = typeof body.reason === "string" ? body.reason.trim() : "";
  const details = typeof body.details === "string" ? body.details.trim() : "";

  if (!isValidUuid(wallpaperId)) {
    return NextResponse.json({ error: "Valid wallpaperId is required." }, { status: 400 });
  }

  if (!reason || reason.length > 200) {
    return NextResponse.json(
      { error: "Report reason must be between 1 and 200 characters." },
      { status: 400 },
    );
  }

  if (details.length > 1000) {
    return NextResponse.json(
      { error: "Report details cannot exceed 1000 characters." },
      { status: 400 },
    );
  }

  const { data, error } = await supabase
    .from("reports")
    .insert({
      reporter_id: user.id,
      wallpaper_id: wallpaperId,
      reason,
      details,
      status: "open",
    })
    .select("id,status,created_at")
    .single();

  if (error) {
    return NextResponse.json({ error: "Unable to submit report." }, { status: 400 });
  }

  return NextResponse.json({ report: data }, { status: 201 });
}
