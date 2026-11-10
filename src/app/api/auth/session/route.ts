import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, SESSION_DURATION_MS } from "@/shared/config/firebase";
import { FirebaseConfigurationError, getFirebaseAdminAuth } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });

  try {
    const { idToken } = await request.json() as { idToken?: string };
    if (!idToken) return Response.json({ error: "An ID token is required." }, { status: 400 });
    const sessionCookie = await (await getFirebaseAdminAuth()).createSessionCookie(idToken, { expiresIn: SESSION_DURATION_MS });
    (await cookies()).set(SESSION_COOKIE_NAME, sessionCookie, {
      maxAge: SESSION_DURATION_MS / 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      path: "/",
      priority: "high",
    });
    return Response.json({ ok: true });
  } catch (error) {
    const status = error instanceof FirebaseConfigurationError ? 503 : 401;
    return Response.json({ error: status === 503 ? "Firebase is not configured." : "Invalid authentication token." }, { status });
  }
}
