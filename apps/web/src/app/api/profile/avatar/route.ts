import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import { checkRateLimit } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageType,
  extensionForImageType,
} from "@/lib/upload-validation";

export const runtime = "nodejs";

const MAX_AVATAR_BYTES = 2 * 1024 * 1024;

export async function POST(request: Request) {
  const supabase = await createClient();
  const {
    data: { user },
    error: authError,
  } = await supabase.auth.getUser();

  if (authError || !user) {
    return NextResponse.json({ error: "Unauthorized." }, { status: 401 });
  }

  const rate = checkRateLimit(`web:profile:avatar:${user.id}`, 10, 60 * 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Avatar upload limit reached. Please try again later." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  const formData = await request.formData();
  const file = formData.get("avatar");

  if (!(file instanceof File)) {
    return NextResponse.json({ error: "Please select an image file." }, { status: 400 });
  }

  if (file.size === 0 || file.size > MAX_AVATAR_BYTES) {
    return NextResponse.json(
      { error: "Avatar must be smaller than 2 MB." },
      { status: 400 },
    );
  }

  if (!ALLOWED_IMAGE_MIME_TYPES.has(file.type)) {
    return NextResponse.json(
      { error: "Only JPEG, PNG, and WebP avatars are supported." },
      { status: 400 },
    );
  }

  const bytes = new Uint8Array(await file.arrayBuffer());
  const detected = detectImageType(bytes);
  if (!detected || detected !== file.type) {
    return NextResponse.json(
      { error: "File content does not match the selected image type." },
      { status: 400 },
    );
  }

  const ext = extensionForImageType(detected);
  if (!ext) {
    return NextResponse.json({ error: "Unsupported image type." }, { status: 400 });
  }
  const avatarPath = `${user.id}/avatar-${randomUUID()}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from("avatars")
    .upload(avatarPath, bytes, {
      contentType: detected,
      cacheControl: "3600",
      upsert: false,
    });

  if (uploadError) {
    return NextResponse.json({ error: "Unable to upload avatar." }, { status: 500 });
  }

  const { error: updateError } = await supabase
    .from("profiles")
    .upsert({ id: user.id, avatar_path: avatarPath }, { onConflict: "id" });

  if (updateError) {
    await supabase.storage.from("avatars").remove([avatarPath]);
    return NextResponse.json({ error: "Unable to save avatar profile." }, { status: 500 });
  }

  const { data: publicUrlData } = supabase.storage
    .from("avatars")
    .getPublicUrl(avatarPath);

  return NextResponse.json({
    avatarPath,
    avatarUrl: publicUrlData.publicUrl,
  });
}
