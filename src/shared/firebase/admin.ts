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

async function initializeAdminApp() {
  if (!isFirebaseAdminConfigured()) throw new FirebaseConfigurationError();
  if (adminApp) return adminApp;

  const { applicationDefault, cert, getApp, getApps, initializeApp } = await import("firebase-admin/app");
  if (getApps().length) {
    adminApp = getApp();
    return adminApp;
  }

  const projectId = normalizeEnvironmentValue(process.env.FIREBASE_PROJECT_ID || process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID);
  const clientEmail = normalizeEnvironmentValue(process.env.FIREBASE_CLIENT_EMAIL);
  const privateKey = normalizeEnvironmentValue(process.env.FIREBASE_PRIVATE_KEY)?.replace(/\\n/g, "\n");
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
