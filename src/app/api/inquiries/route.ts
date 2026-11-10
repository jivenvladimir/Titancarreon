import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const inquirySchema = z.object({ names: z.string().trim().min(2).max(160), email: z.email(), date: z.iso.date(), location: z.string().trim().min(2).max(200), coverage: z.string().trim().min(2).max(100), collection: z.string().max(200).optional().default(""), story: z.string().trim().min(10).max(5000) });

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const input = inquirySchema.parse(await request.json());
    const reference = `INQ-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const document = (await getFirebaseAdminDb()).collection("inquiries").doc();
    await document.set({ ...input, studioId: FIREBASE_STUDIO_ID, reference, status: "new", source: "website", createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return Response.json({ ok: true, id: document.id, reference }, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "Please review the inquiry details." }, { status: 400 });
    return Response.json({ error: "Unable to submit your inquiry." }, { status: 500 });
  }
}
