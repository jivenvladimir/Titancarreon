import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({ answers: z.object({ story: z.string().max(10000), timeline: z.string().max(10000), people: z.string().max(10000), creativeDirection: z.string().max(10000) }), submit: z.boolean() });

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
    const client = await getClientForUser(user.uid);
    if (!client) return Response.json({ error: "Client access required." }, { status: 403 });
    const input = schema.parse(await request.json());
    const db = await getFirebaseAdminDb();
    const bookingSnapshot = await db.collection("bookings").where("studioId", "==", FIREBASE_STUDIO_ID).where("clientId", "==", client.id).limit(1).get();
    if (bookingSnapshot.empty) return Response.json({ error: "Booking not found." }, { status: 404 });
    const bookingId = bookingSnapshot.docs[0].id;
    const complete = Object.values(input.answers).every((answer) => answer.trim().length > 0);
    if (input.submit && !complete) return Response.json({ error: "Complete every section before submitting." }, { status: 400 });
    const status = input.submit ? "submitted" : Object.values(input.answers).some((answer) => answer.trim()) ? "in_progress" : "not_started";
    await db.collection("questionnaires").doc(bookingId).set({ studioId: FIREBASE_STUDIO_ID, clientId: client.id, bookingId, answers: input.answers, status, updatedAt: FieldValue.serverTimestamp(), submittedAt: input.submit ? FieldValue.serverTimestamp() : null }, { merge: true });
    return Response.json({ ok: true, status });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "The questionnaire contains invalid values." }, { status: 400 });
    return Response.json({ error: "Unable to save the questionnaire." }, { status: 500 });
  }
}
