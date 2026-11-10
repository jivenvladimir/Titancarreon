import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, SESSION_DURATION_MS } from "@/shared/config/firebase";
import { FirebaseConfigurationError, getFirebaseAdminAuth } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";
import { createSessionToken, SessionConfigurationError } from "@/features/auth/server/session-token";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });

  try {
    const { idToken } = await request.json() as { idToken?: string };
    if (!idToken) return Response.json({ error: "An ID token is required." }, { status: 400 });
    const token = await (await getFirebaseAdminAuth()).verifyIdToken(idToken);
    const sessionCookie = createSessionToken({ uid: token.uid, email: token.email || null, name: token.name || null }, token.exp);
    const maxAge = Math.max(1, Math.min(Math.floor(SESSION_DURATION_MS / 1000), token.exp - Math.floor(Date.now() / 1000)));
    (await cookies()).set(SESSION_COOKIE_NAME, sessionCookie, {
      maxAge,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      priority: "high",
    });
    return Response.json({ ok: true });
  } catch (error) {
    const configurationFailure = error instanceof FirebaseConfigurationError || error instanceof SessionConfigurationError;
    console.error("Session creation failed", { type: configurationFailure ? "configuration" : "verification" });
    return Response.json(
      { error: configurationFailure ? "Server authentication is not configured correctly." : "Invalid authentication token." },
      { status: configurationFailure ? 503 : 401 },
    );
  }
}
