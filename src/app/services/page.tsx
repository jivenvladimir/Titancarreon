import type { Metadata } from "next";
import Link from "next/link";
import { ServiceExplorer } from "@/features/catalog/components/service-explorer";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";

export const metadata: Metadata = { title: "Services", description: "Wedding photography, cinematography, combined coverage, and cultural wedding collections." };

export default function ServicesPage() {
  return (
    <MarketingPageShell>
      <main className="marketing-page services-page">
        <header className="services-hero">
          <div><span className="eyebrow">Coverage + collections</span><h1>Built around<br /><em>your day.</em></h1><p>Clear collections, considered coverage, and room to tailor the details that matter.</p></div>
          <aside aria-label="Available services"><span>01</span><strong>Photography</strong><span>02</span><strong>Cinematography</strong><span>03</span><strong>Photo &amp; Cinematography</strong><span>04</span><strong>Extended Cultural Weddings</strong></aside>
        </header>

        <section className="services-manifesto scroll-reveal"><span className="eyebrow">How it works</span><p>Start with the kind of coverage you need. Compare the collections, then send the exact option into your inquiry.</p><small>Simple to explore.<br />Easy to customise.</small></section>

        <section className="standalone-services"><header className="catalogue-heading"><span>Collection guide</span><span>Pricing in AUD</span></header><ServiceExplorer /></section>

        <section className="page-cta services-cta"><span className="eyebrow">Need a tailored collection?</span><h2>Tell us how the day will unfold.</h2><div><Link className="button" href="/contact">Start an inquiry</Link><Link className="button secondary" href="/book">Check your date</Link></div></section>
      </main>
    </MarketingPageShell>
  );
}
