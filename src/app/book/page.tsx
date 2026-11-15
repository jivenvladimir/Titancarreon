import { BookingRequestForm } from "@/features/booking/components/booking-request-form";
import { BrandLogo } from "@/features/marketing/components/brand-logo";
import "./booking.css";

export default function BookPage() {
  return <main className="booking-page"><a className="booking-brand" href="/" aria-label="Titan Carreon Photography home"><BrandLogo /></a><section><div className="booking-copy"><span>Online booking request</span><h1>Reserve the beginning of your story.</h1><p>See whether your date is open, send the essential details, and we&apos;ll hold the date for 72 hours while the studio reviews your request.</p><ol><li><b>01</b> Check your date</li><li><b>02</b> Submit the details</li><li><b>03</b> Review, contract, and payment</li></ol></div><BookingRequestForm /></section></main>;
}
