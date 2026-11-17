import { hasStudioAccess } from "@/features/admin/server/authorization";
import { getClientForUser, getCurrentUser } from "@/features/auth/server/session";
import { FIREBASE_STUDIO_ID } from "@/shared/config/firebase";
import { getFirebaseAdminDb, getFirebaseAdminStorage } from "@/shared/firebase/admin";

export async function GET(_: Request, context: { params: Promise<{ bookingId: string }> }) {
  const { bookingId } = await context.params;
  const snapshot = await (await getFirebaseAdminDb()).collection("contracts").doc(bookingId).get();
  const contract = snapshot.data();
  if (!snapshot.exists || contract?.studioId !== FIREBASE_STUDIO_ID || !contract.templateStoragePath) return new Response("Contract document not found", { status: 404 });

  const studioAccess = await hasStudioAccess();
  if (!studioAccess) {
    const user = await getCurrentUser();
    const client = user ? await getClientForUser(user.uid) : null;
    if (!client || contract.clientId !== client.id) return new Response("Contract access denied", { status: 403 });
  }

  const [signedUrl] = await (await getFirebaseAdminStorage()).bucket().file(String(contract.templateStoragePath)).getSignedUrl({ action: "read", expires: Date.now() + 15 * 60 * 1000 });
  return Response.redirect(signedUrl, 307);
}
