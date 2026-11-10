"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { ServiceExplorer } from "@/features/catalog/components/service-explorer";
import { InquiryForm } from "@/features/inquiries/components/inquiry-form";
import { resetPageScroll } from "./route-scroll-reset";
import { ScrollReveals } from "./scroll-reveals";

const WEDDING_VIDEO = "/videos/web/wedding-steve-maggy.mp4";
const BIRTHDAY_VIDEO = "/videos/web/birthday-ella.mp4";
const PROPOSAL_VIDEO = "/videos/web/proposal-drew-mimi.mp4";
const WEDDING_POSTER = "/videos/web/wedding-steve-maggy.jpg";
const BIRTHDAY_POSTER = "/videos/web/birthday-ella.jpg";
const PROPOSAL_POSTER = "/videos/web/proposal-drew-mimi.jpg";

type ActiveFilm = { source: string; start: number; title: string } | null;

function AmbientVideo({ source, className = "", start = 0, poster }: { source: string; className?: string; start?: number; poster?: string }) {
  const videoRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    const seek = () => { if (start && video.currentTime < start) video.currentTime = start; };
    const observer = new IntersectionObserver(([entry]) => {
      if (entry.isIntersecting) void video.play().catch(() => undefined);
      else video.pause();
    }, { threshold: 0.2 });
    video.addEventListener("loadedmetadata", seek);
    video.addEventListener("timeupdate", seek);
    observer.observe(video);
    void video.play().catch(() => undefined);
    return () => { observer.disconnect(); video.removeEventListener("loadedmetadata", seek); video.removeEventListener("timeupdate", seek); };
  }, [start]);

  return (
    <video ref={videoRef} className={className} autoPlay muted loop playsInline preload={className.includes("hero-video") ? "auto" : "metadata"} poster={poster}>
      <source src={source} type="video/mp4" />
    </video>
  );
}

export function ConceptFourHome() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [soundOn, setSoundOn] = useState(false);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [activeFilm, setActiveFilm] = useState<ActiveFilm>(null);
  const heroRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<HTMLVideoElement>(null);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    const video = heroRef.current;
    if (!video) return;
    video.muted = true;
    video.defaultMuted = true;
    const play = () => {
      if (document.visibilityState !== "visible") return;
      const attempt = video.play();
      if (attempt) attempt.then(() => setAutoplayBlocked(false)).catch(() => setAutoplayBlocked(true));
    };
    const events: Array<keyof DocumentEventMap> = ["visibilitychange"];
    video.addEventListener("loadedmetadata", play);
    video.addEventListener("loadeddata", play);
    video.addEventListener("canplay", play);
    window.addEventListener("pageshow", play);
    events.forEach((eventName) => document.addEventListener(eventName, play));
    document.addEventListener("touchstart", play, { once: true, passive: true });
    play();
    requestAnimationFrame(play);
    return () => {
      video.removeEventListener("loadedmetadata", play);
      video.removeEventListener("loadeddata", play);
      video.removeEventListener("canplay", play);
      window.removeEventListener("pageshow", play);
      events.forEach((eventName) => document.removeEventListener(eventName, play));
    };
  }, []);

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
  const toggleSound = () => {
    const next = !soundOn;
    setSoundOn(next);
    if (heroRef.current) {
      heroRef.current.muted = !next;
      void heroRef.current.play().catch(() => undefined);
    }
  };

  return (
    <>
      <ScrollReveals />
      <header className={`nav ${scrolled ? "scrolled" : ""}`}>
        <button className="menu-toggle" type="button" aria-expanded={menuOpen} aria-controls="mobileMenu" onClick={() => setMenuOpen((open) => !open)}>{menuOpen ? "Close" : "Menu"}</button>
        <Link className="brand" href="/" onClick={goHome}>Titan Carreon<small>Productions</small></Link>
        <nav className="desktop-nav" aria-label="Primary navigation"><Link href="/" onClick={goHome}>Home</Link><Link href="/films">Gallery</Link><Link href="/services">Services</Link><Link href="/about">About</Link><Link href="/portal">Client portal</Link></nav>
        <Link className="nav-cta" href="/contact">Inquire</Link>
      </header>

      <nav className={`mobile-menu ${menuOpen ? "open" : ""}`} id="mobileMenu" aria-hidden={!menuOpen}>
        <Link href="/" onClick={goHome}>Home</Link><Link href="/films" onClick={closeMenu}>Gallery</Link><Link href="/services" onClick={closeMenu}>Services</Link><Link href="/about" onClick={closeMenu}>About</Link><Link href="/contact" onClick={closeMenu}>Inquire</Link><Link href="/portal" onClick={closeMenu}>Client portal</Link>
        <small>Public website · Private client access</small>
      </nav>

      <main id="top">
        <section className="hero">
          <video ref={heroRef} className="hero-video" autoPlay muted={!soundOn} loop playsInline preload="auto" poster={WEDDING_POSTER}><source src={WEDDING_VIDEO} type="video/mp4" /></video>
          <div className="hero-inner"><span className="eyebrow">Cinematic editorial</span><h1>Cinematic at heart. <em>Clear by design.</em></h1><p className="hero-copy">A luxury wedding experience built around moving images, thoughtful storytelling, and a simple path from first impression to booking.</p><div className="hero-actions"><Link className="button" href="/films">Explore the films</Link><Link className="button secondary" href="/book">Check your date</Link></div></div>
          <div className="hero-controls"><button className="video-control" type="button" aria-pressed={soundOn} onClick={toggleSound}>{soundOn ? "Sound on" : "Sound off"}</button>{autoplayBlocked ? <button className="video-control" type="button" onClick={() => { void heroRef.current?.play(); setAutoplayBlocked(false); }}>Play film</button> : null}</div>
        </section>

        <section className="hybrid-intro" id="approach"><div className="scroll-reveal"><span className="eyebrow">Our approach</span></div><div className="scroll-reveal" style={{ "--reveal-delay": "120ms" } as React.CSSProperties}><h2>Luxury without <em>the noise.</em></h2><div className="intro-copy"><p>We preserve the scale and atmosphere of cinema, then give every image enough room to breathe.</p><p>Every important action stays visible: explore real films, compare coverage, and send an inquiry without navigating through a maze of pages.</p></div></div></section>

        <section className="work" id="work"><header className="section-head scroll-reveal"><div><span className="eyebrow">Selected stories</span><h2>Films made to be felt.</h2></div><p>Real celebrations from the Titan Carreon portfolio—weddings, milestone birthdays, and proposals—presented with one clear play action.</p></header><div className="film-grid">
          <article className="hybrid-film featured-film scroll-reveal"><div className="feature-media"><AmbientVideo source={WEDDING_VIDEO} poster={WEDDING_POSTER} /></div><div className="film-copy"><div><span className="eyebrow">Wedding · Cinematic editorial</span><h3>Steve + Maggy</h3><p>Architectural portraits, honest movement, and the quiet confidence of a city wedding told with cinematic restraint.</p></div><button className="play-film" type="button" onClick={() => setActiveFilm({ source: WEDDING_VIDEO, start: 0, title: "Steve and Maggy wedding" })} aria-label="Play Steve and Maggy wedding film">▶</button></div></article>
          <article className="hybrid-film compact-film scroll-reveal" style={{ "--reveal-delay": "100ms" } as React.CSSProperties}><div className="feature-media"><AmbientVideo source={BIRTHDAY_VIDEO} poster={BIRTHDAY_POSTER} start={150} /></div><div className="film-copy"><div><span className="eyebrow">Birthday · Debut portrait</span><h3>Ella</h3><p>A warm, editorial celebration of becoming—personal, composed, and full of atmosphere.</p></div><button className="play-film" type="button" onClick={() => setActiveFilm({ source: BIRTHDAY_VIDEO, start: 0, title: "Ella birthday film" })} aria-label="Play Ella birthday film">▶</button></div></article>
          <article className="hybrid-film compact-film scroll-reveal" style={{ "--reveal-delay": "180ms" } as React.CSSProperties}><div className="feature-media"><AmbientVideo source={PROPOSAL_VIDEO} poster={PROPOSAL_POSTER} start={100} /></div><div className="film-copy"><div><span className="eyebrow">Proposal · Sydney story</span><h3>Drew + Mimi</h3><p>A city journey that builds toward one unrepeatable answer, captured without losing the surprise.</p></div><button className="play-film" type="button" onClick={() => setActiveFilm({ source: PROPOSAL_VIDEO, start: 0, title: "Drew and Mimi proposal" })} aria-label="Play Drew and Mimi proposal film">▶</button></div></article>
        </div></section>

        <section className="principles"><div className="principles-head scroll-reveal"><div><span className="eyebrow">A cleaner experience</span><h2>Premium, <em>never complicated.</em></h2></div><p>The design reduces visual noise while preserving the emotional impact of full-screen film. Each section answers one visitor question and leads naturally to the next.</p></div><div className="principle-grid">
          {[['01 · Watch','Video that simply works','Muted inline previews, clear sound controls, useful poster frames, and a tap fallback for restrictive mobile browsers.'],['02 · Explore','Navigation with purpose','Short labels, visible anchors, large touch targets, and an inquiry action that remains easy to reach.'],['03 · Inquire','One direct next step','Service choices lead into the same concise inquiry flow with the selected collection carried forward.']].map(([number,title,copy], index) => <article className="principle scroll-reveal" style={{ "--reveal-delay": `${index * 100}ms` } as React.CSSProperties} key={number}><span>{number}</span><h3>{title}</h3><p>{copy}</p></article>)}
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
