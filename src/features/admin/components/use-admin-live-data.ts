"use client";

import { useEffect, useState } from "react";
import { signInWithCustomToken } from "firebase/auth";
import { collection, onSnapshot, query, where, type DocumentData } from "firebase/firestore";
import { FIREBASE_PUBLIC_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseClientAuth, getFirebaseClientDb } from "@/shared/firebase/client";
import type { AdminData, AdminView } from "./admin-console";

type Row = Record<string, unknown>;
type CollectionName = keyof AdminData;
export type LiveStatus = "connecting" | "live" | "unavailable";

const collectionsByView: Record<AdminView, CollectionName[]> = {
  dashboard: ["bookingRequests", "clients", "clientInvites", "bookings", "projects", "payments", "notifications", "emailDeliveries", "galleries", "availability"],
  inquiries: ["inquiries"],
  bookings: ["bookingRequests", "clientInvites", "contracts", "questionnaires", "payments"],
  access: ["clients", "clientInvites", "emailDeliveries"],
  projects: ["clients", "projects", "contracts", "questionnaires", "payments", "galleries"],
  calendar: ["bookings", "bookingRequests", "availability"],
  payments: ["payments", "paymentMethods", "paymentProofs"],
  delivery: ["clients", "galleries", "galleryItems"],
};

function serializable(value: unknown): unknown {
  if (value && typeof value === "object" && "toDate" in value && typeof value.toDate === "function") return value.toDate().toISOString();
  if (Array.isArray(value)) return value.map(serializable);
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, serializable(entry)]));
  return value;
}

export function useAdminLiveData(view: AdminView, update: (name: CollectionName, rows: Row[]) => void) {
  const [status, setStatus] = useState<LiveStatus>("connecting");

  useEffect(() => {
    let active = true;
    const unsubscribers: Array<() => void> = [];

    async function subscribe() {
      try {
        const auth = await getFirebaseClientAuth();
        if (!auth.currentUser) {
          const response = await fetch("/api/auth/firebase-token", { cache: "no-store" });
          const result = await response.json() as { token?: string; error?: string };
          if (!response.ok || !result.token) throw new Error(result.error || "Unable to authorize live updates.");
          await signInWithCustomToken(auth, result.token);
        }
        if (!active) return;
        const db = getFirebaseClientDb();
        for (const name of collectionsByView[view]) {
          const liveQuery = query(collection(db, name), where("studioId", "==", FIREBASE_PUBLIC_STUDIO_ID));
          unsubscribers.push(onSnapshot(liveQuery, snapshot => {
            if (!active) return;
            const rows = snapshot.docs.map(document => serializable({ id: document.id, ...document.data() as DocumentData }) as Row);
            update(name, rows);
            setStatus("live");
          }, () => { if (active) setStatus("unavailable"); }));
        }
      } catch {
        if (active) setStatus("unavailable");
      }
    }

    void subscribe();
    return () => { active = false; unsubscribers.forEach(unsubscribe => unsubscribe()); };
  }, [view, update]);

  return status;
}
