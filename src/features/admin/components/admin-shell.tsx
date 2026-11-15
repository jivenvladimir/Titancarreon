"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { BrandLogo } from "@/features/marketing/components/brand-logo";

const links = [
  ["Dashboard", "/admin"],
  ["Inquiries", "/admin/inquiries"],
  ["Bookings", "/admin/bookings"],
  ["Client access", "/admin/access"],
  ["Projects", "/admin/projects"],
  ["Calendar", "/admin/calendar"],
  ["Payments", "/admin/payments"],
  ["Delivery", "/admin/delivery"],
] as const;

export function AdminShell({ children, name }: { children: React.ReactNode; name: string }) {
  const pathname = usePathname();

  return <div className="admin-shell">
    <aside className="admin-sidebar">
      <Link className="admin-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /><small>Studio system</small></Link>
      <p>Operations</p>
      <nav>{links.map(([label, href]) => {
        const active = href === "/admin" ? pathname === href : pathname.startsWith(href);
        return <Link className={active ? "active" : ""} href={href} key={label}>{label}</Link>;
      })}</nav>
      <div className="admin-user"><span>{name.slice(0, 1)}</span><div><b>{name}</b><small>Studio owner</small></div></div>
      <LogoutButton />
    </aside>
    <main className="admin-main">{children}</main>
  </div>;
}
