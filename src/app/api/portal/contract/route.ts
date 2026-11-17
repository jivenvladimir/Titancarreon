import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { escapeHtml, sendTransactionalEmail } from "@/shared/email/resend";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { getAppUrl } from "@/shared/http/app-url";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({ bookingId: z.string().min(1), signerName: z.string().trim().min(2).max(120), partnerSignerName: z.string().trim().max(120).optional().default(""), accepted: z.literal(true) });

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const user = await getCurrentUser();
    if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
    const client = await getClientForUser(user.uid);
    if (!client) return Response.json({ error: "Client access required." }, { status: 403 });
    const input = schema.parse(await request.json()), db = await getFirebaseAdminDb(), ref = db.collection("contracts").doc(input.bookingId), snapshot = await ref.get();
    if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID || snapshot.data()?.clientId !== client.id) return Response.json({ error: "Contract not found." }, { status: 404 });
    if (snapshot.data()?.status !== "awaiting_signature") return Response.json({ error: "This contract cannot be signed." }, { status: 409 });
    if (!snapshot.data()?.templateStoragePath) return Response.json({ error: "The studio has not uploaded the final contract PDF yet." }, { status: 409 });
    const deliveryRef = db.collection("emailDeliveries").doc(`${input.bookingId}-contract-signed`), notificationRef = db.collection("notifications").doc(), preference = client.notificationPreference || "email_and_portal", sendEmail = preference !== "portal";
    const batch = db.batch();
    batch.update(ref, { status: "signed", signerName: input.signerName, partnerSignerName: input.partnerSignerName || null, signedTemplateStoragePath: snapshot.data()?.templateStoragePath, signedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    const signerLabel = input.partnerSignerName ? `${input.signerName} and ${input.partnerSignerName}` : input.signerName;
    if (preference !== "email") batch.set(notificationRef, { studioId: FIREBASE_STUDIO_ID, clientId: client.id, title: "Agreement signed", message: `Your agreement was signed by ${signerLabel}.`, type: "system", read: false, createdAt: FieldValue.serverTimestamp() });
    batch.set(deliveryRef, { studioId: FIREBASE_STUDIO_ID, clientId: client.id, bookingId: input.bookingId, kind: "contract_signed", to: client.email, status: sendEmail ? "processing" : "skipped", attempts: 1, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    await batch.commit();
    if (sendEmail) {
      try {
        const url = `${getAppUrl(request)}/portal/contract`, result = await sendTransactionalEmail({ to: client.email || user.email || "", subject: "Your agreement is signed · Titan Carreon Productions", text: `Your agreement was signed by ${signerLabel}. Review it at ${url}`, html: `<div style="font-family:Arial,sans-serif;max-width:580px;margin:auto;color:#252521"><p>Hello ${escapeHtml(client.firstName || client.primaryName || "there")},</p><h2>Your agreement is signed</h2><p>We recorded the electronic acceptance by <strong>${escapeHtml(signerLabel)}</strong>.</p><p><a href="${escapeHtml(url)}" style="display:inline-block;padding:13px 20px;background:#252521;color:#fff;text-decoration:none">Review agreement</a></p></div>` });
        await deliveryRef.update({ status: result.status, providerId: "id" in result ? result.id : null, sentAt: result.status === "sent" ? FieldValue.serverTimestamp() : null, updatedAt: FieldValue.serverTimestamp() });
      } catch (error) {
        await deliveryRef.update({ status: "failed", error: error instanceof Error ? error.message.slice(0, 300) : "Email delivery failed.", updatedAt: FieldValue.serverTimestamp() });
      }
    }
    return Response.json({ ok: true });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Accept the agreement and enter your legal name." }, { status: 400 });
    return Response.json({ error: "Unable to sign the agreement." }, { status: 500 });
  }
}
