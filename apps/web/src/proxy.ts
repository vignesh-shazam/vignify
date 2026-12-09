import { NextResponse, type NextRequest } from "next/server";
import { updateSession } from "@vignify/supabase/proxy";

export async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (pathname === "/Wallpapers" || pathname === "/explore/wallpapers") {
    const wallUrl = request.nextUrl.clone();
    wallUrl.pathname = "/wallpapers";
    return NextResponse.redirect(wallUrl);
  }

  if (pathname === "/Themes" || pathname === "/explore/themes") {
    const themesUrl = request.nextUrl.clone();
    themesUrl.pathname = "/themes";
    return NextResponse.redirect(themesUrl);
  }

  if (
    pathname === "/Icons" ||
    pathname === "/explore/icon-packs" ||
    pathname === "/explore/icons"
  ) {
    const iconsUrl = request.nextUrl.clone();
    iconsUrl.pathname = "/icons";
    return NextResponse.redirect(iconsUrl);
  }

  const code = request.nextUrl.searchParams.get("code");
  if (
    request.nextUrl.pathname === "/" &&
    code &&
    request.nextUrl.searchParams.get("auth") !== "reset"
  ) {
    const callbackUrl = request.nextUrl.clone();
    callbackUrl.pathname = "/auth/callback";
    callbackUrl.searchParams.delete("auth");
    if (!callbackUrl.searchParams.get("next")) {
      callbackUrl.searchParams.set("next", "/explore");
    }
    return NextResponse.redirect(callbackUrl);
  }

  return updateSession(request);
}

export const config = {
  matcher: [
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|mp4)$).*)",
  ],
};
