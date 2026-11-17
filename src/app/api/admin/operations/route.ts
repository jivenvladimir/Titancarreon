import { FieldValue } from "firebase-admin/firestore";
import { hasStudioAccess } from "@/features/admin/server/authorization";
import { getCurrentUser } from "@/features/auth/server/session";
import { findLegacyService, findServiceByCode } from "@/features/catalog/data/services";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { sendClientInvitation } from "@/shared/email/resend";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { getAppUrl } from "@/shared/http/app-url";
import { isSameOrigin } from "@/shared/http/origin";
import { projectProgressForStage } from "@/shared/domain/project-workflow";

const clean = (value: unknown, max = 3000) => String(value || "").trim().slice(0, max);
const stageTemplates = [
  { key: "booking", title: "Booking confirmed", description: "Contract and reservation payment received." },
  { key: "planning", title: "Planning", description: "Questionnaire, schedule, suppliers, and creative direction." },
  { key: "capture", title: "Wedding captured", description: "Your wedding day is filmed and photographed." },
  { key: "editing", title: "Editing", description: "Story selection, colour, sound design, and finishing." },
  { key: "review", title: "Review", description: "Final studio review and delivery preparation." },
  { key: "delivery", title: "Delivered", description: "Your private films and gallery are published." },
];

function projectStages(currentStage = "Planning", previous: Record<string, unknown>[] = []) {
  const selected = Math.max(1, stageTemplates.findIndex((stage) => stage.title === currentStage));
  const today = new Date().toISOString().slice(0, 10);
  return stageTemplates.map((stage, index) => {
    const old = previous.find((item) => item.key === stage.key);
    const complete = index < selected || currentStage === "Delivered";
    return { ...stage, status: complete ? "complete" : index === selected ? "current" : "upcoming", completedAt: complete ? clean(old?.completedAt, 10) || today : null };
  });
}

async function sendInvite(request: Request, inviteId: string, email: string, clientName: string, token: string) {
  const db = await getFirebaseAdminDb();
  try {
    const result = await sendClientInvitation({ to: email, clientName, activationUrl: `${getAppUrl(request)}/activate?token=${encodeURIComponent(token)}` });
    await db.collection("clientInvites").doc(inviteId).update({ deliveryStatus: result.status, emailProviderId: "id" in result ? result.id : null, sentAt: result.status === "sent" ? FieldValue.serverTimestamp() : null, deliveryError: null });
  } catch (error) {
    await db.collection("clientInvites").doc(inviteId).update({ deliveryStatus: "failed", deliveryError: error instanceof Error ? error.message.slice(0, 300) : "Email delivery failed." });
  }
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (!await hasStudioAccess()) return Response.json({ error: "Studio access required." }, { status: 403 });
  try {
    const body = await request.json() as Record<string, unknown>;
    const operation = clean(body.operation, 40);
    const db = await getFirebaseAdminDb();

    if (operation === "inquiryStatus") {
      const status = clean(body.status, 20);
      if (!["new", "contacted", "qualified", "closed"].includes(status)) throw new Error("INVALID");
      const ref = db.collection("inquiries").doc(clean(body.id, 100));
      const snapshot = await ref.get();
      if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
      await ref.update({ status, updatedAt: FieldValue.serverTimestamp() });
    } else if (operation === "bookingRequestComplete") {
      const id = clean(body.id, 100), primaryName = clean(body.primaryName, 100), partnerName = clean(body.partnerName, 100), email = clean(body.email, 200).toLowerCase(), phone = clean(body.phone, 30), eventDate = clean(body.eventDate, 10), venue = clean(body.venue, 200), location = clean(body.location, 200), packageCode = clean(body.packageCode, 100), message = clean(body.message);
      const service = findServiceByCode(packageCode);
      if (!primaryName || !/^\S+@\S+\.\S+$/.test(email) || !/^\d{4}-\d{2}-\d{2}$/.test(eventDate) || !venue || !location || !service) throw new Error("BOOKING_INCOMPLETE");
      if (new Date(`${eventDate}T23:59:59`).getTime() < Date.now()) throw new Error("DATE_PAST");
      const requestRef = db.collection("bookingRequests").doc(id), availabilityRef = db.collection("availability").doc(`${FIREBASE_STUDIO_ID}_${eventDate}`);
      await db.runTransaction(async transaction => {
        const [requestSnapshot, availabilitySnapshot] = await Promise.all([transaction.get(requestRef), transaction.get(availabilityRef)]);
        if (!requestSnapshot.exists || requestSnapshot.data()?.studioId !== FIREBASE_STUDIO_ID || !["needs_details", "pending"].includes(String(requestSnapshot.data()?.status))) throw new Error("MISSING");
        if (availabilitySnapshot.exists && ["blocked", "reserved", "booked"].includes(String(availabilitySnapshot.data()?.status)) && availabilitySnapshot.data()?.sourceId !== id) throw new Error("DATE_UNAVAILABLE");
        transaction.set(availabilityRef, { studioId: FIREBASE_STUDIO_ID, date: eventDate, status: "reserved", sourceId: id, expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), updatedAt: FieldValue.serverTimestamp() });
        transaction.update(requestRef, { primaryName, partnerName, email, phone, eventDate, venue, location, packageCode: service.code, packageName: service.displayName, serviceCategory: service.category, coverage: service.duration, packageAmount: service.priceAmount, currency: "AUD", message, status: "pending", updatedAt: FieldValue.serverTimestamp() });
      });
    } else if (operation === "bookingDecision") {
      const id = clean(body.id, 100), decision = clean(body.decision, 20), requestRef = db.collection("bookingRequests").doc(id);
      if (!["approve", "decline"].includes(decision)) throw new Error("INVALID");
      const invite = await db.runTransaction(async (transaction) => {
        const snapshot = await transaction.get(requestRef);
        if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID || snapshot.data()?.status !== "pending") throw new Error("NOT_PENDING");
        const item = snapshot.data()!;
        const availabilityRef = db.collection("availability").doc(`${FIREBASE_STUDIO_ID}_${item.eventDate}`);
        if (decision === "decline") { transaction.update(requestRef, { status: "declined", updatedAt: FieldValue.serverTimestamp() }); transaction.delete(availabilityRef); return null; }
        const service = findServiceByCode(String(item.packageCode || "")) || findLegacyService(String(item.packageName || ""), String(item.coverage || ""));
        const amount = Number(item.packageAmount) || service?.priceAmount;
        if (!service || !amount) throw new Error("PACKAGE_MISSING");
        const clientRef = db.collection("clients").doc(), bookingRef = db.collection("bookings").doc(), projectRef = db.collection("projects").doc(), galleryRef = db.collection("galleries").doc(projectRef.id), inviteRef = db.collection("clientInvites").doc();
        const token = crypto.randomUUID(), reference = `TCP-${String(item.eventDate).replaceAll("-", "")}-${bookingRef.id.slice(0, 4).toUpperCase()}`;
        const packageName = service.displayName, coverage = service.duration;
        transaction.set(clientRef, { studioId: FIREBASE_STUDIO_ID, userId: null, firstName: String(item.primaryName).split(/\s+/)[0], primaryName: item.primaryName, partnerName: item.partnerName || "", email: item.email, phone: item.phone || "", notificationPreference: "email_and_portal", createdAt: FieldValue.serverTimestamp() });
        transaction.set(bookingRef, { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, projectId: projectRef.id, reference, status: "confirmed", eventDate: item.eventDate, venue: item.venue, location: item.location, packageCode: service.code, packageName, packageAmount: amount, currency: "AUD", coverage, team: "Studio team to be assigned", deliverables: ["Cinematic highlight", "Private online gallery"], contractUrl: null });
        transaction.set(projectRef, { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, bookingId: bookingRef.id, galleryId: galleryRef.id, currentStage: "Planning", progress: projectProgressForStage("Planning"), latestUpdate: "Your booking has been approved. Complete the contract and planning questionnaire next.", stages: projectStages() });
        transaction.set(galleryRef, { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, projectId: projectRef.id, bookingId: bookingRef.id, title: `${item.primaryName}${item.partnerName ? ` & ${item.partnerName}` : ""} — Private delivery`, status: "draft", expiresAt: null, downloadEnabled: true, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
        transaction.set(db.collection("questionnaires").doc(bookingRef.id), { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, bookingId: bookingRef.id, status: "not_started", answers: { story: "", timeline: "", people: "", creativeDirection: "" }, updatedAt: null, submittedAt: null });
        transaction.set(db.collection("contracts").doc(bookingRef.id), { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, bookingId: bookingRef.id, title: "Wedding photography and cinematography agreement", status: "awaiting_signature", terms: `This agreement confirms the ${packageName} collection, ${coverage} of coverage, the payment schedule, delivery expectations, and cancellation terms supplied by Titan Carreon Productions.`, templateStoragePath: null, templateFileName: null, templateContentType: null, templateSize: null, templateUploadedAt: null, signedTemplateStoragePath: null, signerName: null, partnerSignerName: null, signedAt: null });
        for (const [suffix, label, ratio, offset] of [["reservation", "Reservation payment", .3, 0], ["second", "Second payment", .35, 60], ["final", "Final payment", .35, 30]] as const) {
          const due = new Date(`${item.eventDate}T00:00:00`); if (offset === 0) due.setTime(Date.now() + 3 * 86400000); else due.setDate(due.getDate() - offset);
          transaction.set(db.collection("payments").doc(`${bookingRef.id}-${suffix}`), { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, bookingId: bookingRef.id, label, transferReference: `${reference}-${suffix.toUpperCase()}`, invoiceNumber: `INV-${reference}-${suffix.toUpperCase()}`, amount: Math.round(amount * ratio * 100) / 100, currency: "AUD", dueDate: due.toISOString().slice(0, 10), paidAt: null, status: offset === 0 ? "due" : "scheduled" });
        }
        transaction.set(db.collection("notifications").doc(), { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, title: "Your booking is confirmed", message: "Your project workspace is ready. Review the contract and questionnaire to begin planning.", type: "system", read: false, createdAt: FieldValue.serverTimestamp() });
        transaction.set(inviteRef, { studioId: FIREBASE_STUDIO_ID, clientId: clientRef.id, email: item.email, status: "pending", token, deliveryStatus: "queued", sentAt: null, createdAt: FieldValue.serverTimestamp() });
        transaction.set(availabilityRef, { studioId: FIREBASE_STUDIO_ID, date: item.eventDate, status: "booked", sourceId: bookingRef.id, expiresAt: null, updatedAt: FieldValue.serverTimestamp() });
        transaction.update(requestRef, { status: "approved", clientId: clientRef.id, bookingId: bookingRef.id, packageCode: service.code, packageName, coverage, packageAmount: amount, updatedAt: FieldValue.serverTimestamp() });
        return { id: inviteRef.id, email: String(item.email), clientName: String(item.primaryName), token };
      });
      if (invite) await sendInvite(request, invite.id, invite.email, invite.clientName, invite.token);
    } else if (operation === "resendInvite") {
      const ref = db.collection("clientInvites").doc(clean(body.id, 100)), snapshot = await ref.get(), item = snapshot.data();
      if (!snapshot.exists || item?.studioId !== FIREBASE_STUDIO_ID || item?.status !== "pending") throw new Error("MISSING");
      const client = await db.collection("clients").doc(String(item.clientId)).get();
      if (!client.exists || client.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
      await sendInvite(request, ref.id, String(item.email), String(client.data()?.primaryName || "there"), String(item.token));
    } else if (operation === "projectUpdate") {
      const id = clean(body.id, 100), currentStage = clean(body.currentStage, 50), latestUpdate = clean(body.latestUpdate);
      if (!stageTemplates.some((stage) => stage.title === currentStage)) throw new Error("INVALID");
      const ref = db.collection("projects").doc(id), snapshot = await ref.get();
      if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
      await ref.update({ currentStage, latestUpdate, progress: projectProgressForStage(currentStage), stages: projectStages(currentStage, snapshot.data()?.stages || []), updatedAt: FieldValue.serverTimestamp() });
      await db.collection("notifications").add({ studioId: FIREBASE_STUDIO_ID, clientId: snapshot.data()?.clientId, title: `Project update: ${currentStage}`, message: latestUpdate, type: "project", read: false, createdAt: FieldValue.serverTimestamp() });
    } else if (operation === "availability") {
      const date = clean(body.date, 10), status = clean(body.status, 20), ref = db.collection("availability").doc(`${FIREBASE_STUDIO_ID}_${date}`);
      if (!/^\d{4}-\d{2}-\d{2}$/.test(date) || !["available", "blocked"].includes(status)) throw new Error("INVALID");
      const existing = await ref.get();
      if (existing.exists && ["booked", "reserved"].includes(String(existing.data()?.status))) throw new Error("DATE_LOCKED");
      if (status === "available") await ref.delete(); else await ref.set({ studioId: FIREBASE_STUDIO_ID, date, status: "blocked", note: clean(body.note, 300), updatedAt: FieldValue.serverTimestamp() }, { merge: true });
    } else if (operation === "paymentMethodCreate") {
      const name = clean(body.name, 100), type = clean(body.type, 30), instructions = clean(body.instructions, 1000);
      if (!name || !["bank_transfer", "payid", "paypal", "cash", "other"].includes(type)) throw new Error("INVALID");
      const details = [1, 2, 3].map((index) => ({ label: clean(body[`detail${index}Label`], 60), value: clean(body[`detail${index}Value`], 240) })).filter((detail) => detail.label && detail.value);
      if (!details.length && !instructions) throw new Error("PAYMENT_METHOD_EMPTY");
      const existing = await db.collection("paymentMethods").where("studioId", "==", FIREBASE_STUDIO_ID).get();
      await db.collection("paymentMethods").add({ studioId: FIREBASE_STUDIO_ID, name, type, details, instructions, active: true, sortOrder: existing.size + 1, createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    } else if (operation === "paymentMethodStatus") {
      const id = clean(body.id, 100), active = body.active === true || body.active === "true", ref = db.collection("paymentMethods").doc(id), snapshot = await ref.get();
      if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
      await ref.update({ active, updatedAt: FieldValue.serverTimestamp() });
    } else if (operation === "paymentUpdate") {
      const status = clean(body.status, 20); if (!["scheduled", "due", "paid", "overdue"].includes(status)) throw new Error("INVALID");
      const ref = db.collection("payments").doc(clean(body.id, 100)), snapshot = await ref.get();
      if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
      await ref.update({ status, paidAt: status === "paid" ? new Date().toISOString() : null, updatedAt: FieldValue.serverTimestamp() });
      await db.collection("notifications").add({ studioId: FIREBASE_STUDIO_ID, clientId: snapshot.data()?.clientId, title: `Payment ${status}`, message: `${snapshot.data()?.label} is now marked ${status}.`, type: "payment", read: false, createdAt: FieldValue.serverTimestamp() });
    } else if (operation === "paymentProofDecision") {
      const proofId = clean(body.proofId, 120), decision = clean(body.decision, 20), rejectionReason = clean(body.rejectionReason, 500);
      if (!proofId || !["approve", "reject"].includes(decision) || (decision === "reject" && !rejectionReason)) throw new Error("INVALID");
      const proofRef = db.collection("paymentProofs").doc(proofId), user = await getCurrentUser();
      await db.runTransaction(async transaction => {
        const proof = await transaction.get(proofRef);
        if (!proof.exists || proof.data()?.studioId !== FIREBASE_STUDIO_ID || proof.data()?.status !== "submitted") throw new Error("MISSING");
        const paymentRef = db.collection("payments").doc(String(proof.data()?.paymentId)), payment = await transaction.get(paymentRef);
        if (!payment.exists || payment.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
        const approved = decision === "approve";
        transaction.update(proofRef, { status: approved ? "approved" : "rejected", reviewedAt: FieldValue.serverTimestamp(), reviewedBy: user?.uid || null, rejectionReason: approved ? null : rejectionReason });
        transaction.update(paymentRef, approved ? { status: "paid", paidAt: new Date().toISOString(), proofStatus: "approved", updatedAt: FieldValue.serverTimestamp() } : { proofStatus: "rejected", updatedAt: FieldValue.serverTimestamp() });
        transaction.set(db.collection("notifications").doc(), { studioId: FIREBASE_STUDIO_ID, clientId: proof.data()?.clientId, title: approved ? "Payment confirmed" : "Payment proof needs attention", message: approved ? `${payment.data()?.label} has been confirmed as paid.` : `Please upload a new proof for ${payment.data()?.label}. ${rejectionReason}`, type: "payment", read: false, createdAt: FieldValue.serverTimestamp() });
      });
    } else if (operation === "galleryItem") {
      const clientId = clean(body.clientId, 100), title = clean(body.title, 160), playbackUrl = clean(body.playbackUrl, 1000), storagePath = clean(body.storagePath, 1000), type = clean(body.type, 20), fileName = clean(body.fileName, 240), contentType = clean(body.contentType, 120), size = Number(body.size) || 0;
      if (!clientId || !title || (!storagePath && !/^https?:\/\//.test(playbackUrl)) || !["video", "photo"].includes(type)) throw new Error("INVALID");
      const client = await db.collection("clients").doc(clientId).get(); if (!client.exists || client.data()?.studioId !== FIREBASE_STUDIO_ID) throw new Error("MISSING");
      const galleryId = clean(body.galleryId, 100);
      if (!galleryId) throw new Error("MISSING");
      const gallery = await db.collection("galleries").doc(galleryId).get();
      if (!gallery.exists || gallery.data()?.studioId !== FIREBASE_STUDIO_ID || gallery.data()?.clientId !== clientId) throw new Error("MISSING");
      const existing = await db.collection("galleryItems").where("studioId", "==", FIREBASE_STUDIO_ID).where("galleryId", "==", galleryId).get();
      const batch = db.batch(), itemRef = db.collection("galleryItems").doc(), notificationRef = db.collection("notifications").doc();
      batch.set(itemRef, { studioId: FIREBASE_STUDIO_ID, clientId, galleryId, title, detail: "Private studio delivery", type, storagePath: storagePath || null, playbackUrl: playbackUrl || null, fileName: fileName || null, contentType: contentType || null, size: size || null, downloadable: true, sortOrder: existing.size + 1 });
      batch.update(gallery.ref, { status: "published", updatedAt: FieldValue.serverTimestamp() });
      batch.set(notificationRef, { studioId: FIREBASE_STUDIO_ID, clientId, title: `A new ${type === "video" ? "film" : "photo"} is ready`, message: `${title} is now available in your private gallery.`, type: "gallery", read: false, createdAt: FieldValue.serverTimestamp() });
      await batch.commit();
    } else throw new Error("INVALID");
    return Response.json({ ok: true });
  } catch (error) {
    const code = error instanceof Error ? error.message : "";
    const message = code === "NOT_PENDING" ? "This request has already been handled." : code === "DATE_LOCKED" ? "Confirmed and reserved event dates cannot be changed here." : code === "DATE_UNAVAILABLE" ? "That date is no longer available." : code === "DATE_PAST" ? "Choose a future event date." : code === "BOOKING_INCOMPLETE" ? "Add a valid date, venue, location, email, and collection." : code === "PACKAGE_MISSING" ? "This legacy request has no matching collection price. Update it before approval." : code === "PAYMENT_METHOD_EMPTY" ? "Add at least one payment detail or instruction." : "Unable to complete this operation.";
    return Response.json({ error: message }, { status: 400 });
  }
}
