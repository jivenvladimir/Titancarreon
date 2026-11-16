"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { BrandLogo } from "@/features/marketing/components/brand-logo";
import { AdminToastHost } from "./admin-toast-host";
import { AdminNavLiveRefresh } from "./admin-nav-live-refresh";
import { AdminGuide } from "./admin-guide";

const links = [
  ["Dashboard", "/admin"],
  ["Bookings", "/admin/bookings"],
  ["Client access", "/admin/access"],
  ["Projects", "/admin/projects"],
  ["Calendar", "/admin/calendar"],
  ["Payments", "/admin/payments"],
  ["Delivery", "/admin/delivery"],
] as const;

export function AdminShell({ children, name, badges }: { children: React.ReactNode; name: string; badges: Record<string, number> }) {
  const pathname = usePathname();

  return <div className="admin-shell">
    <AdminToastHost />
    <AdminNavLiveRefresh />
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /><small>Studio system</small></Link>
      <p>Operations</p>
      <nav>{links.map(([label, href]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        const count = badges[href] || 0;
        return <Link className={active ? "active" : ""} href={href} key={label}><span>{label}</span>{count ? <strong className="admin-nav-badge" aria-label={`${count} items need attention`}>{count > 99 ? "99+" : count}</strong> : null}</Link>;
      })}</nav>
      <AdminGuide />
      <div className="admin-user"><span>{name.slice(0, 1)}</span><div><b>{name}</b><small>Studio owner</small></div></div>
      <LogoutButton />
    </aside>
    <main className="admin-main">{children}</main>
  </div>;
}
