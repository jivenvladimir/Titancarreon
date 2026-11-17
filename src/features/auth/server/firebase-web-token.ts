import "server-only";

export class FirebaseWebConfigurationError extends Error {}

export async function verifyFirebaseIdToken(idToken: string) {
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
