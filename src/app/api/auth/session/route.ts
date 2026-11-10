import { cookies } from "next/headers";
import { SESSION_COOKIE_NAME, SESSION_DURATION_MS } from "@/shared/config/firebase";
import { FirebaseConfigurationError, getFirebaseAdminAuth } from "@/shared/firebase/admin";
import { isSameOrigin } from "@/shared/http/origin";

function sessionErrorCategory(error: unknown) {
  if (error instanceof FirebaseConfigurationError) return "admin_configuration_missing";
  const detail = error && typeof error === "object"
    ? `${"code" in error ? String(error.code) : ""} ${"message" in error ? String(error.message) : ""}`.toLowerCase()
    : "";
  if (/private key|invalid pem|credential|service account/.test(detail)) return "admin_credential_invalid";
  if (/audience|incorrect.*aud|project id/.test(detail)) return "firebase_project_mismatch";
  if (/expired/.test(detail)) return "token_expired";
  return "token_rejected";
}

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
    const reason = sessionErrorCategory(error);
    const configurationFailure = reason === "admin_configuration_missing" || reason === "admin_credential_invalid" || reason === "firebase_project_mismatch";
    console.error("Firebase session creation failed", { reason });
    return Response.json(
      { error: configurationFailure ? "Server authentication is not configured correctly." : "Invalid authentication token.", reason },
      { status: configurationFailure ? 503 : 401 },
    );
  }
}
