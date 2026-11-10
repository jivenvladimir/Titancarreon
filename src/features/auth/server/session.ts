import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { FIREBASE_STUDIO_ID, SESSION_COOKIE_NAME } from "@/shared/config/firebase";
import { FirebaseConfigurationError, getFirebaseAdminAuth, getFirebaseAdminDb } from "@/shared/firebase/admin";
import type { AuthenticatedUser, StudioMembership, StudioRole } from "../domain/auth";

export async function getCurrentUser(): Promise<AuthenticatedUser | null> {
  const sessionCookie = (await cookies()).get(SESSION_COOKIE_NAME)?.value;
  if (!sessionCookie) return null;

  try {
    const token = await (await getFirebaseAdminAuth()).verifySessionCookie(sessionCookie, true);
    return { uid: token.uid, email: token.email || null, name: token.name || null };
  } catch {
    return null;
  }
}

export async function requireUser(nextPath: string) {
  const user = await getCurrentUser();
  if (!user) redirect(`/login?next=${encodeURIComponent(nextPath)}`);
  return user;
}

export async function getStudioMembership(userId: string): Promise<StudioMembership | null> {
  try {
    const id = `${FIREBASE_STUDIO_ID}_${userId}`;
    const snapshot = await (await getFirebaseAdminDb()).collection("studioMembers").doc(id).get();
    if (!snapshot.exists) return null;
    return { id: snapshot.id, ...(snapshot.data() as Omit<StudioMembership, "id">) };
  } catch (error) {
    if (error instanceof FirebaseConfigurationError) return null;
    throw error;
  }
}

export async function requireStudioRole(nextPath: string, allowedRoles: StudioRole[]) {
  const user = await requireUser(nextPath);
  const membership = await getStudioMembership(user.uid);
  if (!membership || membership.status !== "active" || !allowedRoles.includes(membership.role)) redirect("/unauthorized");
  return { user, membership };
}

export async function getClientForUser(userId: string) {
  try {
    const snapshot = await (await getFirebaseAdminDb())
      .collection("clients")
      .where("studioId", "==", FIREBASE_STUDIO_ID)
      .where("userId", "==", userId)
      .limit(1)
      .get();
    if (snapshot.empty) return null;
    const document = snapshot.docs[0];
    return { id: document.id, ...(document.data() as { firstName?: string; primaryName?: string; partnerName?: string; email?: string; phone?: string }) };
  } catch (error) {
    if (error instanceof FirebaseConfigurationError) return null;
    throw error;
  }
}

export async function requireClient(nextPath: string) {
  const user = await requireUser(nextPath);
  const client = await getClientForUser(user.uid);
  if (!client) redirect("/unauthorized");
  return { user, client };
}
