import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";
import { filmCategories, getFilmCategory } from "@/features/marketing/data/films";

export function generateStaticParams() { return filmCategories.map((category) => ({ category: category.slug })); }
export async function generateMetadata({ params }: { params: Promise<{ category: string }> }): Promise<Metadata> { const film = getFilmCategory((await params).category); return film ? { title: film.label, description: film.description } : {}; }

export default async function FilmCategoryPage({ params }: { params: Promise<{ category: string }> }) {
  const film = getFilmCategory((await params).category); if (!film) notFound();
  const others = filmCategories.filter((item) => item.slug !== film.slug);
  return <MarketingPageShell><main className="marketing-page"><section className="film-category-hero"><video autoPlay muted loop playsInline poster={film.poster}><source src={film.video} type="video/mp4" /></video><div><span className="eyebrow">{film.label}</span><h1>{film.title}</h1><p>{film.description}</p></div></section><section className="film-detail"><div><span className="eyebrow">Featured story</span><h2>{film.names}</h2><p>{film.longDescription}</p><Link className="book-link" href={`/contact?service=${encodeURIComponent(film.label)}`}>Ask about {film.label.toLowerCase()} →</Link></div><video controls playsInline preload="metadata" poster={film.poster}><source src={film.video} type="video/mp4" /></video></section><section className="related-films"><header><span className="eyebrow">Continue exploring</span><h2>More celebrations</h2></header><div>{others.map((item) => <Link href={`/films/${item.slug}`} key={item.slug}><img src={item.poster} alt=""/><span>{item.label}</span><h3>{item.names}</h3></Link>)}</div></section></main></MarketingPageShell>;
}
