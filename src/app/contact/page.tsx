import type { Metadata } from "next";
import { InquiryForm } from "@/features/inquiries/components/inquiry-form";
import { MarketingPageShell } from "@/features/marketing/components/marketing-page-shell";

export const metadata: Metadata = { title: "Contact", description: "Contact Titan Carreon Productions about wedding, birthday, debut, and proposal coverage." };

export default function ContactPage() {
  return (
    <MarketingPageShell>
      <main className="marketing-page contact-page">
        <header className="contact-intro">
          <div><span className="eyebrow">Begin your story</span><h1>Let’s make<br /><em>it personal.</em></h1></div>
          <div className="contact-intro-note"><span>Now accepting</span><strong>2026–2027 celebrations</strong><p>Share the date, venue, and feeling you want to remember. We’ll reply with availability and the best-fit collection.</p></div>
        </header>

        <section className="dedicated-contact">
          <div className="contact-studio-copy"><span className="eyebrow">Studio details</span><h2>A direct line<br />to the studio.</h2><p>Your inquiry is saved directly to our system so it can move from first reply through booking and delivery.</p><ol><li><span>01</span>Send the essentials</li><li><span>02</span>Receive availability</li><li><span>03</span>Shape your collection</li></ol><address><a href="mailto:hello@titancarreonfilms.com">hello@titancarreonfilms.com</a><a href="tel:+61417695935">+61 417 695 935</a><span>Austral, NSW · Available for travel</span></address></div>
          <div className="contact-form-wrap"><span className="contact-form-kicker">Private inquiry · Usually answered within 1–2 business days</span><InquiryForm /></div>
        </section>
      </main>
    </MarketingPageShell>
  );
}
