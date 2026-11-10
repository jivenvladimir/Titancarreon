import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, SESSION_DURATION_MS } from "@/shared/config/firebase";
import { isSameOrigin } from "@/shared/http/origin";
import { createSessionToken, SessionConfigurationError } from "@/features/auth/server/session-token";

class FirebaseWebConfigurationError extends Error {}

async function verifyFirebaseIdToken(idToken: string) {
  const apiKey = process.env.NEXT_PUBLIC_FIREBASE_API_KEY;
  if (!apiKey) throw new FirebaseWebConfigurationError();

  const response = await fetch(`https://identitytoolkit.googleapis.com/v1/accounts:lookup?key=${encodeURIComponent(apiKey)}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ idToken }),
    cache: "no-store",
  });
  const result = await response.json() as { users?: Array<{ localId?: string; email?: string; displayName?: string; disabled?: boolean }> };
  const user = result.users?.[0];
  if (!response.ok || !user?.localId || user.disabled) throw new Error("Firebase rejected the ID token.");

  const payload = JSON.parse(Buffer.from(idToken.split(".")[1] || "", "base64url").toString("utf8")) as { exp?: number };
  if (!payload.exp || payload.exp <= Math.floor(Date.now() / 1000)) throw new Error("The Firebase ID token has expired.");
  return { uid: user.localId, email: user.email || null, name: user.displayName || null, expiresAt: payload.exp };
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return Response.json({ error: "Invalid request origin." }, { status: 403 });

  try {
    const { idToken } = await request.json() as { idToken?: string };
    if (!idToken) return Response.json({ error: "An ID token is required." }, { status: 400 });
    const user = await verifyFirebaseIdToken(idToken);
    const sessionCookie = createSessionToken({ uid: user.uid, email: user.email, name: user.name }, user.expiresAt);
    const maxAge = Math.max(1, Math.min(Math.floor(SESSION_DURATION_MS / 1000), user.expiresAt - Math.floor(Date.now() / 1000)));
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
    const configurationFailure = error instanceof FirebaseWebConfigurationError || error instanceof SessionConfigurationError;
    console.error("Session creation failed", { type: configurationFailure ? "configuration" : "verification" });
    return Response.json(
      { error: configurationFailure ? "Server authentication is not configured correctly." : "Invalid authentication token." },
      { status: configurationFailure ? 503 : 401 },
    );
  }
}
