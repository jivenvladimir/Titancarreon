import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  reactStrictMode: true,
  async redirects() {
    return [
      { source: "/index.html", destination: "/", permanent: true },
      { source: "/design-4-hybrid.html", destination: "/", permanent: true },
      { source: "/gallery.html", destination: "/#work", permanent: true },
      { source: "/services.html", destination: "/#services", permanent: true },
      { source: "/contact.html", destination: "/#inquire", permanent: true },
      { source: "/privacy-policy.html", destination: "/privacy", permanent: true },
    ];
  },
};

export default nextConfig;
