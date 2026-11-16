"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithCustomToken } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { getFirebaseClientAuth, getFirebaseClientDb } from "@/shared/firebase/client";

const liveCollections = ["bookings", "projects", "payments", "paymentProofs", "questionnaires", "contracts", "notifications", "galleries", "galleryItems"];

export function PortalLiveRefresh({ clientId }: { clientId: string }) {
  const router = useRouter();

  useEffect(() => {
    let active = true, timer: ReturnType<typeof setTimeout> | null = null;
    const initialized = new Set<string>();
    const unsubscribers: Array<() => void> = [];

    async function subscribe() {
      try {
        const auth = await getFirebaseClientAuth();
        if (!auth.currentUser) {
          const response = await fetch("/api/auth/firebase-token", { cache: "no-store" });
          const result = await response.json() as { token?: string };
          if (!response.ok || !result.token) return;
          await signInWithCustomToken(auth, result.token);
        }
        if (!active) return;
        const db = getFirebaseClientDb();
        for (const name of liveCollections) {
          unsubscribers.push(onSnapshot(query(collection(db, name), where("clientId", "==", clientId)), () => {
            if (!active) return;
            if (!initialized.has(name)) { initialized.add(name); return; }
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => router.refresh(), 250);
          }));
        }
      } catch {
        // Server-rendered data remains the safe fallback when live updates are unavailable.
      }
    }

    void subscribe();
    return () => { active = false; if (timer) clearTimeout(timer); unsubscribers.forEach(unsubscribe => unsubscribe()); };
  }, [clientId, router]);

  return null;
}
