
import { NextResponse } from "next/server";
import { checkRateLimit, getClientIp } from "@vignify/shared";
import { createClient } from "@vignify/supabase/server";

export const runtime = "nodejs";

type RegisterBody = {
  fullName?: unknown;
  email?: unknown;
  password?: unknown;
};

export async function POST(request: Request) {
  const clientIp = getClientIp(request.headers);
  const rate = checkRateLimit(`web:auth:register:${clientIp}`, 5, 60_000);
  if (!rate.allowed) {
    return NextResponse.json(
      { error: "Too many registration attempts. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } },
    );
  }

  let body: RegisterBody;

  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { error: "Invalid request body." },
      { status: 400 }
    );
  }

  const fullName =
    typeof body.fullName === "string" ? body.fullName.trim() : "";
  const email =
    typeof body.email === "string" ? body.email.trim().toLowerCase() : "";
  const password =
    typeof body.password === "string" ? body.password : "";

  if (!fullName || fullName.length > 100) {
    return NextResponse.json(
      { error: "Enter a name between 1 and 100 characters." },
      { status: 400 }
    );
  }

  if (
    !email ||
    email.length > 254 ||
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)
  ) {
    return NextResponse.json(
      { error: "Enter a valid email address." },
      { status: 400 }
    );
  }

  if (password.length < 8 || password.length > 128) {
    return NextResponse.json(
      { error: "Password must contain between 8 and 128 characters." },
      { status: 400 }
    );
  }

  if (!/[A-Z]/.test(password) || !/[0-9]/.test(password)) {
    return NextResponse.json(
      { error: "Include at least one uppercase letter and one number." },
      { status: 400 }
    );
  }

  if (
    !process.env.NEXT_PUBLIC_SUPABASE_URL?.trim() ||
    !process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY?.trim()
  ) {
    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? "Authentication is unavailable because Supabase is not configured. Add NEXT_PUBLIC_SUPABASE_URL and NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY to apps/web/.env.local and restart the dev server."
            : "Authentication is unavailable because Supabase is not configured.",
      },
      { status: 503 }
    );
  }

  try {
    const supabase = await createClient();
    const requestOrigin = new URL(request.url).origin;

    const { data, error } = await supabase.auth.signUp({
      email,
      password,
      options: {
        emailRedirectTo: `${requestOrigin}/auth/callback`,
        data: { full_name: fullName },
      },
    });

    if (error) {
      console.error("Supabase registration failed:", {
        message: error.message,
        status: error.status,
        code: error.code,
      });

      return NextResponse.json(
        { error: "Registration failed. Check your Supabase configuration and try again." },
        { status: 400 }
      );
    }

    if (!data.user) {
      return NextResponse.json(
        { error: "Registration could not be completed." },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        requiresEmailConfirmation: !data.session,
        message: data.session
          ? "Account created successfully."
          : "Registration received. Check your email for the confirmation link.",
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Registration API error:", error);

    return NextResponse.json(
      {
        error:
          process.env.NODE_ENV === "development"
            ? "A server error occurred. Check the development terminal."
            : "A server error occurred. Please try again.",
      },
      { status: 500 }
    );
  }
}
