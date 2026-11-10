import type { Metadata } from "next";
import { RouteScrollReset } from "@/features/marketing/components/route-scroll-reset";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL("https://www.titancarreon.com"),
  title: {
    default: "Titan Carreon Productions | Wedding Films & Photography",
    template: "%s | Titan Carreon Productions",
  },
  description:
    "Cinematic wedding films and photography shaped with warmth, intention, and a clear path from first look to inquiry.",
  openGraph: {
    title: "Titan Carreon Productions",
    description: "Cinematic wedding films and photography for stories made to be felt.",
    type: "website",
  },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en">
      <body>
        <RouteScrollReset />
        {children}
      </body>
    </html>
  );
}
