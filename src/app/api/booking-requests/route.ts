import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";
import { findServiceByCode } from "@/features/catalog/data/services";

const schema = z.object({ primaryName: z.string().trim().min(2).max(100), partnerName: z.string().trim().min(2).max(100), email: z.email(), phone: z.string().trim().min(7).max(30), eventDate: z.iso.date(), venue: z.string().trim().min(2).max(200), location: z.string().trim().min(2).max(200), packageCode: z.string().trim().min(2).max(100), message: z.string().max(3000).optional().default("") });
const contactSchema = z.object({ source: z.literal("contact_form"), names: z.string().trim().min(2).max(160), email: z.email(), phone: z.string().trim().min(7).max(30), date: z.union([z.literal(""), z.iso.date()]).optional().default(""), location: z.string().trim().max(200).optional().default(""), coverage: z.string().trim().min(2).max(100), collection: z.string().max(200).optional().default(""), packageCode: z.string().max(100).optional().default(""), story: z.string().trim().max(3000).optional().default("") });

function splitNames(names: string) {
  const parts = names.split(/\s+(?:&|and)\s+|\s*&\s*/i).map(part => part.trim()).filter(Boolean);
  return { primaryName: parts[0] || names, partnerName: parts.slice(1).join(" & ") };
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const body = await request.json() as Record<string, unknown>;
    if (body.source === "contact_form") {
      const input = contactSchema.parse(body), service = findServiceByCode(input.packageCode), names = splitNames(input.names);
      if (input.date && new Date(`${input.date}T23:59:59`).getTime() < Date.now()) return Response.json({ error: "Choose a future event date." }, { status: 400 });
      const db = await getFirebaseAdminDb(), requestRef = db.collection("bookingRequests").doc();
      const reference = `BR-${input.date ? input.date.replaceAll("-", "") : new Date().getFullYear()}-${requestRef.id.slice(0, 5).toUpperCase()}`;
      const complete = Boolean(input.date && input.location && service);
      const record = { studioId: FIREBASE_STUDIO_ID, reference, primaryName: names.primaryName, partnerName: names.partnerName, email: input.email, phone: input.phone, eventDate: input.date, venue: input.location, location: input.location, packageCode: service?.code || input.packageCode, packageName: service?.displayName || input.collection || input.coverage, serviceCategory: service?.category || input.coverage, coverage: service?.duration || input.coverage, packageAmount: service?.priceAmount || null, currency: "AUD", message: input.story, status: complete ? "pending" : "needs_details", source: "contact_form", createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() };
      if (complete) {
        const availabilityRef = db.collection("availability").doc(`${FIREBASE_STUDIO_ID}_${input.date}`);
        await db.runTransaction(async transaction => {
          const availability = await transaction.get(availabilityRef);
          if (availability.exists && ["blocked", "reserved", "booked"].includes(availability.data()?.status)) throw new Error("DATE_UNAVAILABLE");
          transaction.set(availabilityRef, { studioId: FIREBASE_STUDIO_ID, date: input.date, status: "reserved", sourceId: requestRef.id, expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), updatedAt: FieldValue.serverTimestamp() });
          transaction.set(requestRef, record);
        });
      } else await requestRef.set(record);
      return Response.json({ ok: true, id: requestRef.id, reference, status: record.status }, { status: 201 });
    }

    const input = schema.parse(body);
    const service = findServiceByCode(input.packageCode);
    if (!service) return Response.json({ error: "Choose a valid collection." }, { status: 400 });
    if (new Date(`${input.eventDate}T23:59:59`).getTime() < Date.now()) return Response.json({ error: "Choose a future event date." }, { status: 400 });
    const db = await getFirebaseAdminDb();
    const availabilityRef = db.collection("availability").doc(`${FIREBASE_STUDIO_ID}_${input.eventDate}`);
    const requestRef = db.collection("bookingRequests").doc();
    const reference = `BR-${input.eventDate.replaceAll("-", "")}-${requestRef.id.slice(0, 5).toUpperCase()}`;
    await db.runTransaction(async (transaction) => {
      const availability = await transaction.get(availabilityRef);
      if (availability.exists && ["blocked", "reserved", "booked"].includes(availability.data()?.status)) throw new Error("DATE_UNAVAILABLE");
      transaction.set(availabilityRef, { studioId: FIREBASE_STUDIO_ID, date: input.eventDate, status: "reserved", sourceId: requestRef.id, expiresAt: new Date(Date.now() + 72 * 60 * 60 * 1000).toISOString(), updatedAt: FieldValue.serverTimestamp() });
      transaction.set(requestRef, { ...input, packageName: service.displayName, serviceCategory: service.category, coverage: service.duration, packageAmount: service.priceAmount, currency: "AUD", studioId: FIREBASE_STUDIO_ID, reference, status: "pending", createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    });
    return Response.json({ ok: true, id: requestRef.id, reference }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Please review the booking details.", field: String(error.issues[0]?.path[0] || "") }, { status: 400 });
    if (error instanceof Error && error.message === "DATE_UNAVAILABLE") return Response.json({ error: "That date is no longer available." }, { status: 409 });
    return Response.json({ error: "Unable to create the booking request." }, { status: 500 });
  }
}
