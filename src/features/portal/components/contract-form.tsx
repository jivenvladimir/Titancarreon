"use client";
import { FormEvent, useState } from "react";

export function ContractForm({ bookingId, defaultName, defaultPartnerName }: { bookingId: string; defaultName: string; defaultPartnerName?: string }) {
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); setMessage("Signing your agreement…");
    const response = await fetch("/api/portal/contract", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, signerName: data.get("signerName"), partnerSignerName: data.get("partnerSignerName") || "", accepted: data.get("accepted") === "on" }) });
    const result = await response.json() as { error?: string }; setMessage(response.ok ? "Agreement signed. Refreshing your workspace…" : result.error || "Unable to sign.");
    if (response.ok) window.location.reload();
  }
  return <form className="portal-form-card" onSubmit={submit}><div><label htmlFor="signerName">Client 1 full legal name</label><input id="signerName" name="signerName" defaultValue={defaultName} required /></div>{defaultPartnerName ? <div><label htmlFor="partnerSignerName">Client 2 full legal name</label><input id="partnerSignerName" name="partnerSignerName" defaultValue={defaultPartnerName} required /></div> : null}<label className="portal-check"><input name="accepted" type="checkbox" required /> I have reviewed the PDF contract above and agree to its terms.</label><button className="portal-primary-button" type="submit">Sign agreement</button><p className="portal-form-message">{message}</p></form>;
}
