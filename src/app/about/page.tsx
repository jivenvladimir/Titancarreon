import type { Metadata } from "next";
import Link from "next/link";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";

export const metadata: Metadata = { title: "About", description: "Meet Titan Carreon Productions and discover the approach behind its cinematic films and photography." };

export default function AboutPage() {
  return (
    <MarketingPageShell>
      <main className="marketing-page about-page">
        <header className="about-hero">
          <div className="about-hero-copy"><span className="eyebrow">About the studio</span><h1>Presence before<br /><em>performance.</em></h1><p>Titan Carreon Productions creates cinematic films and photographs without asking real moments to become a production.</p></div>
          <figure><video autoPlay muted loop playsInline preload="metadata" poster="/videos/web/proposal-drew-mimi.jpg"><source src="/videos/web/proposal-drew-mimi.mp4" type="video/mp4" /></video><figcaption><span>Observe quietly</span><span>Preserve honestly</span></figcaption></figure>
        </header>

        <blockquote className="about-quote scroll-reveal">“The most meaningful images happen when people are given the space to be themselves.”</blockquote>

        <section className="about-story"><div className="scroll-reveal"><span className="eyebrow">Our point of view</span><h2>Refined images.<br />Human stories.</h2></div><div className="scroll-reveal"><p>We notice movement, atmosphere, family, and the small exchanges that make a celebration unmistakably yours.</p><p>Our work combines editorial composition with an unobtrusive approach, giving people space to remain present while we preserve what the day felt like.</p><p>Based in Austral, NSW, the studio is available for celebrations across Australia and destination work.</p></div></section>

        <section className="about-values"><article><span>01</span><h3>Intentional</h3><p>Every frame has a reason to be part of the final story.</p></article><article><span>02</span><h3>Unobtrusive</h3><p>Direction when it helps, space when the moment belongs to you.</p></article><article><span>03</span><h3>Enduring</h3><p>Films and photographs designed to matter beyond the current trend.</p></article></section>

        <section className="page-cta about-cta"><span className="eyebrow">Work with the studio</span><h2>Let’s begin with the date.</h2><div><Link className="button" href="/book">Check availability</Link><Link className="button secondary" href="/contact">Contact us</Link></div></section>
      </main>
    </MarketingPageShell>
  );
}
