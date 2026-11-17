import { FieldValue } from "firebase-admin/firestore";
import { cookies } from "next/headers";
import { z } from "zod";
import { createSessionToken } from "@/features/auth/server/session-token";
import { SESSION_COOKIE_NAME, SESSION_DURATION_MS } from "@/shared/config/firebase";
import { FirebaseConfigurationError, getFirebaseAdminAuth, getFirebaseAdminDb } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

const schema = z.object({
  token: z.uuid(),
  password: z.string().min(10).max(128),
  confirmation: z.string().min(10).max(128),
}).refine((value) => value.password === value.confirmation, { message: "Passwords do not match." });

function errorCode(error: unknown) {
  if (!error || typeof error !== "object" || !("code" in error)) return "";
  return String(error.code);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });

  try {
    const input = schema.parse(await request.json());
    const db = await getFirebaseAdminDb();
    const snapshot = await db.collection("clientInvites").where("token", "==", input.token).where("status", "==", "pending").limit(1).get();
    if (snapshot.empty) return Response.json({ error: "This invitation is invalid or has already been used." }, { status: 404 });

    const invite = snapshot.docs[0];
    const details = invite.data();
    const auth = await getFirebaseAdminAuth();
    let user;

    try {
      user = await auth.createUser({ email: details.email, password: input.password, emailVerified: true, displayName: details.email.split("@")[0] });
    } catch (error) {
      const code = errorCode(error);
      if (code === "auth/email-already-exists") {
        user = await auth.getUserByEmail(details.email);
        await auth.updateUser(user.uid, { password: input.password, emailVerified: true });
      } else if (code === "auth/invalid-password" || code === "auth/password-does-not-meet-requirements") {
        return Response.json({ error: "Choose a stronger password with at least 10 characters, including uppercase, lowercase, a number, and a symbol." }, { status: 400 });
      } else {
        throw error;
      }
    }

    const batch = db.batch();
    batch.update(db.collection("clients").doc(details.clientId), { userId: user.uid, updatedAt: FieldValue.serverTimestamp() });
    batch.update(invite.ref, { status: "accepted", acceptedAt: FieldValue.serverTimestamp() });
    batch.set(db.collection("notifications").doc(), { studioId: details.studioId, clientId: details.clientId, title: "Welcome to your client portal", message: "Your secure workspace is active and ready.", type: "system", read: false, createdAt: FieldValue.serverTimestamp() });
    await batch.commit();

    const expiresAt = Math.floor((Date.now() + SESSION_DURATION_MS) / 1000);
    const session = createSessionToken({ uid: user.uid, email: user.email || details.email, name: user.displayName || null }, expiresAt);
    (await cookies()).set(SESSION_COOKIE_NAME, session, { maxAge: Math.floor(SESSION_DURATION_MS / 1000), httpOnly: true, secure: process.env.NODE_ENV === "production", sameSite: "lax", path: "/", priority: "high" });
    return Response.json({ ok: true, redirect: "/portal" });
  } catch (error) {
    if (error instanceof z.ZodError) return Response.json({ error: error.issues[0]?.message || "Choose a valid password." }, { status: 400 });
    if (error instanceof FirebaseConfigurationError) return Response.json({ error: "The secure portal needs a server configuration update. Please contact the studio." }, { status: 503 });
    console.error("Client portal activation failed", { code: errorCode(error), name: error instanceof Error ? error.name : "UnknownError", message: error instanceof Error ? error.message : "Unknown activation error" });
    return Response.json({ error: "We could not activate this account. Please try again or ask the studio to resend the invitation." }, { status: 500 });
  }
}
