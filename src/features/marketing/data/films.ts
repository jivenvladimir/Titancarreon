export type FilmCategory = {
  slug: "weddings" | "birthdays" | "proposals";
  label: string;
  title: string;
  names: string;
  description: string;
  longDescription: string;
  video: string;
  poster: string;
};

export const filmCategories: FilmCategory[] = [
  {
    slug: "weddings",
    label: "Wedding films",
    title: "Cinematic vows, honestly remembered.",
    names: "Steve + Maggy",
    description: "Architectural portraits, honest movement, and the quiet confidence of a city wedding.",
    longDescription: "We shape the atmosphere, anticipation, and unscripted gestures of the day into a film that feels personal now and enduring years from now.",
    video: "/videos/web/wedding-steve-maggy.mp4",
    poster: "/videos/web/wedding-steve-maggy.jpg",
  },
  {
    slug: "birthdays",
    label: "Birthdays + debuts",
    title: "Milestones with an editorial soul.",
    names: "Ella",
    description: "A warm debut portrait with a composed, personal, and atmospheric point of view.",
    longDescription: "From quiet portrait sessions to the energy of the celebration, milestone stories receive the same cinematic attention as our wedding films.",
    video: "/videos/web/birthday-ella.mp4",
    poster: "/videos/web/birthday-ella.jpg",
  },
  {
    slug: "proposals",
    label: "Proposal films",
    title: "The surprise before the answer.",
    names: "Drew + Mimi",
    description: "A Sydney story that builds naturally toward one unrepeatable answer.",
    longDescription: "We plan discreetly, capture the anticipation without revealing the surprise, and preserve the moments immediately after the question is asked.",
    video: "/videos/web/proposal-drew-mimi.mp4",
    poster: "/videos/web/proposal-drew-mimi.jpg",
  },
];

export function getFilmCategory(slug: string) {
  return filmCategories.find((category) => category.slug === slug);
}
