import type { MetadataRoute } from "next";
import { createClient } from "@vignify/supabase/server";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const siteUrl = (
    process.env.NEXT_PUBLIC_SITE_URL?.trim() || "http://localhost:3000"
  ).replace(/\/+$/, "");

  const staticRoutes: MetadataRoute.Sitemap = [
    "",
    "/explore",
    "/categories",
    "/wallpapers",
    "/themes",
    "/icons",
    "/ringtones",
    "/widgets",
    "/live-wallpapers",
    "/collections",
    "/about",
    "/help",
    "/privacy",
    "/terms",
  ].map((route) => ({
    url: `${siteUrl}${route}`,
    changeFrequency: route === "" || route.startsWith("/explore") ? "daily" : "monthly",
    priority: route === "" ? 1 : route === "/explore" ? 0.9 : 0.7,
  }));

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return staticRoutes;
  }

  try {
    const supabase = await createClient();
    const { data, error } = await supabase
      .from("wallpapers")
      .select("id,created_at")
      .eq("status", "published")
      .is("deleted_at", null)
      .order("created_at", { ascending: false })
      .limit(500);

    if (error || !data) {
      return staticRoutes;
    }

    const wallpaperRoutes: MetadataRoute.Sitemap = data.map((row) => ({
      url: `${siteUrl}/wallpapers/${row.id}`,
      lastModified: new Date(row.created_at),
      changeFrequency: "weekly",
      priority: 0.8,
    }));

    return [...staticRoutes, ...wallpaperRoutes];
  } catch {
    return staticRoutes;
  }
}
