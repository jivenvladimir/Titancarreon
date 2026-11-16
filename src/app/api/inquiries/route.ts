import { z } from "zod";
import { FieldValue } from "firebase-admin/firestore";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const inquirySchema = z.object({
  names: z.string().trim().min(2).max(160),
  email: z.email(),
  date: z.union([z.literal(""), z.iso.date()]).optional().default(""),
  location: z.string().trim().max(200).optional().default(""),
  coverage: z.string().trim().min(2).max(100),
  collection: z.string().max(200).optional().default(""),
  story: z.string().trim().max(5000).optional().default(""),
});

const fieldMessages: Record<string, string> = {
  names: "Enter your name or both names.",
  email: "Enter a valid email address.",
  date: "Choose a valid event date.",
  location: "Enter the venue or event location.",
  coverage: "Choose the coverage you are interested in.",
  collection: "The selected collection is too long. Please reopen the inquiry from Services.",
  story: "Tell us a little about the celebration.",
};

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  try {
    const parsed = inquirySchema.safeParse(await request.json());
    if (!parsed.success) {
      const field = String(parsed.error.issues[0]?.path[0] || "");
      return Response.json({ error: fieldMessages[field] || "Please review the inquiry details.", field }, { status: 400 });
    }
    const input = parsed.data;
    const reference = `INQ-${new Date().getFullYear()}-${crypto.randomUUID().slice(0, 6).toUpperCase()}`;
    const document = (await getFirebaseAdminDb()).collection("inquiries").doc();
    await document.set({ ...input, studioId: FIREBASE_STUDIO_ID, reference, status: "new", source: "website", createdAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return Response.json({ ok: true, id: document.id, reference }, { status: 201 });
  } catch (error) {
    return Response.json({ error: "Unable to submit your inquiry." }, { status: 500 });
  }
}
