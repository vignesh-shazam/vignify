import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft, CalendarDays, UserRound } from "lucide-react";
import { isValidUuid } from "@vignify/shared";
import { requireAdmin } from "@/lib/auth";
import { WallpaperModerationActions } from "@/components/wallpaper-moderation-actions";

export default async function AdminWallpaperDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!isValidUuid(id)) {
    notFound();
  }

  const { supabase } = await requireAdmin();

  const { data: wallpaper, error } = await supabase
    .from("wallpapers")
    .select(
      "id, title, description, image_path, status, created_at, creator_id, deleted_at, reviewed_at, rejection_reason",
    )
    .eq("id", id)
    .maybeSingle();

  if (error || !wallpaper) {
    notFound();
  }

  const effectiveStatus = wallpaper.deleted_at ? "deleted" : wallpaper.status;

  return (
    <main className="min-h-screen bg-transparent text-[#F5F7F6]">
      <div className="mx-auto max-w-5xl space-y-6 p-5 sm:p-8">
        <Link
          href="/wallpapers"
          className="inline-flex items-center gap-2 rounded-xl border border-[#263537] px-3.5 py-2 text-xs font-medium text-white/80 transition hover:border-[#55E6DC]/50 hover:text-white"
        >
          <ArrowLeft size={14} aria-hidden="true" />
          Back to Wallpapers
        </Link>

        <div className="grid gap-6 lg:grid-cols-[1.2fr_1fr]">
          <div className="relative aspect-[4/3] overflow-hidden rounded-2xl border border-[#263537] bg-[#10191B]">
            <Image
              src={`/api/wallpapers/${wallpaper.id}/image`}
              alt={wallpaper.title || "Wallpaper preview"}
              fill
              unoptimized
              sizes="(max-width: 1024px) 100vw, 60vw"
              className="object-contain"
            />
          </div>

          <section className="space-y-5 rounded-2xl border border-[#263537] bg-[#10191B] p-6">
            <div>
              <span className="inline-flex rounded-full border border-[#55E6DC]/30 bg-[#55E6DC]/10 px-2.5 py-1 text-xs font-medium capitalize text-[#55E6DC]">
                {effectiveStatus}
              </span>
              <h1 className="mt-3 text-2xl font-semibold">
                {wallpaper.title || "Untitled wallpaper"}
              </h1>
              {wallpaper.description && (
                <p className="mt-2 text-sm leading-6 text-[#87969A]">
                  {wallpaper.description}
                </p>
              )}
            </div>

            <dl className="space-y-2.5 border-t border-[#263537] pt-4 text-xs text-[#87969A]">
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5">
                  <UserRound size={13} aria-hidden="true" />
                  Creator ID
                </dt>
                <dd className="font-mono text-white/85">{wallpaper.creator_id}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="inline-flex items-center gap-1.5">
                  <CalendarDays size={13} aria-hidden="true" />
                  Submitted
                </dt>
                <dd className="text-white/85">
                  {new Date(wallpaper.created_at).toLocaleString("en-IN")}
                </dd>
              </div>
              {wallpaper.reviewed_at && (
                <div className="flex items-center justify-between gap-2">
                  <dt>Reviewed</dt>
                  <dd className="text-white/85">
                    {new Date(wallpaper.reviewed_at).toLocaleString("en-IN")}
                  </dd>
                </div>
              )}
              {wallpaper.deleted_at && (
                <div className="flex items-center justify-between gap-2">
                  <dt>Deleted</dt>
                  <dd className="text-rose-300">
                    {new Date(wallpaper.deleted_at).toLocaleString("en-IN")}
                  </dd>
                </div>
              )}
              {wallpaper.rejection_reason && (
                <div className="pt-2">
                  <dt className="text-rose-300">Rejection reason</dt>
                  <dd className="mt-1 text-white/85">{wallpaper.rejection_reason}</dd>
                </div>
              )}
            </dl>

            {wallpaper.status === "pending" && !wallpaper.deleted_at && (
              <div className="border-t border-[#263537] pt-4">
                <WallpaperModerationActions
                  wallpaperId={wallpaper.id}
                  wallpaperTitle={wallpaper.title || "Untitled wallpaper"}
                />
              </div>
            )}
          </section>
        </div>
      </div>
    </main>
  );
}
