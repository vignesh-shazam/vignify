import { createClient } from "@vignify/supabase/server";

export type PublicCategoryContentItem = {
  id: string;
  title: string;
  description: string;
  creator_id: string;
  creator_username?: string | null;
  creator_display_name?: string | null;
  creator_verified?: boolean;
  style: string | null;
  resolution: string | null;
  is_free: boolean;
  price_inr: number;
  downloads_count: number;
  views_count: number;
  likes_count: number;
  created_at: string;
};

export async function getPublishedCategoryContent(
  categorySlug: string,
  limit = 24,
): Promise<PublicCategoryContentItem[]> {
  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return [];
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("content_items")
      .select(
        "id,title,description,creator_id,style,resolution,is_free,price_inr,downloads_count,views_count,likes_count,created_at",
      )
      .eq("category_slug", categorySlug)
      .eq("status", "published")
      .is("deleted_at", null)
      .order("downloads_count", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(limit);

    if (error || !data || data.length === 0) {
      return [];
    }

    const creatorIds = Array.from(
      new Set(data.map((row) => row.creator_id).filter(Boolean)),
    );
    const profileMap = new Map<
      string,
      { username: string | null; display_name: string; is_verified_creator: boolean }
    >();

    if (creatorIds.length > 0) {
      const { data: profiles } = await supabase
        .from("profiles")
        .select("id,username,display_name,is_verified_creator")
        .in("id", creatorIds);

      for (const p of profiles ?? []) {
        profileMap.set(p.id, p);
      }
    }

    return data.map((row) => {
      const profile = profileMap.get(row.creator_id);
      return {
        ...row,
        creator_username: profile?.username ?? null,
        creator_display_name: profile?.display_name || null,
        creator_verified: Boolean(profile?.is_verified_creator),
      };
    });
  } catch {
    return [];
  }
}
