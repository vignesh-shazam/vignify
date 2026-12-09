import { createClient } from "@vignify/supabase/server";
import type { ExploreViewer } from "@/app/explore/explore-client";

export const GUEST_VIEWER: ExploreViewer = {
  name: "Vignify member",
  email: "",
  avatarUrl: null,
};

export function readViewerFromUser(
  user: {
    email?: string;
    user_metadata?: Record<string, unknown>;
  } | null,
): ExploreViewer {
  if (!user) return GUEST_VIEWER;
  const email = user.email ?? "";
  const name =
    (typeof user.user_metadata?.full_name === "string" &&
      user.user_metadata.full_name) ||
    (typeof user.user_metadata?.name === "string" && user.user_metadata.name) ||
    email.split("@")[0] ||
    "Vignify member";
  const avatarUrl =
    (typeof user.user_metadata?.avatar_url === "string" &&
      user.user_metadata.avatar_url) ||
    (typeof user.user_metadata?.picture === "string" &&
      user.user_metadata.picture) ||
    null;

  return { name, email, avatarUrl };
}

export async function getOptionalExploreViewer(): Promise<ExploreViewer> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return GUEST_VIEWER;
  }

  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();
    return readViewerFromUser(user);
  } catch {
    return GUEST_VIEWER;
  }
}
