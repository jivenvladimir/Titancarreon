"use client";

import { FormEvent, useState } from "react";
import type { ClientRecord } from "../domain/models";

export function ProfileForm({ client }: { client: ClientRecord }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setPending(true); setMessage("");
    const form = new FormData(event.currentTarget);
    try {
      const response = await fetch("/api/portal/profile", { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(Object.fromEntries(form)) });
      const body = await response.json();
      if (!response.ok) throw new Error(body.error || "Unable to update your profile.");
      setMessage("Contact details updated.");
    } catch (error) { setMessage(error instanceof Error ? error.message : "Unable to update your profile."); }
    finally { setPending(false); }
  }
  return <form className="portal-profile-form" onSubmit={save}><div className="portal-form-grid"><label><span>Name</span><input name="primaryName" defaultValue={client.primaryName} required /></label><label><span>Partner</span><input name="partnerName" defaultValue={client.partnerName} required /></label><label><span>Email</span><input name="email" type="email" defaultValue={client.email} required /></label><label><span>Phone</span><input name="phone" type="tel" defaultValue={client.phone} required /></label><label><span>Notifications</span><select name="notificationPreference" defaultValue={client.notificationPreference}><option value="email_and_portal">Email and portal</option><option value="email">Email only</option><option value="portal">Portal only</option></select></label></div><div className="portal-form-actions"><button className="portal-primary-action" type="submit" disabled={pending}>{pending ? "Saving…" : "Save"}</button><p role="status">{message}</p></div></form>;
}
