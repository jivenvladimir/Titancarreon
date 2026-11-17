"use client";

import { usePathname } from "next/navigation";
import { useState } from "react";
import { LogoutButton } from "@/features/auth/components/logout-button";
import { BrandLogo } from "@/features/marketing/components/brand-logo";
import { PortalLiveRefresh } from "./portal-live-refresh";
import { PortalGuide } from "./portal-guide";

const links = [
  ["Overview", "/portal", "grid"],
  ["Project", "/portal/project", "timeline"],
  ["Booking", "/portal/booking", "calendar"],
  ["Questionnaire", "/portal/questionnaire", "document"],
  ["Contract", "/portal/contract", "signature"],
  ["Payments", "/portal/payments", "card"],
  ["Gallery", "/portal/gallery", "play"],
  ["Updates", "/portal/notifications", "bell"],
  ["Profile", "/portal/profile", "user"],
] as const;

function PortalIcon({ name }: { name: string }) {
  const paths: Record<string, React.ReactNode> = {
    grid: <><rect x="3" y="3" width="7" height="7" rx="1"/><rect x="14" y="3" width="7" height="7" rx="1"/><rect x="3" y="14" width="7" height="7" rx="1"/><rect x="14" y="14" width="7" height="7" rx="1"/></>,
    timeline: <><path d="M5 4v16"/><circle cx="5" cy="6" r="2"/><circle cx="5" cy="18" r="2"/><path d="M10 6h10M10 18h10M10 12h7"/></>,
    calendar: <><rect x="3" y="5" width="18" height="16" rx="2"/><path d="M16 3v4M8 3v4M3 10h18"/></>,
    document: <><path d="M6 3h9l4 4v14H6z"/><path d="M14 3v5h5M9 13h6M9 17h6"/></>,
    card: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/></>,
    play: <><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m10 9 5 3-5 3z"/></>,
    user: <><circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/></>,
    signature: <><path d="M4 18c3-5 5-7 6-6s-2 5 0 5 3-4 4-3-1 3 1 3c1 0 2-1 3-2"/><path d="M4 21h16"/></>,
    bell: <><path d="M18 8a6 6 0 0 0-12 0c0 7-3 7-3 9h18c0-2-3-2-3-9"/><path d="M10 21h4"/></>,
  };
  return <svg className="portal-nav-icon" viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">{paths[name]}</svg>;
}

export function PortalShell({ children, clientId, clientName, coupleName, badges }: { children: React.ReactNode; clientId: string; clientName: string; coupleName: string; badges: Record<string, number> }) {
  const pathname = usePathname();
  const [menuOpen, setMenuOpen] = useState(false);
  const currentLabel = links.find(([, href]) => href === "/portal" ? pathname === href : pathname.startsWith(href))?.[0] || "Portal";
  const initials = clientName.split(/\s+/).map((part) => part[0]).join("").slice(0, 2).toUpperCase();

  return (
    <div className="portal-shell">
      <PortalLiveRefresh clientId={clientId} />
      <header className="portal-topbar">
        <button className="portal-menu-button" type="button" aria-expanded={menuOpen} aria-label={menuOpen ? "Close navigation" : "Open navigation"} onClick={() => setMenuOpen((open) => !open)}><span /><span /><span /></button>
        <div className="portal-breadcrumb"><strong>{currentLabel}</strong></div>
        <div className="portal-topbar-actions">
          <a className="portal-help" href="mailto:hello@titancarreonfilms.com">Help</a>
          <div className="portal-account"><span className="portal-avatar">{initials}</span><span className="portal-client-name">{clientName}<small>Client account</small></span></div>
        </div>
      </header>
      <aside className={`portal-sidebar ${menuOpen ? "open" : ""}`}>
        <a className="portal-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /><small>Client portal</small></a>
        <div className="portal-workspace"><p className="portal-couple">{coupleName}</p><small>Active</small></div>
        <nav aria-label="Client portal">
          {links.map(([label, href, icon]) => {
            const active = href === "/portal" ? pathname === href : pathname.startsWith(href);
            const count = badges[href] || 0;
            return <a className={active ? "active" : ""} href={href} key={href} onClick={() => setMenuOpen(false)}><PortalIcon name={icon}/><span>{label}</span>{count ? <strong className="portal-nav-badge" aria-label={`${count} items need attention`}>{count > 99 ? "99+" : count}</strong> : null}</a>;
          })}
        </nav>
        <PortalGuide />
        <div className="portal-sidebar-footer"><a href="/">← Website</a><LogoutButton /></div>
      </aside>
      {menuOpen ? <button className="portal-backdrop" type="button" aria-label="Close navigation" onClick={() => setMenuOpen(false)} /> : null}
      <main className="portal-main">{children}</main>
    </div>
  );
}
