"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { BrandLogo } from "./brand-logo";
import { resetPageScroll } from "./route-scroll-reset";
import { ScrollReveals } from "./scroll-reveals";

const links = [["Home", "/"], ["Gallery", "/films"], ["Services", "/services"], ["About", "/about"], ["Client portal", "/portal"]] as const;

export function MarketingPageShell({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);
  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen);
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen]);
  const close = () => setMenuOpen(false);
  const goHome = () => {
    close();
    requestAnimationFrame(resetPageScroll);
  };

  return <>
    <ScrollReveals />
    <header className="nav scrolled marketing-page-nav">
      <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="siteMenu" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? "Close" : "Menu"}</button>
      <Link className="brand" href="/" onClick={goHome} aria-label="Titan Carreon Photography home"><BrandLogo priority /></Link>
      <nav className="desktop-nav" aria-label="Primary navigation">{links.map(([label, href]) => <Link href={href} onClick={href === "/" ? goHome : undefined} key={href}>{label}</Link>)}</nav>
      <Link className="nav-cta" href="/contact">Inquire</Link>
    </header>
    <nav className={`mobile-menu ${menuOpen ? "open" : ""}`} id="siteMenu" aria-hidden={!menuOpen}>
      <Link href="/" onClick={goHome}>Home</Link><Link href="/films" onClick={close}>Gallery</Link><Link href="/services" onClick={close}>Services</Link><Link href="/about" onClick={close}>About</Link><Link href="/contact" onClick={close}>Inquire</Link><Link href="/portal" onClick={close}>Client portal</Link>
      <small>Public website · Private client access</small>
    </nav>
    {children}
    <footer><span>© {new Date().getFullYear()} Titan Carreon Productions</span><span><Link href="/films">Gallery</Link> · <Link href="/services">Services</Link> · <Link href="/about">About</Link> · <Link href="/contact">Contact</Link> · <Link href="/portal">Client portal</Link></span></footer>
  </>;
}
