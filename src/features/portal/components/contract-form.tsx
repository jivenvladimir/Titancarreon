"use client";
import { FormEvent, useState } from "react";

export function ContractForm({ bookingId, defaultName }: { bookingId: string; defaultName: string }) {
  const [message, setMessage] = useState("");
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); const form = event.currentTarget; const data = new FormData(form); setMessage("Signing your agreement…");
    const response = await fetch("/api/portal/contract", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ bookingId, signerName: data.get("signerName"), accepted: data.get("accepted") === "on" }) });
    const result = await response.json() as { error?: string }; setMessage(response.ok ? "Agreement signed. Refreshing your workspace…" : result.error || "Unable to sign.");
    if (response.ok) window.location.reload();
  }
  return <form className="portal-form-card" onSubmit={submit}><label htmlFor="signerName">Full legal name</label><input id="signerName" name="signerName" defaultValue={defaultName} required/><label className="portal-check"><input name="accepted" type="checkbox" required/> I have read and agree to the terms above.</label><button className="portal-primary-button" type="submit">Sign agreement</button><p className="portal-form-message">{message}</p></form>;
}
