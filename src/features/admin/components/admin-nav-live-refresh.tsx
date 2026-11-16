"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { signInWithCustomToken } from "firebase/auth";
import { collection, onSnapshot, query, where } from "firebase/firestore";
import { FIREBASE_PUBLIC_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseClientAuth, getFirebaseClientDb } from "@/shared/firebase/client";

const badgeCollections = ["bookingRequests", "clientInvites", "payments"];

export function AdminNavLiveRefresh() {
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
        for (const name of badgeCollections) {
          unsubscribers.push(onSnapshot(query(collection(db, name), where("studioId", "==", FIREBASE_PUBLIC_STUDIO_ID)), () => {
            if (!active) return;
            if (!initialized.has(name)) { initialized.add(name); return; }
            if (timer) clearTimeout(timer);
            timer = setTimeout(() => router.refresh(), 250);
          }));
        }
      } catch {
        // Server-rendered badge counts remain available when live updates are unavailable.
      }
    }

    void subscribe();
    return () => { active = false; if (timer) clearTimeout(timer); unsubscribers.forEach(unsubscribe => unsubscribe()); };
  }, [router]);

  return null;
}
