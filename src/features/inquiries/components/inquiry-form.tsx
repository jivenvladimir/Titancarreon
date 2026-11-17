"use client";

import { FormEvent, useEffect, useState } from "react";
import { findServiceByCode, serviceCategories } from "@/features/catalog/data/services";

function coverageForCategory(category: string) {
  return category === "Photo & Cinematography" ? "Photo + Film" : category;
}

export function InquiryForm() {
  const [status, setStatus] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [coverage, setCoverage] = useState("Not sure yet");
  const [selectedCollection, setSelectedCollection] = useState("");
  const [selectedPackageCode, setSelectedPackageCode] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = params.get("service");
    if (selected) setCoverage(selected);
    const packageCode = params.get("code") || "";
    setSelectedPackageCode(packageCode);
    const service = findServiceByCode(packageCode);
    if (service) {
      setCoverage(coverageForCategory(service.category));
      setSelectedCollection(`${service.displayName} · ${service.duration} · ${service.price}`);
      return;
    }
    const packageName = params.get("package");
    if (packageName) {
      const details = [packageName, params.get("duration"), params.get("amount")].filter(Boolean).join(" · ");
      setSelectedCollection(details);
    }
  }, []);

  function selectPackage(packageCode: string) {
    setSelectedPackageCode(packageCode);
    const service = findServiceByCode(packageCode);
    if (!service) return setSelectedCollection("");
    setCoverage(coverageForCategory(service.category));
    setSelectedCollection(`${service.displayName} · ${service.duration} · ${service.price}`);
  }

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("Sending your inquiry…");
    setSubmitting(true);
    try {
      const response = await fetch("/api/booking-requests", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
        source: "contact_form", names: data.get("names"), email: data.get("email"), phone: data.get("phone"), date: data.get("date"), location: data.get("location"), coverage: data.get("coverage"), collection: selectedCollection, packageCode: selectedPackageCode, story: data.get("story"),
      }) });
      const result = await response.json() as { reference?: string; error?: string; field?: string };
      if (!response.ok) {
        setStatus(result.error || "We could not send your inquiry. Please try again.");
        if (result.field) form.querySelector<HTMLElement>(`[name="${result.field}"]`)?.focus();
        return;
      }
      form.reset();
      setCoverage("Not sure yet");
      setSelectedCollection("");
      setSelectedPackageCode("");
      setStatus(`Thank you — booking request ${result.reference} is with our studio.`);
    } catch {
      setStatus("We could not reach the studio. Check your connection and try again.");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <form className="inquiry-form scroll-reveal" onSubmit={submitInquiry}>
      {selectedCollection ? <p className="selected-collection"><span>Selected collection</span>{selectedCollection}</p> : null}
      <div className="field-row">
        <div className="field"><label htmlFor="names">Your names</label><input id="names" name="names" required minLength={2} autoComplete="name" placeholder="Alex & Sam" /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></div>
      </div>
      <div className="field-row">
        <div className="field"><label htmlFor="phone">Mobile number</label><input id="phone" name="phone" type="tel" required minLength={7} maxLength={30} autoComplete="tel" inputMode="tel" placeholder="+61 4XX XXX XXX" /></div>
        <div className="field"><label htmlFor="date">Wedding date <span>Optional</span></label><input id="date" name="date" type="date" /></div>
      </div>
      <div className="field-row">
        <div className="field"><label htmlFor="location">Venue or location <span>Optional</span></label><input id="location" name="location" placeholder="Sydney, NSW" /></div>
        <div className="field">
          <label htmlFor="coverage">Coverage</label>
          <select id="coverage" name="coverage" value={coverage} onChange={(event) => setCoverage(event.target.value)}>
            <option>Photography</option><option>Cinematography</option><option>Photo + Film</option><option>Extended Cultural Wedding</option><option>Not sure yet</option>
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor="packageCode">Service package</label>
        <select id="packageCode" name="packageCode" value={selectedPackageCode} onChange={(event) => selectPackage(event.target.value)}>
          <option value="">Not sure yet / custom collection</option>
          {serviceCategories.map((category) => <optgroup label={category.label} key={category.label}>{category.services.map((service) => <option value={service.code} key={service.code}>{service.name} · {service.duration} · {service.price}</option>)}</optgroup>)}
        </select>
      </div>
      <div className="field"><label htmlFor="story">What should the story feel like? <span>Optional</span></label><textarea id="story" name="story" placeholder="Tell us what you want to remember..." /></div>
      <button className="submit" type="submit" disabled={submitting}>{submitting ? "Sending…" : "Send inquiry →"}</button>
      <p className="status" role="status">{status}</p>
    </form>
  );
}
