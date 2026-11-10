import type { App } from "firebase-admin/app";
import { isFirebaseAdminConfigured } from "@/shared/config/firebase";

let adminApp: App | null = null;

export class FirebaseConfigurationError extends Error {
  constructor() {
    super("Firebase Admin is not configured.");
    this.name = "FirebaseConfigurationError";
  }
}

function normalizeEnvironmentValue(value: string | undefined) {
  const normalized = value?.trim();
  if (!normalized) return undefined;
  const quote = normalized[0];
  if ((quote === '"' || quote === "'") && normalized.at(-1) === quote) return normalized.slice(1, -1);
  return normalized;
}

function configuredServiceAccount() {
  const rawJson = normalizeEnvironmentValue(process.env.FIREBASE_SERVICE_ACCOUNT_JSON);
  const encoded = normalizeEnvironmentValue(process.env.FIREBASE_SERVICE_ACCOUNT_BASE64);
  if (!rawJson && !encoded) return null;
  try {
    return JSON.parse(rawJson || Buffer.from(encoded!, "base64").toString("utf8")) as {
      project_id?: string;
      client_email?: string;
      private_key?: string;
    };
  } catch {
    throw new FirebaseConfigurationError();
  }
}

async function initializeAdminApp() {
  if (!isFirebaseAdminConfigured()) throw new FirebaseConfigurationError();
  if (adminApp) return adminApp;

  const { applicationDefault, cert, getApp, getApps, initializeApp } = await import("firebase-admin/app");
  if (getApps().length) {
    adminApp = getApp();
    return adminApp;
  }

  const serviceAccount = configuredServiceAccount();
  const projectId = normalizeEnvironmentValue(serviceAccount?.project_id || process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
  const clientEmail = normalizeEnvironmentValue(serviceAccount?.client_email || process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = normalizeEnvironmentValue(serviceAccount?.private_key || process.env.FIREBASE_PRIVATE_KEY)?.replace(/\\n/g, "\n");
  const emulatorMode = Boolean(process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST);
  const credential = clientEmail && privateKey && projectId ? cert({ projectId, clientEmail, privateKey }) : emulatorMode ? undefined : applicationDefault();

  adminApp = initializeApp({ ...(credential ? { credential } : {}), projectId, storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET });
  return adminApp;
}

export async function getFirebaseAdminAuth() {
  const [{ getAuth }, app] = await Promise.all([import("firebase-admin/auth"), initializeAdminApp()]);
  return getAuth(app);
}

export async function getFirebaseAdminDb() {
  const [{ getFirestore }, app] = await Promise.all([import("firebase-admin/firestore"), initializeAdminApp()]);
  return getFirestore(app);
}

export async function getFirebaseAdminStorage() {
  const [{ getStorage }, app] = await Promise.all([import("firebase-admin/storage"), initializeAdminApp()]);
  return getStorage(app);
}
