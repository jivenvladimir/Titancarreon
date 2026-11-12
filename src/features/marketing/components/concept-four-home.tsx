"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ServiceExplorer } from "@/features/catalog/components/service-explorer";
import { InquiryForm } from "@/features/inquiries/components/inquiry-form";
import { AmbientVideo } from "./ambient-video";
import { resetPageScroll } from "./route-scroll-reset";
import { ScrollReveals } from "./scroll-reveals";

const WEDDING_VIDEO = "/videos/web/wedding-steve-maggy.mp4";
const BIRTHDAY_VIDEO = "/videos/web/birthday-ella.mp4";
const PROPOSAL_VIDEO = "/videos/web/proposal-drew-mimi.mp4";
const WEDDING_POSTER = "/videos/web/wedding-steve-maggy.jpg";
const BIRTHDAY_POSTER = "/videos/web/birthday-ella.jpg";
const PROPOSAL_POSTER = "/videos/web/proposal-drew-mimi.jpg";

type ActiveFilm = { source: string; start: number; title: string } | null;

export function ConceptFourHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [activeFilm, setActiveFilm] = useState<ActiveFilm>(null);
  const playerRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    document.body.classList.toggle("menu-open", menuOpen || Boolean(activeFilm));
    return () => document.body.classList.remove("menu-open");
  }, [menuOpen, activeFilm]);

  useEffect(() => {
    if (!activeFilm || !playerRef.current) return;
    const player = playerRef.current;
    const onReady = () => {
      player.currentTime = activeFilm.start;
      void player.play().catch(() => undefined);
    };
    player.addEventListener("loadedmetadata", onReady, { once: true });
    return () => player.removeEventListener("loadedmetadata", onReady);
  }, [activeFilm]);

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") { setActiveFilm(null); setMenuOpen(false); }
    };
    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  const closeMenu = () => setMenuOpen(false);
  const goHome = () => {
    closeMenu();
    requestAnimationFrame(resetPageScroll);
  };
  return (
    <>
      <ScrollReveals />
      <header className="nav scrolled">
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobileMenu" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? "Close" : "Menu"}</button>
        <Link className="brand" href="/" onClick={goHome}>Titan Carreon<small>Productions</small></Link>
        <nav className="desktop-nav" aria-label="Primary navigation"><Link href="/" onClick={goHome}>Home</Link><Link href="/films">Gallery</Link><Link href="/services">Services</Link><Link href="/about">About</Link><Link href="/portal">Client portal</Link></nav>
        <Link className="nav-cta" href="/contact">Inquire</Link>
      </header>

      <nav className={`mobile-menu ${menuOpen ? "open" : ""}`} id="mobileMenu" aria-hidden={!menuOpen}>
        <Link href="/" onClick={goHome}>Home</Link><Link href="/films" onClick={closeMenu}>Gallery</Link><Link href="/services" onClick={closeMenu}>Services</Link><Link href="/about" onClick={closeMenu}>About</Link><Link href="/contact" onClick={closeMenu}>Inquire</Link><Link href="/portal" onClick={closeMenu}>Client portal</Link>
        <small>Public website · Private client access</small>
      </nav>

      <main className="public-site-home" id="top">
        <header className="films-archive-hero home-archive-hero">
          <AmbientVideo source={WEDDING_VIDEO} poster={WEDDING_POSTER} priority />
          <div className="films-hero-copy">
            <span className="eyebrow">Titan Carreon Productions · Sydney</span>
            <h1>Stories made<br />to be <em>felt.</em></h1>
            <p>Wedding films, milestone celebrations, and proposals—each preserved with honesty, atmosphere, and cinematic restraint.</p>
          </div>
          <aside className="archive-note"><span>Selected story</span><strong>Steve + Maggy</strong><small>Wedding film</small></aside>
        </header>

        <section className="hybrid-intro" id="approach"><div className="scroll-reveal"><span className="eyebrow">Austral, NSW · Available worldwide</span></div><div className="scroll-reveal" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}><h1>Authentic, heartfelt<br />wedding films <em>&amp; photography.</em></h1><div className="intro-copy"><p>We preserve the atmosphere, movement, and quiet gestures that make every celebration personal.</p><p>Editorial composition meets an unobtrusive approach, so the day still feels entirely like yours.</p></div><div className="hero-actions"><Link className="button" href="/films">View portfolio</Link><Link className="button secondary" href="/about">About the studio</Link></div></div></section>

        <section className="work" id="work"><header className="section-head scroll-reveal"><div><span className="eyebrow">Selected stories</span><h2>Films made to be felt.</h2></div><p>Real celebrations from the Titan Carreon portfolio—weddings, milestone birthdays, and proposals—presented with one clear play action.</p></header><div className="film-grid">
          <article className="hybrid-film featured-film scroll-reveal"><div className="feature-media"><AmbientVideo source={WEDDING_VIDEO} poster={WEDDING_POSTER} /></div><div className="film-copy"><div><span className="eyebrow">Wedding · Cinematic editorial</span><h3>Steve + Maggy</h3><p>Architectural portraits, honest movement, and the quiet confidence of a city wedding told with cinematic restraint.</p></div><button className="play-film" type="button" onClick={() => setActiveFilm({ source: WEDDING_VIDEO, start: 0, title: "Steve and Maggy wedding" })} aria-label="Play Steve and Maggy wedding film">▶</button></div></article>
          <article className="hybrid-film compact-film scroll-reveal" style={{ "--reveal-delay": "100ms" } as React.CSSProperties}><div className="feature-media"><AmbientVideo source={BIRTHDAY_VIDEO} poster={BIRTHDAY_POSTER} start={150} /></div><div className="film-copy"><div><span className="eyebrow">Birthday · Debut portrait</span><h3>Ella</h3><p>A warm, editorial celebration of becoming—personal, composed, and full of atmosphere.</p></div><button className="play-film" type="button" onClick={() => setActiveFilm({ source: BIRTHDAY_VIDEO, start: 0, title: "Ella birthday film" })} aria-label="Play Ella birthday film">▶</button></div></article>
          <article className="hybrid-film compact-film scroll-reveal" style={{ "--reveal-delay": "180ms" } as React.CSSProperties}><div className="feature-media"><AmbientVideo source={PROPOSAL_VIDEO} poster={PROPOSAL_POSTER} start={100} /></div><div className="film-copy"><div><span className="eyebrow">Proposal · Sydney story</span><h3>Drew + Mimi</h3><p>A city journey that builds toward one unrepeatable answer, captured without losing the surprise.</p></div><button className="play-film" type="button" onClick={() => setActiveFilm({ source: PROPOSAL_VIDEO, start: 0, title: "Drew and Mimi proposal" })} aria-label="Play Drew and Mimi proposal film">▶</button></div></article>
        </div></section>

        <section className="principles"><div className="principles-head scroll-reveal"><div><span className="eyebrow">The experience</span><h2>Thoughtful, <em>from start to finish.</em></h2></div><p>A calm, considered process that gives you clear guidance while leaving space for the celebration to unfold naturally.</p></div><div className="principle-grid">
          {[['01 · Plan','Begin with clarity','Share the date, venue, and the moments that matter most. We will shape the right coverage around your celebration.'],['02 · Capture','Stay present','Gentle direction when it helps, quiet observation when the moment already says everything.'],['03 · Relive','Keep it close','A carefully edited collection of films and photographs, delivered privately and made to last.']].map(([number,title,copy], index) => <article className="principle scroll-reveal" style={{ "--reveal-delay": `${index * 100}ms` } as React.CSSProperties} key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}
        </div></section>

        <section className="hybrid-services" id="services"><header className="section-head scroll-reveal"><div><span className="eyebrow">Coverage</span><h2>Choose what fits the day.</h2></div><p>Compare photography, cinematography, combined coverage, and cultural wedding collections.</p></header><ServiceExplorer /></section>

        <section className="hybrid-inquiry" id="inquire"><div className="inquiry-copy scroll-reveal"><span className="eyebrow">Begin your story</span><h2>Tell us what <em>matters most.</em></h2><p>Share the date, venue, and the feeling you want to remember. Your inquiry is saved securely so our studio can follow it through from first reply to delivery.</p><div className="contact-details"><a href="/book">Check live availability</a><a href="mailto:info.titanfilms@gmail.com">info.titanfilms@gmail.com</a><a href="tel:+61417695935">+61 417 695 935</a><span>Austral, NSW · Available for travel</span></div></div><InquiryForm /></section>
      </main>

      <footer><span>© {new Date().getFullYear()} Titan Carreon Productions</span><span><Link href="/films">Gallery</Link> · <Link href="/services">Services</Link> · <Link href="/about">About</Link> · <Link href="/contact">Contact</Link> · <Link href="/portal">Client portal</Link> · <Link href="/privacy">Privacy</Link></span></footer>

      <div className={`modal ${activeFilm ? "open" : ""}`} role="dialog" aria-modal="true" aria-label={activeFilm ? `${activeFilm.title} film player` : "Film player"} onClick={(event) => { if (event.target === event.currentTarget) setActiveFilm(null); }}>
        <button className="modal-close" type="button" aria-label="Close film" onClick={() => setActiveFilm(null)}>×</button>
        {activeFilm ? <video ref={playerRef} controls playsInline src={activeFilm.source} /> : null}
      </div>
    </>
  );
}
