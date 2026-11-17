"use client";

import { FormEvent, useState } from "react";
import { serviceCategories } from "@/features/catalog/data/services";
import { persistAdminToast, showAdminToast } from "./admin-toast";

export function BookingRequestEditor({ request }: { request: Record<string, unknown> }) {
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setMessage("Saving booking details…"); showAdminToast("Saving booking details…", "info");
    try {
      const response = await fetch("/api/admin/operations", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ operation: "bookingRequestComplete", id: request.id, ...Object.fromEntries(new FormData(event.currentTarget)) }) });
      const result = await response.json() as { error?: string };
      if (!response.ok) { const error = result.error || "Unable to complete this request."; setMessage(error); showAdminToast(error, "error"); return; }
      setMessage("Booking details completed. This request is ready for review.");
      persistAdminToast("Booking details completed and ready for review."); window.location.reload();
    } catch { const error = "The studio could not be reached. Please try again."; setMessage(error); showAdminToast(error, "error"); }
    finally { setSaving(false); }
  }

  return <section className="admin-detail-editor"><header><span>Required before approval</span><h2>Complete booking details</h2></header><form onSubmit={submit}><label>Your client<input name="primaryName" required defaultValue={String(request.primaryName || "")} /></label><label>Partner / co-client<input name="partnerName" defaultValue={String(request.partnerName || "")} /></label><label>Email<input name="email" type="email" required autoComplete="email" defaultValue={String(request.email || "")} /></label><label>Mobile number<input name="phone" type="tel" required minLength={7} maxLength={30} autoComplete="tel" inputMode="tel" defaultValue={String(request.phone || "")} /></label><label>Event date<input name="eventDate" type="date" required defaultValue={String(request.eventDate || "")} /></label><label>Venue<input name="venue" required defaultValue={String(request.venue || "")} /></label><label>Location<input name="location" required defaultValue={String(request.location || "")} /></label><label>Collection<select name="packageCode" required defaultValue={String(request.packageCode || "")}><option value="">Choose collection</option>{serviceCategories.map(category => <optgroup label={category.label} key={category.label}>{category.services.map(service => <option value={service.code} key={service.code}>{service.name} · {service.duration} · {service.price}</option>)}</optgroup>)}</select></label><label className="wide">Notes<textarea name="message" defaultValue={String(request.message || "")} /></label><button disabled={saving}>{saving ? "Saving…" : "Complete request"}</button><p role="status">{message}</p></form></section>;
}
