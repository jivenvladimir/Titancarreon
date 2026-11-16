"use client";

import { useEffect, useState } from "react";
import type { AdminToastDetail } from "./admin-toast";

export function AdminToastHost() {
  const [toast, setToast] = useState<AdminToastDetail | null>(null);

  useEffect(() => {
    const saved = sessionStorage.getItem("admin:toast");
    if (saved) {
      sessionStorage.removeItem("admin:toast");
      try { setToast(JSON.parse(saved) as AdminToastDetail); } catch { /* Ignore stale browser data. */ }
    }
    const show = (event: Event) => setToast((event as CustomEvent<AdminToastDetail>).detail);
    window.addEventListener("admin:toast", show);
    return () => window.removeEventListener("admin:toast", show);
  }, []);

  useEffect(() => {
    if (!toast || toast.type === "info") return;
    const timer = window.setTimeout(() => setToast(null), toast.type === "error" ? 6500 : 4200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  if (!toast) return null;
  return <div className={`admin-global-toast ${toast.type || "info"}`} role={toast.type === "error" ? "alert" : "status"} aria-live={toast.type === "error" ? "assertive" : "polite"}><span aria-hidden="true">{toast.type === "success" ? "✓" : toast.type === "error" ? "!" : "·"}</span><p>{toast.message}</p><button type="button" onClick={() => setToast(null)} aria-label="Dismiss notification">×</button></div>;
}
