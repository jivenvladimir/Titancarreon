import type { Metadata } from "next";
import Link from "next/link";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";

export const metadata: Metadata = { title: "About", description: "Meet Titan Carreon Productions and discover the approach behind its cinematic films and photography." };

export default function AboutPage() {
  return (
    <MarketingPageShell>
      <main className="marketing-page about-page">
        <header className="about-hero">
          <div className="about-hero-copy"><span className="eyebrow">About the studio</span><h1>Quietly<br /><em>present.</em></h1><p>We let the day breathe—then preserve what remains.</p></div>
          <figure><video autoPlay muted loop playsInline preload="metadata" poster="/videos/web/proposal-drew-mimi.jpg"><source src="/videos/web/proposal-drew-mimi.mp4" type="video/mp4" /></video><figcaption><span>Observe quietly</span><span>Preserve honestly</span></figcaption></figure>
        </header>

        <blockquote className="about-quote scroll-reveal">“Nothing staged. Everything felt.”</blockquote>

        <section className="about-story"><div className="scroll-reveal"><span className="eyebrow">Our point of view</span><h2>Light.<br />Movement.<br />Memory.</h2></div><div className="scroll-reveal"><p>We follow the glances, the laughter, and the stillness in between.</p><p>Honest stories, refined with care—across Australia and wherever love takes us.</p></div></section>

        <section className="about-values"><article><span>01</span><h3>Intentional</h3><p>Every frame belongs.</p></article><article><span>02</span><h3>Unobtrusive</h3><p>Present, never in the way.</p></article><article><span>03</span><h3>Enduring</h3><p>Made to outlive the moment.</p></article></section>

        <section className="page-cta about-cta"><span className="eyebrow">Work with the studio</span><h2>Begin with your date.</h2><div><Link className="button" href="/book">Check availability</Link><Link className="button secondary" href="/contact">Contact us</Link></div></section>
      </main>
    </MarketingPageShell>
  );
}
