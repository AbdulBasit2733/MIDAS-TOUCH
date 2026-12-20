export interface NavItemConfig {
  href: string;
  label: string;
  description: string;
  icon:
    | "dashboard"
    | "sessions"
    | "tutorials"
    | "coupons"
    | "users"
    | "profile"
    | "settings";
  group: "Overview" | "Management" | "Account";
}

export const ADMIN_NAV_ITEMS: NavItemConfig[] = [
  {
    href: "/dashboard",
    label: "Dashboard",
    description: "Live KPIs, revenue, and registration trends",
    icon: "dashboard",
    group: "Overview",
  },
  {
    href: "/sessions",
    label: "Sessions",
    description: "NORMAL & DDFPL workshops and scheduling",
    icon: "sessions",
    group: "Management",
  },
  {
    href: "/tutorials",
    label: "Tutorials",
    description: "Video library & YouTube/Cloudinary lessons",
    icon: "tutorials",
    group: "Management",
  },
  {
    href: "/coupons",
    label: "Coupons",
    description: "Promo codes, limits, and active campaigns",
    icon: "coupons",
    group: "Management",
  },
  {
    href: "/users",
    label: "Users",
    description: "Registered members, exports & payments",
    icon: "users",
    group: "Management",
  },
  {
    href: "/profile",
    label: "Profile",
    description: "Administrator details and password",
    icon: "profile",
    group: "Account",
  },
  {
    href: "/settings",
    label: "Settings",
    description: "Theme preferences & Play compliance URLs",
    icon: "settings",
    group: "Account",
  },
];

export const PROTECTED_ROUTE_PREFIXES = [
  "/dashboard",
  "/sessions",
  "/tutorials",
  "/coupons",
  "/users",
  "/profile",
  "/settings",
] as const;

export function isProtectedPath(pathname: string): boolean {
  return PROTECTED_ROUTE_PREFIXES.some(
    (prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`)
  );
}
