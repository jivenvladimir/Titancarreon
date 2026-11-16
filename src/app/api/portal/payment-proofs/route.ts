import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({
  paymentId: z.string().trim().min(1).max(120),
  storagePath: z.string().trim().min(1).max(1000),
  fileName: z.string().trim().min(1).max(240),
  contentType: z.string().regex(/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/),
  size: z.number().int().positive().max(10 * 1024 * 1024),
  note: z.string().trim().max(500).default(""),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const client = await getClientForUser(user.uid);
  if (!client) return Response.json({ error: "Client access required." }, { status: 403 });

  try {
    const input = schema.parse(await request.json());
    const expectedPrefix = `payment-proofs/${FIREBASE_STUDIO_ID}/${client.id}/${input.paymentId}/`;
    if (!input.storagePath.startsWith(expectedPrefix)) return Response.json({ error: "Invalid upload path." }, { status: 400 });
    const db = await getFirebaseAdminDb();
    const paymentRef = db.collection("payments").doc(input.paymentId), proofRef = db.collection("paymentProofs").doc(input.paymentId);
    const [payment, existingProof] = await Promise.all([paymentRef.get(), proofRef.get()]);
    if (!payment.exists || payment.data()?.studioId !== FIREBASE_STUDIO_ID || payment.data()?.clientId !== client.id) return Response.json({ error: "Payment not found." }, { status: 404 });
    if (payment.data()?.status === "paid") return Response.json({ error: "This payment is already complete." }, { status: 409 });
    if (existingProof.exists && existingProof.data()?.status === "submitted") return Response.json({ error: "A payment proof is already awaiting review." }, { status: 409 });

    const [metadata] = await (await getFirebaseAdminStorage()).bucket().file(input.storagePath).getMetadata();
    if (metadata.contentType !== input.contentType || Number(metadata.size) !== input.size) return Response.json({ error: "The uploaded file could not be verified." }, { status: 400 });

    const batch = db.batch();
    batch.set(proofRef, { studioId: FIREBASE_STUDIO_ID, clientId: client.id, bookingId: payment.data()?.bookingId, paymentId: input.paymentId, storagePath: input.storagePath, fileName: input.fileName, contentType: input.contentType, size: input.size, note: input.note, status: "submitted", submittedAt: FieldValue.serverTimestamp(), reviewedAt: null, reviewedBy: null, rejectionReason: null }, { merge: true });
    batch.update(paymentRef, { proofStatus: "submitted", proofSubmittedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    await batch.commit();
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Enter valid proof-of-payment details." : "Unable to submit the payment proof.";
    return Response.json({ error: message }, { status: 400 });
  }
}
