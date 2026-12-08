import { createHash } from "node:crypto";
import { NextRequest, NextResponse } from "next/server";
import { checkRateLimit, getClientIp, isValidUuid } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { id } = await params;

  if (!isValidUuid(id)) {
    return NextResponse.json({ error: "Invalid wallpaper ID." }, { status: 400 });
  }

  const clientIp = getClientIp(request.headers);
  const rate = checkRateLimit(`web:wallpapers:view:${clientIp}`, 60, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many view requests." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const ua = request.headers.get("user-agent") ?? "";
  const fingerprint = createHash("sha256").update(`${clientIp}:${ua}`).digest("hex");

  const supabase = await createClient();
  const { data, error } = await supabase.rpc("record_wallpaper_view", {
    p_wallpaper_id: id,
    p_fingerprint: fingerprint,
  });

  if (error) {
    return NextResponse.json({ error: "Unable to record view." }, { status: 400 });
  }

  return NextResponse.json({ viewsCount: data ?? 0 });
}
