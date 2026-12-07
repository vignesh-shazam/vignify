import { NextRequest, NextResponse } from "next/server";
import { getAdminSession } from "@/lib/auth";

const moderationActions: ReadonlySet<string> = new Set([
  "publish",
  "reject",
  "unpublish",
  "soft-delete",
  "recover",
]);

type ModerationAction =
  | "publish"
  | "reject"
  | "unpublish"
  | "soft-delete"
  | "recover";

function isModerationAction(action: unknown): action is ModerationAction {
  return typeof action === "string" && moderationActions.has(action);
}

export async function POST(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> },
) {
  const { supabase, user, isAdmin } = await getAdminSession();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  if (!isAdmin) {
    return NextResponse.json({ error: "Forbidden." }, { status: 403 });
  }

  const { id } = await params;
  let body: unknown;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body." }, { status: 400 });
  }

  if (
    typeof body !== "object" ||
    body === null ||
    !("action" in body) ||
    !isModerationAction(body.action)
  ) {
    return NextResponse.json({ error: "Invalid action." }, { status: 400 });
  }

  const { data, error } = await supabase.rpc("admin_moderate_wallpaper", {
    p_wallpaper_id: id,
    p_action: body.action,
  });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 400 });
  }

  return NextResponse.json({ wallpaper: data });
}
