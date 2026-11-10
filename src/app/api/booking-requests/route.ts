import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({ primaryName: z.string().trim().min(2).max(100), partnerName: z.string().trim().min(2).max(100), email: z.email(), phone: z.string().trim().min(7).max(30), eventDate: z.iso.date(), venue: z.string().trim().min(2).max(200), location: z.string().trim().min(2).max(200), packageName: z.string().trim().min(2).max(160), coverage: z.string().trim().min(2).max(100), message: z.string().max(3000).optional().default("") });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const input = schema.parse(await request.json());
    if (new Date(`${input.eventDate}T23:59:59`).getTime() < Date.now()) return Response.json({ error: "Choose a future event date." }, { status: 400 });
    const db = await getFirebaseAdminDb();
    const availabilityRef = db.collection("availability").doc(`${FIREBASE_STUDIO_ID}_${input.eventDate}`);
    const requestRef = db.collection("bookingRequests").doc();
    const reference = `BR-${input.eventDate.replaceAll("-", "")}-${requestRef.id.slice(0, 5).toUpperCase()}`;
    await db.runTransaction(async (transaction) => {
      const availability = await transaction.get(availabilityRef);
      if (availability.exists && ["blocked", "reserved", "booked"].includes(availability.data()?.status)) throw new Error("DATE_UNAVAILABLE");
      transaction.set(availabilityRef, { studioId: FIREBASE_STUDIO_ID, date: input.eventDate, status: "reserved", sourceId: requestRef.id, expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), updatedAt: FieldValue.serverTimestamp() });
      transaction.set(requestRef, { ...input, studioId: FIREBASE_STUDIO_ID, reference, status: "pending", createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    });
    return Response.json({ ok: true, id: requestRef.id, reference }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Please review the booking details." }, { status: 400 });
    if (error instanceof Error && error.message === "DATE_UNAVAILABLE") return Response.json({ error: "That date is no longer available." }, { status: 409 });
    return Response.json({ error: "Unable to create the booking request." }, { status: 500 });
  }
}
