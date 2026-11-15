"use client";

import { FormEvent, useState } from "react";

export function BookingRequestForm() {
  const [dateStatus, setDateStatus] = useState("");
  const [status, setStatus] = useState("");
  const [available, setAvailable] = useState(false);

  async function checkDate(date: string) {
    setAvailable(false);
    if (!date) return setDateStatus("");
    setDateStatus("Checking the studio calendar…");
    const response = await fetch(`/api/availability?from=${date}&to=${date}`);
    const data = await response.json() as { unavailable?: { date: string }[]; error?: string };
    if (!response.ok) return setDateStatus(data.error || "Unable to check this date.");
    const isAvailable = !data.unavailable?.some((entry) => entry.date === date);
    setAvailable(isAvailable);
    setDateStatus(isAvailable ? "This date is currently available." : "This date is already held. Send an inquiry for alternatives.");
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form));
    setStatus("Reserving your date while we create the request…");
    const response = await fetch("/api/booking-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(data) });
    const result = await response.json() as { reference?: string; error?: string };
    if (!response.ok) return setStatus(result.error || "Unable to submit your request.");
    form.reset(); setAvailable(false); setDateStatus("");
    setStatus(`Request ${result.reference} received. Your date is held for 72 hours while the studio reviews it.`);
  }

  return <form className="booking-request-form" onSubmit={submit}>
    <div className="booking-field"><label htmlFor="eventDate">Wedding date</label><input id="eventDate" name="eventDate" type="date" required onChange={(event) => void checkDate(event.target.value)} /><p className={available ? "date-status available" : "date-status"}>{dateStatus}</p></div>
    <div className="booking-grid"><div className="booking-field"><label htmlFor="primaryName">Your name</label><input id="primaryName" name="primaryName" required /></div><div className="booking-field"><label htmlFor="partnerName">Partner&apos;s name</label><input id="partnerName" name="partnerName" required /></div></div>
    <div className="booking-grid"><div className="booking-field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required /></div><div className="booking-field"><label htmlFor="phone">Phone</label><input id="phone" name="phone" type="tel" required /></div></div>
    <div className="booking-grid"><div className="booking-field"><label htmlFor="venue">Venue</label><input id="venue" name="venue" required /></div><div className="booking-field"><label htmlFor="location">Location</label><input id="location" name="location" required /></div></div>
    <div className="booking-grid"><div className="booking-field"><label htmlFor="packageName">Collection</label><select id="packageName" name="packageName" defaultValue="Heirloom — Photo & Cinematography"><optgroup label="Photography"><option>Essential — Photography</option><option>Classic — Photography</option><option>Heirloom — Photography</option></optgroup><optgroup label="Cinematography"><option>Essential — Cinematography</option><option>Classic — Cinematography</option><option>Heirloom — Cinematography</option></optgroup><optgroup label="Photo & Cinematography"><option>Essential — Photo & Cinematography</option><option>Classic — Photo & Cinematography</option><option>Heirloom — Photo & Cinematography</option></optgroup><optgroup label="Extended Cultural Weddings"><option>Heirloom + SDE</option><option>Legacy Collection</option><option>Dynasty Collection</option></optgroup><option>Custom collection</option></select></div><div className="booking-field"><label htmlFor="coverage">Coverage</label><select id="coverage" name="coverage" defaultValue="10 hours"><option>4 hours</option><option>5 hours</option><option>8 hours</option><option>9 hours</option><option>10 hours</option><option>12 hours</option><option>Multi-day</option></select></div></div>
    <div className="booking-field"><label htmlFor="message">Anything we should know?</label><textarea id="message" name="message" /></div>
    <button className="submit" type="submit" disabled={!available}>Request this date →</button><p className="booking-submit-status" role="status">{status}</p>
  </form>;
}
