"use client";

import { FormEvent, useState } from "react";

export function ActivationForm({ token }: { token: string }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("Creating your secure portal access…");
    try {
      const response = await fetch("/api/auth/activate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, password: form.get("password"), confirmation: form.get("confirmation") }) });
      const result = await response.json() as { error?: string; redirect?: string };
      if (!response.ok) return setMessage(result.error || "Unable to activate your account.");
      setMessage("Your portal is ready. Opening your workspace…");
      window.location.assign(result.redirect || "/portal");
    } catch {
      setMessage("The secure portal could not be reached. Check your connection and try again.");
    } finally {
      setPending(false);
    }
  }

  return <form className="auth-form" onSubmit={submit}><div><label htmlFor="password">Create password</label><input id="password" name="password" type="password" minLength={10} maxLength={128} autoComplete="new-password" required /><small>Use at least 10 characters with uppercase, lowercase, a number, and a symbol.</small></div><div><label htmlFor="confirmation">Confirm password</label><input id="confirmation" name="confirmation" type="password" minLength={10} maxLength={128} autoComplete="new-password" required /></div><button disabled={pending}>{pending ? "Opening portal…" : "Activate client portal"}</button><p className="auth-message" role="status">{message}</p></form>;
}
