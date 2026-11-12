import type { Metadata } from "next";
import Link from "next/link";
import { AmbientVideo } from "@/features/marketing/components/ambient-video";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";
import { PhotoGallery } from "@/features/marketing/components/photo-gallery";
import { filmCategories } from "@/features/marketing/data/films";
import { portfolioPhotos } from "@/features/marketing/data/photos";

export const metadata: Metadata = {
  title: "Gallery",
  description: "Explore wedding photography and wedding, birthday, debut, and proposal films by Titan Carreon Productions.",
};

export default function FilmsPage() {
  return (
    <MarketingPageShell>
      <main className="marketing-page films-page">
        <section className="minimal-visual-hero films-visual-hero" aria-label="Selected celebrations">
          <h1 className="sr-only">Wedding, birthday, and proposal film gallery</h1>
          <AmbientVideo source="/videos/web/wedding-steve-maggy.mp4" poster="/videos/web/wedding-steve-maggy.jpg" priority />
          <AmbientVideo source="/videos/web/birthday-ella.mp4" poster="/videos/web/birthday-ella.jpg" start={150} />
          <AmbientVideo source="/videos/web/proposal-drew-mimi.mp4" poster="/videos/web/proposal-drew-mimi.jpg" start={100} />
        </section>

        <section className="films-index-bar" aria-label="Film archive summary"><span>05 stories</span><span>Australia + destination</span><span>Film · Emotion · Atmosphere</span></section>

        <section className="category-grid">
          {filmCategories.map((film, index) => (
            <Link className="category-card scroll-reveal" href={`/films/${film.slug}`} style={{ "--reveal-delay": `${index * 90}ms` } as React.CSSProperties} key={film.slug}>
              <AmbientVideo source={film.video} poster={film.poster} />
              <div><i>0{index + 1}</i><span>{film.label}</span><h2>{film.names}</h2><p>{film.description}</p><b>Watch the story →</b></div>
            </Link>
          ))}
        </section>

        <section className="showreel-archive" aria-labelledby="showreel-title">
          <header className="showreel-heading scroll-reveal">
            <span className="eyebrow">Latest motion work</span>
            <h2 id="showreel-title">Showreels</h2>
            <p>Short films from celebrations and live events, edited around the atmosphere and energy of the day.</p>
          </header>
          <div className="showreel-grid">
            <article className="showreel-card scroll-reveal">
              <AmbientVideo controls source="/videos/showreels/eloise-ernest.mp4" poster="/videos/showreels/eloise-ernest.jpg" />
              <div><span>Wedding reel · Coastal story</span><h3>Eloise + Ernest</h3></div>
            </article>
            <article className="showreel-card scroll-reveal" style={{ "--reveal-delay": "100ms" } as React.CSSProperties}>
              <AmbientVideo controls source="/videos/showreels/tres-dawn.mp4" poster="/videos/showreels/tres-dawn.jpg" />
              <div><span>Live event · Sydney</span><h3>Tres · The Dawn</h3></div>
            </article>
          </div>
        </section>

        <section className="photo-archive" id="photography" aria-labelledby="photo-archive-title">
          <header className="photo-archive-header scroll-reveal">
            <div>
              <span className="eyebrow">Selected photography</span>
              <h2 id="photo-archive-title">Wedding + debut stories</h2>
            </div>
            <div className="photo-archive-meta">
              <span>Curated portfolio · 2026</span>
              <span>{portfolioPhotos.length} photographs</span>
            </div>
          </header>
          <PhotoGallery photos={portfolioPhotos} collectionLabel="Wedding + debut stories" />
        </section>

        <section className="page-cta films-cta"><span className="eyebrow">Your date, your story</span><h2>Ready to make something lasting?</h2><div><Link className="button" href="/book">Check availability</Link><Link className="button secondary" href="/contact">Start an inquiry</Link></div></section>
      </main>
    </MarketingPageShell>
  );
}
