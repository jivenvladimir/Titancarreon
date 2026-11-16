import { z } from "zod";
import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({
  paymentId: z.string().trim().min(1).max(120),
  fileName: z.string().trim().min(1).max(240),
  contentType: z.string().regex(/^(image\/(jpeg|png|webp|heic|heif)|application\/pdf)$/),
  size: z.number().int().positive().max(10 * 1024 * 1024),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const client = await getClientForUser(user.uid);
  if (!client) return Response.json({ error: "Client access required." }, { status: 403 });

  try {
    const input = schema.parse(await request.json());
    const payment = await (await getFirebaseAdminDb()).collection("payments").doc(input.paymentId).get();
    if (!payment.exists || payment.data()?.studioId !== FIREBASE_STUDIO_ID || payment.data()?.clientId !== client.id) return Response.json({ error: "Payment not found." }, { status: 404 });
    if (payment.data()?.status === "paid") return Response.json({ error: "This payment is already complete." }, { status: 409 });

    const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180) || "payment-proof";
    const storagePath = `payment-proofs/${FIREBASE_STUDIO_ID}/${client.id}/${input.paymentId}/${crypto.randomUUID()}-${safeName}`;
    const file = (await getFirebaseAdminStorage()).bucket().file(storagePath);
    const [uploadUrl] = await file.getSignedUrl({ version: "v4", action: "write", expires: Date.now() + 15 * 60 * 1000, contentType: input.contentType });
    return Response.json({ uploadUrl, storagePath });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Choose a JPG, PNG, WebP, HEIC, or PDF file under 10 MB." : "Unable to prepare the payment proof upload.";
    return Response.json({ error: message }, { status: 400 });
  }
}
