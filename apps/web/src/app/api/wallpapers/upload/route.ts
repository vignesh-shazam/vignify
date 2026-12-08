
import { randomUUID } from "node:crypto";
import { NextResponse } from "next/server";
import {
  CONTENT_STYLES,
  WALLPAPER_DESCRIPTION_MAX_LENGTH,
  WALLPAPER_TEXT_PATTERN,
  WALLPAPER_TITLE_MAX_LENGTH,
  checkRateLimit,
  slugify,
  type ContentStyle,
} from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

import {
  ALLOWED_IMAGE_MIME_TYPES,
  detectImageType,
  extensionForImageType,
} from "@/lib/upload-validation";

export const runtime = "nodejs";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

function errorResponse(message: string, status: number) {
  return NextResponse.json({ error: message }, { status });
}

export async function POST(request: Request) {
  let uploadedImagePath: string | null = null;

  try {
    const supabase = await createClient();

    // Verify the actual authenticated user on the server.
    const {
      data: { user },
      error: authError,
    } = await supabase.auth.getUser();

    if (authError || !user) {
      return errorResponse("Please log in to upload wallpapers.", 401);
    }

    const rate = checkRateLimit(`web:wallpapers:upload:${user.id}`, 10, 60 * 60_000);
    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Upload limit reached. Please try again later." },
        {
          status: 429,
          headers: { "Retry-After": String(rate.retryAfterSeconds) },
        },
      );
    }

    const formData = await request.formData();
    const titleValue = formData.get("title");
    const descriptionValue = formData.get("description");
    const styleValue = formData.get("style");
    const resolutionValue = formData.get("resolution");
    const tagsValue = formData.get("tags");
    const imageValue = formData.get("image");

    if (
      typeof titleValue !== "string" ||
      typeof descriptionValue !== "string" ||
      !(imageValue instanceof File)
    ) {
      return errorResponse(
        "Please provide a title, description, and image.",
        400,
      );
    }

    const title = titleValue.trim();
    const description = descriptionValue.trim();

    if (!title) {
      return errorResponse("Please provide a wallpaper title.", 400);
    }

    if (title.length > WALLPAPER_TITLE_MAX_LENGTH) {
      return errorResponse(
        `Title cannot exceed ${WALLPAPER_TITLE_MAX_LENGTH} characters.`,
        400,
      );
    }

    if (description.length > WALLPAPER_DESCRIPTION_MAX_LENGTH) {
      return errorResponse(
        `Description cannot exceed ${WALLPAPER_DESCRIPTION_MAX_LENGTH} characters.`,
        400,
      );
    }

    if (
      !WALLPAPER_TEXT_PATTERN.test(title) ||
      !WALLPAPER_TEXT_PATTERN.test(description)
    ) {
      return errorResponse(
        "Title and description may contain letters, numbers, spaces, and special characters only.",
        400,
      );
    }

    if (imageValue.size === 0 || imageValue.size > MAX_FILE_SIZE) {
      return errorResponse(
        "Image must be larger than 0 bytes and no more than 10 MB.",
        400,
      );
    }

    if (!ALLOWED_IMAGE_MIME_TYPES.has(imageValue.type)) {
      return errorResponse(
        "Only JPEG, PNG, and WebP images are allowed.",
        400,
      );
    }

    const bytes = new Uint8Array(await imageValue.arrayBuffer());
    const detectedType = detectImageType(bytes);

    if (!detectedType || detectedType !== imageValue.type) {
      return errorResponse(
        "The file content does not match a supported image type.",
        400,
      );
    }

    const ext = extensionForImageType(detectedType);
    if (!ext) {
      return errorResponse("Unsupported image type.", 400);
    }

    const imagePath = `${user.id}/${randomUUID()}.${ext}`;

    const { error: uploadError } = await supabase.storage
      .from("wallpapers")
      .upload(imagePath, bytes, {
        contentType: detectedType,
        cacheControl: "3600",
        upsert: false,
      });

    if (uploadError) {
      console.error(
        "Wallpaper storage upload failed:",
        uploadError.message,
      );

      return errorResponse(
        "Image upload failed. Please try again.",
        500,
      );
    }

    uploadedImagePath = imagePath;

    const requestedStyle =
      typeof styleValue === "string" &&
      (CONTENT_STYLES as readonly string[]).includes(styleValue.trim())
        ? (styleValue.trim() as ContentStyle)
        : null;
    const requestedResolution =
      typeof resolutionValue === "string" && resolutionValue.trim().length <= 40
        ? resolutionValue.trim() || null
        : null;

    const { data: wallpaper, error: databaseError } = await supabase
      .from("wallpapers")
      .insert({
        creator_id: user.id,
        title,
        description,
        image_path: imagePath,
        status: "pending",
        style: requestedStyle,
        resolution: requestedResolution,
        file_size: bytes.byteLength,
        mime_type: detectedType,
      })
      .select("id, title, description, image_path, status, created_at")
      .single();

    if (databaseError) {
      const { error: cleanupError } = await supabase.storage
        .from("wallpapers")
        .remove([imagePath]);

      if (cleanupError) {
        console.error(
          "Failed to clean up uploaded image:",
          cleanupError.message,
        );
      } else {
        uploadedImagePath = null;
      }

      console.error(
        "Wallpaper metadata insert failed:",
        databaseError.message,
      );

      return errorResponse(
        "Image was uploaded, but its record could not be saved.",
        500,
      );
    }

    uploadedImagePath = null;

    if (typeof tagsValue === "string" && tagsValue.trim() && wallpaper?.id) {
      const tagNames = Array.from(
        new Set(
          tagsValue
            .split(",")
            .map((t) => t.trim())
            .filter((t) => t.length >= 1 && t.length <= 40),
        ),
      ).slice(0, 10);

      for (const tagName of tagNames) {
        const tagSlug = slugify(tagName);
        if (!tagSlug) continue;
        const { data: tagRow } = await supabase
          .from("tags")
          .upsert({ slug: tagSlug, name: tagName }, { onConflict: "slug" })
          .select("id")
          .maybeSingle();

        if (tagRow?.id) {
          await supabase
            .from("content_tags")
            .insert({ wallpaper_id: wallpaper.id, tag_id: tagRow.id });
        }
      }
    }

    return NextResponse.json(
      {
        message: "Wallpaper submitted for review.",
        wallpaper,
        publicUrl: null,
        previewAvailableAfterApproval: true,
      },
      { status: 201 },
    );
  } catch (error) {
    console.error(
      "Wallpaper upload request failed:",
      error instanceof Error ? error.message : "Unknown error",
    );

    // Best-effort cleanup if an unexpected error occurs after upload.
    if (uploadedImagePath) {
      try {
        const supabase = await createClient();

        await supabase.storage
          .from("wallpapers")
          .remove([uploadedImagePath]);
      } catch (cleanupError) {
        console.error(
          "Unexpected upload cleanup failure:",
          cleanupError,
        );
      }
    }

    return errorResponse(
      "Unable to process the upload request.",
      500,
    );
  }
}
