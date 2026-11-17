"use client";

import { FormEvent, useState } from "react";
import { createUserWithEmailAndPassword, signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirebaseClientAuth } from "@/shared/firebase/client";

function firebaseCode(error: unknown) {
  if (!error || typeof error !== "object" || !("code" in error)) return "";
  return String(error.code);
}

export function ActivationForm({ token, email }: { token: string; email: string }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = new FormData(event.currentTarget);
    setPending(true);
    setMessage("Creating your secure portal access…");
    try {
      const password = String(form.get("password"));
      const confirmation = String(form.get("confirmation"));
      if (password !== confirmation) return setMessage("Passwords do not match.");

      const auth = await getFirebaseClientAuth();
      let credential;
      try {
        credential = await createUserWithEmailAndPassword(auth, email, password);
      } catch (error) {
        if (firebaseCode(error) !== "auth/email-already-in-use") throw error;
        credential = await signInWithEmailAndPassword(auth, email, password);
      }
      const idToken = await credential.user.getIdToken();
      const response = await fetch("/api/auth/activate", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ token, idToken }) });
      const result = await response.json() as { error?: string; redirect?: string };
      if (!response.ok) {
        await signOut(auth);
        return setMessage(result.error || "Unable to activate your account.");
      }
      await signOut(auth);
      setMessage("Your portal is ready. Opening your workspace…");
      window.location.assign(result.redirect || "/portal");
    } catch (error) {
      const code = firebaseCode(error);
      setMessage(code === "auth/weak-password"
        ? "Choose a stronger password with at least 10 characters."
        : code === "auth/invalid-credential"
          ? "An account already exists for this invitation. Use its current password or ask the studio to resend access."
          : "The secure portal could not create your account. Please try again or contact the studio.");
    } finally {
      setPending(false);
    }
  }

  return <form className="auth-form" onSubmit={submit}><p className="auth-invite-email">Activating access for <strong>{email}</strong></p><div><label htmlFor="password">Create password</label><input id="password" name="password" type="password" minLength={10} maxLength={128} autoComplete="new-password" required /><small>Use at least 10 characters with uppercase, lowercase, a number, and a symbol.</small></div><div><label htmlFor="confirmation">Confirm password</label><input id="confirmation" name="confirmation" type="password" minLength={10} maxLength={128} autoComplete="new-password" required /></div><button disabled={pending}>{pending ? "Opening portal…" : "Activate client portal"}</button><p className="auth-message" role="status">{message}</p></form>;
}
