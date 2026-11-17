import { FieldValue } from "firebase-admin/firestore";
import { z } from "zod";
import { hasStudioAccess } from "@/features/admin/server/authorization";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const prepareSchema = z.object({
  bookingId: z.string().trim().min(1).max(100),
  fileName: z.string().trim().min(1).max(240),
  contentType: z.literal("application/pdf"),
  size: z.number().int().positive(),
});

const finalizeSchema = prepareSchema.extend({ storagePath: z.string().trim().min(1).max(1000) });

async function ownedContract(bookingId: string) {
  const ref = (await getFirebaseAdminDb()).collection("contracts").doc(bookingId);
  const snapshot = await ref.get();
  if (!snapshot.exists || snapshot.data()?.studioId !== FIREBASE_STUDIO_ID) return null;
  return { ref, data: snapshot.data()! };
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (!await hasStudioAccess()) return Response.json({ error: "Studio access required." }, { status: 403 });
  try {
    const input = prepareSchema.parse(await request.json());
    const contract = await ownedContract(input.bookingId);
    if (!contract) return Response.json({ error: "Contract not found." }, { status: 404 });
    if (contract.data.status === "signed") return Response.json({ error: "A signed contract cannot be replaced." }, { status: 409 });
    const safeName = input.fileName.replace(/[^a-zA-Z0-9._-]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 180) || "contract.pdf";
    const storagePath = `contracts/${FIREBASE_STUDIO_ID}/${input.bookingId}/${crypto.randomUUID()}-${safeName}`;
    const file = (await getFirebaseAdminStorage()).bucket().file(storagePath);
    const [uploadUrl] = await file.getSignedUrl({ version: "v4", action: "write", expires: Date.now() + 15 * 60 * 1000, contentType: input.contentType });
    return Response.json({ uploadUrl, storagePath });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Choose a valid PDF contract." : "Unable to prepare the contract upload.";
    return Response.json({ error: message }, { status: 400 });
  }
}

export async function PUT(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });
  if (!await hasStudioAccess()) return Response.json({ error: "Studio access required." }, { status: 403 });
  try {
    const input = finalizeSchema.parse(await request.json());
    const expectedPrefix = `contracts/${FIREBASE_STUDIO_ID}/${input.bookingId}/`;
    if (!input.storagePath.startsWith(expectedPrefix)) return Response.json({ error: "Invalid contract upload path." }, { status: 400 });
    const contract = await ownedContract(input.bookingId);
    if (!contract) return Response.json({ error: "Contract not found." }, { status: 404 });
    if (contract.data.status === "signed") return Response.json({ error: "A signed contract cannot be replaced." }, { status: 409 });

    const file = (await getFirebaseAdminStorage()).bucket().file(input.storagePath);
    const [metadata] = await file.getMetadata();
    const uploadedSize = Number(metadata.size || 0);
    if (metadata.contentType !== "application/pdf" || !uploadedSize) return Response.json({ error: "The uploaded file is not a valid PDF contract." }, { status: 400 });
    await file.setMetadata({ contentType: "application/pdf", contentDisposition: `inline; filename="${input.fileName.replace(/["\r\n]/g, "")}"` });
    await contract.ref.update({ templateStoragePath: input.storagePath, templateFileName: input.fileName, templateContentType: "application/pdf", templateSize: uploadedSize, templateUploadedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
    return Response.json({ ok: true });
  } catch (error) {
    const message = error instanceof z.ZodError ? "Choose a valid PDF contract." : "Unable to save the contract template.";
    return Response.json({ error: message }, { status: 400 });
  }
}
