import { hasStudioAccess } from "@/features/admin/server/authorization";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";

export async function GET(_request: Request, context: { params: Promise<{ proofId: string }> }) {
  if (!await hasStudioAccess()) return Response.json({ error: "Studio access required." }, { status: 403 });
  const { proofId } = await context.params;
  const proof = await (await getFirebaseAdminDb()).collection("paymentProofs").doc(proofId).get();
  if (!proof.exists || proof.data()?.studioId !== FIREBASE_STUDIO_ID) return Response.json({ error: "Payment proof not found." }, { status: 404 });
  const [url] = await (await getFirebaseAdminStorage()).bucket().file(String(proof.data()?.storagePath)).getSignedUrl({ action: "read", expires: Date.now() + 15 * 60 * 1000 });
  return Response.redirect(url);
}
