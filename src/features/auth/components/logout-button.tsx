"use client";

import { useState } from "react";

export function LogoutButton() {
  const [pending, setPending] = useState(false);

  return <button className="shell-logout" type="button" disabled={pending} onClick={async () => {
    setPending(true);
    await fetch("/api/auth/logout", { method: "POST" });
    window.location.assign("/login");
  }}>{pending ? "Signing out…" : "Sign out"}</button>;
}
