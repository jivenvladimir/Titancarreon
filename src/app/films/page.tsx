import type { Metadata } from "next";
import Link from "next/link";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";
import { filmCategories } from "@/features/marketing/data/films";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Explore wedding, birthday, debut, and proposal films by Titan Carreon Productions.",
};

export default function FilmsPage() {
  const feature = filmCategories[0];

  return (
    <MarketingPageShell>
      <main className="marketing-page films-page">
        <header className="films-archive-hero">
          <video autoPlay muted loop playsInline preload="metadata" poster={feature.poster}>
            <source src={feature.video} type="video/mp4" />
          </video>
          <div className="films-hero-copy">
            <span className="eyebrow">The film archive · Vol. 01</span>
            <h1>Stories made<br />to be <em>felt.</em></h1>
            <p>Wedding films, milestone celebrations, and proposals—each given a dedicated place to unfold.</p>
          </div>
          <aside className="archive-note"><span>Now screening</span><strong>{feature.names}</strong><small>{feature.label}</small></aside>
        </header>

        <section className="films-index-bar" aria-label="Film archive summary"><span>03 stories</span><span>Australia + destination</span><span>Film · Emotion · Atmosphere</span></section>

        <section className="category-grid">
          {filmCategories.map((film, index) => (
            <Link className="category-card scroll-reveal" href={`/films/${film.slug}`} style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties} key={film.slug}>
              <video autoPlay muted loop playsInline preload="metadata" poster={film.poster}><source src={film.video} type="video/mp4" /></video>
              <div><i>0{index + 1}</i><span>{film.label}</span><h2>{film.names}</h2><p>{film.description}</p><b>Watch the story →</b></div>
            </Link>
          ))}
        </section>

        <section className="page-cta films-cta"><span className="eyebrow">Your date, your story</span><h2>Ready to make something lasting?</h2><div><Link className="button" href="/book">Check availability</Link><Link className="button secondary" href="/contact">Start an inquiry</Link></div></section>
      </main>
    </MarketingPageShell>
  );
}
