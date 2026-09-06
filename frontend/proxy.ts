import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

const TOKEN_KEY = "sahayak_token";

const protectedPrefixes = ["/dashboard", "/provider"];
const guestRoutes = ["/login", "/register"];

export function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const hasToken = request.cookies.has(TOKEN_KEY);

  if (
    protectedPrefixes.some(
      (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`),
    ) &&
    !hasToken
  ) {
    const loginUrl = new URL("/login", request.url);
    loginUrl.searchParams.set("from", pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (
    guestRoutes.some(
      (route) => pathname === route || pathname.startsWith(`${route}/`),
    ) &&
    hasToken
  ) {
    return NextResponse.redirect(new URL("/dashboard", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/dashboard/:path*", "/provider/:path*", "/login", "/register"],
};