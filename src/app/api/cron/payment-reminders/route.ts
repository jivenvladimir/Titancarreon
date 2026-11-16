import { FieldValue } from "firebase-admin/firestore";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { escapeHtml, sendTransactionalEmail } from "@/shared/email/resend";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { getAppUrl } from "@/shared/http/app-url";

const reminderDays = new Set([14, 7, 3, 0, -1, -7, -14]);
const currency = (amount: number, code: string) => new Intl.NumberFormat("en-AU", { style: "currency", currency: code }).format(amount);
const utcDay = (value: string) => new Date(`${value}T00:00:00Z`).getTime();

export async function GET(request: Request) {
  const secret = process.env.CRON_SECRET?.trim();
  if (!secret || request.headers.get("authorization") !== `Bearer ${secret}`) return Response.json({ error: "Unauthorized." }, { status: 401 });
  const db = await getFirebaseAdminDb();
  const now = new Date(), today = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  const snapshot = await db.collection("payments").where("studioId", "==", FIREBASE_STUDIO_ID).get();
  let processed = 0, emailed = 0, failed = 0;

  for (const document of snapshot.docs) {
    const payment = document.data();
    if (payment.status === "paid" || !payment.dueDate || !payment.clientId) continue;
    const days = Math.round((utcDay(String(payment.dueDate)) - today) / 86400000);
    if (!reminderDays.has(days)) continue;
    const clientSnapshot = await db.collection("clients").doc(String(payment.clientId)).get(), client = clientSnapshot.data();
    if (!clientSnapshot.exists || client?.studioId !== FIREBASE_STUDIO_ID || !client.email) continue;
    const key = days >= 0 ? `due-${days}` : `overdue-${Math.abs(days)}`, deliveryRef = db.collection("emailDeliveries").doc(`${document.id}-${key}`), notificationRef = db.collection("notifications").doc();
    const title = days > 0 ? `Payment due in ${days} days` : days === 0 ? "Payment due today" : `Payment overdue by ${Math.abs(days)} day${Math.abs(days) === 1 ? "" : "s"}`;
    const amount = currency(Number(payment.amount) || 0, String(payment.currency || "AUD"));
    const message = `${payment.label} of ${amount} is ${days < 0 ? "overdue" : `due ${payment.dueDate}`}. Reference: ${payment.transferReference || document.id}.`;
    const preference = String(client.notificationPreference || "email_and_portal"), sendEmail = preference !== "portal";
    const shouldProcess = await db.runTransaction(async (transaction) => {
      const existing = await transaction.get(deliveryRef);
      if (existing.exists && ["sent", "skipped", "processing"].includes(String(existing.data()?.status))) return false;
      const notificationId = existing.data()?.notificationId || (preference !== "email" ? notificationRef.id : null);
      if (!existing.data()?.notificationId && preference !== "email") transaction.set(notificationRef, { studioId: FIREBASE_STUDIO_ID, clientId: document.data().clientId, title, message, type: "payment", read: false, createdAt: FieldValue.serverTimestamp() });
      transaction.set(deliveryRef, { studioId: FIREBASE_STUDIO_ID, clientId: document.data().clientId, paymentId: document.id, kind: "payment_reminder", reminderKey: key, to: client.email, status: sendEmail ? "processing" : "skipped", notificationId, attempts: FieldValue.increment(1), updatedAt: FieldValue.serverTimestamp(), createdAt: existing.exists ? existing.data()?.createdAt : FieldValue.serverTimestamp() }, { merge: true });
      if (days < 0 && payment.status !== "overdue") transaction.update(document.ref, { status: "overdue", updatedAt: FieldValue.serverTimestamp() });
      return sendEmail;
    });
    processed += 1;
    if (!shouldProcess) continue;
    try {
      const invoiceUrl = `${getAppUrl(request)}/portal/invoices/${document.id}`;
      const result = await sendTransactionalEmail({ to: String(client.email), subject: `${title} · Titan Carreon Productions`, text: `${message} View your invoice: ${invoiceUrl}`, html: `<div style="font-family:Arial,sans-serif;max-width:580px;margin:auto;color:#252521"><p>Hello ${escapeHtml(String(client.firstName || client.primaryName || "there"))},</p><h2>${escapeHtml(title)}</h2><p>${escapeHtml(message)}</p><p><a href="${escapeHtml(invoiceUrl)}" style="display:inline-block;padding:13px 20px;background:#252521;color:#fff;text-decoration:none">View invoice and payment options</a></p><p>If you have already transferred this payment, no action is needed while the studio confirms receipt.</p></div>` });
      await deliveryRef.update({ status: result.status, providerId: "id" in result ? result.id : null, sentAt: result.status === "sent" ? FieldValue.serverTimestamp() : null, updatedAt: FieldValue.serverTimestamp() });
      if (result.status === "sent") emailed += 1;
    } catch (error) {
      failed += 1;
      await deliveryRef.update({ status: "failed", error: error instanceof Error ? error.message.slice(0, 300) : "Email delivery failed.", updatedAt: FieldValue.serverTimestamp() });
    }
  }
  return Response.json({ ok: true, processed, emailed, failed });
}
