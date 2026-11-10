"use client";

import { FormEvent, useEffect, useState } from "react";

export function InquiryForm() {
  const [status, setStatus] = useState("");
  const [coverage, setCoverage] = useState("Not sure yet");
  const [selectedCollection, setSelectedCollection] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const selected = params.get("service");
    if (selected) setCoverage(selected);
    const packageName = params.get("package");
    if (packageName) {
      const details = [packageName, params.get("duration"), params.get("amount")].filter(Boolean).join(" · ");
      setSelectedCollection(details);
    }
  }, []);

  async function submitInquiry(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setStatus("Sending your inquiry…");
    const response = await fetch("/api/inquiries", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({
      names: data.get("names"), email: data.get("email"), date: data.get("date"), location: data.get("location"), coverage: data.get("coverage"), collection: selectedCollection, story: data.get("story"),
    }) });
    const result = await response.json() as { reference?: string; error?: string };
    if (!response.ok) { setStatus(result.error || "We could not send your inquiry. Please try again."); return; }
    event.currentTarget.reset();
    setCoverage("Not sure yet");
    setStatus(`Thank you — your inquiry ${result.reference} is with our studio.`);
  }

  return (
    <form className="inquiry-form scroll-reveal" onSubmit={submitInquiry}>
      {selectedCollection ? <p className="selected-collection"><span>Selected collection</span>{selectedCollection}</p> : null}
      <div className="field-row">
        <div className="field"><label htmlFor="names">Your names</label><input id="names" name="names" required autoComplete="name" placeholder="Alex & Sam" /></div>
        <div className="field"><label htmlFor="email">Email</label><input id="email" name="email" type="email" required autoComplete="email" placeholder="you@example.com" /></div>
      </div>
      <div className="field-row">
        <div className="field"><label htmlFor="date">Wedding date</label><input id="date" name="date" type="date" required /></div>
        <div className="field"><label htmlFor="location">Venue or location</label><input id="location" name="location" required placeholder="Sydney, NSW" /></div>
      </div>
      <div className="field">
        <label htmlFor="coverage">Coverage</label>
        <select id="coverage" name="coverage" value={coverage} onChange={(event) => setCoverage(event.target.value)}>
          <option>Photography</option><option>Cinematography</option><option>Photo + Film</option><option>Extended Cultural Wedding</option><option>Not sure yet</option>
        </select>
      </div>
      <div className="field"><label htmlFor="story">What should the story feel like?</label><textarea id="story" name="story" required placeholder="Tell us what you want to remember..." /></div>
      <button className="submit" type="submit">Send inquiry →</button>
      <p className="status" role="status">{status}</p>
    </form>
  );
}
