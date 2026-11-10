import "server-only";

import { createHmac, timingSafeEqual } from "node:crypto";
import { SESSION_DURATION_MS } from "@/shared/config/firebase";
import type { AuthenticatedUser } from "../domain/auth";

type SessionPayload = AuthenticatedUser & {
  issuedAt: number;
  expiresAt: number;
};

export class SessionConfigurationError extends Error {
  constructor() {
    super("A server session signing secret is not configured.");
    this.name = "SessionConfigurationError";
  }
}

function signingSecret() {
  const secret = process.env.SESSION_SIGNING_SECRET
    || process.env.FIREBASE_SERVICE_ACCOUNT_JSON
    || process.env.FIREBASE_SERVICE_ACCOUNT_BASE64
    || process.env.FIREBASE_PRIVATE_KEY;
  if (!secret) throw new SessionConfigurationError();
  return secret;
}

function signature(value: string) {
  return createHmac("sha256", signingSecret()).update(value).digest("base64url");
}

export function createSessionToken(user: AuthenticatedUser, firebaseExpiresAt: number) {
  const issuedAt = Math.floor(Date.now() / 1000);
  const expiresAt = Math.min(firebaseExpiresAt, issuedAt + Math.floor(SESSION_DURATION_MS / 1000));
  if (expiresAt <= issuedAt) throw new Error("The Firebase ID token has expired.");
  const payload: SessionPayload = {
    ...user,
    issuedAt,
    expiresAt,
  };
  const encoded = Buffer.from(JSON.stringify(payload)).toString("base64url");
  const value = `v1.${encoded}`;
  return `${value}.${signature(value)}`;
}

export function verifySessionToken(token: string): AuthenticatedUser | null {
  try {
    const [version, encoded, providedSignature, extra] = token.split(".");
    if (version !== "v1" || !encoded || !providedSignature || extra) return null;
    const value = `${version}.${encoded}`;
    const expected = Buffer.from(signature(value));
    const provided = Buffer.from(providedSignature);
    if (expected.length !== provided.length || !timingSafeEqual(expected, provided)) return null;

    const payload = JSON.parse(Buffer.from(encoded, "base64url").toString("utf8")) as SessionPayload;
    if (!payload.uid || !payload.expiresAt || payload.expiresAt <= Math.floor(Date.now() / 1000)) return null;
    return { uid: payload.uid, email: payload.email || null, name: payload.name || null };
  } catch {
    return null;
  }
}
