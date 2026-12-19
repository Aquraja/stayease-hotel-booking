export const APP_ROLES = ["ADMIN", "MANAGER", "PETUGAS", "GUEST"] as const;
export type AppRole = (typeof APP_ROLES)[number];

export const PERMISSION_LABELS = {
  overview: "Overview",
  rooms: "Rooms",
  bookings: "Bookings",
  payments: "Payments",
  customers: "Customers",
  reports: "Reports",
  staff: "Team & Access",
  settings: "Settings",
} as const;
export type AppPermission = keyof typeof PERMISSION_LABELS;

export const ROLE_PERMISSIONS = {
  ADMIN: ["overview", "rooms", "bookings", "payments", "customers", "reports", "staff", "settings"],
  MANAGER: ["overview", "rooms", "bookings", "payments", "customers", "reports"],
  PETUGAS: ["overview", "bookings", "customers", "payments"],
  GUEST: [],
} as const satisfies Record<AppRole, readonly AppPermission[]>;

const ROUTE_PERMISSIONS: Record<string, AppPermission> = {
  "/admin/settings": "settings",
  "/dashboard/settings": "settings",
  "/admin/staff": "staff",
  "/dashboard/rooms": "rooms",
  "/admin/rooms": "rooms",
  "/dashboard/bookings": "bookings",
  "/admin/bookings": "bookings",
  "/dashboard/payments": "payments",
  "/admin/payments": "payments",
  "/dashboard/customers": "customers",
  "/admin/customers": "customers",
  "/dashboard/reports": "reports",
  "/admin/reports": "reports",
  "/dashboard": "overview",
  "/admin": "overview",
  "/manager": "overview",
  "/petugas": "overview",
};

export function isAppRole(value: unknown): value is AppRole {
  return typeof value === "string" && (APP_ROLES as readonly string[]).includes(value);
}

export function hasPermission(role: AppRole, permission: AppPermission | string): boolean {
  return (ROLE_PERMISSIONS[role] as readonly string[]).includes(permission);
}

export function permissionsForRole(role: AppRole): readonly AppPermission[] {
  return ROLE_PERMISSIONS[role];
}

export function canAccessRoleRoute(pathname: string, role: AppRole): boolean {
  if (pathname === "/profile" || pathname.startsWith("/profile/")) return role === "GUEST";
  if (pathname === "/dashboard" && role === "GUEST") return true;
  if (pathname === "/manager" || pathname.startsWith("/manager/")) return role === "ADMIN" || role === "MANAGER";
  if (pathname === "/petugas" || pathname.startsWith("/petugas/")) return role === "PETUGAS";
  const route = Object.keys(ROUTE_PERMISSIONS)
    .sort((a, b) => b.length - a.length)
    .find((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
  if (!route) return true;
  if (route === "/admin" && role === "PETUGAS") return true;
  return hasPermission(role, ROUTE_PERMISSIONS[route]);
}

export function canAccessRoutePermission(pathname: string, role: AppRole, permission: AppPermission): boolean {
  return hasPermission(role, permission) && canAccessRoleRoute(pathname, role);
}

export function dashboardPath(role: AppRole): string {
  if (role === "ADMIN" || role === "MANAGER") return "/admin";
  if (role === "PETUGAS") return "/admin/bookings";
  return "/dashboard";
}
