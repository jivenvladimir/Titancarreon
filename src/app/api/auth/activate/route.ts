import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { z } from "zod";
import { FirebaseWebConfigurationError, verifyFirebaseIdToken } from "@/features/auth/server/firebase-web-token";
import { createSessionToken } from "@/features/auth/server/session-token";
import { SESSION_COOKIE_NAME, SESSION_DURATION_MS } from "@/shared/config/firebase";
import { FirebaseConfigurationError, getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({
  token: z.uuid(),
  idToken: z.string().min(100).max(10000),
});

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });

  try {
    const input = schema.parse(await request.json());
    const db = await getFirebaseAdminDb();
    const snapshot = await db.collection("clientInvites").where("token", "==", input.token).where("status", "==", "pending").limit(1).get();
    if (snapshot.empty) return Response.json({ error: "This invitation is invalid or has already been used." }, { status: 404 });

    const invite = snapshot.docs[0];
    const details = invite.data();
    const user = await verifyFirebaseIdToken(input.idToken);
    if (!user.email || user.email.toLowerCase() !== String(details.email).toLowerCase()) {
      return Response.json({ error: "This invitation belongs to a different email address." }, { status: 403 });
    }

    const linkedAccount = await db.collection("clients").where("userId", "==", user.uid).limit(1).get();
    if (!linkedAccount.empty && linkedAccount.docs[0].id !== details.clientId) {
      return Response.json({ error: "This account is already connected to another client workspace." }, { status: 409 });
    }

    const batch = db.batch();
    batch.update(db.collection("clients").doc(details.clientId), { userId: user.uid, updatedAt: FieldValue.serverTimestamp() });
    batch.update(invite.ref, { status: "accepted", acceptedAt: FieldValue.serverTimestamp() });
    batch.set(db.collection("notifications").doc(), { studioId: details.studioId, clientId: details.clientId, title: "Welcome to your client portal", message: "Your secure workspace is active and ready.", type: "system", read: false, createdAt: FieldValue.serverTimestamp() });
    await batch.commit();

    const session = createSessionToken({ uid: user.uid, email: user.email, name: user.name }, user.expiresAt);
    const maxAge = Math.max(1, Math.min(Math.floor(SESSION_DURATION_MS / 1000), user.expiresAt - Math.floor(Date.now() / 1000)));
    (await cookies()).set(SESSION_COOKIE_NAME, session, { maxAge, httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", priority: "high" });
    return Response.json({ ok: true, redirect: "/portal" });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: "The activation request is incomplete. Please refresh the page and try again." }, { status: 400 });
    if (error instanceof FirebaseConfigurationError || error instanceof FirebaseWebConfigurationError) return Response.json({ error: "The secure portal needs a server configuration update. Please contact the studio." }, { status: 503 });
    console.error("Client portal activation failed", { name: error instanceof Error ? error.name : "UnknownError", message: error instanceof Error ? error.message : "Unknown activation error" });
    return Response.json({ error: "We could not activate this account. Please try again or ask the studio to resend the invitation." }, { status: 500 });
  }
}
