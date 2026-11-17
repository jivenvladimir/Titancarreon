import type { Metadata } from "next";
import { BrandLogo } from "@/features/marketing/components/brand-logo";

export const metadata: Metadata = { title: "Privacy" };

export default function PrivacyPage() {
  return (
    <main className="legal-page">
      <a className="legal-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /></a>
      <section>
        <span className="eyebrow">Privacy</span>
        <h1>Your story stays yours.</h1>
        <p>We collect the contact and wedding details you choose to provide so we can respond to your inquiry, prepare your coverage, and deliver agreed services.</p>
        <h2>Information we collect</h2>
        <p>This may include your names, email address, telephone number, wedding date, venue, selected services, and information you include in your message.</p>
        <h2>How it is used</h2>
        <p>Your information is used to respond to inquiries, manage bookings, communicate about your project, and meet legal or accounting obligations. We do not sell your personal information.</p>
        <h2>Contact</h2>
        <p>For a privacy request, email <a href="mailto:hello@titancarreonfilms.com">hello@titancarreonfilms.com</a>.</p>
        <a className="button" href="/">Return home</a>
      </section>
    </main>
  );
}
