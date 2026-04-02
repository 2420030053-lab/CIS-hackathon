import { auth } from "@/lib/auth";
import { NextResponse } from "next/server";

const protectedPaths = ["/apps/new", "/profile"];
const adminPaths = ["/admin"];

export default auth((req) => {
  const { pathname } = req.nextUrl;
  const isLoggedIn = !!req.auth?.user;
  const isAdminUser = req.auth?.user?.role === "ADMIN";

  const isProtected = protectedPaths.some((p) => pathname.startsWith(p));
  const isAdminPath = adminPaths.some((p) => pathname.startsWith(p));

  if ((isProtected || isAdminPath) && !isLoggedIn) {
    const signInUrl = new URL("/auth/signin", req.nextUrl.origin);
    signInUrl.searchParams.set("callbackUrl", pathname);
    return NextResponse.redirect(signInUrl);
  }

  if (isAdminPath && !isAdminUser) {
    return NextResponse.redirect(new URL("/", req.nextUrl.origin));
  }

  return NextResponse.next();
});

export const config = {
  matcher: ["/apps/new", "/profile/:path*", "/admin/:path*"],
};
