import { NextResponse } from "next/server";
import { createClient } from "@vignify/supabase/server";

export async function GET(request: Request) {
  const requestUrl = new URL(request.url);
  const code = requestUrl.searchParams.get("code");
  const rawNext = requestUrl.searchParams.get("next");
  const nextPath =
    rawNext && rawNext.startsWith("/") && !rawNext.startsWith("//")
      ? rawNext
      : "/explore";

  if (
    !code ||
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return NextResponse.redirect(
      new URL("/?auth=login&authError=google", requestUrl.origin),
    );
  }

  try {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (error) {
      console.error("OAuth callback code exchange failed:", error.message);
      return NextResponse.redirect(
        new URL("/?auth=login&authError=google", requestUrl.origin),
      );
    }

    return NextResponse.redirect(new URL(nextPath, requestUrl.origin));
  } catch (err) {
    console.error("Unexpected OAuth callback error:", err);
    return NextResponse.redirect(
      new URL("/?auth=login&authError=google", requestUrl.origin),
    );
  }
}
