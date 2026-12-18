export const APP_ROLES = ["ADMIN", "MANAGER", "PETUGAS", "GUEST"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const ROLE_PERMISSIONS = {
  ADMIN: ["bookings:read", "bookings:manage", "rooms:manage", "staff:manage", "payments:read", "payments:manage", "reports:read", "users:manage", "settings:manage"],
  MANAGER: ["bookings:read", "bookings:manage", "rooms:manage", "staff:manage", "payments:read", "reports:read"],
  PETUGAS: ["bookings:read", "checkin:manage", "checkout:manage", "guest-support:manage", "rooms:read"],
  GUEST: ["bookings:own", "profile:own", "reviews:own"],
} as const satisfies Record<AppRole, readonly string[]>;

const ROUTE_ROLES: Record<string, readonly AppRole[]> = {
  "/admin": ["ADMIN"],
  "/manager": ["ADMIN", "MANAGER"],
  "/petugas": ["ADMIN", "MANAGER", "PETUGAS"],
  "/profile": ["GUEST"],
};

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && (APP_ROLES as readonly string[]).includes(value);
}

export function hasPermission(role: AppRole, permission: string): boolean {
  return (ROLE_PERMISSIONS[role] as readonly string[]).includes(permission);
}

export function canAccessRoleRoute(pathname: string, role: AppRole): boolean {
  const route = Object.keys(ROUTE_ROLES)
    .sort((a, b) => b.length - a.length)
    .find((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  return !route || ROUTE_ROLES[route].includes(role);
}

export function dashboardPath(role: AppRole): string {
  if (role === "ADMIN") return "/dashboard";
  if (role === "MANAGER") return "/manager";
  if (role === "PETUGAS") return "/petugas";
  return "/dashboard";
}
