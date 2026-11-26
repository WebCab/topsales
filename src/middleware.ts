import { NextRequest, NextResponse } from "next/server";
import { AUTH_COOKIE_NAME, verifySessionToken } from "@/lib/session-token";

const PUBLIC_ADMIN_PATHS = new Set(["/admin/login", "/admin/register"]);

export async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (!pathname.startsWith("/admin")) {
    return NextResponse.next();
  }

  const token = request.cookies.get(AUTH_COOKIE_NAME)?.value;
  const user = token ? await verifySessionToken(token) : null;

  if (PUBLIC_ADMIN_PATHS.has(pathname)) {
    if (user?.role === "admin") {
      return NextResponse.redirect(new URL("/admin/tracking", request.url));
    }
    return NextResponse.next();
  }

  if (!user || user.role !== "admin") {
    return NextResponse.redirect(new URL("/admin/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/admin", "/admin/:path*"],
};
