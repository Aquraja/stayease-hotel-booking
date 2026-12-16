import NextAuth from "next-auth";
import { authConfig } from "./auth.config";

export const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const path = req.nextUrl.pathname;
  if (!req.auth && ["/dashboard", "/admin", "/manager", "/petugas", "/booking"].some((route) => path.startsWith(route))) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }
  const role = req.auth?.user?.role;
  if (path.startsWith("/admin") && role !== "ADMIN") {
    return Response.redirect(new URL("/unauthorized", req.nextUrl));
  }
  if (path.startsWith("/manager") && role !== "MANAGER" && role !== "ADMIN") {
    return Response.redirect(new URL("/unauthorized", req.nextUrl));
  }
  if (path.startsWith("/petugas") && role !== "PETUGAS" && role !== "ADMIN") {
    return Response.redirect(new URL("/unauthorized", req.nextUrl));
  }
  return undefined;
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"]
};
