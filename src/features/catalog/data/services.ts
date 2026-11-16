export type Service = {
  code: string;
  name: string;
  duration: string;
  priceAmount: number;
  price: string;
  description: string;
  image: string;
  imageAlt: string;
};

export type ServiceCategory = {
  label: string;
  services: Service[];
};

export const serviceCategories: ServiceCategory[] = [
  {
    label: "Photography",
    services: [
      { code: "photography-essential", name: "Essential", duration: "4 hr", priceAmount: 799, price: "$799 AUD", description: "Special moments captured with elegance for any event.", image: "/photos/portfolio-2026/portfolio-05.jpg", imageAlt: "Natural-light portrait in a garden" },
      { code: "photography-classic", name: "Classic", duration: "9 hr", priceAmount: 1699, price: "$1,699 AUD", description: "Portraits and candid moments captured throughout your perfect day.", image: "/photos/portfolio-2026/portfolio-08.jpg", imageAlt: "Couple sharing a quiet moment by Sydney Harbour" },
      { code: "photography-heirloom", name: "Heirloom", duration: "12 hr", priceAmount: 2299, price: "$2,299 AUD", description: "Timeless portraits and elegant storytelling with a warm, natural touch.", image: "/photos/drive-curated/drive-wedding-07.jpg", imageAlt: "Wedding couple above the coastline at sunset" },
    ],
  },
  {
    label: "Cinematography",
    services: [
      { code: "cinematography-essential", name: "Essential", duration: "4 hr", priceAmount: 899, price: "$899 AUD", description: "Cinematic storytelling for any event.", image: "/photos/drive-curated/drive-wedding-01.jpg", imageAlt: "Wedding reception illuminated for an evening celebration" },
      { code: "cinematography-classic", name: "Classic", duration: "9 hr", priceAmount: 1999, price: "$1,999 AUD", description: "Full-day storytelling with warmth and intention.", image: "/photos/drive-curated/drive-wedding-12.jpg", imageAlt: "Newlyweds cutting their wedding cake" },
      { code: "cinematography-heirloom", name: "Heirloom", duration: "12 hr", priceAmount: 2799, price: "$2,799 AUD", description: "Crafted as a legacy, preserved with quiet luxury.", image: "/photos/drive-curated/drive-wedding-10.jpg", imageAlt: "Newlyweds in a cinematic night portrait" },
    ],
  },
  {
    label: "Photo & Cinematography",
    services: [
      { code: "photo-cinema-essential", name: "Essential", duration: "5 hr", priceAmount: 1699, price: "$1,699 AUD", description: "The perfect blend of guided artistry and honest emotion.", image: "/photos/portfolio-2026/portfolio-14.jpg", imageAlt: "Wedding couple running hand in hand through the city" },
      { code: "photo-cinema-classic", name: "Classic", duration: "8 hr", priceAmount: 2899, price: "$2,899 AUD", description: "Timeless storytelling in its most refined form.", image: "/photos/portfolio-2026/portfolio-10.jpg", imageAlt: "Couple walking together through an autumn garden" },
      { code: "photo-cinema-heirloom", name: "Heirloom", duration: "10 hr", priceAmount: 3699, price: "$3,699 AUD", description: "A cinematic heirloom built to be treasured for generations.", image: "/photos/drive-curated/drive-wedding-11.jpg", imageAlt: "Editorial night portrait of a newly married couple" },
    ],
  },
  {
    label: "Extended Cultural Weddings",
    services: [
      { code: "cultural-heirloom-sde", name: "Heirloom + SDE", duration: "12 hr", priceAmount: 4999, price: "$4,999 AUD", description: "A cinematic heirloom built to be treasured for generations.", image: "/photos/drive-curated/drive-wedding-04.jpg", imageAlt: "Wedding reception tables beneath a floral canopy" },
      { code: "cultural-legacy", name: "Legacy Collection", duration: "12 hr", priceAmount: 6399, price: "$6,399 AUD", description: "Crafted for cultural weddings with depth, meaning, and intention.", image: "/photos/drive-curated/drive-wedding-06.jpg", imageAlt: "Long wedding tables with lush green floral styling" },
      { code: "cultural-dynasty", name: "Dynasty Collection", duration: "12 hr", priceAmount: 6599, price: "$6,599 AUD", description: "An ultra-premium, unlimited luxury wedding experience.", image: "/photos/drive-curated/drive-wedding-03.jpg", imageAlt: "Architectural view of an elegant floral wedding reception" },
    ],
  },
];

export type ServiceSelection = Service & { category: string; displayName: string };

export const serviceSelections: ServiceSelection[] = serviceCategories.flatMap((category) =>
  category.services.map((service) => ({ ...service, category: category.label, displayName: `${service.name} — ${category.label}` })),
);

export function findServiceByCode(code: string) {
  return serviceSelections.find((service) => service.code === code) ?? null;
}

export function findLegacyService(packageName: string, coverage?: string) {
  const normalized = `${packageName} ${coverage ?? ""}`.toLowerCase();
  return serviceSelections.find((service) => {
    const aliases = service.category === "Photo & Cinematography" ? ["photo & cinematography", "photo + film", "photo and film"] : [service.category.toLowerCase()];
    return normalized.includes(service.name.toLowerCase()) && aliases.some((alias) => normalized.includes(alias));
  }) ?? null;
}
