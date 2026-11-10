"use client";

import { FormEvent, useEffect, useState } from "react";
import { signInWithEmailAndPassword, signOut } from "firebase/auth";
import { getFirebaseClientAuth } from "@/shared/firebase/client";
import type { DevelopmentCredentials } from "../server/development-credentials";

function safeNextPath(value: string) {
  return value.startsWith("/admin") || value.startsWith("/portal") ? value : "/portal";
}

export function LoginForm({ nextPath, developmentCredentials }: { nextPath: string; developmentCredentials?: DevelopmentCredentials }) {
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");

  useEffect(() => {
    if (!developmentCredentials) return;
    setEmail(developmentCredentials.email);
    setPassword(developmentCredentials.password);
  }, [developmentCredentials]);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    const form = new FormData(event.currentTarget);

    try {
      const auth = await getFirebaseClientAuth();
      const credential = await signInWithEmailAndPassword(auth, String(form.get("email")), String(form.get("password")));
      const idToken = await credential.user.getIdToken();
      const response = await fetch("/api/auth/session", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ idToken }),
      });
      if (!response.ok) throw new Error("Unable to create a secure session.");
      await signOut(auth);
      window.location.assign(safeNextPath(nextPath));
    } catch (error) {
      const detail = error instanceof Error ? error.message : "Unable to sign in.";
      setMessage(detail.includes("configuration") ? "Firebase login is not configured yet. Add the values from .env.example to continue." : "The email or password could not be verified.");
    } finally {
      setPending(false);
    }
  }

  return (
    <form className="auth-form" autoComplete={developmentCredentials ? "off" : "on"} onSubmit={submit}>
      {developmentCredentials ? <p className="dev-autofill-note">Development autofill · Remove before launch</p> : null}
      <div><label htmlFor="login-email">Email</label><input id="login-email" name="email" type="email" autoComplete={developmentCredentials ? "off" : "email"} value={email} onChange={(event) => setEmail(event.target.value)} required /></div>
      <div><label htmlFor="login-password">Password</label><input id="login-password" name="password" type="password" autoComplete={developmentCredentials ? "new-password" : "current-password"} value={password} onChange={(event) => setPassword(event.target.value)} required /></div>
      <button type="submit" disabled={pending}>{pending ? "Signing in…" : "Sign in"}</button>
      <p className="auth-message" role="status">{message}</p>
    </form>
  );
}
