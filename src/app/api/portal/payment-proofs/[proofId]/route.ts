import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";

export async function GET(_request: Request, context: { params: Promise<{ proofId: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Authentication required." }, { status: 401 });
  const client = await getClientForUser(user.uid);
  if (!client) return Response.json({ error: "Client access required." }, { status: 403 });

  const { proofId } = await context.params;
  const proof = await (await getFirebaseAdminDb()).collection("paymentProofs").doc(proofId).get();
  if (!proof.exists || proof.data()?.studioId !== FIREBASE_STUDIO_ID || proof.data()?.clientId !== client.id) return Response.json({ error: "Payment proof not found." }, { status: 404 });
  const [url] = await (await getFirebaseAdminStorage()).bucket().file(String(proof.data()?.storagePath)).getSignedUrl({ action: "read", expires: Date.now() + 15 * 60 * 1000 });
  return Response.redirect(url);
}
