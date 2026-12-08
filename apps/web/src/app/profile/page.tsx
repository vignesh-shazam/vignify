import { redirect } from "next/navigation";
import { createClient } from "@vignify/supabase/server";
import ProfileClient, {
  type ProfileCollection,
  type ProfileFavorite,
  type ProfileWallpaper,
} from "./profile-client";

export const metadata = {
  title: "My Profile | Vignify",
};

export default async function ProfilePage({
  searchParams,
}: {
  searchParams: Promise<{ tab?: string }>;
}) {
  const { tab } = await searchParams;
  const supabase = await createClient();

  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    redirect("/?auth=login&next=/profile");
  }

  let uploads: ProfileWallpaper[] = [];
  let wallpapersError = false;

  const wallpaperRes = await supabase
    .from("wallpapers")
    .select(
      "id,title,description,status,rejection_reason,style,resolution,views_count,downloads_count,likes_count,created_at",
    )
    .eq("creator_id", user.id)
    .is("deleted_at", null)
    .order("created_at", { ascending: false });

  if (wallpaperRes.error && wallpaperRes.error.message.includes("column")) {
    const fallback = await supabase
      .from("wallpapers")
      .select("id,title,description,status,created_at")
      .eq("creator_id", user.id)
      .order("created_at", { ascending: false });

    wallpapersError = Boolean(fallback.error);
    uploads = (fallback.data ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description ?? "",
      status: item.status,
      rejectionReason: null,
      style: null,
      resolution: null,
      viewsCount: 0,
      downloadsCount: 0,
      likesCount: 0,
      createdAt: item.created_at,
    }));
  } else {
    wallpapersError = Boolean(wallpaperRes.error);
    uploads = (wallpaperRes.data ?? []).map((item) => ({
      id: item.id,
      title: item.title,
      description: item.description ?? "",
      status: item.status,
      rejectionReason: item.rejection_reason ?? null,
      style: item.style ?? null,
      resolution: item.resolution ?? null,
      viewsCount: item.views_count ?? 0,
      downloadsCount: item.downloads_count ?? 0,
      likesCount: item.likes_count ?? 0,
      createdAt: item.created_at,
    }));
  }

  const fallbackDisplayName = String(
    user.user_metadata?.full_name ??
      user.user_metadata?.name ??
      user.email?.split("@")[0] ??
      "Creator",
  );

  let profileData = {
    displayName: fallbackDisplayName,
    username: "",
    bio: "",
    location: "",
    avatarUrl: null as string | null,
    isVerifiedCreator: false,
  };
  let favorites: ProfileFavorite[] = [];
  let collections: ProfileCollection[] = [];

  try {
    const [profRes, favRes, colRes] = await Promise.all([
      supabase
        .from("profiles")
        .select(
          "display_name,username,bio,location,avatar_path,is_verified_creator",
        )
        .eq("id", user.id)
        .maybeSingle(),
      supabase
        .from("favorites")
        .select("id,wallpaper_id,created_at,wallpapers(id,title,likes_count)")
        .eq("user_id", user.id)
        .not("wallpaper_id", "is", null)
        .order("created_at", { ascending: false })
        .limit(48),
      supabase
        .from("collections")
        .select("id,title,description,is_public,created_at")
        .eq("owner_id", user.id)
        .order("updated_at", { ascending: false })
        .limit(48),
    ]);

    if (!profRes.error && profRes.data) {
      const avatarUrl = profRes.data.avatar_path
        ? supabase.storage
            .from("avatars")
            .getPublicUrl(profRes.data.avatar_path).data.publicUrl
        : null;

      profileData = {
        displayName: profRes.data.display_name || fallbackDisplayName,
        username: profRes.data.username ?? "",
        bio: profRes.data.bio ?? "",
        location: profRes.data.location ?? "",
        avatarUrl,
        isVerifiedCreator: profRes.data.is_verified_creator,
      };
    }

    if (!favRes.error && favRes.data) {
      favorites = favRes.data
        .filter((row) => Boolean(row.wallpaper_id))
        .map((row) => {
          const wp = Array.isArray(row.wallpapers)
            ? row.wallpapers[0]
            : row.wallpapers;
          return {
            id: row.id,
            wallpaperId: row.wallpaper_id!,
            title: wp?.title ?? "Wallpaper",
            likesCount: wp?.likes_count ?? 0,
            createdAt: row.created_at,
          };
        });
    }

    if (!colRes.error && colRes.data) {
      collections = colRes.data.map((col) => ({
        id: col.id,
        title: col.title,
        description: col.description,
        isPublic: col.is_public,
        createdAt: col.created_at,
      }));
    }
  } catch {
    // Gracefully fall back if Phase 2 tables are not yet applied.
  }

  return (
    <ProfileClient
      email={user.email ?? ""}
      initialProfile={profileData}
      initialUploads={uploads}
      initialFavorites={favorites}
      initialCollections={collections}
      loadError={wallpapersError}
      initialTab={
        tab === "liked"
          ? "Liked"
          : tab === "collections"
            ? "Collections"
            : tab === "stats"
              ? "Stats"
              : tab === "settings"
                ? "Settings"
                : tab === "earnings"
                  ? "Earnings"
                  : "My Uploads"
      }
    />
  );
}
