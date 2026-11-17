import type { Metadata } from "next";
import Link from "next/link";
import { ServiceExplorer } from "@/features/catalog/components/service-explorer";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";

export const metadata: Metadata = { title: "Services", description: "Wedding photography, cinematography, combined coverage, and cultural wedding collections." };

export default function ServicesPage() {
  return (
    <MarketingPageShell>
      <main className="marketing-page services-page">
        <section className="services-manifesto scroll-reveal"><span className="eyebrow">Collections</span><p>Choose what feels true to your day. We’ll shape the rest around it.</p><small>Simply held.<br />Beautifully remembered.</small></section>

        <section className="standalone-services"><header className="catalogue-heading"><span>Collection guide</span><span>Pricing in AUD</span></header><ServiceExplorer /></section>

        <section className="page-cta services-cta"><span className="eyebrow">Something more personal?</span><h2>Tell us what you’re dreaming of.</h2><div><Link className="button" href="/contact">Start an inquiry</Link><Link className="button secondary" href="/book">Check your date</Link></div></section>
      </main>
    </MarketingPageShell>
  );
}
