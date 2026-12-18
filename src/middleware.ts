import NextAuth from "next-auth";
import { authConfig } from "../auth.config";
import { canAccessRoleRoute, isAppRole } from "@/lib/roles";

export const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const path = req.nextUrl.pathname;
  const protectedRoutes = ["/dashboard", "/admin", "/manager", "/petugas", "/profile", "/booking"];
  if (!req.auth?.user && protectedRoutes.some((route) => path === route || path.startsWith(`${route}/`))) {
    return Response.redirect(new URL("/login", req.nextUrl));
  }
  const role = req.auth?.user?.role;
  const roleProtected = ["/admin", "/manager", "/petugas", "/profile"].some((route) => path === route || path.startsWith(`${route}/`));
  if (req.auth && roleProtected && (!isAppRole(role) || !canAccessRoleRoute(path, role))) {
    return Response.redirect(new URL("/unauthorized", req.nextUrl));
  }
  return undefined;
});

export const config = {
  matcher: ["/((?!api|_next/static|_next/image|favicon.ico|public).*)"]
};
