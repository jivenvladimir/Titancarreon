export type Service = {
  name: string;
  duration: string;
  price: string;
  description: string;
};

export type ServiceCategory = {
  label: string;
  services: Service[];
};

export const serviceCategories: ServiceCategory[] = [
  {
    label: "Photography",
    services: [
      { name: "Essential", duration: "4 hr", price: "$99 AUD", description: "Special moments captured with elegance for intimate celebrations." },
      { name: "Classic", duration: "9 hr", price: "$699 AUD", description: "Editorial portraits and candid moments across the essential chapters of the day." },
      { name: "Heirloom", duration: "12 hr", price: "$299 AUD", description: "Timeless portraits and elegant storytelling with a warm, natural touch." },
    ],
  },
  {
    label: "Cinematography",
    services: [
      { name: "Essential", duration: "4 hr", price: "$99 AUD", description: "Cinematic storytelling for intimate weddings and events." },
      { name: "Classic", duration: "9 hr", price: "$99 AUD", description: "Full-day storytelling shaped with warmth and intention." },
      { name: "Heirloom", duration: "12 hr", price: "$99 AUD", description: "A legacy film preserved with quiet luxury." },
    ],
  },
  {
    label: "Photo + Film",
    services: [
      { name: "Essential", duration: "5 hr", price: "$169 AUD", description: "A considered blend of guided artistry and honest emotion." },
      { name: "Classic", duration: "8 hr", price: "$289 AUD", description: "Timeless photography and cinematography in one refined collection." },
      { name: "Heirloom", duration: "10 hr", price: "$699 AUD", description: "A cinematic heirloom crafted to be treasured for generations." },
    ],
  },
  {
    label: "Cultural Weddings",
    services: [
      { name: "Heirloom + SDE", duration: "12 hr", price: "$333 AUD", description: "Extended coverage with a same-day edit for a cinematic celebration." },
      { name: "Legacy Collection", duration: "12 hr", price: "$399 AUD", description: "Crafted for cultural weddings with depth, meaning, and intention." },
      { name: "Dynasty Collection", duration: "12 hr", price: "$599 AUD", description: "An unlimited, ultra-premium luxury wedding experience." },
    ],
  },
];
