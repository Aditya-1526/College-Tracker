import { NextRequest, NextResponse } from "next/server";

const AUTH_COOKIE = "campuscompass_session";

export function middleware(request: NextRequest) {
  if (request.nextUrl.pathname.startsWith("/saved")) {
    const token = request.cookies.get(AUTH_COOKIE)?.value;

    if (!token) {
      const url = request.nextUrl.clone();
      url.pathname = "/login";
      url.searchParams.set("redirect", request.nextUrl.pathname);
      return NextResponse.redirect(url);
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/saved/:path*"]
};
