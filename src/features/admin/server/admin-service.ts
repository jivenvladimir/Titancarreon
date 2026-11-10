import "server-only";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { requireStudioRole } from "@/features/auth/server/session";

function value(input: unknown): unknown {
  if (input && typeof input === "object" && "toDate" in input && typeof input.toDate === "function") return input.toDate().toISOString();
  if (Array.isArray(input)) return input.map(value);
  if (input && typeof input === "object") return Object.fromEntries(Object.entries(input).map(([key, entry]) => [key, value(entry)]));
  return input;
}

export async function getAdminData() {
  await requireStudioRole("/admin", ["owner", "admin", "team"]);
  const db = await getFirebaseAdminDb();
  const collections = ["inquiries", "bookingRequests", "clients", "clientInvites", "bookings", "projects", "payments", "galleries", "galleryItems", "availability"] as const;
  const snapshots = await Promise.all(collections.map((name) => db.collection(name).where("studioId", "==", FIREBASE_STUDIO_ID).get()));
  const result: Record<string, Record<string, unknown>[]> = {};
  collections.forEach((name, index) => { result[name] = snapshots[index].docs.map((document) => value({ id: document.id, ...document.data() }) as Record<string, unknown>); });
  return result as { inquiries: Record<string, unknown>[]; bookingRequests: Record<string, unknown>[]; clients: Record<string, unknown>[]; clientInvites: Record<string, unknown>[]; bookings: Record<string, unknown>[]; projects: Record<string, unknown>[]; payments: Record<string, unknown>[]; galleries: Record<string, unknown>[]; galleryItems: Record<string, unknown>[]; availability: Record<string, unknown>[] };
}
