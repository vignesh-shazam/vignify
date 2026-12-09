import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";

/**
 * Refreshes the Supabase SSR auth session on incoming Next.js requests.
 * Passes through cleanly when Supabase environment variables are absent.
 */
export async function updateSession(request: NextRequest): Promise<NextResponse> {
  let supabaseResponse = NextResponse.next({ request });

  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    return supabaseResponse;
  }

  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet) {
        cookiesToSet.forEach(({ name, value }) =>
          request.cookies.set(name, value),
        );
        supabaseResponse = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) =>
          supabaseResponse.cookies.set(name, value, options),
        );
      },
    },
  });

  const { error } = await supabase.auth.getUser();
  if (
    error &&
    (error.code === "user_not_found" ||
      error.code === "session_not_found" ||
      error.status === 401 ||
      error.status === 403 ||
      error.status === 404 ||
      error.message?.includes("User from sub claim in JWT does not exist"))
  ) {
    await supabase.auth.signOut({ scope: "local" }).catch(() => undefined);
  }

  return supabaseResponse;
}
