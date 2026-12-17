// Single source of truth for header + mobile navigation.
// Main page is a single search box; every other route is reached from this thin header.
import { translations } from "@/lib/translations";

export type NavKey = keyof (typeof translations)["en"]["nav"];

export type NavItem = { href: string; key: NavKey };

export const PRIMARY_NAV: readonly NavItem[] = [
  { href: "/", key: "home" },
  { href: "/about", key: "about" },
];

export const SECONDARY_NAV: readonly NavItem[] = [
  { href: "/papers", key: "papers" },
  { href: "/datasets", key: "datasets" },
  { href: "/blog", key: "blog" },
  { href: "/invest", key: "assets" },
  { href: "/bio", key: "bio" },
];

export function isNavActive(pathname: string, href: string) {
  if (href.includes("#")) return false;
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}
